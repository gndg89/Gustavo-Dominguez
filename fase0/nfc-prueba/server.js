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

const TIPOS = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8", ".webmanifest": "application/manifest+json",
  ".woff2": "font/woff2", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png",
};

// ---------- Salas ----------
const salas = new Map(); // codigo -> { version, state, clientes:Set<res>, tocada }
const codigoValido = (c) => /^[A-Z0-9]{3,8}$/.test(c);
function sala(codigo, crear) {
  let s = salas.get(codigo);
  if (!s && crear) {
    if (salas.size >= MAX_SALAS) return null;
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
  res.writeHead(status, { "content-type": "application/json", "cache-control": "no-store" });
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
  if (!codigoValido(codigo)) return json(res, 400, { error: "codigo" });

  if (resto === "/eventos" && req.method === "GET") {
    const s = sala(codigo, true);
    if (!s) return json(res, 503, { error: "lleno" });
    res.writeHead(200, { "content-type": "text/event-stream", "cache-control": "no-cache", connection: "keep-alive", "x-accel-buffering": "no" });
    res.write(`data: ${JSON.stringify(foto(s))}\n\n`);
    s.clientes.add(res);
    const ping = setInterval(() => res.write(": ping\n\n"), 20000);
    req.on("close", () => { clearInterval(ping); s.clientes.delete(res); });
    return;
  }
  if (resto === "" && req.method === "GET") {
    const s = sala(codigo, true);
    if (!s) return json(res, 503, { error: "lleno" });
    return json(res, 200, foto(s));
  }
  if (resto === "" && req.method === "PUT") {
    let datos;
    try { datos = JSON.parse(await leerCuerpo(req)); } catch { return json(res, 400, { error: "cuerpo" }); }
    if (!datos || typeof datos.state !== "object" || !Number.isInteger(datos.base)) return json(res, 400, { error: "forma" });
    const s = sala(codigo, true);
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
  let archivo = path.normalize(path.join(RAIZ, decodeURIComponent(ruta)));
  if (!archivo.startsWith(RAIZ)) { res.writeHead(403); return res.end(); }
  fs.stat(archivo, (err, st) => {
    if (!err && st.isDirectory()) {
      if (!ruta.endsWith("/")) { res.writeHead(301, { location: ruta + "/" }); return res.end(); }
      archivo = path.join(archivo, "index.html");
    }
    fs.readFile(archivo, (err2, datos) => {
      if (err2) { res.writeHead(404, { "content-type": "text/plain; charset=utf-8" }); return res.end("No encontrado"); }
      const ext = path.extname(archivo);
      res.writeHead(200, {
        "content-type": TIPOS[ext] || "application/octet-stream",
        "cache-control": ext === ".woff2" ? "public, max-age=31536000, immutable" : "no-cache",
      });
      res.end(datos);
    });
  });
}

http.createServer((req, res) => {
  const url = new URL(req.url, "http://x");
  const p = url.pathname;
  let m;
  if ((m = p.match(/^\/api\/salas\/([^/]+)(\/eventos)?$/))) return api(req, res, m[1].toUpperCase(), m[2] || "");
  // Enlaces cortos para escribir en un TV o mandar por WhatsApp.
  if ((m = p.match(/^\/tv\/([A-Za-z0-9]{3,8})(?:\/([A-Za-z0-9]{1,8}))?\/?$/))) { res.writeHead(302, { location: `/demo/?sala=${m[1].toUpperCase()}&tv=${(m[2] || "todos").toUpperCase()}` }); return res.end(); }
  if ((m = p.match(/^\/d\/([A-Za-z0-9]{3,8})\/?$/))) { res.writeHead(302, { location: `/demo/?sala=${m[1].toUpperCase()}` }); return res.end(); }
  if (req.method !== "GET" && req.method !== "HEAD") { res.writeHead(405); return res.end(); }
  servir(req, res, p);
}).listen(PUERTO, () => console.log(`PequePass fase 0 escuchando en :${PUERTO}`));
