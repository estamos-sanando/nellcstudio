"use strict";

var EMAIL_RE = /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]{2,}$/;

function getRecipient(value) {
  if (typeof value !== "string") return "";
  var normalized = value.trim();
  var namedAddress = normalized.match(/<\s*([^<>\s@]+@[^<>\s@]+\.[^<>\s@]+)\s*>/);
  var address = namedAddress ? namedAddress[1] : normalized;
  return EMAIL_RE.test(address) ? address : "";
}

function send(res, status, body) {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Content-Type-Options", "nosniff");
  return res.status(status).json(body);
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

module.exports = function contactLinksHandler(req, res) {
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

  var recipient = getRecipient(process.env.CONTACT_EMAIL);
  if (!recipient) {
    return send(res, 503, {
      success: false,
      error: "Las opciones de correo no están disponibles."
    });
  }

  return send(res, 200, { success: true, recipient: recipient });
};
