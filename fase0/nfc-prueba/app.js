// PequePass · Fase 0a: prueba técnica desechable.
// Pregunta que responde: ¿un Android barato lee una NTAG215 y muestra la foto
// en < 3 s, de día y sin señal? No es código de producción: no hay servidor,
// ni HMAC, ni multi-colegio. Todo vive en este teléfono (IndexedDB).
"use strict";

const $ = (id) => document.getElementById(id);
const PREFIJO = "sp0."; // token de prueba; en la Fase 1 será sp1.<uuid>.<hmac>

// ---------- IndexedDB mínima ----------
let db;
function abrirDb() {
  return new Promise((ok, mal) => {
    const r = indexedDB.open("nfc-prueba", 1);
    r.onupgradeneeded = () => {
      r.result.createObjectStore("personas", { keyPath: "id" });
      r.result.createObjectStore("lecturas", { autoIncrement: true });
    };
    r.onsuccess = () => ok(r.result);
    r.onerror = () => mal(r.error);
  });
}
function tx(store, modo, fn) {
  return new Promise((ok, mal) => {
    const t = db.transaction(store, modo);
    const res = fn(t.objectStore(store));
    t.oncomplete = () => ok(res && "result" in res ? res.result : undefined);
    t.onerror = () => mal(t.error);
  });
}
const todas = (store) => tx(store, "readonly", (s) => s.getAll());

// ---------- Estado en memoria (la "lista descargada" de la portería) ----------
let personas = new Map(); // id -> persona
let porSerie = new Map(); // número de serie de la tarjeta -> id
let fotos = new Map();    // id -> object URL ya decodificada

async function cargarPersonas() {
  for (const url of fotos.values()) URL.revokeObjectURL(url);
  personas = new Map(); porSerie = new Map(); fotos = new Map();
  for (const p of await todas("personas")) {
    personas.set(p.id, p);
    if (p.serie) porSerie.set(p.serie, p.id);
    const url = URL.createObjectURL(p.foto);
    fotos.set(p.id, url);
    // Decodificar antes de que llegue el carro: el tiempo medido es el de la reja.
    const img = new Image(); img.src = url; img.decode().catch(() => {});
  }
  pintarLista();
}

// ---------- NFC ----------
let lector = null;
let modo = "porteria";      // "porteria" | "vincular"
let pendiente = null;       // persona esperando tarjeta
let ultima = { serie: null, t: 0 };

function hayNfc() { return "NDEFReader" in window; }

async function asegurarLectura() {
  if (lector) return true;
  if (!hayNfc()) { avisar("Este navegador no tiene Web NFC. Use Chrome en Android, con NFC encendido."); return false; }
  try {
    lector = new NDEFReader();
    await lector.scan();
    lector.addEventListener("reading", alLeer);
    lector.addEventListener("readingerror", alFallar);
    $("btnEscanear").textContent = "Leyendo tarjetas…";
    $("btnEscanear").disabled = true;
    return true;
  } catch (e) {
    lector = null;
    avisar("No se pudo activar NFC: " + e.message);
    return false;
  }
}

function leerToken(mensaje) {
  for (const r of mensaje.records) {
    if (r.recordType !== "text") continue;
    const txt = new TextDecoder(r.encoding || "utf-8").decode(r.data);
    if (txt.startsWith(PREFIJO)) return txt.slice(PREFIJO.length);
  }
  return null;
}

async function alLeer(ev, simulada = false) {
  // event.timeStamp comparte reloj con performance.now(): es el momento en que
  // Chrome entregó la lectura. El tiempo físico antes de eso se mide con video.
  const ahora = performance.now();
  const t0 = ev.timeStamp > 0 && ev.timeStamp <= ahora ? ev.timeStamp : ahora;
  const serie = ev.serialNumber || "";

  if (modo === "vincular" && !simulada) return vincular(ev, serie);

  // Una tarjeta apoyada dispara varias lecturas seguidas.
  if (serie && serie === ultima.serie && ahora - ultima.t < 1500) return;
  ultima = { serie, t: ahora };

  const id = ev._id !== undefined ? ev._id : (leerToken(ev.message) || porSerie.get(serie));
  const p = id && personas.get(id);
  let resultado;
  if (!p) { resultado = "DESCONOCIDA"; mostrarDesconocida(); }
  else { resultado = p.revocada ? "ROJO" : "VERDE"; mostrarFicha(p); }

  // Dos cuadros: el navegador ya pintó la ficha.
  requestAnimationFrame(() => requestAnimationFrame(async () => {
    const ms = Math.round(performance.now() - t0);
    $("tiempo").textContent = simulada
      ? `Toque simulado · ${ms} ms (no cuenta para la prueba)`
      : `Pantalla lista en ${ms} ms desde la lectura`;
    await tx("lecturas", "readwrite", (s) => s.add({
      hora: new Date().toISOString(), resultado, ms,
      enLinea: navigator.onLine, nombre: p ? p.nombre : "", serie, simulada,
    }));
    if (navigator.vibrate) navigator.vibrate(resultado === "VERDE" ? 80 : [80, 60, 80]);
  }));
}

async function vincular(ev, serie) {
  const p = pendiente;
  if (!p) { modo = "porteria"; return; }
  p.serie = serie;
  let escrita = false;
  try {
    await lector.write({ records: [{ recordType: "text", data: PREFIJO + p.id }] });
    escrita = true;
  } catch (e) {
    console.warn("No se pudo escribir", e);
  }
  await tx("personas", "readwrite", (s) => s.put(p));
  pendiente = null; modo = "porteria";
  await cargarPersonas();
  estadoVinculo(escrita
    ? `Tarjeta vinculada a ${p.nombre} (token grabado y serie ${serie || "sin serie"}).`
    : `Tarjeta vinculada a ${p.nombre} solo por número de serie (${serie}); no se pudo grabar el token.`);
}

// ---------- Pantalla de portería ----------
function mostrarFicha(p) {
  const b = $("banner");
  b.className = "banner " + (p.revocada ? "rojo" : "verde");
  b.textContent = p.revocada ? "Autorización revocada" : "Autorizado";
  $("fFoto").src = fotos.get(p.id);
  $("fNombre").textContent = p.nombre;
  $("fParentesco").textContent = p.parentesco || "";
  $("fPlaca").textContent = p.placa || "";
  $("fNinos").textContent = p.ninos ? "Retira: " + p.ninos : "";
  $("ficha").hidden = false;
}
function mostrarDesconocida() {
  const b = $("banner");
  b.className = "banner rojo";
  b.textContent = "Tarjeta desconocida";
  $("ficha").hidden = true;
}
// Chrome detectó un chip NFC pero no pudo leerlo como NDEF: pasa con tarjetas
// bancarias, de transporte o de acceso, o si la tarjeta se retiró muy rápido.
async function alFallar() {
  const b = $("banner");
  b.className = "banner espera";
  b.textContent = "Se detectó un chip NFC, pero no se pudo leer";
  $("ficha").hidden = true;
  $("tiempo").textContent = "Si es bancaria, de transporte o de acceso, es normal: no es compatible. Con una NTAG215, déjela quieta 1 segundo.";
  await tx("lecturas", "readwrite", (s) => s.add({
    hora: new Date().toISOString(), resultado: "ERROR_LECTURA", ms: null,
    enLinea: navigator.onLine, nombre: "", serie: "", simulada: false,
  }));
}

// ---------- Registro ----------
async function reducirFoto(archivo) {
  const bmp = await createImageBitmap(archivo);
  const escala = Math.min(1, 600 / Math.max(bmp.width, bmp.height));
  const c = document.createElement("canvas");
  c.width = Math.round(bmp.width * escala); c.height = Math.round(bmp.height * escala);
  c.getContext("2d").drawImage(bmp, 0, 0, c.width, c.height);
  return new Promise((ok) => c.toBlob(ok, "image/jpeg", 0.8));
}

$("formPersona").addEventListener("submit", async (e) => {
  e.preventDefault();
  const f = new FormData(e.target);
  const p = {
    id: crypto.randomUUID(),
    nombre: f.get("nombre").trim(),
    parentesco: f.get("parentesco").trim(),
    placa: f.get("placa").trim(),
    ninos: f.get("ninos").trim(),
    foto: await reducirFoto(f.get("foto")),
    serie: "", revocada: false, creada: new Date().toISOString(),
  };
  await tx("personas", "readwrite", (s) => s.put(p));
  await cargarPersonas();
  e.target.reset();
  if (await asegurarLectura()) {
    pendiente = p; modo = "vincular";
    estadoVinculo(`Acerque una tarjeta en blanco para ${p.nombre} y déjela quieta 2 segundos.`);
  } else {
    estadoVinculo(`${p.nombre} quedó guardado sin tarjeta.`);
  }
});

function estadoVinculo(msg) { const el = $("estadoVinculo"); el.textContent = msg; el.hidden = false; }

// Sin tarjeta física: un botón por persona, más uno de tarjeta desconocida.
function pintarSimular() {
  const caja = $("botonesSimular"); caja.innerHTML = "";
  const tocar = (id) => alLeer({ timeStamp: performance.now(), serialNumber: "simulada-" + (id || "x") + "-" + Date.now(),
    message: { records: [] }, _id: id }, true);
  for (const p of personas.values()) {
    const b = document.createElement("button"); b.className = "secundario";
    b.textContent = p.nombre; b.onclick = () => tocar(p.id); caja.append(b, " ");
  }
  const b = document.createElement("button"); b.className = "secundario";
  b.textContent = "Tarjeta desconocida"; b.onclick = () => tocar(null); caja.append(b);
}

function pintarLista() {
  pintarSimular();
  const ul = $("lista"); ul.innerHTML = "";
  for (const p of personas.values()) {
    const li = document.createElement("li");
    const img = document.createElement("img"); img.src = fotos.get(p.id); img.alt = "";
    const info = document.createElement("div"); info.className = "info";
    info.textContent = `${p.nombre} · ${p.parentesco || "—"} · ${p.serie ? "tarjeta " + p.serie : "sin tarjeta"}`;
    if (p.revocada) { const r = document.createElement("span"); r.className = "rev"; r.textContent = "Revocada"; info.append(r); }
    const bRev = document.createElement("button"); bRev.className = "secundario";
    bRev.textContent = p.revocada ? "Reactivar" : "Revocar";
    bRev.onclick = async () => { p.revocada = !p.revocada; await tx("personas", "readwrite", (s) => s.put(p)); await cargarPersonas(); };
    const bVin = document.createElement("button");
    bVin.textContent = p.serie ? "Otra tarjeta" : "Vincular";
    bVin.onclick = async () => {
      if (!(await asegurarLectura())) return;
      pendiente = p; modo = "vincular";
      estadoVinculo(`Acerque una tarjeta en blanco para ${p.nombre}.`);
    };
    li.append(img, info, bVin, bRev);
    ul.append(li);
  }
}

// ---------- Resultados ----------
function percentil(ordenados, q) {
  if (!ordenados.length) return 0;
  return ordenados[Math.min(ordenados.length - 1, Math.ceil(q * ordenados.length) - 1)];
}
const ETIQUETA = { VERDE: "Autorizado", ROJO: "Revocada", DESCONOCIDA: "Desconocida", ERROR_LECTURA: "No legible" };
async function pintarResultados() {
  const todasL = await todas("lecturas");
  const ls = todasL.filter((l) => !l.simulada);
  const ms = ls.filter((l) => l.ms != null).map((l) => l.ms).sort((a, b) => a - b);
  const sinRed = ls.filter((l) => !l.enLinea).length;
  $("stats").innerHTML = "";
  for (const [t, v] of [
    ["Lecturas", ms.length], ["Mediana", percentil(ms, 0.5) + " ms"], ["p95", percentil(ms, 0.95) + " ms"],
    ["Máximo", (ms.at(-1) || 0) + " ms"], ["Sin señal", sinRed],
    ["Desconocidas", ls.filter((l) => l.resultado === "DESCONOCIDA").length],
    ["Fallidas", ls.filter((l) => l.resultado === "ERROR_LECTURA").length],
  ]) { const d = document.createElement("div"); d.innerHTML = `<b></b>`; d.firstChild.textContent = v; d.append(t); $("stats").append(d); }
  const tb = $("log"); tb.innerHTML = "";
  for (const l of todasL.slice().reverse()) {
    const tr = document.createElement("tr");
    for (const v of [new Date(l.hora).toLocaleTimeString(), `${ETIQUETA[l.resultado] || l.resultado}${l.nombre ? " · " + l.nombre : ""}${l.simulada ? " (simulada)" : ""}`, l.ms ?? "—", l.enLinea ? "sí" : "no"]) {
      const td = document.createElement("td"); td.textContent = v; tr.append(td);
    }
    tb.append(tr);
  }
}
$("btnCsv").onclick = async () => {
  const ls = await todas("lecturas");
  const esc = (v) => `"${String(v).replaceAll('"', '""')}"`;
  const filas = [["hora", "resultado", "ms", "en_linea", "nombre", "serie", "simulada"].join(",")]
    .concat(ls.map((l) => [l.hora, l.resultado, l.ms, l.enLinea, l.nombre, l.serie, !!l.simulada].map(esc).join(",")));
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([filas.join("\n")], { type: "text/csv" }));
  a.download = `lecturas-nfc-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
};
$("btnBorrarLog").onclick = async () => {
  if (!confirm("¿Borrar todas las lecturas?")) return;
  await tx("lecturas", "readwrite", (s) => s.clear());
  pintarResultados();
};

// ---------- Navegación, red, arranque ----------
for (const b of document.querySelectorAll("nav button")) {
  b.onclick = () => {
    for (const o of document.querySelectorAll("nav button")) o.classList.toggle("activa", o === b);
    for (const s of document.querySelectorAll("section")) s.hidden = s.id !== b.dataset.tab;
    if (b.dataset.tab === "resultados") pintarResultados();
  };
}
function pintarRed() {
  const r = $("red");
  r.textContent = navigator.onLine ? "En línea" : "Sin señal";
  r.className = "pill " + (navigator.onLine ? "on" : "off");
}
addEventListener("online", pintarRed);
addEventListener("offline", pintarRed);
function avisar(msg) { const a = $("aviso"); a.textContent = msg; a.hidden = false; }

$("btnEscanear").onclick = asegurarLectura;

(async () => {
  pintarRed();
  if (!hayNfc()) avisar("Este navegador no tiene Web NFC. Use Chrome en Android, con NFC encendido.");
  if ("serviceWorker" in navigator) {
    // Cuando llega una versión nueva, recargar una vez para usarla.
    const habia = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.addEventListener("controllerchange", () => { if (habia) location.reload(); });
    navigator.serviceWorker.register("sw.js").catch(() => {});
  }
  db = await abrirDb();
  await cargarPersonas();
})();
