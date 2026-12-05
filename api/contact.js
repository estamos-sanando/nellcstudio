"use strict";

var crypto = require("node:crypto");
var net = require("node:net");

var RATE_WINDOW_SECONDS = 600;
var RATE_LIMIT = 5;
var MAX_BODY_BYTES = 16 * 1024;
var EMAIL_RE = /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]{2,}$/;
var PROJECT_TYPES = new Set([
  "",
  "Videojuego o newsgame",
  "Gamificación",
  "Aplicación digital",
  "Producción de contenidos",
  "Propuesta de colaboración",
  "Otro"
]);

function send(res, status, body) {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Content-Type-Options", "nosniff");
  return res.status(status).json(body);
}

function validText(value, min, max) {
  return typeof value === "string" &&
    value.trim().length >= min &&
    value.trim().length <= max &&
    !/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/.test(value);
}

function getClientIp(req) {
  var forwarded = req.headers["x-forwarded-for"];
  if (typeof forwarded !== "string") return "";
  var candidates = forwarded.split(",").map(function (part) { return part.trim(); });
  // Vercel appends the connecting client address to its trusted forwarding chain.
  for (var i = candidates.length - 1; i >= 0; i--) {
    if (net.isIP(candidates[i])) return candidates[i];
  }
  return "";
}

function isSameOrigin(req) {
  var origin = req.headers.origin;
  var host = req.headers.host;
  if (typeof origin !== "string" || typeof host !== "string") return false;
  try {
    var parsed = new URL(origin);
    return (parsed.protocol === "https:" || parsed.protocol === "http:") &&
      parsed.host.toLowerCase() === host.toLowerCase();
  } catch (_) {
    return false;
  }
}

async function checkRateLimit(ip) {
  var redisUrl = process.env.UPSTASH_REDIS_REST_URL;
  var redisToken = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!redisUrl || !redisToken) throw new Error("Rate limiter is not configured");

  var key = "nellcstudio:contact:" +
    crypto.createHash("sha256").update(ip).digest("hex");
  var script =
    "local n=redis.call('INCR',KEYS[1]); " +
    "if n==1 then redis.call('EXPIRE',KEYS[1],ARGV[1]); end; " +
    "return n";
  var controller = new AbortController();
  var timeout = setTimeout(function () { controller.abort(); }, 3000);
  try {
    var response = await fetch(redisUrl.replace(/\/+$/, "") + "/pipeline", {
      method: "POST",
      headers: {
        Authorization: "Bearer " + redisToken,
        "Content-Type": "application/json"
      },
      body: JSON.stringify([["EVAL", script, "1", key, String(RATE_WINDOW_SECONDS)]]),
      signal: controller.signal
    });
    if (!response.ok) throw new Error("Rate limiter request failed");
    var result = await response.json();
    var count = result && result[0] && Number(result[0].result);
    if (!Number.isFinite(count) || count < 1) throw new Error("Invalid rate limiter response");
    return count <= RATE_LIMIT;
  } finally {
    clearTimeout(timeout);
  }
}

async function sendEmail(data) {
  var apiKey = process.env.RESEND_API_KEY;
  var recipient = process.env.CONTACT_EMAIL;
  var sender = process.env.CONTACT_FROM_EMAIL;
  if (!apiKey || !recipient || !sender) throw new Error("Email service is not configured");

  var controller = new AbortController();
  var timeout = setTimeout(function () { controller.abort(); }, 10000);
  try {
    var response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: "Bearer " + apiKey,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        from: sender,
        to: [recipient],
        reply_to: data.email,
        subject: "Nuevo mensaje desde Nell C Studio",
        text: [
          "Nombre: " + data.nombre,
          "Email: " + data.email,
          "Organización: " + (data.organizacion || "—"),
          "Tipo de proyecto: " + (data.tipo_de_proyecto || "—"),
          "",
          "Mensaje:",
          data.mensaje
        ].join("\n")
      }),
      signal: controller.signal
    });
    if (!response.ok) throw new Error("Email provider rejected the message");
  } finally {
    clearTimeout(timeout);
  }
}

module.exports = async function contactHandler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return send(res, 405, { success: false, error: "Método no permitido." });
  }
  if (!isSameOrigin(req)) {
    return send(res, 403, { success: false, error: "Solicitud no permitida." });
  }
  if (!/^application\/json(?:\s*;|$)/i.test(req.headers["content-type"] || "")) {
    return send(res, 415, { success: false, error: "Formato no permitido." });
  }
  if (req.headers["content-length"] &&
      Number(req.headers["content-length"]) > MAX_BODY_BYTES) {
    return send(res, 413, { success: false, error: "Solicitud demasiado grande." });
  }

  var ip = getClientIp(req);
  if (!ip) return send(res, 400, { success: false, error: "Solicitud no válida." });

  var allowed;
  try {
    allowed = await checkRateLimit(ip);
  } catch (_) {
    // Fail closed: no email is sent if abuse protection is unavailable.
    return send(res, 503, { success: false, error: "El servicio no está disponible." });
  }
  if (!allowed) {
    res.setHeader("Retry-After", String(RATE_WINDOW_SECONDS));
    return send(res, 429, { success: false, error: "Demasiados intentos. Probá más tarde." });
  }

  var body;
  try {
    body = req.body;
  } catch (_) {
    return send(res, 400, { success: false, error: "Revisá los datos del formulario." });
  }
  if (typeof body === "string") {
    if (Buffer.byteLength(body, "utf8") > MAX_BODY_BYTES) {
      return send(res, 413, { success: false, error: "Solicitud demasiado grande." });
    }
    try {
      body = JSON.parse(body);
    } catch (_) {
      return send(res, 400, { success: false, error: "Revisá los datos del formulario." });
    }
  }
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return send(res, 400, { success: false, error: "Revisá los datos del formulario." });
  }
  try {
    if (Buffer.byteLength(JSON.stringify(body), "utf8") > MAX_BODY_BYTES) {
      return send(res, 413, { success: false, error: "Solicitud demasiado grande." });
    }
  } catch (_) {
    return send(res, 400, { success: false, error: "Revisá los datos del formulario." });
  }

  // Honeypot: acknowledge quietly to avoid helping bots tune their requests.
  if (typeof body.website === "string" && body.website.trim()) {
    return send(res, 200, { success: true });
  }

  var data = {
    nombre: body.nombre,
    email: body.email,
    organizacion: body.organizacion === undefined ? "" : body.organizacion,
    tipo_de_proyecto: body.tipo_de_proyecto === undefined ? "" : body.tipo_de_proyecto,
    mensaje: body.mensaje
  };
  if (!validText(data.nombre, 2, 100) ||
      !validText(data.email, 3, 254) ||
      !EMAIL_RE.test(data.email.trim()) ||
      !validText(data.organizacion, 0, 120) ||
      !validText(data.tipo_de_proyecto, 0, 80) ||
      !PROJECT_TYPES.has(data.tipo_de_proyecto) ||
      !validText(data.mensaje, 10, 5000)) {
    return send(res, 400, { success: false, error: "Revisá los datos del formulario." });
  }

  try {
    await sendEmail({
      nombre: data.nombre.trim(),
      email: data.email.trim(),
      organizacion: data.organizacion.trim(),
      tipo_de_proyecto: data.tipo_de_proyecto,
      mensaje: data.mensaje.trim()
    });
    return send(res, 200, { success: true });
  } catch (_) {
    // Provider errors, credentials, and message contents are never returned.
    return send(res, 502, { success: false, error: "No se pudo enviar el mensaje." });
  }
};

module.exports.config = {
  api: {
    bodyParser: {
      sizeLimit: "16kb"
    }
  }
};
