"use strict";

var test = require("node:test");
var assert = require("node:assert/strict");
var handler = require("../api/contact-links");

function responseDouble() {
  return {
    headers: {},
    statusCode: 200,
    setHeader: function (name, value) { this.headers[name] = value; },
    status: function (code) { this.statusCode = code; return this; },
    json: function (body) { this.body = body; return this; }
  };
}

function request(overrides) {
  return Object.assign({
    method: "POST",
    headers: {
      host: "nellcstudio.vercel.app",
      origin: "https://nellcstudio.vercel.app",
      "content-type": "application/json"
    }
  }, overrides || {});
}

test.beforeEach(function () {
  process.env.CONTACT_EMAIL = "inbox@example.com";
});

test.after(function () {
  delete process.env.CONTACT_EMAIL;
});

test("returns only the configured recipient without caching it", function () {
  var res = responseDouble();
  handler(request(), res);

  assert.equal(res.statusCode, 200);
  assert.deepEqual(res.body, { success: true, recipient: "inbox@example.com" });
  assert.equal(res.headers["Cache-Control"], "no-store");
});

test("accepts a configured display-name address and returns only its email", function () {
  process.env.CONTACT_EMAIL = "Nell C Studio <inbox@example.com>";
  var res = responseDouble();
  handler(request(), res);

  assert.equal(res.statusCode, 200);
  assert.deepEqual(res.body, { success: true, recipient: "inbox@example.com" });
});

test("rejects cross-origin and non-POST requests", function () {
  var crossOrigin = responseDouble();
  handler(request({
    headers: {
      host: "nellcstudio.vercel.app",
      origin: "https://attacker.example",
      "content-type": "application/json"
    }
  }), crossOrigin);
  assert.equal(crossOrigin.statusCode, 403);

  var wrongMethod = responseDouble();
  handler(request({ method: "GET" }), wrongMethod);
  assert.equal(wrongMethod.statusCode, 405);
  assert.equal(wrongMethod.headers.Allow, "POST");
});

test("fails generically when the recipient is absent or invalid", function () {
  process.env.CONTACT_EMAIL = "not-an-address";
  var res = responseDouble();
  handler(request(), res);

  assert.equal(res.statusCode, 503);
  assert.deepEqual(res.body, {
    success: false,
    error: "Las opciones de correo no están disponibles."
  });
});

test("fails generically when the recipient is not configured", function () {
  delete process.env.CONTACT_EMAIL;
  var res = responseDouble();
  handler(request(), res);

  assert.equal(res.statusCode, 503);
  assert.deepEqual(res.body, {
    success: false,
    error: "Las opciones de correo no están disponibles."
  });
});
