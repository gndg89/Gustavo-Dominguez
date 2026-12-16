// PequePass · demostración de los cuatro paneles con datos de ejemplo.
// Todo vive en este navegador (localStorage). No hay servidor ni datos reales.
// Las pestañas comparten el estado: lo que pasa en Portería llega a Maestras, etc.
"use strict";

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
  const L = LOOKS[look % LOOKS.length];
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
const CLAVE = "pequepass-demo-v1";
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
    ],
    pool: ["TJ-0108", "TJ-0109", "TJ-0110", "TJ-0111", "TJ-0112"],
    eventos: [
      { id: "e1", adulto: "a6", nino: "n4", metodo: "Tarjeta", hora: ahora - 14 * 60000, estado: "ENTREGADO", entregado: ahora - 12 * 60000 },
    ],
  };
}
let S = cargar();
function cargar() {
  try { const x = JSON.parse(localStorage.getItem(CLAVE)); if (x && x.adultos) return x; } catch {}
  return semilla();
}
function guardar() { localStorage.setItem(CLAVE, JSON.stringify(S)); pintar(); }
addEventListener("storage", (e) => { if (e.key === CLAVE) { S = cargar(); pintar(); } });

const adulto = (id) => S.adultos.find((a) => a.id === id);
const nino = (id) => S.ninos.find((n) => n.id === id);
const salon = (id) => S.salones.find((s) => s.id === id);
const titulares = (fam) => S.adultos.filter((a) => a.familia === fam && a.titular);
const hijosDe = (fam) => S.ninos.filter((n) => n.familia === fam);
const eventoAbierto = (ninoId) => S.eventos.find((e) => e.nino === ninoId && e.estado === "ANUNCIADO");
const entregaHoy = (ninoId) => S.eventos.filter((e) => e.nino === ninoId && e.estado === "ENTREGADO").at(-1);
const nombreCorto = (a) => a.nombre.split(" ")[0];

// ---------- QR rotativo (TOTP de 30 s, como en el diseño de la Fase 1) ----------
const SECRETO_DEMO = new TextEncoder().encode("pequepass-demo-maria-fernanda");
async function codigoTotp(paso) {
  const key = await crypto.subtle.importKey("raw", SECRETO_DEMO, { name: "HMAC", hash: "SHA-1" }, false, ["sign"]);
  const buf = new ArrayBuffer(8); new DataView(buf).setUint32(4, paso);
  const mac = new Uint8Array(await crypto.subtle.sign("HMAC", key, buf));
  const o = mac[19] & 15;
  const n = ((mac[o] & 127) << 24 | mac[o + 1] << 16 | mac[o + 2] << 8 | mac[o + 3]) % 1e6;
  return String(n).padStart(6, "0");
}
const pasoActual = () => Math.floor(Date.now() / 30000);
async function qrVigente() { return `pq1.a1.${await codigoTotp(pasoActual())}`; }
async function verificarQr(texto) {
  const [pre, id, cod] = texto.split(".");
  if (pre !== "pq1") return null;
  for (const d of [0, -1, 1]) if (await codigoTotp(pasoActual() + d) === cod) return id;
  return null;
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
let G = null; // lectura en pantalla: { adultoId, resultado, metodo, sel: Set }
async function simularLectura(tipo, id) {
  if (tipo === "desconocida") { G = { resultado: "DESCONOCIDA", metodo: "Tarjeta" }; return pintar(); }
  let adultoId = id, metodo = "Tarjeta";
  if (tipo === "qr") { metodo = "QR del padre"; adultoId = await verificarQr(await qrVigente()); }
  const a = adulto(adultoId);
  const resultado = a.estado === "ACTIVO" ? "VERDE" : a.estado;
  const sel = new Set(a.ninos.filter((n) => !eventoAbierto(n) && !entregaHoy(n)));
  G = { adultoId, resultado, metodo, sel };
  if (navigator.vibrate) navigator.vibrate(resultado === "VERDE" ? 60 : [60, 50, 60]);
  pintar();
}
function avisarSalon() {
  const a = adulto(G.adultoId);
  const ninos = [...G.sel];
  for (const n of ninos) S.eventos.push({ id: "e" + Date.now() + n, adulto: a.id, nino: n, metodo: G.metodo, hora: Date.now(), estado: "ANUNCIADO" });
  toast(`Aviso enviado: ${ninos.map((n) => nombreCorto(nino(n))).join(" y ")}`);
  G.sel = new Set();
  guardar();
}
function vistaPorteria() {
  const cont = h("div", {});
  cont.append(rolTitulo("Lo que ve la portera", "Acerca la tarjeta al teléfono y en un segundo ve la cara del adulto, su carro y a quién puede llevarse."));
  cont.append(h("div", { class: "estado-red" }, h("span", { class: "punto" }), "En línea · lista actualizada ", hora(Date.now())));
  if (!G) cont.append(cajaLector());

  if (!G) {
    cont.append(h("div", { class: "espera" },
      h("div", { class: "ondas" }, h("span"), h("span"), h("span")),
      h("strong", {}, "Acerque la tarjeta"),
      h("p", {}, "o escanee el QR del padre")));
  } else if (G.resultado === "DESCONOCIDA") {
    cont.append(h("div", { class: "banner rojo" }, "Tarjeta desconocida"),
      h("p", { class: "consejo" }, "No está registrada en este colegio. No entregue al niño; avise a Dirección."));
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
    cont.append(h("button", { class: "secundario ancho", onclick: () => { G = null; pintar(); } }, "Siguiente carro"));
  }

  // Cola de espera
  const abiertos = S.eventos.filter((e) => e.estado === "ANUNCIADO");
  cont.append(h("h3", { class: "subtitulo" }, `En espera ahora (${abiertos.length})`));
  if (!abiertos.length) cont.append(h("p", { class: "vacio" }, "Nadie esperando en la reja."));
  for (const e of abiertos) {
    const a = adulto(e.adulto), n = nino(e.nino);
    cont.append(h("div", { class: "fila-evento" }, foto(a),
      h("div", { class: "txt" }, h("strong", {}, n.nombre), h("span", {}, `${a.nombre} · ${salon(n.salon).nombre}`)),
      h("span", { class: "tiempo", "data-desde": e.hora }, hace(e.hora))));
  }

  // Simulador
  const sim = h("details", { class: "simular", open: simAbierto, ontoggle: (e) => (simAbierto = e.target.open) },
    h("summary", {}, "Simular una lectura"),
    h("p", {}, "En la reja real, la portera solo acerca la tarjeta. Aquí puedes probar cada caso:"));
  const botones = h("div", { class: "botones-sim" });
  for (const a of S.adultos) botones.append(h("button", { class: "sim", onclick: () => simularLectura("tarjeta", a.id) }, foto(a), h("span", {}, a.nombre.split(" ").slice(0, 2).join(" ")), chipEstado(a)));
  botones.append(h("button", { class: "sim", onclick: () => simularLectura("qr") }, h("span", { class: "avatar qr-ico" }, "QR"), h("span", {}, "QR de María Fernanda"), h("span", { class: "chip neutro" }, "olvidó la tarjeta")));
  botones.append(h("button", { class: "sim", onclick: () => simularLectura("desconocida") }, h("span", { class: "avatar qr-ico" }, "?"), h("span", {}, "Tarjeta desconocida"), h("span", { class: "chip alerta" }, "no registrada")));
  sim.append(botones);
  cont.append(sim);
  return cont;
}

// ---------- PADRES (sesión de María Fernanda, titular) ----------
const YO = "a1";
function vistaPadres() {
  const yo = adulto(YO), fam = yo.familia;
  const cont = h("div", {});
  cont.append(rolTitulo("Lo que ve el padre o la madre", "Desde su celular: su QR por si olvida la tarjeta, quién puede buscar a sus hijos y cómo va la salida de hoy."));

  cont.append(h("div", { class: "saludo" }, foto(yo),
    h("div", {}, h("strong", {}, `Hola, ${nombreCorto(yo)}`), h("span", {}, hijosDe(fam).map((n) => nombreCorto(n)).join(" y ") + " · Kínder Los Girasoles"))));

  // QR
  const qr = h("div", { class: "tarjeta qr" },
    h("div", { class: "qr-cab" }, h("strong", {}, "Mi pase de retiro"), h("span", { class: "chip ok" }, "Funciona sin datos")),
    h("div", { id: "qrCaja", class: "qr-caja" }),
    h("div", { class: "qr-codigo", id: "qrCodigo" }, "··· ···"),
    h("div", { class: "barra" }, h("i", { id: "qrBarra" })),
    h("p", {}, "¿Olvidó la tarjeta? Muestre este código en la portería. Cambia cada 30 segundos, así una captura de pantalla no sirve después."));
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
        h("button", { onclick: () => { a.aprobaciones = [...(a.aprobaciones || []), YO]; a.estado = "ACTIVO"; toast(`${a.nombre} ya puede retirar`); guardar(); } }, "Aprobar"),
        h("button", { class: "secundario", onclick: () => { S.adultos = S.adultos.filter((x) => x !== a); toast("Solicitud rechazada"); guardar(); } }, "Rechazar"))));
  }

  // Hoy
  cont.append(h("h3", { class: "subtitulo" }, "Hoy"));
  for (const n of hijosDe(fam)) {
    const ab = eventoAbierto(n.id), ent = entregaHoy(n.id);
    let txt, cls;
    if (ab) { txt = `${adulto(ab.adulto).nombre} llegó a buscarle · ${hora(ab.hora)}`; cls = "sol"; }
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
      acciones.push(h("button", { class: "mini peligro", onclick: () => { if (!confirm(`¿Revocar a ${a.nombre}? La portería lo bloquea de inmediato.`)) return; a.estado = "REVOCADO"; a.revocadoPor = YO; toast(`${a.nombre} ya no puede retirar`); guardar(); } }, "Revocar"));
    cont.append(h("div", { class: "fila-evento" }, foto(a),
      h("div", { class: "txt" }, h("strong", {}, a.nombre + (a.id === YO ? " (tú)" : "")),
        h("span", {}, `${a.parentesco}${a.titular ? " · titular" : ""} · ${a.ninos.map((n) => nombreCorto(nino(n))).join(" y ")}`)),
      h("div", { class: "lado" }, chipEstado(a), acciones)));
  }
  cont.append(h("p", { class: "nota" }, "Cualquiera de los dos padres puede revocar solo. Para autorizar a alguien nuevo hacen falta los dos."));
  return cont;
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
function vistaDireccion() {
  const cont = h("div", {});
  cont.append(rolTitulo("Lo que ve Dirección", "Administra quién puede retirar a cada niño, registra las aprobaciones de los padres y vincula las tarjetas."));

  const activos = S.adultos.filter((a) => a.estado === "ACTIVO").length;
  const pend = S.adultos.filter((a) => a.estado === "PENDIENTE");
  const sinTarjeta = S.adultos.filter((a) => a.estado === "ACTIVO" && !a.tarjeta).length;
  cont.append(h("div", { class: "cifras" },
    h("div", { "data-tono": "cielo" }, h("b", {}, S.ninos.length), "Niños"),
    h("div", { "data-tono": "ok" }, h("b", {}, activos), "Adultos autorizados"),
    h("div", { "data-tono": "sol" }, h("b", {}, pend.length), "Esperan aprobación"),
    h("div", { "data-tono": "lila" }, h("b", {}, S.pool.length), "Tarjetas disponibles")));

  if (pend.length) {
    cont.append(h("h3", { class: "subtitulo" }, "Esperan aprobación"));
    for (const a of pend) {
      const faltan = titulares(a.familia).filter((t) => !(a.aprobaciones || []).includes(t.id));
      cont.append(h("div", { class: "tarjeta aviso-aprobar" },
        h("div", { class: "fila-evento" }, foto(a),
          h("div", { class: "txt" }, h("strong", {}, `${a.nombre} · ${a.parentesco}`),
            h("span", {}, `Para ${a.ninos.map((n) => nino(n).nombre).join(" y ")}. Falta: ${faltan.map((t) => t.nombre).join(" y ")}.`))),
        h("div", { class: "acciones" },
          h("button", { onclick: () => { a.aprobaciones = titulares(a.familia).map((t) => t.id); a.estado = "ACTIVO"; toast("Aprobación registrada en mesa"); guardar(); } }, "Registrar firma en mesa"))));
    }
  }
  if (sinTarjeta) cont.append(h("p", { class: "consejo" }, `${sinTarjeta} adulto${sinTarjeta > 1 ? "s" : ""} autorizado${sinTarjeta > 1 ? "s" : ""} sin tarjeta: puede${sinTarjeta > 1 ? "n" : ""} usar el QR o el retiro manual.`));

  // Agregar adulto
  cont.append(h("button", { class: "grande", onclick: () => { formAbierto = !formAbierto; pintar(); } }, formAbierto ? "Cerrar formulario" : "+ Agregar adulto autorizado"));
  if (formAbierto) cont.append(formularioAdulto());

  // Por familia
  cont.append(h("h3", { class: "subtitulo" }, "Niños y quién puede buscarlos"));
  const familias = [...new Set(S.ninos.map((n) => n.familia))];
  for (const f of familias) {
    const card = h("div", { class: "tarjeta familia" });
    card.append(h("div", { class: "familia-ninos" }, hijosDe(f).map((n) => h("span", { class: "nino-chip" }, h("span", { class: "avatar inicial " + salon(n.salon).color }, n.nombre[0]), h("span", {}, h("strong", {}, n.nombre), h("small", {}, salon(n.salon).nombre))))));
    for (const a of S.adultos.filter((x) => x.familia === f)) {
      const acciones = [];
      if (a.estado === "ACTIVO" && !a.tarjeta && S.pool.length)
        acciones.push(h("button", { class: "mini", onclick: () => { a.tarjeta = S.pool.shift(); toast(`Tarjeta ${a.tarjeta} vinculada a ${nombreCorto(a)}`); guardar(); } }, "Vincular tarjeta"));
      if (a.estado === "ACTIVO" && !a.titular)
        acciones.push(h("button", { class: "mini peligro", onclick: () => { a.estado = "REVOCADO"; a.revocadoPor = "direccion"; toast(`${a.nombre} revocado`); guardar(); } }, "Revocar"));
      if (a.estado === "REVOCADO")
        acciones.push(h("button", { class: "mini", onclick: () => { a.estado = "PENDIENTE"; a.aprobaciones = []; toast("Necesita de nuevo la firma de ambos padres"); guardar(); } }, "Volver a autorizar"));
      card.append(h("div", { class: "fila-evento" }, foto(a),
        h("div", { class: "txt" }, h("strong", {}, a.nombre),
          h("span", {}, `${a.parentesco}${a.titular ? " · titular" : ""} · ${a.placa ? a.vehiculo + " " + a.placa : a.vehiculo}`),
          h("span", { class: "fila" }, chipEstado(a), a.tarjeta ? h("span", { class: "chip neutro" }, a.tarjeta) : h("span", { class: "chip neutro" }, "sin tarjeta"))),
        h("div", { class: "lado" }, acciones)));
    }
    cont.append(card);
  }
  return cont;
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
    h("p", { class: "nota" }, "La foto se toma con la cámara del teléfono el día del registro."),
    h("button", { class: "grande" }, "Guardar"));
  f.addEventListener("submit", (e) => {
    e.preventDefault();
    const d = new FormData(f), fam = d.get("familia");
    const veh = (d.get("vehiculo") || "").trim();
    const m = veh.match(/([A-Z]{2}\d{3}[A-Z]{2})$/i);
    const ambos = d.get("ambos") === "on";
    S.adultos.push({
      id: "a" + Date.now(), nombre: d.get("nombre").trim(), parentesco: d.get("parentesco").trim(), titular: false,
      familia: fam, ninos: hijosDe(fam).map((n) => n.id),
      vehiculo: m ? veh.slice(0, m.index).trim() || "Vehículo" : veh || "A pie", placa: m ? m[1].toUpperCase() : "",
      tarjeta: null, estado: ambos ? "ACTIVO" : "PENDIENTE",
      aprobaciones: ambos ? titulares(fam).map((t) => t.id) : [titulares(fam)[0].id],
      look: S.adultos.length,
    });
    formAbierto = false;
    toast(ambos ? "Adulto autorizado. Ya puede vincular su tarjeta." : "Guardado. Falta la aprobación del otro padre.");
    guardar();
  });
  return f;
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
  if (!abiertos.length) cont.append(h("div", { class: "tarjeta vacio-grande" }, h("strong", {}, "Nadie esperando"), h("span", {}, "Cuando la portera avise, aparece aquí con la foto de quien vino.")));
  for (const e of abiertos) {
    const a = adulto(e.adulto), n = nino(e.nino);
    cont.append(h("div", { class: "tarjeta llamado" },
      h("div", { class: "llamado-nino" }, h("span", { class: "avatar inicial grande " + s.color }, n.nombre[0]), h("div", {}, h("strong", {}, n.nombre), h("span", { class: "tiempo", "data-desde": e.hora }, hace(e.hora)))),
      h("div", { class: "llamado-adulto" }, foto(a), h("div", {}, h("span", { class: "etq" }, "Lo vino a buscar"), h("strong", {}, a.nombre), h("span", {}, `${a.parentesco} · ${e.metodo}`))),
      h("button", { class: "grande", onclick: () => { e.estado = "ENTREGADO"; e.entregado = Date.now(); toast(`${nombreCorto(n)} salió con ${nombreCorto(a)}`); guardar(); } }, "Entregado")));
  }

  cont.append(h("h3", { class: "subtitulo" }, `Todavía en el salón (${quedan.length})`));
  cont.append(h("div", { class: "fila-chips" }, quedan.length ? quedan.map((n) => h("span", { class: "nino-chip" }, h("span", { class: "avatar inicial " + s.color }, n.nombre[0]), n.nombre)) : h("p", { class: "vacio" }, "Todos salieron.")));

  if (entregados.length) {
    cont.append(h("h3", { class: "subtitulo" }, "Ya se fueron"));
    for (const e of entregados.slice().reverse()) {
      const a = adulto(e.adulto), n = nino(e.nino);
      cont.append(h("div", { class: "fila-evento hecho" }, foto(a),
        h("div", { class: "txt" }, h("strong", {}, n.nombre), h("span", {}, `con ${a.nombre} (${a.parentesco.toLowerCase()})`)),
        h("span", { class: "hora" }, hora(e.entregado))));
    }
  }
  return cont;
}

// ---------- Navegación y ciclo ----------
let rol = location.hash.slice(1) || "porteria";
const VISTAS = { porteria: vistaPorteria, padres: vistaPadres, direccion: vistaDireccion, maestras: vistaMaestras };
if (!VISTAS[rol]) rol = "porteria";
function pintar() {
  for (const b of document.querySelectorAll("#roles button")) b.classList.toggle("activa", b.dataset.rol === rol);
  const pos = scrollY;
  $("#vista").replaceChildren(VISTAS[rol]());
  scrollTo(0, pos);
  if (rol === "padres") { qrPaso = -1; pintarQr(); }
}
for (const b of document.querySelectorAll("#roles button")) {
  b.onclick = () => { rol = b.dataset.rol; history.replaceState(null, "", "#" + rol); pintar(); scrollTo(0, 0); };
}
$("#reiniciar").onclick = () => {
  if (!confirm("¿Volver a los datos de ejemplo? Se borra lo que hiciste en la demostración.")) return;
  S = semilla(); G = null; formAbierto = false; guardar(); toast("Demostración reiniciada");
};
setInterval(() => {
  for (const el of document.querySelectorAll("[data-desde]")) el.textContent = hace(+el.dataset.desde);
  const r = $("#reloj"); if (r) r.textContent = hora(Date.now());
  pintarQr();
}, 1000);
pintar();
