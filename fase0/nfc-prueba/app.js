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
      ? `Toque simulado · verificado en ${segundos(ms)} (no cuenta para la prueba)`
      : `Verificado en ${segundos(ms)}`;
    await tx("lecturas", "readwrite", (s) => s.add({
      hora: new Date().toISOString(), resultado, ms,
      enLinea: navigator.onLine, nombre: p ? p.nombre : "", serie, simulada,
      personaId: p ? p.id : null, parentesco: p ? p.parentesco : "", ninos: p ? p.ninos : "",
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
const CLASE = { VERDE: "ok", ROJO: "alerta", DESCONOCIDA: "alerta", ERROR_LECTURA: "neutro" };

function segundos(ms) {
  const s = Math.max(ms, 10) / 1000; // por debajo de 0,01 s no tiene sentido mostrar más
  return s.toLocaleString("es-VE", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " s";
}
function separarNinos(texto) {
  return (texto || "").split(/\s*(?:·|,|;|\sy\s)\s*/).map((n) => n.trim()).filter(Boolean);
}
function horaCorta(iso) {
  const d = new Date(iso), hoy = new Date();
  const h = d.toLocaleTimeString("es-VE", { hour: "numeric", minute: "2-digit" });
  if (d.toDateString() === hoy.toDateString()) return h;
  return d.toLocaleDateString("es-VE", { day: "numeric", month: "short" }) + " · " + h;
}
function tile(caja, valor, texto, tono) {
  const d = document.createElement("div");
  if (tono) d.dataset.tono = tono;
  const b = document.createElement("b"); b.textContent = valor;
  d.append(b, texto); caja.append(d);
}

async function pintarResultados() {
  const todasL = await todas("lecturas");
  const reales = todasL.filter((l) => !l.simulada);
  // Para una demostración sin tarjetas, el resumen usa las simuladas y lo dice.
  const demo = reales.length === 0 && todasL.length > 0;
  const ls = demo ? todasL : reales;
  $("resDemo").hidden = !demo;

  const autorizados = ls.filter((l) => l.resultado === "VERDE");
  const detenidos = ls.filter((l) => l.resultado === "ROJO" || l.resultado === "DESCONOCIDA");
  const sinRed = ls.filter((l) => !l.enLinea && l.resultado !== "ERROR_LECTURA").length;

  // Cambios de adulto: para cada niño, ¿lo retiró alguien distinto a la vez anterior?
  // En esta prueba los niños son texto libre ("Sofía (Maternal A) · Diego"); en la Fase 1 serán registros.
  const ultimoPorNino = new Map();
  const cambios = [];
  const ninosRetirados = new Set();
  for (const l of autorizados) {
    const quien = l.personaId || l.nombre;
    for (const nino of separarNinos(l.ninos)) {
      const clave = nino.toLocaleLowerCase("es");
      ninosRetirados.add(clave);
      const antes = ultimoPorNino.get(clave);
      if (antes && antes.quien !== quien) { cambios.push({ nino, ahora: l, antes: antes.l }); l._cambio = true; }
      ultimoPorNino.set(clave, { quien, l });
    }
  }

  // Periodo
  if (ls.length) {
    const desde = new Date(ls[0].hora), hasta = new Date(ls.at(-1).hora);
    const mismoDia = desde.toDateString() === hasta.toDateString();
    const hm = (d) => d.toLocaleTimeString("es-VE", { hour: "numeric", minute: "2-digit" });
    const dia = desde.toLocaleDateString("es-VE", { weekday: "long", day: "numeric", month: "long" });
    $("resPeriodo").textContent = mismoDia
      ? (hm(desde) === hm(hasta) ? `${dia} · ${hm(desde)}` : `${dia} · de ${hm(desde)} a ${hm(hasta)}`)
      : `Del ${desde.toLocaleDateString("es-VE", { day: "numeric", month: "long" })} al ${hasta.toLocaleDateString("es-VE", { day: "numeric", month: "long" })}`;
  } else {
    $("resPeriodo").textContent = "Todavía no hay retiros registrados. Acerque una tarjeta en Portería.";
  }

  // Lo que le importa al colegio: cuántos niños salieron con un adulto verificado.
  $("resTiempo").hidden = ls.length === 0;
  if (ls.length) {
    $("resPromedio").textContent = autorizados.length;
    $("resMeta").textContent = detenidos.length
      ? `${detenidos.length} ${detenidos.length === 1 ? "intento detenido" : "intentos detenidos"} en la puerta`
      : "Ningún adulto sin autorización";
    $("resMeta").className = "meta " + (detenidos.length ? "alerta" : "ok");
    const ultimo = autorizados.at(-1);
    $("resDetalle").textContent = ultimo
      ? `Último retiro: ${ultimo.nombre}${ultimo.ninos ? " retiró a " + ultimo.ninos : ""} · ${horaCorta(ultimo.hora)}`
      : "Todavía no hay retiros autorizados.";
  }

  // Cifras clave
  const st = $("stats"); st.innerHTML = "";
  const minutos = ls.length > 1 ? Math.max(1, Math.round((new Date(ls.at(-1).hora) - new Date(ls[0].hora)) / 60000)) : 0;
  tile(st, ninosRetirados.size, ninosRetirados.size === 1 ? "Niño retirado" : "Niños retirados", "ok");
  tile(st, detenidos.length, detenidos.length === 1 ? "Retiro detenido" : "Retiros detenidos", "alerta");
  tile(st, cambios.length, cambios.length === 1 ? "Cambio de adulto" : "Cambios de adulto", "sol");
  tile(st, minutos ? minutos + " min" : "—", "Duración de la salida", "cielo");

  // Lista de cambios, lo más reciente arriba
  $("cambios").hidden = cambios.length === 0;
  const uc = $("listaCambios"); uc.innerHTML = "";
  for (const c of cambios.slice().reverse().slice(0, 10)) {
    const li = document.createElement("li");
    const t = document.createElement("strong"); t.textContent = c.nino;
    const ahora = document.createElement("span");
    ahora.textContent = `Esta vez: ${c.ahora.nombre}${c.ahora.parentesco ? " (" + c.ahora.parentesco.toLowerCase() + ")" : ""} · ${horaCorta(c.ahora.hora)}`;
    const antes = document.createElement("span"); antes.className = "antes";
    antes.textContent = `La vez anterior: ${c.antes.nombre}${c.antes.parentesco ? " (" + c.antes.parentesco.toLowerCase() + ")" : ""} · ${horaCorta(c.antes.hora)}`;
    li.append(t, ahora, antes); uc.append(li);
  }

  // Bitácora: lo más reciente arriba
  const ul = $("bitacora"); ul.innerHTML = "";
  if (!todasL.length) {
    const li = document.createElement("li"); li.className = "vacio";
    li.textContent = "Aquí aparecerá cada retiro: quién, a qué hora y si fue autorizado.";
    ul.append(li);
  }
  for (const l of todasL.slice().reverse().slice(0, 200)) {
    const li = document.createElement("li");
    const p = l.personaId && personas.get(l.personaId);
    const av = document.createElement(p ? "img" : "span"); av.className = "avatar " + (CLASE[l.resultado] || "");
    if (p) { av.src = fotos.get(p.id); av.alt = ""; } else av.textContent = l.resultado === "ERROR_LECTURA" ? "!" : "?";

    const cuerpo = document.createElement("div"); cuerpo.className = "cuerpo";
    const nom = document.createElement("strong");
    nom.textContent = l.nombre || (l.resultado === "ERROR_LECTURA" ? "Chip NFC no legible" : "Tarjeta desconocida");
    const det = document.createElement("span"); det.className = "det";
    const partes = [];
    const parentesco = l.parentesco || (p && p.parentesco), ninos = l.ninos || (p && p.ninos);
    if (parentesco) partes.push(parentesco);
    if (ninos) partes.push("Retira: " + ninos);
    if (!partes.length && l.resultado === "DESCONOCIDA") partes.push("No está registrada en este colegio");
    if (!partes.length && l.resultado === "ERROR_LECTURA") partes.push("Probablemente bancaria o de transporte");
    det.textContent = partes.join(" · ");
    const tags = document.createElement("span"); tags.className = "tags";
    if (l.ms != null) tags.append(Object.assign(document.createElement("i"), { textContent: segundos(l.ms) }));
    if (l._cambio) tags.append(Object.assign(document.createElement("i"), { className: "cambio", textContent: "adulto distinto a la vez anterior" }));
    if (!l.enLinea) tags.append(Object.assign(document.createElement("i"), { textContent: "sin internet" }));
    if (l.simulada) tags.append(Object.assign(document.createElement("i"), { textContent: "simulada" }));
    cuerpo.append(nom, det, tags);

    const lado = document.createElement("div"); lado.className = "lado";
    const est = document.createElement("span"); est.className = "estado " + (CLASE[l.resultado] || "");
    est.textContent = ETIQUETA[l.resultado] || l.resultado;
    const hora = document.createElement("time"); hora.textContent = horaCorta(l.hora);
    lado.append(est, hora);

    li.append(av, cuerpo, lado);
    ul.append(li);
  }

  // Técnico (solo tarjetas reales)
  const msR = reales.filter((l) => l.ms != null).map((l) => l.ms).sort((a, b) => a - b);
  const tec = $("statsTec"); tec.innerHTML = "";
  tile(tec, msR.length, "Lecturas reales");
  tile(tec, percentil(msR, 0.5) + " ms", "Mediana");
  tile(tec, percentil(msR, 0.95) + " ms", "p95");
  tile(tec, (msR.at(-1) || 0) + " ms", "Máximo");
  tile(tec, reales.filter((l) => l.resultado === "ERROR_LECTURA").length, "No legibles");
  tile(tec, todasL.length - reales.length, "Simuladas");
  tile(tec, sinRed, "Sin internet");
  tile(tec, new Set(autorizados.map((l) => l.personaId || l.nombre)).size, "Adultos distintos");
}
$("btnCsv").onclick = async () => {
  const ls = await todas("lecturas");
  const esc = (v) => `"${String(v).replaceAll('"', '""')}"`;
  const filas = [["hora", "resultado", "ms", "en_linea", "nombre", "parentesco", "ninos", "serie", "simulada"].join(",")]
    .concat(ls.map((l) => [l.hora, l.resultado, l.ms ?? "", l.enLinea, l.nombre, l.parentesco || "", l.ninos || "", l.serie, !!l.simulada].map(esc).join(",")));
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([filas.join("\n")], { type: "text/csv" }));
  a.download = `lecturas-nfc-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
};
$("btnBorrarLog").onclick = async () => {
  if (!confirm("¿Borrar toda la bitácora?")) return;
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
