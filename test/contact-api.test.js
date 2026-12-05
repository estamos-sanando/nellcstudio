"use strict";

var test = require("node:test");
var assert = require("node:assert/strict");
var handler = require("../api/contact");

var ENV_KEYS = [
  "CONTACT_EMAIL",
  "CONTACT_FROM_EMAIL",
  "RESEND_API_KEY",
  "UPSTASH_REDIS_REST_URL",
  "UPSTASH_REDIS_REST_TOKEN"
];
var validBody = {
  nombre: "Antonella",
  email: "visitante@example.com",
  organizacion: "Estudio",
  tipo_de_proyecto: "Gamificación",
  mensaje: "Quiero conversar sobre un proyecto nuevo.",
  website: ""
};

function responseDouble() {
  return {
    headers: {},
    statusCode: 200,
    setHeader: function (name, value) { this.headers[name] = value; },
    status: function (code) { this.statusCode = code; return this; },
    json: function (body) { this.body = body; return this; }
  };
}

function request(body, overrides) {
  return Object.assign({
    method: "POST",
    headers: {
      host: "nellcstudio.vercel.app",
      origin: "https://nellcstudio.vercel.app",
      "content-type": "application/json",
      "content-length": "200",
      "x-forwarded-for": "203.0.113.20"
    },
    body: body
  }, overrides || {});
}

function setEnvironment() {
  process.env.CONTACT_EMAIL = "inbox@example.com";
  process.env.CONTACT_FROM_EMAIL = "Portfolio <contact@example.com>";
  process.env.RESEND_API_KEY = "test-resend-secret";
  process.env.UPSTASH_REDIS_REST_URL = "https://redis.example";
  process.env.UPSTASH_REDIS_REST_TOKEN = "test-redis-secret";
}

test.beforeEach(function () {
  setEnvironment();
});

test.after(function () {
  ENV_KEYS.forEach(function (key) { delete process.env[key]; });
});

test("sends only validated fields using private server credentials", async function () {
  var calls = [];
  global.fetch = async function (url, options) {
    calls.push({ url: url, options: options });
    if (url.endsWith("/pipeline")) {
      return { ok: true, json: async function () { return [{ result: 1 }]; } };
    }
    return { ok: true };
  };
  var res = responseDouble();
  await handler(request(validBody), res);

  assert.equal(res.statusCode, 200);
  assert.deepEqual(res.body, { success: true });
  assert.equal(calls.length, 2);
  var mail = JSON.parse(calls[1].options.body);
  assert.deepEqual(mail.to, ["inbox@example.com"]);
  assert.equal(mail.reply_to, validBody.email);
  assert.match(calls[1].options.headers.Authorization, /^Bearer test-resend-secret$/);
  assert.match(calls[0].options.headers.Authorization, /^Bearer test-redis-secret$/);
  assert.equal(Object.hasOwn(mail, "website"), false);
});

test("rejects invalid fields before contacting the mail provider", async function () {
  var mailCalled = false;
  global.fetch = async function (url) {
    if (url.endsWith("/pipeline")) {
      return { ok: true, json: async function () { return [{ result: 1 }]; } };
    }
    mailCalled = true;
    return { ok: true };
  };
  var res = responseDouble();
  await handler(request(Object.assign({}, validBody, { email: "not-an-email" })), res);
  assert.equal(res.statusCode, 400);
  assert.equal(mailCalled, false);
});

test("honeypot submissions are acknowledged but never emailed", async function () {
  var mailCalled = false;
  global.fetch = async function (url) {
    if (url.endsWith("/pipeline")) {
      return { ok: true, json: async function () { return [{ result: 1 }]; } };
    }
    mailCalled = true;
    return { ok: true };
  };
  var res = responseDouble();
  await handler(request(Object.assign({}, validBody, { website: "bot-filled-this" })), res);
  assert.equal(res.statusCode, 200);
  assert.equal(res.body.success, true);
  assert.equal(mailCalled, false);
});

test("enforces the per-IP request limit", async function () {
  global.fetch = async function () {
    return { ok: true, json: async function () { return [{ result: 6 }]; } };
  };
  var res = responseDouble();
  await handler(request(validBody), res);
  assert.equal(res.statusCode, 429);
  assert.equal(res.headers["Retry-After"], "600");
});

test("fails closed if the rate limiter is unavailable", async function () {
  global.fetch = async function () { return { ok: false }; };
  var res = responseDouble();
  await handler(request(validBody), res);
  assert.equal(res.statusCode, 503);
  assert.equal(res.body.error, "El servicio no está disponible.");
});

test("returns a generic error if the email provider rejects the send", async function () {
  global.fetch = async function (url) {
    if (url.endsWith("/pipeline")) {
      return { ok: true, json: async function () { return [{ result: 1 }]; } };
    }
    return { ok: false, status: 401, text: async function () { return "secret provider detail"; } };
  };
  var res = responseDouble();
  await handler(request(validBody), res);
  assert.equal(res.statusCode, 502);
  assert.deepEqual(res.body, { success: false, error: "No se pudo enviar el mensaje." });
  assert.equal(JSON.stringify(res.body).includes("secret"), false);
});

test("rejects cross-origin requests and non-POST methods", async function () {
  var res = responseDouble();
  await handler(request(validBody, {
    headers: Object.assign({}, request(validBody).headers, { origin: "https://evil.example" })
  }), res);
  assert.equal(res.statusCode, 403);

  var methodRes = responseDouble();
  await handler(request(validBody, { method: "GET" }), methodRes);
  assert.equal(methodRes.statusCode, 405);
  assert.equal(methodRes.headers.Allow, "POST");
});
