// PequePass · demostración de los cuatro paneles con datos de ejemplo.
// Todo vive en este navegador (localStorage). No hay servidor ni datos reales.
// Las pestañas comparten el estado: lo que pasa en Portería llega a Maestras, etc.
"use strict";

// Compatibilidad con navegadores de TV antiguos.
if (!Array.prototype.at) Array.prototype.at = function (i) { i = Math.trunc(i) || 0; if (i < 0) i += this.length; return this[i]; };
if (!Array.prototype.flat) Array.prototype.flat = function (d = 1) { return d < 1 ? this.slice() : this.reduce((acc, x) => acc.concat(Array.isArray(x) ? x.flat(d - 1) : x), []); };
if (!Element.prototype.replaceChildren) Element.prototype.replaceChildren = function (...n) { this.textContent = ""; this.append(...n); };

// ---------- Utilidades ----------
const $ = (s, r = document) => r.querySelector(s);
function h(tag, props, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props || {})) {
    if (v == null || v === false) continue;
    if (k === "class") el.className = v;
    else if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
    else el.setAttribute(k, v === true ? "" : v);
  }
  for (const k of kids.flat(Infinity)) {
    if (k == null || k === false) continue;
    el.append(k.nodeType ? k : document.createTextNode(String(k)));
  }
  return el;
}
const hora = (ms) => new Date(ms).toLocaleTimeString("es-VE", { hour: "numeric", minute: "2-digit" });
function hace(ms) {
  const s = Math.max(0, Math.round((Date.now() - ms) / 1000));
  if (s < 60) return "hace un momento";
  const m = Math.round(s / 60);
  if (m >= 1440) { const d = Math.round(m / 1440); return d === 1 ? "hace 1 día" : `hace ${d} días`; }
  if (m >= 90) return `hace ${Math.round(m / 60)} h`;
  return m === 1 ? "hace 1 min" : `hace ${m} min`;
}
function toast(msg) {
  const t = $("#toast"); t.textContent = msg; t.hidden = false;
  clearTimeout(toast.t); toast.t = setTimeout(() => (t.hidden = true), 2600);
}

// ---------- Retratos ilustrados (no son fotos reales) ----------
const LOOKS = [
  { bg: "#FFE3DC", piel: "#E2A784", pelo: "#3B2A22", ropa: "#FF8A73", largo: true },
  { bg: "#DDEEFB", piel: "#C98E6B", pelo: "#231A16", ropa: "#6FB7E9", largo: false },
  { bg: "#E7F6EF", piel: "#F0C7A5", pelo: "#D9D4CE", ropa: "#5CC8A8", largo: false, lentes: true },
  { bg: "#EFE8FD", piel: "#8D5A3E", pelo: "#1E1512", ropa: "#B49CF2", largo: true },
  { bg: "#FFF3D6", piel: "#EDB98F", pelo: "#7A4A2A", ropa: "#FFC857", largo: true },
  { bg: "#E3ECF5", piel: "#D19A74", pelo: "#2E2420", ropa: "#1F2A44", largo: false },
  { bg: "#F2EDE6", piel: "#B97E5A", pelo: "#2A201B", ropa: "#8B8796", largo: false },
  { bg: "#FDE6EE", piel: "#F3CDB0", pelo: "#A0522D", ropa: "#F49AB2", largo: true },
];
function retrato(look) {
  const L = LOOKS[(Math.abs(parseInt(look, 10)) || 0) % LOOKS.length];
  const pelo = L.largo
    ? `<path d="M30 52c0-22 12-32 30-32s30 10 30 32v34H78V56c-4 4-10 6-18 6s-14-2-18-6v30H30z" fill="${L.pelo}"/>`
    : `<path d="M34 50c0-18 11-28 26-28s26 10 26 28c-6-6-14-9-26-9s-20 3-26 9z" fill="${L.pelo}"/>`;
  const lentes = L.lentes
    ? `<g fill="none" stroke="#1F2A44" stroke-width="2.4"><circle cx="50" cy="56" r="7"/><circle cx="70" cy="56" r="7"/><path d="M57 56h6"/></g>` : "";
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 140">
    <rect width="120" height="140" fill="${L.bg}"/>
    ${L.largo ? pelo : ""}
    <path d="M18 140c2-26 20-40 42-40s40 14 42 40z" fill="${L.ropa}"/>
    <rect x="52" y="80" width="16" height="20" rx="6" fill="${L.piel}"/>
    <ellipse cx="60" cy="58" rx="24" ry="27" fill="${L.piel}"/>
    ${L.largo ? `<path d="M36 50c2-14 12-22 24-22s22 8 24 22c-8-4-16-10-24-12-6 6-14 10-24 12z" fill="${L.pelo}"/>` : pelo}
    ${lentes}
  </svg>`;
  return "data:image/svg+xml," + encodeURIComponent(svg);
}

// ---------- Datos de ejemplo ----------
const CLAVE = "pequepass-demo-v2";
const PRECIO_TARJETA = 8; // US$ por tarjeta adicional (las de los titulares van incluidas en el plan)
function semilla() {
  const ahora = Date.now();
  return {
    salones: [
      { id: "MA", nombre: "Maternal A", maestra: "Carolina Díaz", color: "coral" },
      { id: "KB", nombre: "Kínder B", maestra: "Luisa Martínez", color: "cielo" },
    ],
    ninos: [
      { id: "n1", nombre: "Sofía Pérez", salon: "MA", familia: "f1" },
      { id: "n2", nombre: "Diego Pérez", salon: "KB", familia: "f1" },
      { id: "n3", nombre: "Valentina Rojas", salon: "MA", familia: "f2" },
      { id: "n4", nombre: "Mateo González", salon: "KB", familia: "f3" },
      { id: "n5", nombre: "Lucía Herrera", salon: "MA", familia: "f4" },
    ],
    adultos: [
      { id: "a1", nombre: "María Fernanda Pérez", parentesco: "Madre", titular: true, familia: "f1", ninos: ["n1", "n2"], vehiculo: "Corolla gris", placa: "AB123CD", tarjeta: "TJ-0101", estado: "ACTIVO", look: 0 },
      { id: "a2", nombre: "Carlos Pérez", parentesco: "Padre", titular: true, familia: "f1", ninos: ["n1", "n2"], vehiculo: "Hilux blanca", placa: "AC456EF", tarjeta: "TJ-0102", estado: "ACTIVO", look: 1 },
      { id: "a3", nombre: "José Rodríguez", parentesco: "Abuelo", titular: false, familia: "f1", ninos: ["n1", "n2"], vehiculo: "Aveo azul", placa: "AA789GH", tarjeta: "TJ-0103", estado: "ACTIVO", aprobaciones: ["a1", "a2"], look: 2 },
      { id: "a4", nombre: "Rosa Méndez", parentesco: "Niñera", titular: false, familia: "f1", ninos: ["n1"], vehiculo: "A pie", placa: "", tarjeta: null, estado: "PENDIENTE", aprobaciones: ["a2"], look: 3 },
      { id: "a5", nombre: "Ana Rojas", parentesco: "Madre", titular: true, familia: "f2", ninos: ["n3"], vehiculo: "Spark rojo", placa: "AD321JK", tarjeta: "TJ-0104", estado: "ACTIVO", look: 4 },
      { id: "a6", nombre: "Luis González", parentesco: "Padre", titular: true, familia: "f3", ninos: ["n4"], vehiculo: "Fortuner negra", placa: "AE654LM", tarjeta: "TJ-0105", estado: "ACTIVO", look: 5 },
      { id: "a7", nombre: "Pedro Salas", parentesco: "Chofer", titular: false, familia: "f2", ninos: ["n3"], vehiculo: "Corolla negro", placa: "AF987NP", tarjeta: "TJ-0106", estado: "REVOCADO", revocadoPor: "a5", look: 6 },
      { id: "a8", nombre: "Gabriela Herrera", parentesco: "Madre", titular: true, familia: "f4", ninos: ["n5"], vehiculo: "Tucson plata", placa: "AG147QR", tarjeta: "TJ-0107", estado: "ACTIVO", look: 7 },
      { id: "a9", nombre: "Elena Castillo", parentesco: "Tía", titular: false, familia: "f4", ninos: ["n5"], vehiculo: "Sentra blanco", placa: "AH258ST", tarjeta: null, estado: "ACTIVO", aprobaciones: ["a8"], solicitud: ahora - 2 * 86400000, look: 1 },
    ],
    pool: ["TJ-0108", "TJ-0109", "TJ-0110", "TJ-0111", "TJ-0112"],
    cobros: [
      { id: "c1", adulto: "a3", tarjeta: "TJ-0103", monto: PRECIO_TARJETA, hora: ahora - 6 * 86400000 },
    ],
    eventos: [
      { id: "e1", adulto: "a6", nino: "n4", metodo: "Tarjeta", hora: ahora - 14 * 60000, estado: "ENTREGADO", entregado: ahora - 12 * 60000, entregadoPor: "Maestra Luisa Martínez", avisados: ["a6"] },
    ],
  };
}
let S = cargar();
function cargar() {
  try { const x = JSON.parse(localStorage.getItem(CLAVE)); if (x && x.adultos) return x; } catch {}
  return semilla();
}

// ---------- Sincronización entre aparatos ----------
// Sin ?sala= la demo vive solo en este navegador. Con ?sala=CODIGO, todos los
// aparatos de esa sala comparten los datos a través del servidor.
const PARAMS = new URLSearchParams(location.search);
const SALA = (PARAMS.get("sala") || "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 8) || null;
const TV = PARAMS.has("tv") ? (PARAMS.get("tv") || "todos").toUpperCase() : null;
let version = 0, conexion = SALA ? "conectando" : "local", repintarPendiente = false;
let panelConectar = false;
const ORIGEN = location.origin;

// Todo cambio pasa por aquí. fn modifica S buscando por id, así se puede
// volver a aplicar sobre datos más nuevos si otro aparato escribió antes.
function cambiar(fn) {
  fn();
  detectarAnuncios();
  if (!SALA) { localStorage.setItem(CLAVE, JSON.stringify(S)); return pintar(); }
  pintar();
  enviar(fn, 0);
}
let inst = null, tuveDatos = false, sembrando = false;
async function enviar(fn, intento) {
  try {
    const r = await fetch(`/api/salas/${SALA}`, { method: "PUT", headers: { "content-type": "application/json" }, body: JSON.stringify({ inst, base: version, state: S }) });
    const d = await r.json();
    if (r.status === 409 && intento < 4) { inst = d.inst; S = estadoValido(d.state) ? d.state : semilla(); version = d.version; fn(); detectarAnuncios(); pintar(); return enviar(fn, intento + 1); }
    if (r.ok) { inst = d.inst; version = Math.max(version, d.version); tuveDatos = true; sembrando = false; marcarConectado(); }
  } catch { conexion = "caida"; pintarConexion(); toast("Sin conexión con la sala; reintentando…"); }
}
// Llega una foto de la sala (por la conexión en vivo o por la consulta de respaldo).
function recibir(d) {
  if (d.inst !== inst) { inst = d.inst; version = 0; } // sala nueva o servidor reiniciado
  if (!d.state) { if (!sembrando) { sembrando = true; cambiar(() => { if (!tuveDatos) S = semilla(); }); } return; } // sala vacía: la llena este aparato
  if (d.version <= version) return;
  if (!estadoValido(d.state)) return; // datos de sala con forma inesperada: se ignoran
  version = d.version; S = d.state; tuveDatos = true; sembrando = false;
  detectarAnuncios();
  repintarSeguro();
}
function estadoValido(x) {
  const listas = ["salones", "ninos", "adultos", "eventos", "pool"];
  return x && typeof x === "object" && listas.every((k) => Array.isArray(x[k])) &&
    x.salones.every((o) => o && typeof o.id === "string") && x.adultos.every((o) => o && typeof o.id === "string" && typeof o.nombre === "string") &&
    x.ninos.every((o) => o && typeof o.id === "string" && typeof o.nombre === "string");
}
function marcarConectado() { if (conexion !== "ok") { conexion = "ok"; pintarConexion(); } }
function conectarSala() {
  if ("EventSource" in window) {
    const es = new EventSource(`/api/salas/${SALA}/eventos`);
    es.onopen = marcarConectado;
    es.onmessage = (ev) => { marcarConectado(); recibir(JSON.parse(ev.data)); };
  }
  // Respaldo: algunos navegadores de TV o redes cortan la conexión en vivo.
  const consultar = async () => {
    try { const r = await fetch(`/api/salas/${SALA}`, { cache: "no-store" }); if (r.ok) { marcarConectado(); recibir(await r.json()); } }
    catch { conexion = "caida"; pintarConexion(); }
  };
  consultar();
  setInterval(consultar, 3000);
}
// No borrar lo que alguien está escribiendo en un formulario.
function repintarSeguro() {
  const f = document.activeElement;
  if (f && $("#vista").contains(f) && /INPUT|SELECT|TEXTAREA/.test(f.tagName)) { repintarPendiente = true; return; }
  pintar();
}
document.addEventListener("focusout", () => { if (repintarPendiente) { repintarPendiente = false; setTimeout(pintar, 50); } });
addEventListener("storage", (e) => { if (!SALA && e.key === CLAVE) { S = cargar(); pintar(); } });

const adulto = (id) => S.adultos.find((a) => a.id === id);
const nino = (id) => S.ninos.find((n) => n.id === id);
const salon = (id) => S.salones.find((s) => s.id === id);
const titulares = (fam) => S.adultos.filter((a) => a.familia === fam && a.titular);
const hijosDe = (fam) => S.ninos.filter((n) => n.familia === fam);
const eventoAbierto = (ninoId) => S.eventos.find((e) => e.nino === ninoId && e.estado === "ANUNCIADO");
const entregaHoy = (ninoId) => S.eventos.filter((e) => e.nino === ninoId && e.estado === "ENTREGADO").at(-1);
const nombreCorto = (a) => a.nombre.split(" ")[0];
// Pantallas a la vista de otros (TV, anuncio en voz): solo nombre e inicial del apellido.
const nombrePublico = (n) => { const [nom, ap] = n.nombre.split(" "); return ap ? `${nom} ${ap[0]}.` : nom; };

// ---------- QR rotativo (TOTP de 30 s, como en el diseño de la Fase 1) ----------
// Cada titular tiene su propio secreto (en la demo, derivado de su id).
async function codigoTotp(paso, personaId) {
  const secreto = new TextEncoder().encode("pequepass-demo-" + personaId);
  const key = await crypto.subtle.importKey("raw", secreto, { name: "HMAC", hash: "SHA-1" }, false, ["sign"]);
  const buf = new ArrayBuffer(8); new DataView(buf).setUint32(4, paso);
  const mac = new Uint8Array(await crypto.subtle.sign("HMAC", key, buf));
  const o = mac[19] & 15;
  const n = ((mac[o] & 127) << 24 | mac[o + 1] << 16 | mac[o + 2] << 8 | mac[o + 3]) % 1e6;
  return String(n).padStart(6, "0");
}
const pasoActual = () => Math.floor(Date.now() / 30000);
async function qrVigente() { return `pq1.${YO}.${await codigoTotp(pasoActual(), YO)}`; }
const usados = new Set(); // un código vale una sola vez en esta portería
async function verificarQr(texto) {
  const [pre, id, cod] = String(texto).split(".");
  if (pre !== "pq1" || !adulto(id)) return null;
  for (const d of [0, -1, 1]) if (await codigoTotp(pasoActual() + d, id) === cod) return id;
  return null;
}
// Código escrito a mano (6 dígitos): se prueba contra el código vigente de cada titular.
async function verificarCodigo(cod) {
  const encontrados = [];
  for (const a of S.adultos.filter((x) => x.titular))
    for (const d of [0, -1, 1]) if (await codigoTotp(pasoActual() + d, a.id) === cod) { encontrados.push(a.id); break; }
  return encontrados;
}
function svgQr(texto) {
  const q = qrcode(0, "M"); q.addData(texto); q.make();
  const n = q.getModuleCount(); let p = "";
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) p += `M${c} ${r}h1v1h-1z`;
  const el = document.createElement("div");
  el.innerHTML = `<svg viewBox="-2 -2 ${n + 4} ${n + 4}" shape-rendering="crispEdges"><rect x="-2" y="-2" width="${n + 4}" height="${n + 4}" fill="#fff"/><path d="${p}" fill="#1F2A44"/></svg>`;
  return el.firstChild;
}

// ---------- Piezas visuales comunes ----------
const foto = (a, clase = "avatar") => h("img", { class: clase, src: retrato(a.look), alt: "" });
const ESTADO = {
  ACTIVO: ["Autorizado", "ok"], PENDIENTE: ["Falta una aprobación", "sol"], REVOCADO: ["Revocado", "alerta"],
};
const chipEstado = (a) => h("span", { class: "chip " + ESTADO[a.estado][1] }, ESTADO[a.estado][0]);
const chipSalon = (n) => h("span", { class: "chip salon " + salon(n.salon).color }, salon(n.salon).nombre);
function rolTitulo(quien, texto) {
  return h("div", { class: "rol" }, h("span", { class: "quien" }, quien), h("p", {}, texto));
}

// ---------- PORTERÍA ----------
let simAbierto = true;

// Lector NFC real para la demostración. Chrome no puede leer una tarjeta bancaria
// (no es NDEF), pero sí avisa que acercaron un chip: eso basta para mostrar el recorrido.
// Cualquier chip cuenta como la tarjeta del adulto elegido en "fisicaComo".
let lectorDemo = null, lectorEstado = "apagado", fisicaComo = "a1", ultimoToque = 0;
async function activarLector() {
  if (!("NDEFReader" in window)) { lectorEstado = "sin-nfc"; return pintar(); }
  try {
    lectorDemo = new NDEFReader();
    await lectorDemo.scan();
    const alTocar = () => {
      if (Date.now() - ultimoToque < 1500) return; // una tarjeta apoyada dispara varias veces
      ultimoToque = Date.now();
      if (rol !== "porteria") { rol = "porteria"; history.replaceState(null, "", "#porteria"); }
      fisicaComo === "desconocida" ? simularLectura("desconocida") : simularLectura("tarjeta", fisicaComo);
    };
    lectorDemo.addEventListener("reading", alTocar);
    lectorDemo.addEventListener("readingerror", alTocar);
    lectorEstado = "activo";
  } catch (e) {
    lectorEstado = "error:" + e.message;
  }
  pintar();
}
function cajaLector() {
  const sel = h("select", { onchange: (e) => (fisicaComo = e.target.value) },
    S.adultos.map((a) => h("option", { value: a.id, selected: a.id === fisicaComo }, `${a.nombre} · ${ESTADO[a.estado][0].toLowerCase()}`)),
    h("option", { value: "desconocida", selected: fisicaComo === "desconocida" }, "Tarjeta desconocida"));
  const caja = h("div", { class: "tarjeta lector" },
    h("div", { class: "lector-cab" }, h("strong", {}, "Tarjeta física"),
      h("span", { class: "chip " + (lectorEstado === "activo" ? "ok" : "neutro") }, lectorEstado === "activo" ? "Lector activo" : "Lector apagado")),
    h("label", {}, "Al acercar cualquier tarjeta, mostrar a", sel));
  if (lectorEstado === "activo") caja.append(h("p", { class: "nota" }, "Acerque una tarjeta a la parte de atrás del teléfono. Sirve hasta una bancaria: en la demostración cualquier chip cuenta."));
  else if (lectorEstado === "sin-nfc") caja.append(h("p", { class: "consejo" }, "Este navegador no tiene NFC. Use Chrome en Android con NFC encendido."));
  else {
    if (lectorEstado.startsWith("error:")) caja.append(h("p", { class: "consejo" }, "No se pudo activar el NFC: " + lectorEstado.slice(6)));
    caja.append(h("button", { class: "ancho", onclick: activarLector }, "Activar lector NFC"));
  }
  return caja;
}

// Lee el QR del teléfono del padre con la cámara (BarcodeDetector de Chrome Android).
async function escanearQr() {
  if (!("BarcodeDetector" in window)) return toast("Este navegador no puede leer QR con la cámara. Use Chrome en Android.");
  let stream;
  try { stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } }); }
  catch { return toast("No se pudo abrir la cámara"); }
  const det = new BarcodeDetector({ formats: ["qr_code"] });
  const video = h("video", { playsinline: true, muted: true, autoplay: true });
  video.srcObject = stream;
  let activo = true;
  const cerrar = () => { activo = false; stream.getTracks().forEach((t) => t.stop()); capa.remove(); };
  const capa = h("div", { class: "camara" },
    h("div", { class: "visor" }, video, h("span", { class: "marco" })),
    h("p", {}, "Apunte al QR del padre"),
    h("button", { class: "secundario", onclick: cerrar }, "Cancelar"));
  document.body.append(capa);
  const buscar = async () => {
    if (!activo) return;
    try {
      const r = await det.detect(video);
      if (r.length) { const texto = r[0].rawValue; cerrar(); if (navigator.vibrate) navigator.vibrate(40); return simularLectura("qr", texto); }
    } catch {}
    setTimeout(buscar, 200);
  };
  video.addEventListener("loadeddata", buscar, { once: true });
}
let G = null; // lectura en pantalla: { adultoId, resultado, metodo, sel: Set }
async function simularLectura(tipo, id) {
  if (tipo === "desconocida") { G = { resultado: "DESCONOCIDA", metodo: "Tarjeta" }; return pintar(); }
  let adultoId = id, metodo = "Tarjeta";
  if (tipo === "qr") {
    metodo = "QR del padre";
    const texto = id || await qrVigente();
    adultoId = await verificarQr(texto);
    if (adultoId && id) { const k = texto.split(".").slice(1).join("."); if (usados.has(k)) { G = { resultado: "QR_USADO", metodo }; return pintar(); } usados.add(k); }
  }
  if (tipo === "codigo") {
    metodo = "Código del padre";
    const cod = String(id || "").replace(/\D/g, "");
    if (cod.length !== 6) { G = { resultado: "QR_INVALIDO", metodo }; return pintar(); }
    const ids = await verificarCodigo(cod);
    if (ids.length > 1) { G = { resultado: "QR_AMBIGUO", metodo }; return pintar(); }
    adultoId = ids[0] || null;
    if (adultoId) { const k = adultoId + "." + cod; if (usados.has(k)) { G = { resultado: "QR_USADO", metodo }; return pintar(); } usados.add(k); }
  }
  const a = adultoId && adulto(adultoId);
  if (!a) { G = { resultado: "QR_INVALIDO", metodo }; return pintar(); }
  const resultado = a.estado === "ACTIVO" ? "VERDE" : a.estado;
  const sel = new Set(a.ninos.filter((n) => !eventoAbierto(n) && !entregaHoy(n)));
  G = { adultoId, resultado, metodo, sel };
  if (navigator.vibrate) navigator.vibrate(resultado === "VERDE" ? 60 : [60, 50, 60]);
  pintar();
}
function avisarSalon() {
  const adultoId = G.adultoId, metodo = G.metodo, ninos = [...G.sel], t = Date.now();
  G.sel = new Set();
  cambiar(() => {
    for (const n of ninos) {
      if (eventoAbierto(n)) continue;
      S.eventos.push({ id: `e${t}${n}`, adulto: adultoId, nino: n, metodo, hora: t, estado: "ANUNCIADO" });
    }
  });
  toast(`Aviso enviado: ${ninos.map((n) => nombreCorto(nino(n))).join(" y ")}`);
}
function marcarEntregado(eventoId, por) {
  const t = Date.now();
  cambiar(() => {
    const e = S.eventos.find((x) => x.id === eventoId);
    if (e && e.estado === "ANUNCIADO" && !e.objetado) {
      e.estado = "ENTREGADO"; e.entregado = t; e.entregadoPor = por;
      e.avisados = titulares(nino(e.nino).familia).map((x) => x.id); // los dos padres reciben el aviso
    }
  });
}
const nombresAvisados = (e) => (e.avisados || []).map((id) => adulto(id)).filter(Boolean).map(nombreCorto).join(" y ");
const conAdulto = (id, fn) => () => cambiar(() => { const x = adulto(id); if (x) fn(x); });
const botonesVolver = () => h("div", { class: "acciones" },
  h("button", { class: "secundario", onclick: () => { G = null; pintar(); } }, "Siguiente carro"),
  h("button", { class: "secundario", onclick: escanearQr }, "Escanear QR"));
function formularioCodigo() {
  const entrada = h("input", { name: "codigo", inputmode: "numeric", autocomplete: "off", maxlength: "7", placeholder: "123 456", "aria-label": "Código de 6 dígitos" });
  const f = h("form", { class: "codigo-manual" },
    h("label", {}, "¿La cámara no lee el QR? Escriba el código que aparece debajo"),
    h("div", { class: "codigo-fila" }, entrada, h("button", {}, "Verificar")));
  f.addEventListener("submit", (e) => { e.preventDefault(); entrada.blur(); simularLectura("codigo", entrada.value); });
  return f;
}
// ---------- Entrega sin tarjeta: la maestra reconoce al adulto ----------
// Queda registrada con motivo y quién la hizo, y los dos padres pueden detenerla desde su teléfono.
const MOTIVOS = ["Olvidó la tarjeta", "Sin teléfono o sin batería", "Tarjeta dañada", "Otro motivo"];
const normal = (t) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
function buscarNinos(q) {
  q = normal(q.trim());
  if (q.length < 3) return []; // sin lista completa: hay que saber el nombre
  return S.ninos.filter((n) => { const t = normal(n.nombre); return t.startsWith(q) || t.split(" ").some((p) => p.startsWith(q)); }).slice(0, 3);
}
function vistaManual(cont) {
  cont.append(h("div", { class: "banner sol" }, "Entrega sin tarjeta"),
    h("p", { class: "consejo" }, "Solo si usted reconoce al adulto. Queda registrada con su nombre, y les avisamos a los dos padres, que pueden detenerla desde su teléfono."));
  const n = G.ninoId && nino(G.ninoId);
  if (!n) {
    const res = h("div", { class: "ninos-retiro" });
    const entrada = h("input", { name: "buscar-nino", autocomplete: "off", placeholder: "Escriba el nombre del niño", "aria-label": "Nombre del niño", value: G.busca || "" });
    const mostrar = () => {
      const hallados = buscarNinos(entrada.value);
      res.replaceChildren(...(hallados.length ? hallados.map((x) => {
        const ocupado = eventoAbierto(x.id) ? "Ya avisado" : entregaHoy(x.id) ? "Ya salió" : null;
        return h("button", { class: "nino-opcion" + (ocupado ? " inactivo" : ""), disabled: !!ocupado, onclick: () => { G.ninoId = x.id; pintar(); } },
          h("span", { class: "nino-txt" }, h("strong", {}, x.nombre), chipSalon(x)), ocupado ? h("span", { class: "chip neutro" }, ocupado) : null);
      }) : [h("p", { class: "vacio" }, entrada.value.trim().length < 3 ? "Escriba al menos 3 letras." : "Ningún niño con ese nombre.")]));
    };
    entrada.addEventListener("input", () => { G.busca = entrada.value; mostrar(); });
    mostrar();
    cont.append(h("h3", { class: "subtitulo" }, "¿A quién viene a buscar?"), h("div", { class: "codigo-manual buscar" }, entrada), res);
  } else {
    cont.append(h("div", { class: "fila-evento" }, h("span", { class: "avatar inicial " + salon(n.salon).color }, n.nombre[0]),
      h("div", { class: "txt" }, h("strong", {}, n.nombre), h("span", {}, salon(n.salon).nombre)),
      h("button", { class: "mini", onclick: () => { G.ninoId = null; G.adultoId = null; G.motivo = null; pintar(); } }, "Cambiar")));
    cont.append(h("h3", { class: "subtitulo" }, "¿Quién vino? Compare la cara con la foto"));
    const opciones = h("div", { class: "botones-sim" });
    for (const a of S.adultos.filter((x) => x.ninos.includes(n.id))) {
      const ok = a.estado === "ACTIVO";
      opciones.append(h("button", { class: "sim" + (G.adultoId === a.id ? " elegido" : ""), disabled: !ok, onclick: () => { G.adultoId = a.id; pintar(); } },
        foto(a), h("span", {}, `${a.nombre.split(" ").slice(0, 2).join(" ")} · ${a.parentesco.toLowerCase()}`), chipEstado(a)));
    }
    cont.append(opciones,
      h("button", { class: "secundario peligro-borde", onclick: rechazarManual }, "Es otra persona: no está en la lista"));
    if (G.adultoId) {
      cont.append(h("h3", { class: "subtitulo" }, "¿Por qué no trae tarjeta?"),
        h("div", { class: "selector motivos" }, MOTIVOS.map((m) => h("button", { class: G.motivo === m ? "activa" : "", onclick: () => { G.motivo = m; pintar(); } }, m))),
        h("button", { class: "grande", disabled: !G.motivo, onclick: confirmarManual }, "Avisar al salón"));
    }
  }
  cont.append(h("div", { class: "acciones" }, h("button", { class: "secundario", onclick: () => { G = null; pintar(); } }, "Cancelar")));
}
function confirmarManual() {
  const { ninoId, adultoId, motivo } = G, t = Date.now();
  if (eventoAbierto(ninoId) || entregaHoy(ninoId)) { G = null; pintar(); return toast("Ese niño ya fue avisado o ya salió."); }
  G = null;
  cambiar(() => {
    if (S.eventos.some((e) => e.nino === ninoId && e.estado === "ANUNCIADO")) return;
    S.eventos.push({ id: `e${t}${ninoId}`, adulto: adultoId, nino: ninoId, metodo: "Sin tarjeta", manual: true, motivo, reconocidoPor: "Maestra de la cola", hora: t, estado: "ANUNCIADO" });
  });
  toast(`Aviso enviado: ${nombreCorto(nino(ninoId))}. Sus padres lo reciben y pueden detenerlo.`);
}
function rechazarManual() {
  const ninoId = G.ninoId, t = Date.now();
  G = { resultado: "MANUAL_NO", ninoId };
  cambiar(() => { S.eventos.push({ id: `e${t}${ninoId}`, adulto: null, nino: ninoId, metodo: "Sin tarjeta", manual: true, reconocidoPor: "Maestra de la cola", hora: t, estado: "RECHAZADO" }); });
}
function detenerEntrega(e) {
  const n = nino(e.nino);
  if (!confirm(`¿Detener la entrega de ${nombreCorto(n)}? El colegio no la entregará y llamará a Dirección.`)) return;
  const id = e.id, yo = YO;
  cambiar(() => { const x = S.eventos.find((y) => y.id === id); if (x && x.estado === "ANUNCIADO") x.objetado = yo; });
  toast("Entrega detenida. Avisamos al colegio.");
}
function cancelarAviso(e) {
  const id = e.id;
  cambiar(() => { const x = S.eventos.find((y) => y.id === id); if (x && x.estado === "ANUNCIADO") { x.estado = "DETENIDO"; x.detenido = Date.now(); } });
  toast("Aviso cancelado. El niño sigue en el salón.");
}
function vistaPorteria() {
  const cont = h("div", {});
  cont.append(rolTitulo("Lo que ve la maestra de la cola", "Acerca la tarjeta al teléfono y en un segundo ve la cara del adulto, su carro y a quién puede llevarse."));
  cont.append(h("div", { class: "estado-red" }, h("span", { class: "punto" }), "En línea · lista actualizada ", hora(Date.now())));
  if (!G) cont.append(cajaLector());

  if (!G) {
    cont.append(h("div", { class: "espera" },
      h("div", { class: "ondas" }, h("span"), h("span"), h("span")),
      h("strong", {}, "Acerque la tarjeta"),
      h("p", {}, "¿Olvidó la tarjeta? Escanee el QR de su teléfono"),
      h("button", { class: "boton-qr", onclick: escanearQr }, h("span", { class: "ico-cam" }), "Escanear QR con la cámara"),
      formularioCodigo(),
      h("button", { class: "secundario sin-tarjeta", onclick: () => { G = { resultado: "MANUAL", busca: "" }; pintar(); } }, "Sin tarjeta ni teléfono: lo reconozco")));
  } else if (G.resultado === "MANUAL") {
    vistaManual(cont);
  } else if (G.resultado === "MANUAL_NO") {
    const n = nino(G.ninoId);
    cont.append(h("div", { class: "banner rojo" }, `No entregue a ${nombreCorto(n)}`),
      h("p", { class: "consejo" }, `Esa persona no está autorizada. Ya les avisamos a ${titulares(n.familia).map(nombreCorto).join(" y ")}. Llame a uno de los padres o pase el caso a Dirección.`), botonesVolver());
  } else if (G.resultado === "QR_INVALIDO") {
    cont.append(h("div", { class: "banner rojo" }, "Código vencido o no válido"),
      h("p", { class: "consejo" }, "Pídale al padre que abra de nuevo su pase: el código cambia cada 30 segundos."), botonesVolver());
  } else if (G.resultado === "QR_USADO") {
    cont.append(h("div", { class: "banner rojo" }, "Este código ya se usó"),
      h("p", { class: "consejo" }, "Puede ser una captura de pantalla reenviada. Pídale al padre el código nuevo de su teléfono o avise a Dirección."), botonesVolver());
  } else if (G.resultado === "QR_AMBIGUO") {
    cont.append(h("div", { class: "banner rojo" }, "Código repetido entre dos padres"),
      h("p", { class: "consejo" }, "Pasa muy rara vez. Espere al código siguiente (30 segundos) o escanee el QR con la cámara."), botonesVolver());
  } else if (G.resultado === "DESCONOCIDA") {
    cont.append(h("div", { class: "banner rojo" }, "Tarjeta desconocida"),
      h("p", { class: "consejo" }, "No está registrada en este colegio. No entregue al niño; avise a Dirección."), botonesVolver());
  } else {
    const a = adulto(G.adultoId);
    const [txt, cls] = { VERDE: ["Autorizado", "verde"], PENDIENTE: ["Todavía no autorizado", "rojo"], REVOCADO: ["Autorización revocada", "rojo"] }[G.resultado];
    cont.append(h("div", { class: "banner " + cls }, txt));
    cont.append(h("div", { class: "ficha " + cls },
      foto(a, "foto"),
      h("div", { class: "datos" },
        h("h2", {}, a.nombre),
        h("div", { class: "fila" }, h("span", { class: "chip lila" }, a.parentesco), h("span", { class: "chip neutro" }, G.metodo)),
        a.placa ? h("div", { class: "placa" }, h("small", {}, a.vehiculo), a.placa) : h("div", { class: "a-pie" }, a.vehiculo),
        h("p", { class: "nota-foto" }, "Compare la cara antes de entregar."))));
    if (G.resultado === "PENDIENTE")
      cont.append(h("p", { class: "consejo" }, "Solo aprobó un padre. Falta la firma del otro titular en Dirección."));
    if (G.resultado === "REVOCADO") {
      const quien = adulto(a.revocadoPor);
      cont.append(h("p", { class: "consejo" }, `La revocó ${quien ? quien.nombre : "un titular"}. No entregue al niño.`));
    }
    if (G.resultado === "VERDE") {
      const lista = h("div", { class: "ninos-retiro" });
      for (const nid of a.ninos) {
        const n = nino(nid), abierto = eventoAbierto(nid), ent = entregaHoy(nid);
        let estado = null;
        if (abierto) estado = h("span", { class: "chip sol" }, "Avisado · esperando a la maestra");
        else if (ent) estado = h("span", { class: "chip neutro" }, `Ya salió ${hora(ent.entregado)} con ${nombreCorto(adulto(ent.adulto))}`);
        const marcado = G.sel.has(nid);
        lista.append(h("label", { class: "nino-opcion" + (estado ? " inactivo" : "") + (marcado ? " marcado" : "") },
          h("input", { type: "checkbox", checked: marcado, disabled: !!estado, onchange: (e) => { e.target.checked ? G.sel.add(nid) : G.sel.delete(nid); pintar(); } }),
          h("span", { class: "check" }),
          h("span", { class: "nino-txt" }, h("strong", {}, n.nombre), chipSalon(n)),
          estado));
      }
      cont.append(h("h3", { class: "subtitulo" }, "¿A quién viene a buscar?"), lista,
        h("button", { class: "grande", disabled: G.sel.size === 0, onclick: avisarSalon },
          G.sel.size ? `Avisar al salón (${G.sel.size})` : "Avisar al salón"));
    }
    cont.append(h("div", { class: "acciones" },
      h("button", { class: "secundario", onclick: () => { G = null; pintar(); } }, "Siguiente carro"),
      h("button", { class: "secundario", onclick: escanearQr }, "Escanear QR")));
  }

  // Cola de espera
  const abiertos = S.eventos.filter((e) => e.estado === "ANUNCIADO");
  cont.append(h("h3", { class: "subtitulo" }, `En espera ahora (${abiertos.length})`));
  if (!abiertos.length) cont.append(h("p", { class: "vacio" }, "Nadie esperando en la cola."));
  for (const e of abiertos) {
    const a = adulto(e.adulto), n = nino(e.nino);
    cont.append(h("div", { class: "fila-evento" }, foto(a),
      h("div", { class: "txt" }, h("strong", {}, n.nombre), h("span", {}, `${a.nombre} · ${salon(n.salon).nombre}`)),
      h("div", { class: "lado" }, h("span", { class: "tiempo", "data-desde": e.hora }, hace(e.hora)),
        e.objetado ? h("span", { class: "chip alerta" }, `Detenida por ${nombreCorto(adulto(e.objetado))}`) :
        h("button", { class: "mini", onclick: () => { marcarEntregado(e.id, "Portería"); toast(`${nombreCorto(n)} salió con ${nombreCorto(a)}. Avisamos a sus padres.`); } }, "Entregado"))));
  }

  // Simulador
  const sim = h("details", { class: "simular", open: simAbierto, ontoggle: (e) => (simAbierto = e.target.open) },
    h("summary", {}, "Simular una lectura"),
    h("p", {}, "En la cola real, la maestra solo acerca la tarjeta. Aquí puedes probar cada caso:"));
  const botones = h("div", { class: "botones-sim" });
  for (const a of S.adultos) botones.append(h("button", { class: "sim", onclick: () => simularLectura("tarjeta", a.id) }, foto(a), h("span", {}, a.nombre.split(" ").slice(0, 2).join(" ")), chipEstado(a)));
  botones.append(h("button", { class: "sim", onclick: () => simularLectura("qr") }, h("span", { class: "avatar qr-ico" }, "QR"), h("span", {}, "QR de María Fernanda"), h("span", { class: "chip neutro" }, "olvidó la tarjeta")));
  botones.append(h("button", { class: "sim", onclick: () => simularLectura("desconocida") }, h("span", { class: "avatar qr-ico" }, "?"), h("span", {}, "Tarjeta desconocida"), h("span", { class: "chip alerta" }, "no registrada")));
  sim.append(botones);
  cont.append(sim);
  return cont;
}

// ---------- PADRES (sesión de María Fernanda, titular) ----------
let YO = "a1";
function vistaPadres() {
  const yo = adulto(YO), fam = yo.familia;
  const cont = h("div", {});
  cont.append(rolTitulo("Lo que ve el padre o la madre", "Desde su celular: su QR por si olvida la tarjeta, quién puede buscar a sus hijos y cómo va la salida de hoy."));

  cont.append(h("div", { class: "selector" }, titulares(fam).map((t) =>
    h("button", { class: t.id === YO ? "activa" : "", onclick: () => { YO = t.id; pintar(); } }, `Teléfono de ${nombreCorto(t)}`))));
  cont.append(h("div", { class: "saludo" }, foto(yo),
    h("div", {}, h("strong", {}, `Hola, ${nombreCorto(yo)}`), h("span", {}, hijosDe(fam).map((n) => nombreCorto(n)).join(" y ") + " · Kínder Los Girasoles"))));

  // Avisos: lo mismo que le llega como notificación al teléfono
  const misEventos = S.eventos.filter((e) => nino(e.nino) && nino(e.nino).familia === fam).sort((x, y) => (y.entregado || y.hora) - (x.entregado || x.hora)).slice(0, 4);
  if (misEventos.length) {
    const av = h("div", { class: "tarjeta avisos" }, h("div", { class: "lector-cab" }, h("strong", {}, "Avisos de hoy"), h("span", { class: "chip neutro" }, "les llega a los dos padres")));
    for (const e of misEventos) {
      const [tit, txt] = textoAviso(e);
      const alerta = e.estado === "RECHAZADO" || e.estado === "DETENIDO" || e.objetado;
      const puedeDetener = e.manual && e.estado === "ANUNCIADO" && !e.objetado;
      av.append(h("div", { class: "aviso " + (alerta ? "rojo" : e.estado === "ENTREGADO" ? "ok" : "sol") },
        h("span", { class: "aviso-ico" }, alerta ? "!" : e.estado === "ENTREGADO" ? "✓" : "🚗"),
        h("div", {}, h("strong", {}, tit), h("span", {}, txt),
          puedeDetener ? h("button", { class: "mini peligro", onclick: () => detenerEntrega(e) }, "No es correcto: detener") : null)));
    }
    cont.append(av);
  }

  // QR
  const qr = h("div", { class: "tarjeta qr" },
    h("div", { class: "qr-cab" }, h("strong", {}, "Mi pase de retiro"), h("span", { class: "chip ok" }, "Funciona sin datos")),
    h("div", { id: "qrCaja", class: "qr-caja" }),
    h("div", { class: "qr-codigo", id: "qrCodigo" }, "··· ···"),
    h("div", { class: "barra" }, h("i", { id: "qrBarra" })),
    h("p", {}, "¿Olvidó la tarjeta? Muestre este QR en la portería, o dícteles los 6 números si la cámara no lo lee. Cambia cada 30 segundos y vale una sola vez."));
  cont.append(qr);
  pintarQr();

  // Aprobaciones pendientes
  for (const a of S.adultos.filter((x) => x.familia === fam && x.estado === "PENDIENTE" && !(x.aprobaciones || []).includes(YO))) {
    const quien = adulto((a.aprobaciones || [])[0]);
    cont.append(h("div", { class: "tarjeta aviso-aprobar" },
      h("div", { class: "fila-evento" }, foto(a),
        h("div", { class: "txt" },
          h("strong", {}, `${quien ? nombreCorto(quien) : "El otro titular"} pidió autorizar a ${a.nombre}`),
          h("span", {}, `${a.parentesco} · para ${a.ninos.map((n) => nombreCorto(nino(n))).join(" y ")}. Falta tu aprobación.`))),
      h("div", { class: "acciones" },
        h("button", { onclick: () => { conAdulto(a.id, (x) => { x.aprobaciones = [...new Set([...(x.aprobaciones || []), YO])]; x.estado = "ACTIVO"; })(); toast(`${a.nombre} ya puede retirar`); } }, "Aprobar"),
        h("button", { class: "secundario", onclick: () => { const id = a.id; cambiar(() => { S.adultos = S.adultos.filter((x) => x.id !== id); }); toast("Solicitud rechazada"); } }, "Rechazar"))));
  }

  // Hoy
  cont.append(h("h3", { class: "subtitulo" }, "Hoy"));
  for (const n of hijosDe(fam)) {
    const ab = eventoAbierto(n.id), ent = entregaHoy(n.id);
    let txt, cls;
    if (ab && ab.objetado) { txt = "Entrega detenida: sigue en el kínder"; cls = "alerta"; }
    else if (ab) { txt = `${adulto(ab.adulto).nombre} llegó a buscarle${ab.manual ? " (sin tarjeta)" : ""} · ${hora(ab.hora)}`; cls = "sol"; }
    else if (ent) { txt = `Salió con ${adulto(ent.adulto).nombre} · ${hora(ent.entregado)}`; cls = "ok"; }
    else { txt = "Todavía en el salón"; cls = "neutro"; }
    cont.append(h("div", { class: "fila-evento" },
      h("span", { class: "avatar inicial " + salon(n.salon).color }, n.nombre[0]),
      h("div", { class: "txt" }, h("strong", {}, n.nombre), h("span", {}, txt)),
      chipSalon(n)));
  }

  // Autorizados
  cont.append(h("h3", { class: "subtitulo" }, "Quién puede buscar a mis hijos"));
  for (const a of S.adultos.filter((x) => x.familia === fam)) {
    const acciones = [];
    if (!a.titular && a.estado === "ACTIVO")
      acciones.push(h("button", { class: "mini peligro", onclick: () => { if (!confirm(`¿Revocar a ${a.nombre}? La portería lo bloquea de inmediato.`)) return; conAdulto(a.id, (x) => { x.estado = "REVOCADO"; x.revocadoPor = YO; })(); toast(`${a.nombre} ya no puede retirar`); } }, "Revocar"));
    cont.append(h("div", { class: "fila-evento" }, foto(a),
      h("div", { class: "txt" }, h("strong", {}, a.nombre + (a.id === YO ? " (tú)" : "")),
        h("span", {}, `${a.parentesco}${a.titular ? " · titular" : ""} · ${a.ninos.map((n) => nombreCorto(nino(n))).join(" y ")}`)),
      h("div", { class: "lado" }, chipEstado(a), acciones)));
  }
  cont.append(h("p", { class: "nota" }, "Cualquiera de los dos padres puede revocar solo. Para autorizar a alguien nuevo hacen falta los dos."));
  return cont;
}
function textoAviso(e) {
  const a = adulto(e.adulto), n = nino(e.nino), quien = a ? (a.id === YO ? "tú" : `${a.nombre} (${a.parentesco.toLowerCase()})`) : "un adulto";
  const objetor = e.objetado && adulto(e.objetado);
  if (e.estado === "RECHAZADO")
    return [`Alguien sin autorización vino por ${n.nombre}`, `A las ${hora(e.hora)}, la maestra de la cola no lo entregó. Si sabe quién es, llame al colegio.`];
  if (e.estado === "DETENIDO" || objetor)
    return [`Entrega de ${n.nombre} detenida`, `${objetor ? (objetor.id === YO ? "Tú no la reconociste" : `${objetor.nombre} no la reconoció`) : "El colegio la canceló"}. ${nombreCorto(n)} sigue en el kínder.`];
  if (e.estado === "ENTREGADO")
    return [`${n.nombre} ya salió del kínder`, `Se fue con ${quien} · ${hora(e.entregado)}${e.manual ? " · sin tarjeta" : ""}${e.entregadoPor ? ` · lo entregó ${e.entregadoPor}` : ""}`];
  if (e.manual)
    return [`Vinieron a buscar a ${n.nombre}, sin tarjeta`, `A las ${hora(e.hora)}, la maestra de la cola reconoció a ${quien} (${(e.motivo || "sin motivo").toLowerCase()}). Si no es correcto, deténgala.`];
  return [`Vinieron a buscar a ${n.nombre}`, `${a ? (a.id === YO ? "Llegaste" : `Llegó ${a.nombre} (${a.parentesco.toLowerCase()})`) : "Llegó un adulto"} · ${hora(e.hora)} · ${e.metodo}`];
}
let qrPaso = -1;
async function pintarQr() {
  const caja = $("#qrCaja"); if (!caja) return;
  const paso = pasoActual();
  const restante = 30 - (Date.now() / 1000) % 30;
  const barra = $("#qrBarra"); if (barra) barra.style.width = (restante / 30 * 100) + "%";
  if (paso === qrPaso && caja.firstChild) return;
  qrPaso = paso;
  const texto = await qrVigente();
  caja.replaceChildren(svgQr(texto));
  const cod = texto.split(".")[2];
  $("#qrCodigo").textContent = cod.slice(0, 3) + " " + cod.slice(3);
}

// ---------- DIRECCIÓN ----------
let formAbierto = false;
const duracion = (ms) => { const t = Math.max(0, Math.round(ms / 1000)), m = Math.floor(t / 60), sg = t % 60; return m ? `${m} min${sg ? ` ${sg} s` : ""}` : `${sg} s`; };
const DEMORA = 3 * 60000; // más de 3 minutos esperando se marca
function salidaEnVivo() {
  const esperando = S.eventos.filter((e) => e.estado === "ANUNCIADO" && nino(e.nino)).sort((x, y) => x.hora - y.hora);
  const idos = S.eventos.filter((e) => e.estado === "ENTREGADO" && nino(e.nino) && e.entregado);
  const prom = idos.length ? idos.reduce((t, e) => t + (e.entregado - e.hora), 0) / idos.length : 0;
  const alertas = S.eventos.filter((e) => e.estado === "RECHAZADO" || e.estado === "DETENIDO" || (e.estado === "ANUNCIADO" && e.objetado)).length;
  const caja = h("div", { class: "tarjeta en-vivo" },
    h("div", { class: "lector-cab" }, h("strong", {}, "Salida en vivo"),
      h("a", { class: "chip neutro", href: SALA ? `/tv/${SALA}/` : "/demo/?tv=TODOS" }, "Ver en pantalla grande ↗")),
    h("div", { class: "cifras mini-cifras" },
      h("div", { "data-tono": "sol" }, h("b", {}, esperando.length), "Esperando"),
      h("div", { "data-tono": "ok" }, h("b", {}, idos.length), "Entregados hoy"),
      h("div", { "data-tono": "cielo" }, h("b", {}, idos.length ? duracion(prom) : "—"), "Espera promedio"),
      h("div", { "data-tono": alertas ? "coral" : "lila" }, h("b", {}, alertas), "Alertas")));
  if (!esperando.length) caja.append(h("p", { class: "vacio" }, "Nadie esperando ahora. Cuando la maestra de la cola avise, aparece aquí."));
  for (const e of esperando) {
    const a = adulto(e.adulto), n = nino(e.nino), demora = Date.now() - e.hora > DEMORA;
    caja.append(h("div", { class: "fila-evento" + (e.objetado ? " detenida-fila" : "") },
      h("span", { class: "avatar inicial " + salon(n.salon).color }, n.nombre[0]),
      h("div", { class: "txt" }, h("strong", {}, n.nombre),
        h("span", {}, `${salon(n.salon).nombre} · con ${a ? `${a.nombre} (${a.parentesco.toLowerCase()})` : "un adulto"}`),
        h("span", { class: "fila" },
          e.manual ? h("span", { class: "chip sol" }, "Sin tarjeta") : h("span", { class: "chip neutro" }, e.metodo),
          e.objetado ? h("span", { class: "chip alerta" }, `Detenida por ${nombreCorto(adulto(e.objetado))}`) : null,
          e.objetado ? null : h("span", { class: "chip alerta", "data-demora": e.hora, hidden: !demora }, "Demora más de 3 min"))),
      h("div", { class: "lado" }, a ? foto(a) : null, h("span", { class: "tiempo", "data-desde": e.hora }, hace(e.hora)))));
  }
  if (idos.length) {
    caja.append(h("h4", { class: "mini-sub" }, "Últimos en salir"));
    for (const e of idos.slice().sort((x, y) => y.entregado - x.entregado).slice(0, 5)) {
      const a = adulto(e.adulto), n = nino(e.nino);
      caja.append(h("div", { class: "fila-evento hecho" },
        h("span", { class: "avatar inicial " + salon(n.salon).color }, n.nombre[0]),
        h("div", { class: "txt" }, h("strong", {}, n.nombre),
          h("span", {}, `con ${a ? a.nombre : "un adulto"}${e.manual ? " · sin tarjeta" : ""} · esperó ${duracion(e.entregado - e.hora)}`),
          e.entregadoPor ? h("span", { class: "avisado" }, `Entregó: ${e.entregadoPor}`) : null),
        h("span", { class: "hora" }, hora(e.entregado))));
    }
  }
  return caja;
}
function vistaDireccion() {
  const cont = h("div", {});
  cont.append(rolTitulo("Lo que ve Dirección", "Sigue la salida en vivo, administra quién puede retirar a cada niño y registra las aprobaciones de los padres. Las tarjetas se las pide a PequePass."));
  cont.append(salidaEnVivo());

  const activos = S.adultos.filter((a) => a.estado === "ACTIVO").length;
  const pend = S.adultos.filter((a) => a.estado === "PENDIENTE");
  const sinTarjeta = S.adultos.filter((a) => a.estado === "ACTIVO" && !a.tarjeta).length;
  const pedidas = S.adultos.filter((a) => (a.solicitud && !a.tarjeta) || a.envio).length;
  cont.append(h("div", { class: "cifras" },
    h("div", { "data-tono": "cielo" }, h("b", {}, S.ninos.length), "Niños"),
    h("div", { "data-tono": "ok" }, h("b", {}, activos), "Adultos autorizados"),
    h("div", { "data-tono": "sol" }, h("b", {}, pend.length), "Esperan aprobación"),
    h("div", { "data-tono": "lila" }, h("b", {}, pedidas), "Tarjetas y llaveros pedidos")));

  if (pend.length) {
    cont.append(h("h3", { class: "subtitulo" }, "Esperan aprobación"));
    for (const a of pend) {
      const faltan = titulares(a.familia).filter((t) => !(a.aprobaciones || []).includes(t.id));
      cont.append(h("div", { class: "tarjeta aviso-aprobar" },
        h("div", { class: "fila-evento" }, foto(a),
          h("div", { class: "txt" }, h("strong", {}, `${a.nombre} · ${a.parentesco}`),
            h("span", {}, `Para ${a.ninos.map((n) => nino(n).nombre).join(" y ")}. Falta: ${faltan.map((t) => t.nombre).join(" y ")}.`))),
        h("div", { class: "acciones" },
          h("button", { onclick: () => { conAdulto(a.id, (x) => { x.aprobaciones = titulares(x.familia).map((t) => t.id); x.estado = "ACTIVO"; })(); toast("Aprobación registrada en mesa"); } }, "Registrar firma en mesa"))));
    }
  }
  if (sinTarjeta) cont.append(h("p", { class: "consejo" }, `${sinTarjeta} adulto${sinTarjeta > 1 ? "s" : ""} autorizado${sinTarjeta > 1 ? "s" : ""} sin tarjeta: puede${sinTarjeta > 1 ? "n" : ""} usar el QR o el retiro manual.`));

  // Registro de entregas sin tarjeta (para revisar que no se vuelvan costumbre)
  const manuales = S.eventos.filter((e) => e.manual).slice().reverse();
  if (manuales.length) {
    cont.append(h("h3", { class: "subtitulo" }, `Entregas sin tarjeta hoy (${manuales.length})`));
    for (const e of manuales) {
      const a = adulto(e.adulto), n = nino(e.nino);
      const [txt, cls] = e.estado === "RECHAZADO" ? ["No entregado: persona no autorizada", "alerta"] : (e.estado === "DETENIDO" || e.objetado) ? [`Detenida por ${e.objetado ? nombreCorto(adulto(e.objetado)) : "el colegio"}`, "alerta"] : e.estado === "ENTREGADO" ? ["Entregado", "ok"] : ["Esperando", "sol"];
      cont.append(h("div", { class: "fila-evento" }, a ? foto(a) : h("span", { class: "avatar qr-ico" }, "?"),
        h("div", { class: "txt" }, h("strong", {}, `${n.nombre} · ${a ? a.nombre : "persona no autorizada"}`),
          h("span", {}, `${e.motivo ? e.motivo + " · " : ""}lo decidió la ${e.reconocidoPor.toLowerCase()} · ${hora(e.hora)}`),
          h("span", { class: "fila" }, h("span", { class: "chip " + cls }, txt)))));
    }
  }

  // Agregar adulto
  cont.append(h("button", { class: "grande", onclick: () => { formAbierto = !formAbierto; pintar(); } }, formAbierto ? "Cerrar formulario" : "+ Agregar adulto autorizado"));
  if (formAbierto) cont.append(formularioAdulto());
  cont.append(h("p", { class: "consejo" }, "Las tarjetas las graba PequePass para el código de cada persona (P-…), sin ver su nombre. Llegan en el lote de la semana y Dirección las activa al entregarlas: sin esa activación, la tarjeta no abre la puerta."));

  // Por familia
  cont.append(h("h3", { class: "subtitulo" }, "Niños y quién puede buscarlos"));
  const familias = [...new Set(S.ninos.map((n) => n.familia))];
  for (const f of familias) {
    const card = h("div", { class: "tarjeta familia" });
    card.append(h("div", { class: "familia-ninos" }, hijosDe(f).map((n) => h("span", { class: "nino-chip" }, h("span", { class: "avatar inicial " + salon(n.salon).color }, n.nombre[0]), h("span", {}, h("strong", {}, n.nombre), h("small", {}, salon(n.salon).nombre))))));
    for (const a of S.adultos.filter((x) => x.familia === f)) {
      const acciones = [];
      if (!a.tarjeta && !a.solicitud && a.estado !== "REVOCADO")
        acciones.push(h("button", { class: "mini", onclick: () => {
          if (!confirm(`¿Pedir tarjeta para ${a.nombre}? ${precioTarjeta(a)}. PequePass la graba y llega en el próximo lote semanal.`)) return;
          pedir(a.id, "TARJETA"); } }, "Pedir tarjeta"));
      if (!a.tarjeta && !a.solicitud && a.estado !== "REVOCADO")
        acciones.push(h("button", { class: "mini", onclick: () => {
          if (!confirm(`¿Pedir llavero para ${a.nombre}? ${precioTarjeta(a)}. Funciona igual que la tarjeta y va colgado de las llaves.`)) return;
          pedir(a.id, "LLAVERO"); } }, "Pedir llavero"));
      if (a.envio)
        acciones.push(h("button", { class: "mini", onclick: () => { conAdulto(a.id, (x) => { x.envio = null; })(); toast(`Tarjeta activada y firmada por Dirección. ${nombreCorto(a)} ya puede usarla.`); } }, "Entregar y activar"));
      if (a.estado === "ACTIVO" && !a.titular)
        acciones.push(h("button", { class: "mini peligro", onclick: () => { conAdulto(a.id, (x) => { x.estado = "REVOCADO"; x.revocadoPor = "direccion"; })(); toast(`${a.nombre} revocado`); } }, "Revocar"));
      if (a.estado === "REVOCADO")
        acciones.push(h("button", { class: "mini", onclick: () => { conAdulto(a.id, (x) => { x.estado = "PENDIENTE"; x.aprobaciones = []; })(); toast("Necesita de nuevo la firma de ambos padres"); } }, "Volver a autorizar"));
      card.append(h("div", { class: "fila-evento" }, foto(a),
        h("div", { class: "txt" }, h("strong", {}, a.nombre),
          h("span", {}, `${a.parentesco}${a.titular ? " · titular" : ""} · ${a.placa ? a.vehiculo + " " + a.placa : a.vehiculo}`),
          h("span", { class: "fila" }, chipEstado(a), chipTarjeta(a))),
        h("div", { class: "lado" }, acciones)));
    }
    cont.append(card);
  }
  return cont;
}
const precioTarjeta = (a) => a.titular ? "Incluida en el plan" : `US$${PRECIO_TARJETA}`;
const nombreFormato = (a) => a.formato === "LLAVERO" ? "llavero" : "tarjeta";
function pedir(id, formato) {
  conAdulto(id, (x) => { if (!x.solicitud) { x.solicitud = Date.now(); x.formato = formato; } })();
  toast(`${formato === "LLAVERO" ? "Llavero pedido" : "Tarjeta pedida"} a PequePass`);
}
function chipTarjeta(a) {
  if (a.envio) return h("span", { class: "chip sol" }, `${a.tarjeta} · en camino (${codigoPersona(a)})`);
  if (a.tarjeta) return h("span", { class: "chip neutro" }, a.tarjeta);
  if (a.solicitud) return h("span", { class: "chip lila" }, `${a.formato === "LLAVERO" ? "llavero pedido" : "tarjeta pedida"} · ${codigoPersona(a)}`);
  return h("span", { class: "chip neutro" }, "sin tarjeta");
}
function formularioAdulto() {
  const familias = [...new Set(S.ninos.map((n) => n.familia))];
  const f = h("form", { class: "tarjeta formulario" });
  const selFam = h("select", { name: "familia" }, familias.map((fa) => h("option", { value: fa }, hijosDe(fa).map((n) => n.nombre).join(" y "))));
  f.append(
    h("label", {}, "Nombre completo", h("input", { name: "nombre", required: true, placeholder: "Ej. Andrea Castillo" })),
    h("label", {}, "Parentesco", h("input", { name: "parentesco", required: true, placeholder: "Tía, abuela, chofer…" })),
    h("label", {}, "Vehículo y placa", h("input", { name: "vehiculo", placeholder: "Ej. Sentra blanco AH258ST" })),
    h("label", {}, "Para los niños de", selFam),
    h("label", { class: "check-linea" }, h("input", { type: "checkbox", name: "ambos", checked: true }), "Los dos padres firmaron la autorización en mesa"),
    h("label", {}, `Pedir a PequePass (US$${PRECIO_TARJETA})`, h("select", { name: "formato" },
      h("option", { value: "TARJETA" }, "Tarjeta"), h("option", { value: "LLAVERO" }, "Llavero (va con las llaves)"), h("option", { value: "" }, "Nada por ahora (usará el QR de un padre)"))),
    h("p", { class: "nota" }, "La foto se toma con la cámara del teléfono el día del registro. Sin tarjeta puede retirar con el QR de un padre."),
    h("button", { class: "grande" }, "Guardar"));
  f.addEventListener("submit", (e) => {
    e.preventDefault();
    const d = new FormData(f), fam = d.get("familia");
    const veh = (d.get("vehiculo") || "").trim();
    const m = veh.match(/([A-Z]{2}\d{3}[A-Z]{2})$/i);
    const ambos = d.get("ambos") === "on", formato = d.get("formato"), pideTarjeta = !!formato;
    const nuevoId = "a" + Date.now();
    cambiar(() => { if (!adulto(nuevoId)) S.adultos.push({
      id: nuevoId, nombre: d.get("nombre").trim(), parentesco: d.get("parentesco").trim(), titular: false,
      familia: fam, ninos: hijosDe(fam).map((n) => n.id),
      vehiculo: m ? veh.slice(0, m.index).trim() || "Vehículo" : veh || "A pie", placa: m ? m[1].toUpperCase() : "",
      tarjeta: null, solicitud: pideTarjeta ? Date.now() : null, formato: formato || null, estado: ambos ? "ACTIVO" : "PENDIENTE",
      aprobaciones: ambos ? titulares(fam).map((t) => t.id) : [titulares(fam)[0].id],
      look: S.adultos.length,
    }); });
    formAbierto = false;
    pintar();
    toast((ambos ? "Adulto autorizado." : "Guardado. Falta la aprobación del otro padre.") + (pideTarjeta ? (formato === "LLAVERO" ? " Llavero pedido a PequePass." : " Tarjeta pedida a PequePass.") : ""));
  });
  return f;
}

// ---------- PEQUEPASS (solo nuestro equipo) ----------
// PequePass nunca ve nombres: en la plataforma real están cifrados en los aparatos
// del colegio. Aquí solo aparece el código de cada persona.
function codigoPersona(a) {
  const letras = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
  let x = 0; for (const c of a.id + "pq") x = (x * 31 + c.charCodeAt(0)) >>> 0;
  let r = ""; for (let i = 0; i < 4; i++) { r += letras[x % letras.length]; x = Math.floor(x / letras.length) + 7919 * (i + 1); }
  return "P-" + r;
}
const avatarCerrado = () => h("span", { class: "avatar cifrado", title: "Datos cifrados" }, "🔒");
function vistaPequePass() {
  const cont = h("div", {});
  cont.append(rolTitulo("Lo que ve el equipo PequePass", "Solo nosotros. Recibimos los pedidos de tarjetas, las grabamos, salen en el lote semanal y se cobran. No vemos nombres ni fotos: están cifrados y solo el colegio puede leerlos."));
  const pedidos = S.adultos.filter((a) => a.solicitud && !a.tarjeta);
  const enCamino = S.adultos.filter((a) => a.envio);
  const cobros = S.cobros || [];
  const total = cobros.reduce((t, c) => t + c.monto, 0);
  cont.append(h("div", { class: "cifras" },
    h("div", { "data-tono": "sol" }, h("b", {}, pedidos.length), "Pedidos por atender"),
    h("div", { "data-tono": "cielo" }, h("b", {}, enCamino.length), "En el lote de esta semana"),
    h("div", { "data-tono": "lila" }, h("b", {}, S.pool.length), "Tarjetas en inventario"),
    h("div", { "data-tono": "ok" }, h("b", {}, `$${total}`), "Por cobrar este mes")));

  cont.append(h("h3", { class: "subtitulo" }, "Pedidos · Kínder Los Girasoles"));
  if (!pedidos.length) cont.append(h("div", { class: "tarjeta vacio-grande" }, h("strong", {}, "Sin pedidos"), h("span", {}, "Cuando Dirección pida una tarjeta, aparece aquí.")));
  if (pedidos.length && !S.pool.length) cont.append(h("p", { class: "consejo" }, "No quedan tarjetas en inventario: hay que pedir otro lote al proveedor."));
  for (const a of pedidos) {
    const listo = a.estado === "ACTIVO";
    cont.append(h("div", { class: "fila-evento" }, avatarCerrado(),
      h("div", { class: "txt" }, h("strong", {}, codigoPersona(a)),
        h("span", {}, `${a.formato === "LLAVERO" ? "🔑 Llavero" : "💳 Tarjeta"} · nombre cifrado · pedido ${hace(a.solicitud)}`),
        h("span", { class: "fila" }, h("span", { class: "chip " + (a.titular ? "ok" : "lila") }, precioTarjeta(a)), listo ? null : h("span", { class: "chip sol" }, "espera la firma de los padres"))),
      h("div", { class: "lado" }, listo && S.pool.length
        ? h("button", { class: "mini", onclick: () => vincularTarjeta(a.id) }, `Grabar ${S.pool[0]}`)
        : null)));
  }

  if (enCamino.length) {
    cont.append(h("h3", { class: "subtitulo" }, "En el lote de esta semana"));
    for (const a of enCamino) cont.append(h("div", { class: "fila-evento" }, avatarCerrado(),
      h("div", { class: "txt" }, h("strong", {}, `${a.tarjeta} → ${codigoPersona(a)}`), h("span", {}, "Grabada. Funciona cuando Dirección la active al entregarla."))));
  }

  cont.append(h("h3", { class: "subtitulo" }, "Por cobrar este mes"));
  const tabla = h("div", { class: "tarjeta" });
  for (const c of cobros) {
    const a = adulto(c.adulto);
    tabla.append(h("div", { class: "fila-evento" },
      h("div", { class: "txt" }, h("strong", {}, `${c.formato === "LLAVERO" ? "Llavero" : "Tarjeta"} adicional ${c.tarjeta}`), h("span", {}, `${a ? codigoPersona(a) : "—"} · ${new Date(c.hora).toLocaleDateString("es-VE", { day: "numeric", month: "short" })}`)),
      h("span", { class: "hora" }, `$${c.monto}`)));
  }
  tabla.append(h("div", { class: "fila-evento total" }, h("div", { class: "txt" }, h("strong", {}, "Total tarjetas")), h("strong", {}, `$${total}`)));
  cont.append(tabla, h("p", { class: "nota" }, `Las tarjetas o llaveros de los dos padres van incluidos en el plan; cada familia elige el formato. Cada tarjeta o llavero adicional (abuelos, niñeras, choferes) cuesta US$${PRECIO_TARJETA} y se factura con la mensualidad.`));
  return cont;
}
function vincularTarjeta(id) {
  const t = Date.now();
  cambiar(() => {
    const x = adulto(id);
    if (!x || x.tarjeta || !S.pool.length) return;
    x.tarjeta = S.pool.shift(); x.envio = "EN_CAMINO";
    if (!x.titular) { S.cobros = S.cobros || []; S.cobros.push({ id: "c" + t, adulto: x.id, tarjeta: x.tarjeta, formato: x.formato, monto: PRECIO_TARJETA, hora: t }); }
  });
  toast("Tarjeta grabada. Sale en el lote de esta semana.");
}

// ---------- MAESTRAS ----------
let salonVista = "MA";
function vistaMaestras() {
  const s = salon(salonVista);
  const cont = h("div", {});
  cont.append(rolTitulo("Lo que ve la maestra", "En el TV del salón o en su teléfono: quién llegó a buscar a cada niño. Al entregarlo, lo marca."));
  cont.append(h("div", { class: "selector" }, S.salones.map((x) =>
    h("button", { class: x.id === salonVista ? "activa" : "", onclick: () => { salonVista = x.id; pintar(); } }, x.nombre))));

  const ninosSalon = S.ninos.filter((n) => n.salon === s.id);
  const abiertos = S.eventos.filter((e) => e.estado === "ANUNCIADO" && nino(e.nino).salon === s.id);
  const entregados = S.eventos.filter((e) => e.estado === "ENTREGADO" && nino(e.nino).salon === s.id);
  const quedan = ninosSalon.filter((n) => !entregaHoy(n.id) && !eventoAbierto(n.id));

  cont.append(h("div", { class: "pantalla-salon " + s.color },
    h("div", {}, h("strong", {}, s.nombre), h("span", {}, `Maestra ${s.maestra}`)),
    h("div", { class: "reloj", id: "reloj" }, hora(Date.now()))));

  cont.append(h("h3", { class: "subtitulo" }, abiertos.length ? `Vinieron a buscar (${abiertos.length})` : "Vinieron a buscar"));
  if (!abiertos.length) cont.append(h("div", { class: "tarjeta vacio-grande" }, h("strong", {}, "Nadie esperando"), h("span", {}, "Cuando la maestra de la cola avise, aparece aquí con la foto de quien vino.")));
  for (const e of abiertos) {
    const a = adulto(e.adulto), n = nino(e.nino);
    cont.append(h("div", { class: "tarjeta llamado" },
      h("div", { class: "llamado-nino" }, h("span", { class: "avatar inicial grande " + s.color }, n.nombre[0]), h("div", {}, h("strong", {}, n.nombre), h("span", { class: "tiempo", "data-desde": e.hora }, hace(e.hora)))),
      h("div", { class: "llamado-adulto" }, foto(a), h("div", {}, h("span", { class: "etq" }, "Lo vino a buscar"), h("strong", {}, a.nombre), h("span", {}, e.manual ? a.parentesco : `${a.parentesco} · ${e.metodo}`),
        e.manual ? h("span", { class: "chip sol" }, `Sin tarjeta · ${e.motivo || ""}`) : null)),
      e.objetado ? h("div", { class: "detenida" },
        h("div", { class: "banner rojo" }, `${nombreCorto(adulto(e.objetado))} no reconoce esta entrega`),
        h("p", { class: "consejo" }, `No entregue a ${nombreCorto(n)}. Llame a Dirección.`),
        h("button", { class: "secundario", onclick: () => cancelarAviso(e) }, "Cancelar el aviso")) :
      h("button", { class: "grande", onclick: () => { marcarEntregado(e.id, `Maestra ${s.maestra}`); toast(`${nombreCorto(n)} salió con ${nombreCorto(a)}. Avisamos a ${titulares(n.familia).map(nombreCorto).join(" y ")}.`); } }, "Entregado")));
  }

  cont.append(h("h3", { class: "subtitulo" }, `Todavía en el salón (${quedan.length})`));
  cont.append(h("div", { class: "fila-chips" }, quedan.length ? quedan.map((n) => h("span", { class: "nino-chip" }, h("span", { class: "avatar inicial " + s.color }, n.nombre[0]), n.nombre)) : h("p", { class: "vacio" }, "Todos salieron.")));

  if (entregados.length) {
    cont.append(h("h3", { class: "subtitulo" }, "Ya se fueron"));
    for (const e of entregados.slice().reverse()) {
      const a = adulto(e.adulto), n = nino(e.nino);
      cont.append(h("div", { class: "fila-evento hecho" }, foto(a),
        h("div", { class: "txt" }, h("strong", {}, n.nombre), h("span", {}, `con ${a.nombre} (${a.parentesco.toLowerCase()})`),
          e.avisados ? h("span", { class: "avisado" }, `✓ Avisado a ${nombresAvisados(e)}`) : null),
        h("span", { class: "hora" }, hora(e.entregado))));
    }
  }
  return cont;
}

// ---------- Navegación y ciclo ----------
let rol = location.hash.slice(1) || "porteria";
const VISTAS = { porteria: vistaPorteria, padres: vistaPadres, direccion: vistaDireccion, maestras: vistaMaestras, pequepass: vistaPequePass, tv: vistaTV };
if (TV) rol = "tv";
if (!VISTAS[rol]) rol = "porteria";
function pintar() {
  for (const b of document.querySelectorAll("#roles button")) b.classList.toggle("activa", b.dataset.rol === rol);
  const pos = scrollY;
  const v = VISTAS[rol]();
  if (panelConectar && rol !== "tv") v.prepend(vistaConectar());
  const bs = barraSonido(); if (bs) v.append(bs);
  $("#vista").replaceChildren(v);
  scrollTo(0, pos);
  if (rol === "padres") { qrPaso = -1; pintarQr(); }
}
for (const b of document.querySelectorAll("#roles button")) {
  b.onclick = () => { rol = b.dataset.rol; history.replaceState(null, "", "#" + rol); pintar(); scrollTo(0, 0); };
}
$("#conectar").onclick = () => { panelConectar = !panelConectar; pintar(); scrollTo(0, 0); };
$("#reiniciar").onclick = () => {
  if (!confirm("¿Volver a los datos de ejemplo? Se borra lo que hiciste en la demostración.")) return;
  G = null; formAbierto = false; cambiar(() => { S = semilla(); }); toast("Demostración reiniciada");
};
setInterval(() => {
  for (const el of document.querySelectorAll("[data-desde]")) el.textContent = hace(+el.dataset.desde);
  for (const el of document.querySelectorAll("[data-demora]")) el.hidden = Date.now() - el.dataset.demora <= DEMORA;
  const r = $("#reloj"); if (r) r.textContent = hora(Date.now());
  pintarQr();
}, 1000);
if (TV) document.body.classList.add("modo-tv");
pintarConexion();
detectarAnuncios();
if (SALA) conectarSala();
pintar();

// ---------- Conectar aparatos ----------
function nuevoCodigo() {
  const letras = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"; // sin O/0 ni I/1
  return Array.from(crypto.getRandomValues(new Uint8Array(6)), (b) => letras[b % letras.length]).join("");
}
function pintarConexion() {
  const [txt, cls] = { local: ["Solo este aparato", "neutro"], conectando: [`Sala ${SALA} · conectando`, "sol"], ok: [`Sala ${SALA} · en vivo`, "ok"], caida: [`Sala ${SALA} · sin conexión`, "alerta"] }[conexion];
  for (const el of document.querySelectorAll("[data-conexion]")) { el.textContent = txt; el.className = "chip " + cls; }
}
function vistaConectar() {
  const c = h("div", { class: "tarjeta conectar" });
  c.append(h("div", { class: "lector-cab" }, h("strong", {}, "Conectar aparatos"), h("button", { class: "mini", onclick: () => { panelConectar = false; pintar(); } }, "Cerrar")));
  if (!SALA) {
    c.append(h("p", { class: "nota" }, "Crea una sala para usar la demostración en varios aparatos a la vez: el teléfono del portero, el del padre y el TV del salón. Todo lo que pase en uno se ve en los demás."),
      h("button", { class: "ancho", onclick: () => { location.href = `/demo/?sala=${nuevoCodigo()}#porteria`; } }, "Crear sala"));
    return c;
  }
  const enlaceTel = `${ORIGEN}/d/${SALA}`, enlaceTv = `${ORIGEN}/tv/${SALA}`;
  const corto = (u) => u.replace(/^https?:\/\//, "");
  c.append(
    h("div", { class: "codigo-sala" }, h("span", {}, "Código de la sala"), h("b", {}, SALA)),
    h("div", { class: "unir" },
      h("div", { class: "unir-qr" }, svgQr(enlaceTel)),
      h("div", {}, h("strong", {}, "Otro teléfono"), h("p", { class: "nota" }, "Escanee este QR con la cámara, o abra:"), h("code", {}, enlaceTel.replace(/^https?:\/\//, "")),
        h("p", { class: "nota" }, "Luego elija su papel: Portería o Padres."))),
    h("div", { class: "unir" },
      h("div", { class: "unir-ico" }, h("span", {}, "TV")),
      h("div", {}, h("strong", {}, "Televisores"), h("p", { class: "nota" }, "En el navegador de cada TV escriba su dirección una sola vez y guárdela como página de inicio:"),
        h("div", { class: "lista-tv" },
          h("span", {}, "Entrada (todos los salones)"), h("code", {}, corto(enlaceTv)),
          S.salones.map((x) => [h("span", {}, x.nombre), h("code", {}, corto(`${enlaceTv}/${x.id}`))])))),
    h("div", { class: "acciones" },
      h("button", { class: "secundario", onclick: () => { if (navigator.share) navigator.share({ title: "PequePass · demostración", text: `Únete a la sala ${SALA}`, url: enlaceTel }); else { navigator.clipboard.writeText(enlaceTel); toast("Enlace copiado"); } } }, "Compartir enlace"),
      h("button", { class: "secundario", onclick: () => { location.href = "/demo/"; } }, "Salir de la sala")));
  return c;
}

// ---------- Modo TV (pantalla del salón) ----------
function vistaTV() {
  const cont = h("div", { class: "tv" });
  let salones = S.salones.filter((x) => x.id === TV);
  if (!salones.length) salones = S.salones;
  cont.append(h("div", { class: "tv-cab" },
    h("div", { class: "marca" }, $(".logo").cloneNode(true), h("div", {}, h("strong", {}, "Salida de hoy"), h("small", {}, "Kínder Los Girasoles"))),
    h("div", { class: "tv-sel" }, [{ id: "TODOS", nombre: "Todos" }, ...S.salones].map((x) =>
      h("button", { class: (x.id === TV || (x.id === "TODOS" && salones.length > 1)) ? "activa" : "", onclick: () => { location.href = SALA ? `/tv/${SALA}/${x.id === "TODOS" ? "" : x.id}` : `/demo/?tv=${x.id}`; } }, x.nombre))),
    h("div", { class: "tv-der" }, h("span", { "data-conexion": "", class: "chip" }), h("span", { class: "reloj", id: "reloj" }, hora(Date.now())))));
  const grid = h("div", { class: "tv-grid", style: `--cols:${salones.length}` });
  for (const s of salones) {
    const abiertos = S.eventos.filter((e) => e.estado === "ANUNCIADO" && nino(e.nino).salon === s.id);
    const idos = S.eventos.filter((e) => e.estado === "ENTREGADO" && nino(e.nino).salon === s.id).slice(-4).reverse();
    const col = h("section", { class: "tv-col" },
      h("div", { class: "tv-salon " + s.color }, h("strong", {}, s.nombre), h("span", {}, `Maestra ${s.maestra}`)));
    if (!abiertos.length) col.append(h("div", { class: "tv-vacio" }, h("div", { class: "ondas" }, h("span"), h("span"), h("span")), h("span", {}, "Nadie esperando")));
    for (const e of abiertos) {
      const a = adulto(e.adulto), n = nino(e.nino);
      col.append(h("div", { class: "tv-llamado" },
        h("span", { class: "avatar inicial " + s.color }, n.nombre[0]),
        h("div", { class: "tv-txt" }, h("strong", {}, nombrePublico(n)),
          h("div", { class: "tv-quien" }, foto(a), h("span", {}, `${a.nombre} · ${a.parentesco.toLowerCase()}`)),
          e.objetado ? h("span", { class: "chip alerta tv-detenida" }, "Detenida: no entregar") : null),
        h("span", { class: "tiempo", "data-desde": e.hora }, hace(e.hora))));
    }
    if (idos.length) col.append(h("div", { class: "tv-idos" }, h("span", {}, "Ya se fueron"),
      idos.map((e) => h("span", { class: "chip neutro" }, `${nombreCorto(nino(e.nino))} · ${hora(e.entregado)}`))));
    grid.append(col);
  }
  cont.append(grid);
  if (!SALA) cont.append(h("p", { class: "consejo" }, "Este TV no está en una sala: abra /tv/CODIGO para verlo sincronizado."));
  setTimeout(pintarConexion);
  return cont;
}

// ---------- Anuncio con sonido y voz (TV y pestaña Maestras) ----------
// Los navegadores no dejan sonar nada hasta que alguien toca la pantalla una vez:
// por eso el TV muestra "Activar sonido" al abrir.
// Sin "= valor": el arranque usa estas variables antes de llegar a esta línea, y asignarlas aquí las borraría.
var vistos, audio, sonidoListo, anunciando;
var cola = cola || [];
function detectarAnuncios() {
  detectarAvisos();
  const abiertos = S.eventos.filter((e) => e.estado === "ANUNCIADO");
  if (!vistos) { vistos = new Set(abiertos.map((e) => e.id)); return; }
  const nuevos = abiertos.filter((e) => !vistos.has(e.id));
  nuevos.forEach((e) => vistos.add(e.id));
  if (rol !== "tv" && rol !== "maestras") return;
  for (const e of nuevos) {
    const n = nino(e.nino); if (!n) continue;
    if (rol === "maestras" && n.salon !== salonVista) continue;
    if (rol === "tv" && TV !== "TODOS" && n.salon !== TV) continue;
    cola.push(e);
  }
  if (!anunciando) siguienteAnuncio();
}
function siguienteAnuncio() {
  const e = cola.shift();
  if (!e) { anunciando = false; return; }
  anunciando = true;
  if (e.prueba) return anuncioPrueba();
  const a = adulto(e.adulto), n = nino(e.nino), s = salon(n.salon);
  const capa = h("div", { class: "anuncio " + s.color, onclick: () => cerrar() },
    h("span", { class: "anuncio-etq" }, "Vinieron a buscar a"),
    h("strong", {}, nombrePublico(n)),
    h("span", { class: "anuncio-salon" }, s.nombre),
    a ? h("div", { class: "anuncio-quien" }, foto(a), h("span", {}, `${a.nombre} · ${a.parentesco.toLowerCase()}`)) : null);
  document.body.append(capa);
  let cerrado = false;
  const cerrar = () => { if (cerrado) return; cerrado = true; capa.classList.add("sale"); setTimeout(() => { capa.remove(); siguienteAnuncio(); }, 450); };
  campana();
  setTimeout(() => hablar(`Vinieron a buscar a ${nombreCorto(n)}, de ${s.nombre}.${a ? ` Llegó ${a.nombre}, ${a.parentesco.toLowerCase()}.` : ""}`), 900);
  setTimeout(cerrar, 7000);
}
function anuncioPrueba() {
  const capa = h("div", { class: "anuncio coral" },
    h("span", { class: "anuncio-etq" }, "Prueba de sonido"),
    h("strong", {}, "🔔"),
    h("span", { class: "anuncio-salon" }, "Así se anuncia cuando vienen a buscar a un niño"));
  document.body.append(capa);
  campana();
  setTimeout(() => hablar("Prueba de sonido. Así se oirá cuando vengan a buscar a un alumno."), 900);
  setTimeout(() => { capa.classList.add("sale"); setTimeout(() => { capa.remove(); siguienteAnuncio(); }, 450); }, 5000);
}
function esperandoAqui() {
  return S.eventos.filter((e) => e.estado === "ANUNCIADO" && nino(e.nino) && (rol === "maestras" ? nino(e.nino).salon === salonVista : (!S.salones.some((x) => x.id === TV) || nino(e.nino).salon === TV)));
}
function activarSonido() {
  if (!audio) try { audio = new (window.AudioContext || window.webkitAudioContext)(); } catch {}
  if (audio) audio.resume();
  desbloquearVoz();
  sonidoListo = true;
  campana();
  hablar("Sonido activado");
  pintar();
}
function campana() {
  if (!audio) return;
  const t = audio.currentTime + 0.02;
  [[784, 0], [1047, 0.32]].forEach(([f, d]) => {
    const o = audio.createOscillator(), g = audio.createGain();
    o.type = "sine"; o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, t + d);
    g.gain.exponentialRampToValueAtTime(0.35, t + d + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + d + 1.1);
    o.connect(g).connect(audio.destination); o.start(t + d); o.stop(t + d + 1.2);
  });
}
// Voz. En Android, Chrome solo deja hablar después de que alguien toca la
// pantalla, y se traga la frase si se llama a cancel() justo antes de speak().
var vozActual = null, vocesEs = [], vozError = "";
function cargarVoces() {
  if (!("speechSynthesis" in window)) return;
  vocesEs = speechSynthesis.getVoices().filter((v) => /^es/i.test(v.lang));
}
if ("speechSynthesis" in window) { cargarVoces(); speechSynthesis.addEventListener && speechSynthesis.addEventListener("voiceschanged", () => { cargarVoces(); if (rol === "tv" || rol === "maestras") repintarSeguro(); }); }
// En PC, Chrome suele poner primero "Microsoft Raúl (México)", una voz de hombre.
// Se ordenan las voces: venezolana, latina, de mujer y de mejor calidad primero.
// Y el TV puede elegir otra voz; la elección queda guardada en ese aparato.
const CLAVE_VOZ = "pequepass-voz";
const MUJER = /paola|sabina|helena|laura|elvira|dalia|paulina|m[oó]nica|luc[ií]a|lupe|pen[eé]lope|marisol|francisca|camila|catalina|salom[eé]|ximena|elena|valentina|isabel|soledad|larissa|female|mujer|google/i;
const HOMBRE = /ra[uú]l|pablo|jorge|juan|diego|[aá]lvaro|sebasti[aá]n|carlos|jos[eé]|enrique|miguel|alonso|gonzalo|tom[aá]s|andr[eé]s|gerardo|emilio|antonio|federico|male\b|hombre/i;
function puntajeVoz(v) {
  let p = 0;
  if (/^es[-_]VE/i.test(v.lang)) p += 50;
  else if (/^es[-_](US|419|MX|CO|AR|CL|PE)/i.test(v.lang)) p += 20;
  else if (/^es[-_]ES/i.test(v.lang)) p += 10;
  if (MUJER.test(v.name)) p += 30;
  if (HOMBRE.test(v.name)) p -= 60;
  if (/natural|online|neural/i.test(v.name)) p += 15;
  return p;
}
function vocesOrdenadas() { return vocesEs.slice().sort((a, b) => puntajeVoz(b) - puntajeVoz(a)); }
function vozElegida() {
  let guardada = null; try { guardada = localStorage.getItem(CLAVE_VOZ); } catch {}
  return (guardada && vocesEs.find((v) => v.name === guardada)) || vocesOrdenadas()[0] || null;
}
function hablar(texto) {
  if (!sonidoListo || !("speechSynthesis" in window)) return;
  const decir = () => {
    const u = new SpeechSynthesisUtterance(texto);
    const voz = vozElegida();
    u.lang = voz ? voz.lang : "es-ES"; u.rate = 0.95; u.volume = 1;
    if (voz) try { u.voice = voz; } catch {}
    u.onerror = (e) => { if (e.error !== "interrupted" && e.error !== "canceled") { vozError = e.error || "desconocido"; toast(`La voz no pudo hablar (${vozError}). Toque "Probar sonido".`); } };
    vozActual = u; // guardar la referencia: si no, Chrome a veces la descarta antes de hablar
    if (speechSynthesis.resume) speechSynthesis.resume();
    speechSynthesis.speak(u);
  };
  if (speechSynthesis.speaking || speechSynthesis.pending) { speechSynthesis.cancel(); setTimeout(decir, 250); } else decir();
}
// Se llama dentro de un toque: deja lista la voz además del sonido.
function desbloquearVoz() {
  if (!("speechSynthesis" in window)) return;
  try { const u = new SpeechSynthesisUtterance(" "); u.volume = 0; speechSynthesis.speak(u); } catch {}
}
function barraSonido() {
  if (rol !== "tv" && rol !== "maestras") return null;
  if (!sonidoListo) return h("button", { class: "activar-sonido", autofocus: true, onclick: activarSonido }, "🔔  Activar sonido y voz");
  const esperando = esperandoAqui();
  const poner = (lista) => { cola.push(...lista); if (!anunciando) siguienteAnuncio(); };
  const voz = vozElegida();
  const estadoVoz = !("speechSynthesis" in window)
    ? "Este navegador no tiene voz: use Chrome."
    : voz ? `Voz: ${voz.name} (${voz.lang})` : "No se encontró una voz en español: revise Ajustes → Texto a voz.";
  return h("div", {},
    h("div", { class: "probar-sonido" },
      h("button", { class: "mini", onclick: () => { desbloquearVoz(); poner([{ prueba: true }]); } }, "Probar sonido"),
      esperando.length ? h("button", { class: "mini", onclick: () => poner(esperando) }, `Repetir anuncios (${esperando.length})`) : null),
    h("p", { class: "estado-voz" }, estadoVoz + (vozError ? ` · último error: ${vozError}` : "")),
    vocesEs.length > 1 ? h("label", { class: "elegir-voz" }, "Cambiar voz ",
      h("select", { onchange: (e) => { try { localStorage.setItem(CLAVE_VOZ, e.target.value); } catch {} e.target.blur(); hablar("Así sonará el anuncio de la salida."); pintar(); } },
        vocesOrdenadas().map((v) => h("option", { value: v.name, selected: voz && v.name === voz.name }, `${v.name} (${v.lang})`)))) : null);
}

// ---------- Notificación en el teléfono de los padres ----------
// En el producto real es una notificación push a los dos titulares. En la
// demostración aparece como un aviso arriba de la pantalla con sonido.
var avisosVistos;
function detectarAvisos() {
  const clave = (e) => `${e.id}:${e.estado}:${e.objetado || ""}`;
  const claves = S.eventos.map(clave);
  if (!avisosVistos) { avisosVistos = new Set(claves); return; }
  for (const e of S.eventos) {
    const k = clave(e);
    if (avisosVistos.has(k)) continue;
    avisosVistos.add(k);
    if (rol !== "padres") continue;
    const n = nino(e.nino), yo = adulto(YO);
    if (!n || !yo || n.familia !== yo.familia) continue;
    if (e.estado === "ANUNCIADO" && e.adulto === YO && !e.objetado) continue;
    if (e.objetado === YO) continue; // quien la detuvo ya lo sabe
    const [tit, txt] = textoAviso(e);
    notificar(tit, txt);
  }
}
function notificar(titulo, texto) {
  const n = h("div", { class: "notif", onclick: () => n.remove() },
    h("div", { class: "notif-cab" }, $(".logo").cloneNode(true), h("span", {}, "PequePass · ahora")),
    h("strong", {}, titulo), h("span", {}, texto));
  let pila = $("#notifs");
  if (!pila) { pila = h("div", { id: "notifs" }); document.body.append(pila); }
  pila.append(n);
  if (navigator.vibrate) navigator.vibrate([80, 60, 80]);
  campana();
  setTimeout(() => { n.classList.add("sale"); setTimeout(() => n.remove(), 400); }, 6000);
}
// Un toque en cualquier parte deja listo el sonido (los navegadores lo exigen).
// Antes, un toque cualquiera activaba la campana pero no la voz: por eso sonaba
// el timbre sin decir el nombre. Ahora cualquier toque activa las dos.
document.addEventListener("pointerdown", (ev) => {
  if (ev.target.closest && ev.target.closest(".activar-sonido")) return; // ese botón lo hace él mismo
  if (!audio) try { audio = new (window.AudioContext || window.webkitAudioContext)(); } catch {}
  if (audio && audio.state === "suspended") audio.resume();
  if (!sonidoListo && (rol === "tv" || rol === "maestras")) { desbloquearVoz(); sonidoListo = true; setTimeout(repintarSeguro, 0); }
}, true);
