/* ==========================================================================
   CONTACT — valida y prepara un borrador en Gmail u Outlook.
   El sitio no envía el correo ni borra los datos del formulario.
   ========================================================================== */
(function () {
  "use strict";

  var form = document.getElementById("contactForm");
  if (!form) return;

  var statusEl = document.getElementById("formStatus");
  var btn = document.getElementById("formSubmit");
  var dialog = document.getElementById("contactMailDialog");
  var closeDialog = document.getElementById("contactMailClose");
  var gmailLink = document.getElementById("openGmail");
  var outlookLink = document.getElementById("openOutlook");
  var fallback = document.getElementById("contactMailFallback");
  var fallbackLink = document.getElementById("contactMailFallbackLink");

  // Dirección pública de contacto configurada por la propietaria.
  var CONTACT_EMAIL = "nellcstudio@gmail.com";

  var fields = {
    nombre: { el: form.elements["nombre"], err: document.getElementById("e-name") },
    email: { el: form.elements["email"], err: document.getElementById("e-email") },
    mensaje: { el: form.elements["mensaje"], err: document.getElementById("e-msg") }
  };

  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  function check(name) {
    var f = fields[name];
    var v = f.el.value.trim();
    var msg = "";
    if (name === "nombre" && v.length < 2) msg = "ingresá tu nombre";
    if (name === "email") {
      if (!v) msg = "ingresá tu email";
      else if (!EMAIL_RE.test(v)) msg = "el email no parece válido";
    }
    if (name === "mensaje" && v.length < 10) msg = "contanos un poco más (mín. 10 caracteres)";
    f.err.textContent = msg;
    if (msg) f.el.setAttribute("aria-invalid", "true");
    else f.el.removeAttribute("aria-invalid");
    return !msg;
  }

  Object.keys(fields).forEach(function (name) {
    fields[name].el.addEventListener("blur", function () { check(name); });
    fields[name].el.addEventListener("input", function () {
      if (fields[name].el.getAttribute("aria-invalid")) check(name);
    });
  });

  function show(kind, html) {
    statusEl.className = "form__status mono " + (kind ? "is-" + kind : "");
    statusEl.innerHTML = html;
  }

  function composeLink(base, params) {
    var url = new URL(base);
    url.search = new URLSearchParams(params).toString();
    return url.toString();
  }

  function prepareDraft() {
    var values = {
      nombre: fields.nombre.el.value.trim(),
      email: fields.email.el.value.trim(),
      organizacion: form.elements["organizacion"].value.trim(),
      tipo: form.elements["tipo_de_proyecto"].value.trim(),
      mensaje: fields.mensaje.el.value.trim()
    };
    var subject = "Nuevo contacto desde Nell C Studio";
    var body = [
      "NUEVO CONTACTO — NELL C STUDIO",
      "",
      "Nombre: " + values.nombre,
      "Email: " + values.email,
      "Empresa u organización: " + (values.organizacion || "—"),
      "Tipo de proyecto: " + (values.tipo || "—"),
      "",
      "MENSAJE:",
      values.mensaje
    ].join("\n");

    gmailLink.href = composeLink("https://mail.google.com/mail/", {
      view: "cm",
      fs: "1",
      to: CONTACT_EMAIL,
      su: subject,
      body: body
    });
    outlookLink.href = composeLink("https://outlook.office.com/mail/deeplink/compose", {
      to: CONTACT_EMAIL,
      subject: subject,
      body: body
    });

    fallback.hidden = true;
    fallbackLink.removeAttribute("href");
    if (typeof dialog.showModal === "function") dialog.showModal();
    else dialog.setAttribute("open", "");
    gmailLink.focus();
  }

  function showFallback(event) {
    fallbackLink.href = event.currentTarget.href;
    fallback.hidden = false;
  }

  gmailLink.addEventListener("click", showFallback);
  outlookLink.addEventListener("click", showFallback);

  closeDialog.addEventListener("click", function () {
    if (typeof dialog.close === "function") dialog.close();
    else dialog.removeAttribute("open");
  });
  dialog.addEventListener("click", function (event) {
    if (event.target !== dialog) return;
    if (typeof dialog.close === "function") dialog.close();
    else dialog.removeAttribute("open");
  });

  form.addEventListener("submit", function (e) {
    e.preventDefault();

    // honeypot: si se completa es un bot → no hacemos nada
    if (form.elements["website"] && form.elements["website"].value) return;

    var firstBad = null;
    Object.keys(fields).forEach(function (name) {
      if (!check(name) && !firstBad) firstBad = fields[name].el;
    });
    if (firstBad) {
      show("error", "<b>ERR</b> revisá los campos marcados.");
      firstBad.focus();
      return;
    }

    if (!EMAIL_RE.test(CONTACT_EMAIL)) {
      show("error", "<b>CONFIG</b> · falta configurar el correo real de contacto. No se inventó ninguna dirección y tus datos siguen en el formulario.");
      return;
    }

    prepareDraft();
    show("", "elegí Gmail u Outlook. El mensaje todavía no fue enviado.");
  });
})();
