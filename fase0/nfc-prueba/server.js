// PequePass · servidor de la Fase 0 (prueba NFC + demostración).
// Sirve los archivos estáticos y, para la demostración, "salas" en memoria que
// sincronizan varios aparatos (portero, padre, TV) con Server-Sent Events.
// Sin dependencias. Los datos de las salas son ficticios y se pierden al reiniciar.
"use strict";
const http = require("http");
const crypto = require("crypto");
const fs = require("fs");
const path = require("path");

const RAIZ = path.join(__dirname, "public");
const PUERTO = Number(process.env.PORT) || 8080;
const MAX_SALAS = 300;
const MAX_CUERPO = 256 * 1024;
const VIDA_SALA_MS = 48 * 3600 * 1000;
const MAX_CLIENTES_SALA = 40;   // aparatos conectados a la vez en una sala
const MAX_CONEXIONES_IP = 12;   // conexiones en vivo abiertas por una misma IP

// ---------- Cabeceras de seguridad (todas las respuestas) ----------
const SEGURIDAD = {
  "content-security-policy": [
    "default-src 'self'", "script-src 'self'", "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data:", "font-src 'self'", "connect-src 'self'", "media-src 'self' blob:",
    "worker-src 'self'", "manifest-src 'self'", "object-src 'none'", "base-uri 'none'",
    "form-action 'self'", "frame-ancestors 'none'",
  ].join("; "),
  "strict-transport-security": "max-age=31536000; includeSubDomains",
  "x-content-type-options": "nosniff",
  "x-frame-options": "DENY",
  "referrer-policy": "no-referrer",
  "permissions-policy": "camera=(self), microphone=(), geolocation=(), payment=(), usb=()",
  "cross-origin-opener-policy": "same-origin",
  "cross-origin-resource-policy": "same-origin",
};

// ---------- Límite de peticiones por IP (ventana fija de 1 minuto) ----------
// Frena a quien intente adivinar códigos de sala o llenar el servidor.
const LIMITES = { api: 240, escritura: 90, crear: 20, archivos: 600 }; // por minuto
const cuentas = new Map(); // "ip|tipo" -> { n, desde }
function excede(ip, tipo) {
  const k = ip + "|" + tipo, ahora = Date.now();
  let c = cuentas.get(k);
  if (!c || ahora - c.desde > 60000) { c = { n: 0, desde: ahora }; cuentas.set(k, c); }
  return ++c.n > LIMITES[tipo];
}
setInterval(() => { const lim = Date.now() - 60000; for (const [k, c] of cuentas) if (c.desde < lim) cuentas.delete(k); }, 60000).unref();
const conexionesIp = new Map();
// Railway pone la IP real del cliente al final de X-Forwarded-For.
function ipDe(req) {
  const xff = String(req.headers["x-forwarded-for"] || "").split(",").map((x) => x.trim()).filter(Boolean);
  return xff.length ? xff[xff.length - 1] : req.socket.remoteAddress || "?";
}

const TIPOS = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8", ".webmanifest": "application/manifest+json",
  ".woff2": "font/woff2", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png",
};

// ---------- Salas ----------
const salas = new Map(); // codigo -> { version, state, clientes:Set<res>, tocada }
const codigoValido = (c) => /^[A-Z0-9]{3,8}$/.test(c);
function sala(codigo, crear, ip) {
  let s = salas.get(codigo);
  if (!s && crear) {
    if (salas.size >= MAX_SALAS) return null;
    if (ip && excede(ip, "crear")) return null;
    // inst cambia si la sala se crea de nuevo (por ejemplo, tras reiniciar el servidor):
    // así los aparatos saben que deben aceptar la versión nueva aunque sea menor.
    s = { inst: crypto.randomBytes(4).toString("hex"), version: 0, state: null, clientes: new Set(), tocada: Date.now() };
    salas.set(codigo, s);
  }
  if (s) s.tocada = Date.now();
  return s;
}
function difundir(s) {
  const msg = `data: ${JSON.stringify(foto(s))}\n\n`;
  for (const c of s.clientes) c.write(msg);
}
setInterval(() => {
  const limite = Date.now() - VIDA_SALA_MS;
  for (const [k, s] of salas) if (s.tocada < limite && s.clientes.size === 0) salas.delete(k);
}, 3600 * 1000).unref();

const foto = (s) => ({ inst: s.inst, version: s.version, state: s.state });
function json(res, status, cuerpo) {
  res.writeHead(status, { ...SEGURIDAD, "content-type": "application/json; charset=utf-8", "cache-control": "no-store" });
  res.end(JSON.stringify(cuerpo));
}
function leerCuerpo(req) {
  return new Promise((ok, mal) => {
    let n = 0; const partes = [];
    req.on("data", (d) => { n += d.length; if (n > MAX_CUERPO) { mal(new Error("grande")); req.destroy(); } else partes.push(d); });
    req.on("end", () => ok(Buffer.concat(partes).toString("utf8")));
    req.on("error", mal);
  });
}

async function api(req, res, codigo, resto) {
  const ip = ipDe(req);
  if (excede(ip, "api")) return json(res, 429, { error: "demasiadas" });
  if (!codigoValido(codigo)) return json(res, 400, { error: "codigo" });

  if (resto === "/eventos" && req.method === "GET") {
    const abiertas = conexionesIp.get(ip) || 0;
    if (abiertas >= MAX_CONEXIONES_IP) return json(res, 429, { error: "conexiones" });
    const s = sala(codigo, true, ip);
    if (!s) return json(res, 503, { error: "lleno" });
    if (s.clientes.size >= MAX_CLIENTES_SALA) return json(res, 503, { error: "sala llena" });
    res.writeHead(200, { ...SEGURIDAD, "content-type": "text/event-stream", "cache-control": "no-cache", connection: "keep-alive", "x-accel-buffering": "no" });
    res.write(`data: ${JSON.stringify(foto(s))}\n\n`);
    s.clientes.add(res);
    conexionesIp.set(ip, abiertas + 1);
    const ping = setInterval(() => res.write(": ping\n\n"), 20000);
    req.on("close", () => {
      clearInterval(ping); s.clientes.delete(res);
      const n = (conexionesIp.get(ip) || 1) - 1;
      if (n > 0) conexionesIp.set(ip, n); else conexionesIp.delete(ip);
    });
    return;
  }
  if (resto === "" && req.method === "GET") {
    const s = sala(codigo, true, ip);
    if (!s) return json(res, 503, { error: "lleno" });
    return json(res, 200, foto(s));
  }
  if (resto === "" && req.method === "PUT") {
    if (excede(ip, "escritura")) return json(res, 429, { error: "demasiadas" });
    if (!/^application\/json/.test(req.headers["content-type"] || "")) return json(res, 415, { error: "tipo" });
    let datos;
    try { datos = JSON.parse(await leerCuerpo(req)); } catch { return json(res, 400, { error: "cuerpo" }); }
    if (!datos || typeof datos.state !== "object" || !Number.isInteger(datos.base)) return json(res, 400, { error: "forma" });
    if (!datos.state || Array.isArray(datos.state)) return json(res, 400, { error: "forma" });
    const s = sala(codigo, true, ip);
    if (!s) return json(res, 503, { error: "lleno" });
    // Concurrencia optimista: si otro aparato escribió antes, se devuelve lo último.
    if (datos.base !== s.version || (datos.inst && datos.inst !== s.inst)) return json(res, 409, foto(s));
    s.state = datos.state; s.version += 1;
    difundir(s);
    return json(res, 200, { inst: s.inst, version: s.version });
  }
  json(res, 404, { error: "ruta" });
}

// ---------- Archivos ----------
function servir(req, res, ruta) {
  let decodificada;
  try { decodificada = decodeURIComponent(ruta); } catch { res.writeHead(400, SEGURIDAD); return res.end(); }
  if (decodificada.includes("\0")) { res.writeHead(400, SEGURIDAD); return res.end(); }
  let archivo = path.normalize(path.join(RAIZ, decodificada));
  if (archivo !== RAIZ && !archivo.startsWith(RAIZ + path.sep)) { res.writeHead(403, SEGURIDAD); return res.end(); }
  fs.stat(archivo, (err, st) => {
    if (!err && st.isDirectory()) {
      if (!ruta.endsWith("/")) { res.writeHead(301, { ...SEGURIDAD, location: ruta + "/" }); return res.end(); }
      archivo = path.join(archivo, "index.html");
    }
    fs.readFile(archivo, (err2, datos) => {
      if (err2) { res.writeHead(404, { ...SEGURIDAD, "content-type": "text/plain; charset=utf-8" }); return res.end("No encontrado"); }
      const ext = path.extname(archivo);
      res.writeHead(200, {
        ...SEGURIDAD,
        "content-type": TIPOS[ext] || "application/octet-stream",
        "cache-control": ext === ".woff2" ? "public, max-age=31536000, immutable" : "no-cache",
      });
      res.end(datos);
    });
  });
}

http.createServer((req, res) => {
  try { atender(req, res); }
  catch (e) { console.error("error", e && e.message); if (!res.headersSent) { res.writeHead(500, SEGURIDAD); } res.end(); }
}).listen(PUERTO, () => console.log(`PequePass fase 0 escuchando en :${PUERTO}`));

function atender(req, res) {
  let url;
  try { url = new URL(req.url, "http://x"); } catch { res.writeHead(400, SEGURIDAD); return res.end(); }
  const p = url.pathname;
  let m;
  if ((m = p.match(/^\/api\/salas\/([^/]+)(\/eventos)?$/))) return api(req, res, m[1].toUpperCase(), m[2] || "").catch(() => { if (!res.headersSent) json(res, 500, { error: "interno" }); });
  // Enlaces cortos para escribir en un TV o mandar por WhatsApp.
  if ((m = p.match(/^\/tv\/([A-Za-z0-9]{3,8})(?:\/([A-Za-z0-9]{1,8}))?\/?$/))) { res.writeHead(302, { ...SEGURIDAD, location: `/demo/?sala=${m[1].toUpperCase()}&tv=${(m[2] || "todos").toUpperCase()}` }); return res.end(); }
  if ((m = p.match(/^\/d\/([A-Za-z0-9]{3,8})\/?$/))) { res.writeHead(302, { ...SEGURIDAD, location: `/demo/?sala=${m[1].toUpperCase()}` }); return res.end(); }
  if (req.method !== "GET" && req.method !== "HEAD") { res.writeHead(405, SEGURIDAD); return res.end(); }
  if (excede(ipDe(req), "archivos")) { res.writeHead(429, SEGURIDAD); return res.end(); }
  servir(req, res, p);
}
// Un error inesperado no debe tumbar el servidor para todos.
process.on("uncaughtException", (e) => console.error("no capturado", e && e.message));
