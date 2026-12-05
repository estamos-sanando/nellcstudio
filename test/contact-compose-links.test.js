"use strict";

var test = require("node:test");
var assert = require("node:assert/strict");
var fs = require("node:fs");
var vm = require("node:vm");

function runContactForm() {
  var nodes = Object.create(null);
  function node(name) {
    if (!nodes[name]) {
      nodes[name] = {
        value: "",
        textContent: "",
        className: "",
        attributes: {},
        listeners: {},
        addEventListener: function (type, callback) {
          this.listeners[type] = callback;
        },
        setAttribute: function (key, value) { this.attributes[key] = value; },
        removeAttribute: function (key) { delete this.attributes[key]; },
        getAttribute: function (key) { return this.attributes[key] || null; },
        focus: function () {},
        showModal: function () { this.open = true; },
        close: function () { this.open = false; }
      };
    }
    return nodes[name];
  }

  var form = node("contactForm");
  form.elements = {
    nombre: node("nombre"),
    email: node("email"),
    organizacion: node("organizacion"),
    tipo_de_proyecto: node("tipo_de_proyecto"),
    mensaje: node("mensaje"),
    website: node("website")
  };

  var source = fs.readFileSync(require.resolve("../js/contact.js"), "utf8");
  var context = {
    document: { getElementById: node },
    URL: URL,
    URLSearchParams: URLSearchParams,
    window: { location: { href: "" } }
  };
  vm.runInNewContext(source, context, { filename: "contact.js" });

  Object.assign(form.elements.nombre, { value: "Ana Pérez" });
  Object.assign(form.elements.email, { value: "ana+test@example.org" });
  Object.assign(form.elements.organizacion, { value: "Estudio & Co" });
  Object.assign(form.elements.tipo_de_proyecto, { value: "Gamificación" });
  Object.assign(form.elements.mensaje, { value: "Hola,\nquisiera conversar sobre una idea." });

  var prevented = false;
  form.listeners.submit({ preventDefault: function () { prevented = true; } });
  return {
    nodes: nodes,
    prevented: prevented,
    location: context.window.location
  };
}

test("opens the client selector with complete Gmail and Outlook draft URLs", function () {
  var result = runContactForm();
  var gmail = new URL(result.nodes.openGmail.href);
  var outlook = new URL(result.nodes.openOutlook.href);
  var expectedBody = [
    "NUEVO CONTACTO — NELL C STUDIO",
    "",
    "Nombre: Ana Pérez",
    "Email: ana+test@example.org",
    "Empresa u organización: Estudio & Co",
    "Tipo de proyecto: Gamificación",
    "",
    "MENSAJE:",
    "Hola,\nquisiera conversar sobre una idea."
  ].join("\n");

  assert.equal(result.prevented, true);
  assert.equal(gmail.origin + gmail.pathname, "https://mail.google.com/mail/");
  assert.equal(gmail.searchParams.get("view"), "cm");
  assert.equal(gmail.searchParams.get("fs"), "1");
  assert.equal(gmail.searchParams.get("to"), "nellcstudio@gmail.com");
  assert.equal(gmail.searchParams.get("su"), "Nuevo contacto desde Nell C Studio");
  assert.equal(gmail.searchParams.get("body"), expectedBody);
  assert.equal(outlook.origin + outlook.pathname,
    "https://outlook.office.com/mail/deeplink/compose");
  assert.equal(outlook.searchParams.get("to"), "nellcstudio@gmail.com");
  assert.equal(outlook.searchParams.get("subject"), "Nuevo contacto desde Nell C Studio");
  assert.equal(outlook.searchParams.get("body"), expectedBody);
  assert.equal(result.nodes.nombre.value, "Ana Pérez");
  assert.equal(result.nodes.contactMailDialog.open, true);
  assert.match(result.nodes.formStatus.innerHTML, /elegí Gmail u Outlook/);
});

test("does not show the client selector when required fields are invalid", function () {
  var result = runContactForm();
  result.nodes.contactMailDialog.open = false;
  result.nodes.nombre.value = "";
  result.nodes.contactForm.listeners.submit({ preventDefault: function () {} });

  assert.equal(result.nodes.contactMailDialog.open, false);
  assert.match(result.nodes["e-name"].textContent, /nombre/);
});
