/* ==========================================================================
   PROJECTS RENDER — Nellcstudio®
   Renderiza desde window.NellData:
     · 01–05 Proyectos digitales con composiciones diferenciadas por tipo
     · 06    Sección independiente Audiovisual Projects (grilla modular)
     · Modal accesible (pantalla amplia para imágenes y videos)
   Sin dependencias externas. Se ejecuta antes de ui.js.
   ========================================================================== */
(function () {
  "use strict";

  var data = window.NellData;
  if (!data) return;

  function el(tag, cls, text) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text != null) node.textContent = text;
    return node;
  }

  function pad2(n) {
    return n < 10 ? "0" + n : String(n);
  }

  /* ---------- Modal accesible para ampliar imágenes / videos ---------- */
  var modal = null;
  var modalTitle = null;
  var modalStage = null;
  var modalCaption = null;
  var modalCloseBtn = null;
  var lastTrigger = null;

  function ensureModal() {
    if (modal) return modal;
    modal = el("div", "mviewer");
    modal.id = "mediaModal";
    modal.setAttribute("role", "dialog");
    modal.setAttribute("aria-modal", "true");
    modal.setAttribute("aria-labelledby", "mediaModalTitle");
    modal.hidden = true;

    var backdrop = el("div", "mviewer__backdrop");
    backdrop.addEventListener("click", closeModal);

    var box = el("div", "mviewer__box");
    var bar = el("div", "mviewer__bar mono");
    var dots = el("span", "term__dots");
    dots.setAttribute("aria-hidden", "true");
    dots.appendChild(el("i"));
    dots.appendChild(el("i"));
    dots.appendChild(el("i"));

    modalTitle = el("span", "mviewer__title");
    modalTitle.id = "mediaModalTitle";

    modalCloseBtn = el("button", "mviewer__close mono", "[ CERRAR ESC ]");
    modalCloseBtn.type = "button";
    modalCloseBtn.addEventListener("click", closeModal);

    bar.appendChild(dots);
    bar.appendChild(modalTitle);
    bar.appendChild(modalCloseBtn);

    modalStage = el("div", "mviewer__stage");
    modalCaption = el("p", "mviewer__cap mono dim");

    box.appendChild(bar);
    box.appendChild(modalStage);
    box.appendChild(modalCaption);

    modal.appendChild(backdrop);
    modal.appendChild(box);
    document.body.appendChild(modal);

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && modal && !modal.hidden) closeModal();
    });
    return modal;
  }

  function openModal(opts, triggerEl) {
    ensureModal();
    lastTrigger = triggerEl || document.activeElement;

    // Pausar cualquier video inline en reproducción
    var inlineVideos = document.querySelectorAll("main video");
    for (var i = 0; i < inlineVideos.length; i++) {
      if (!inlineVideos[i].paused) inlineVideos[i].pause();
    }

    modalTitle.textContent = opts.title || "MEDIA VIEWER";
    modalCaption.textContent = opts.caption || "";
    modalCaption.hidden = !opts.caption;
    modalStage.textContent = "";
    modalStage.className = "mviewer__stage" + (opts.portrait ? " mviewer__stage--portrait" : "");

    if (opts.type === "video") {
      var v = el("video", "mviewer__video");
      v.controls = true;
      v.playsInline = true;
      v.preload = "metadata";
      v.src = opts.src;
      if (opts.poster) v.poster = opts.poster;
      if (opts.startTime && opts.startTime > 0) {
        v.addEventListener("loadedmetadata", function () {
          try { v.currentTime = opts.startTime; } catch (e) {}
        }, { once: true });
      }
      modalStage.appendChild(v);
    } else {
      var img = el("img", "mviewer__img");
      img.src = opts.src;
      img.alt = opts.alt || "";
      modalStage.appendChild(img);
    }

    modal.hidden = false;
    document.documentElement.classList.add("modal-open");
    modalCloseBtn.focus();
  }

  function closeModal() {
    if (!modal || modal.hidden) return;
    var v = modalStage.querySelector("video");
    if (v) { v.pause(); v.removeAttribute("src"); v.load(); }
    modalStage.textContent = "";
    modal.hidden = true;
    document.documentElement.classList.remove("modal-open");
    if (lastTrigger && typeof lastTrigger.focus === "function") {
      lastTrigger.focus();
    }
  }

  /* ---------- Bloques reutilizables ---------- */
  function buildTermBar(label, rightNode) {
    var bar = el("div", "media-bar mono");
    var dots = el("span", "term__dots");
    dots.setAttribute("aria-hidden", "true");
    dots.appendChild(el("i"));
    dots.appendChild(el("i"));
    dots.appendChild(el("i"));
    bar.appendChild(dots);
    bar.appendChild(el("span", "media-bar__label", label));
    if (rightNode) bar.appendChild(rightNode);
    return bar;
  }

  function buildImageFigure(imgData, barLabel, extraCls) {
    var fig = el("figure", "media-card" + (extraCls ? " " + extraCls : ""));
    var zoomBtn = el("button", "media-bar__act mono", "[ AMPLIAR ]");
    zoomBtn.type = "button";
    zoomBtn.setAttribute("aria-label", "Ampliar imagen: " + (imgData.caption || imgData.alt));
    zoomBtn.addEventListener("click", function () {
      openModal({
        type: "image",
        src: imgData.src,
        alt: imgData.alt,
        title: barLabel || "IMAGE",
        caption: imgData.caption
      }, zoomBtn);
    });

    if (barLabel) fig.appendChild(buildTermBar(barLabel, zoomBtn));

    var frame = el("button", "media-card__btn");
    frame.type = "button";
    frame.setAttribute("aria-label", "Ver captura en tamaño completo");
    frame.addEventListener("click", function () {
      openModal({
        type: "image",
        src: imgData.src,
        alt: imgData.alt,
        title: barLabel || "IMAGE",
        caption: imgData.caption
      }, frame);
    });

    var img = el("img");
    img.src = imgData.src;
    img.alt = imgData.alt;
    img.loading = "lazy";
    img.decoding = "async";
    frame.appendChild(img);
    fig.appendChild(frame);

    if (imgData.caption) {
      fig.appendChild(el("figcaption", "media-card__cap mono dim", imgData.caption));
    }
    return fig;
  }

  function buildVideoFigure(vidData, barLabel, extraCls) {
    var isPortrait = vidData.orientation === "portrait";
    var fig = el("figure", "media-card media-card--video" + (isPortrait ? " media-card--portrait" : "") + (extraCls ? " " + extraCls : ""));

    var video = el("video", "media-video");
    video.controls = true;
    video.playsInline = true;
    video.preload = "metadata";
    video.src = vidData.src;
    if (vidData.poster) video.poster = vidData.poster;
    video.setAttribute("aria-label", vidData.caption || barLabel || "Video de demostración");

    var expandBtn = el("button", "media-bar__act mono", "[ PANTALLA AMPLIA ]");
    expandBtn.type = "button";
    expandBtn.addEventListener("click", function () {
      var t = video.currentTime || 0;
      if (!video.paused) video.pause();
      openModal({
        type: "video",
        src: vidData.src,
        poster: vidData.poster || "",
        portrait: isPortrait,
        startTime: t,
        title: barLabel || "VIDEO DEMO",
        caption: vidData.caption
      }, expandBtn);
    });

    if (barLabel) fig.appendChild(buildTermBar(barLabel, expandBtn));

    var stage = el("div", "media-card__stage");
    stage.appendChild(video);
    fig.appendChild(stage);

    if (vidData.caption) {
      fig.appendChild(el("figcaption", "media-card__cap mono dim", vidData.caption));
    }
    return fig;
  }

  function buildDescription(lines) {
    var wrap = el("div", "proj__copy");
    (lines || []).forEach(function (txt) {
      wrap.appendChild(el("p", "proj__desc", txt));
    });
    return wrap;
  }

  function buildCallout(label, text, tone) {
    var box = el("div", "callout" + (tone ? " callout--" + tone : ""));
    box.appendChild(el("p", "callout__label mono", label));
    box.appendChild(el("p", "callout__text", text));
    return box;
  }

  function buildChecklist(title, items, twoCols) {
    var wrap = el("div", "dossier-block");
    wrap.appendChild(el("h4", "dossier-block__title mono", title));
    var ul = el("ul", "proc-list" + (twoCols ? " proc-list--2col" : ""));
    items.forEach(function (item, idx) {
      var li = el("li");
      li.appendChild(el("span", "proc-list__n mono", pad2(idx + 1)));
      li.appendChild(el("span", "proc-list__t", item));
      ul.appendChild(li);
    });
    wrap.appendChild(ul);
    return wrap;
  }

  function buildMeta(p) {
    var dl = el("dl", "meta");

    function row(dtText, ddNode) {
      var d = el("div");
      d.appendChild(el("dt", "mono", dtText));
      d.appendChild(ddNode);
      dl.appendChild(d);
    }

    if (p.role) {
      row("ROLE", el("dd", "", p.role));
    }

    var mtItems = [].concat(p.methodology || [], p.toolkit || []);
    if (mtItems.length) {
      var dd = el("dd");
      var list = el("ul", "meta-pills mono");
      (p.methodology || []).forEach(function (m) {
        list.appendChild(el("li", "meta-pill", m));
      });
      (p.toolkit || []).forEach(function (t) {
        list.appendChild(el("li", "meta-pill meta-pill--tool", t));
      });
      dd.appendChild(list);
      row("METHODOLOGY / TOOLKIT", dd);
    }

    if (p.year) {
      row("YEAR", el("dd", "mono", p.year));
    }

    return dl;
  }

  function buildActions(p, idx, total) {
    var bar = el("div", "proj-foot");

    var ctas = el("div", "proj-ctas");
    if (p.cta && p.cta.url) {
      var primary = el("a", "proj-cta", p.cta.label);
      primary.href = p.cta.url;
      primary.target = "_blank";
      primary.rel = "noopener noreferrer";
      var sr = el("span", "sr-only", " (se abre en una pestaña nueva)");
      primary.appendChild(sr);
      ctas.appendChild(primary);
    }
    if (p.secondaryCta && p.secondaryCta.url) {
      var sec = el("a", "proj-cta proj-cta--sec", p.secondaryCta.label);
      sec.href = p.secondaryCta.url;
      sec.target = "_blank";
      sec.rel = "noopener noreferrer";
      sec.appendChild(el("span", "sr-only", " (se abre en una pestaña nueva)"));
      ctas.appendChild(sec);
    }
    bar.appendChild(ctas);

    var nav = el("div", "proj-nav mono");
    var backBtn = el("button", "proj-nav__btn", "[ VOLVER AL LISTADO ↑ ]");
    backBtn.type = "button";
    backBtn.setAttribute("data-back-list", p.id);
    nav.appendChild(backBtn);

    if (idx > 0) {
      var prev = data.digitalProjects[idx - 1];
      var prevBtn = el("button", "proj-nav__btn", "← " + prev.num + " " + prev.title);
      prevBtn.type = "button";
      prevBtn.setAttribute("data-open", prev.id);
      nav.appendChild(prevBtn);
    }
    if (idx < total - 1) {
      var next = data.digitalProjects[idx + 1];
      var nextBtn = el("button", "proj-nav__btn proj-nav__btn--next", next.num + " " + next.title + " →");
      nextBtn.type = "button";
      nextBtn.setAttribute("data-open", next.id);
      nav.appendChild(nextBtn);
    } else {
      var avLink = el("a", "proj-nav__btn proj-nav__btn--next", "06 AUDIOVISUAL PROJECTS ↓");
      avLink.href = "#audiovisual";
      avLink.setAttribute("data-goto", "audiovisual");
      nav.appendChild(avLink);
    }

    bar.appendChild(nav);
    return bar;
  }

  /* ---------- Layouts diferenciados por proyecto ---------- */

  /* 01 — NO TE RINDAS: Pixel Art Showcase + Transmedia Bridge */
  function layoutTransmediaGame(p, idx, total) {
    var root = el("div", "proj proj--game");

    if (p.media && p.media.heroImage) {
      root.appendChild(buildImageFigure(p.media.heroImage, p.media.fileLabel, "media-card--pixel"));
    }

    var split = el("div", "proj-split proj-split--asymm");
    var colL = el("div", "proj-col");
    colL.appendChild(buildDescription(p.description));
    if (p.problem) colL.appendChild(buildCallout("DESAFÍO", p.problem, "accent"));

    if (p.bridge) {
      var br = el("div", "bridge");
      br.setAttribute("role", "group");
      br.setAttribute("aria-label", p.bridge.label);

      var left = el("div", "bridge__node");
      left.appendChild(el("span", "mono dim", p.bridge.left.tag));
      left.appendChild(el("strong", "", p.bridge.left.title));
      left.appendChild(el("span", "mono", p.bridge.left.sub));

      var mid = el("div", "bridge__link");
      mid.setAttribute("aria-hidden", "true");
      mid.appendChild(el("span", "mono", p.bridge.connector));

      var right = el("div", "bridge__node bridge__node--print");
      right.appendChild(el("span", "mono dim", p.bridge.right.tag));
      right.appendChild(el("strong", "", p.bridge.right.title));
      right.appendChild(el("span", "mono", p.bridge.right.sub));

      br.appendChild(left);
      br.appendChild(mid);
      br.appendChild(right);
      colL.appendChild(br);
    }

    var colR = el("div", "proj-col");
    if (p.process && p.process.length) {
      colR.appendChild(buildChecklist(p.processTitle || "PROCESO", p.process, false));
    }

    split.appendChild(colL);
    split.appendChild(colR);
    root.appendChild(split);
    root.appendChild(buildMeta(p));
    root.appendChild(buildActions(p, idx, total));
    return root;
  }

  /* 02 — PROYECTO CASTOR: Investigative Newsgaming Dossier */
  function layoutNewsgameEditorial(p, idx, total) {
    var root = el("div", "proj proj--newsgame");

    var top = el("div", "proj-split proj-split--news");
    var topL = el("div", "proj-col");
    topL.appendChild(el("p", "dossier-kicker mono", "EXPEDIENTE · 1946 — TIERRA DEL FUEGO"));
    topL.appendChild(buildDescription(p.description));
    if (p.problem) topL.appendChild(buildCallout("PROBLEMÁTICA ABORDADA", p.problem, "orange"));
    top.appendChild(topL);

    if (p.media && p.media.heroImage) {
      top.appendChild(buildImageFigure(p.media.heroImage, "CASTOR_01 · MARCO HISTÓRICO"));
    }
    root.appendChild(top);

    if (p.media && p.media.gallery && p.media.gallery.length) {
      p.media.gallery.forEach(function (g, gi) {
        root.appendChild(buildImageFigure(g, "CASTOR_0" + (gi + 2) + " · ESCENARIO E IMPACTO ECOLÓGICO", "media-card--wide"));
      });
    }

    var bot = el("div", "proj-split proj-split--asymm");
    var botL = el("div", "proj-col");
    if (p.process && p.process.length) {
      botL.appendChild(buildChecklist(p.processTitle || "OBJETIVOS Y PROCESO", p.process, true));
    }
    var botR = el("div", "proj-col");
    botR.appendChild(buildMeta(p));

    bot.appendChild(botL);
    bot.appendChild(botR);
    root.appendChild(bot);
    root.appendChild(buildActions(p, idx, total));
    return root;
  }

  /* 03 — DESPUÉS: Mobile Product Demo (Vertical Video + Dossier) */
  function layoutMobileAppDemo(p, idx, total) {
    var root = el("div", "proj proj--mobile-app");

    var stage = el("div", "app-mobile-grid");

    var mediaCol = el("div", "app-mobile-grid__media");
    if (p.media && p.media.video) {
      mediaCol.appendChild(buildVideoFigure(p.media.video, p.media.fileLabel, "device-phone"));
    }
    if (p.media && p.media.heroImage) {
      mediaCol.appendChild(buildImageFigure(p.media.heroImage, "REFERENCIA VISUAL"));
    }

    var infoCol = el("div", "proj-col");
    infoCol.appendChild(buildDescription(p.description));

    var ppGrid = el("div", "callout-pair");
    if (p.problem) ppGrid.appendChild(buildCallout("PROBLEMA", p.problem, "orange"));
    if (p.processSummary) ppGrid.appendChild(buildCallout("PROCESO", p.processSummary, "accent"));
    infoCol.appendChild(ppGrid);

    if (p.features && p.features.length) {
      infoCol.appendChild(buildChecklist(p.featuresTitle || "FUNCIONALIDADES", p.features, true));
    }
    infoCol.appendChild(buildMeta(p));

    stage.appendChild(mediaCol);
    stage.appendChild(infoCol);
    root.appendChild(stage);
    root.appendChild(buildActions(p, idx, total));
    return root;
  }

  /* 04 — CHEQUEATE: Widescreen Healthcare Platform Demo */
  function layoutDesktopAppDemo(p, idx, total) {
    var root = el("div", "proj proj--desktop-app");

    if (p.media && p.media.video) {
      root.appendChild(buildVideoFigure(p.media.video, p.media.fileLabel, "device-desktop"));
    }
    if (p.media && p.media.heroImage) {
      root.appendChild(buildImageFigure(p.media.heroImage, "REFERENCIA VISUAL"));
    }

    var split = el("div", "proj-split proj-split--asymm");
    var colL = el("div", "proj-col");
    colL.appendChild(buildDescription(p.description));
    if (p.problem) colL.appendChild(buildCallout("PROBLEMA", p.problem, "orange"));
    if (p.processSummary) colL.appendChild(buildCallout("PROCESO", p.processSummary, "accent"));

    var colR = el("div", "proj-col");
    if (p.features && p.features.length) {
      colR.appendChild(buildChecklist(p.featuresTitle || "FUNCIONALIDADES", p.features, false));
    }

    split.appendChild(colL);
    split.appendChild(colR);
    root.appendChild(split);
    root.appendChild(buildMeta(p));
    root.appendChild(buildActions(p, idx, total));
    return root;
  }

  /* 05 — ESTAMOS SANANDO: Editorial Web Design & Communication Case Study */
  function layoutWebCaseStudy(p, idx, total) {
    var root = el("div", "proj proj--webcase");

    // Encabezado editorial diferenciado de diseño web
    var intro = el("div", "webcase-head");
    var introL = el("div", "proj-col");
    if (p.roleBadge) {
      introL.appendChild(el("p", "webcase-badge mono", p.roleBadge));
    }
    introL.appendChild(buildDescription(p.description));
    intro.appendChild(introL);

    if (p.problem) {
      intro.appendChild(buildCallout(p.problemLabel || "OBJETIVO DEL DISEÑO", p.problem, "accent"));
    }
    root.appendChild(intro);

    // Showcase dual de navegador: portada estática + video recorrido real
    var showcase = el("div", "webcase-media");
    var domain = (p.media && p.media.domain) || "website";
    if (p.media && p.media.heroImage) {
      showcase.appendChild(
        buildImageFigure(p.media.heroImage, "https://" + domain + " — portada", "browser-frame")
      );
    }
    if (p.media && p.media.video) {
      showcase.appendChild(
        buildVideoFigure(p.media.video, domain + " — recorrido interactivo", "browser-frame")
      );
    }
    root.appendChild(showcase);

    // Arquitectura del sitio (6 secciones)
    if (p.siteSections && p.siteSections.length) {
      var arch = el("div", "dossier-block");
      arch.appendChild(el("h4", "dossier-block__title mono", p.siteSectionsTitle || "ARQUITECTURA DEL SITIO"));
      var sgrid = el("div", "sitemap-grid");
      p.siteSections.forEach(function (sec) {
        var card = el("div", "sitemap-card");
        card.appendChild(el("span", "sitemap-card__num mono", sec.num));
        card.appendChild(el("strong", "sitemap-card__name", sec.name));
        card.appendChild(el("p", "sitemap-card__desc", sec.desc));
        sgrid.appendChild(card);
      });
      arch.appendChild(sgrid);
      root.appendChild(arch);
    }

    // Conceptos de diseño web y comunicación
    if (p.concepts && p.concepts.length) {
      var cblock = el("div", "dossier-block");
      cblock.appendChild(el("h4", "dossier-block__title mono", p.conceptsTitle || "CONCEPTOS"));
      var tags = el("ul", "tags mono");
      p.concepts.forEach(function (c) { tags.appendChild(el("li", "", c)); });
      cblock.appendChild(tags);
      root.appendChild(cblock);
    }

    root.appendChild(buildMeta(p));
    root.appendChild(buildActions(p, idx, total));
    return root;
  }

  var LAYOUTS = {
    "transmedia-game": layoutTransmediaGame,
    "newsgame-editorial": layoutNewsgameEditorial,
    "mobile-app-demo": layoutMobileAppDemo,
    "desktop-app-demo": layoutDesktopAppDemo,
    "web-case-study": layoutWebCaseStudy
  };

  /* ---------- Render 01–05 Digital Projects ---------- */
  function renderDigitalProjects() {
    var container = document.getElementById("projectsList");
    if (!container) return;

    var projects = data.digitalProjects || [];
    var countEl = document.getElementById("projectsCount");
    if (countEl) countEl.textContent = pad2(projects.length) + " FILES + 01 DIR";

    container.textContent = "";

    projects.forEach(function (p, idx) {
      var article = el("article", "node reveal");
      article.id = p.id;
      article.setAttribute("data-layout", p.layout || "default");

      var h3 = el("h3", "node__head");
      var btn = el("button", "node__toggle");
      btn.type = "button";
      btn.id = p.id + "-btn";
      btn.setAttribute("aria-expanded", "false");
      btn.setAttribute("aria-controls", p.id + "-panel");

      btn.appendChild(el("span", "node__num", p.num));
      btn.appendChild(el("span", "node__title", p.title));
      btn.appendChild(el("span", "node__cat mono", p.category));

      var state = el("span", "node__state mono");
      state.setAttribute("aria-hidden", "true");
      state.appendChild(el("span", "s-closed", "[CLOSED]"));
      state.appendChild(el("span", "s-open", "[OPEN]"));
      btn.appendChild(state);

      h3.appendChild(btn);
      article.appendChild(h3);

      var panel = el("div", "node__panel");
      panel.id = p.id + "-panel";
      panel.setAttribute("role", "region");
      panel.setAttribute("aria-labelledby", btn.id);

      var inner = el("div", "node__inner");
      var builder = LAYOUTS[p.layout] || layoutDesktopAppDemo;
      inner.appendChild(builder(p, idx, projects.length));
      panel.appendChild(inner);
      article.appendChild(panel);

      container.appendChild(article);
    });

    // Fila índice 06 → acceso directo a la sección independiente Audiovisual Projects
    var avJump = el("a", "dir-jump reveal");
    avJump.href = "#audiovisual";
    avJump.setAttribute("data-goto", "audiovisual");
    avJump.appendChild(el("span", "node__num", "06"));
    avJump.appendChild(el("span", "node__title", "AUDIOVISUAL PROJECTS"));
    avJump.appendChild(el("span", "node__cat mono", "DIR → ./audiovisual"));
    avJump.appendChild(el("span", "node__state mono dir-jump__go", "[ OPEN ↓ ]"));
    container.appendChild(avJump);
  }

  /* ---------- Render 06 Audiovisual Projects ---------- */
  function renderAudiovisual() {
    var grid = document.getElementById("audiovisualGrid");
    if (!grid) return;

    var items = data.audiovisualProjects || [];
    var meta = data.audiovisualMeta || {};

    var countEl = document.getElementById("avCount");
    if (countEl) {
      countEl.textContent = pad2(items.length) + (items.length === 1 ? " PIECE" : " PIECES");
    }

    var scopeEl = document.getElementById("avScopes");
    if (scopeEl && meta.scopes) {
      scopeEl.textContent = "";
      // Si hay más de 1 categoría distinta, habilitamos filtros interactivos automáticamente
      var uniqueCats = [];
      items.forEach(function (it) {
        if (it.category && uniqueCats.indexOf(it.category) === -1) uniqueCats.push(it.category);
      });

      if (uniqueCats.length > 1) {
        var allBtn = el("button", "av-filter is-active mono", "ALL (" + pad2(items.length) + ")");
        allBtn.type = "button";
        allBtn.addEventListener("click", function () { applyFilter("ALL", allBtn); });
        scopeEl.appendChild(allBtn);

        uniqueCats.forEach(function (cat) {
          var b = el("button", "av-filter mono", cat);
          b.type = "button";
          b.addEventListener("click", function () { applyFilter(cat, b); });
          scopeEl.appendChild(b);
        });
      } else {
        meta.scopes.forEach(function (sc) {
          scopeEl.appendChild(el("span", "av-scope mono", sc));
        });
      }
    }

    function applyFilter(cat, activeBtn) {
      var btns = scopeEl.querySelectorAll(".av-filter");
      for (var i = 0; i < btns.length; i++) btns[i].classList.remove("is-active");
      activeBtn.classList.add("is-active");
      var cards = grid.querySelectorAll(".av-card");
      for (var j = 0; j < cards.length; j++) {
        var match = cat === "ALL" || cards[j].getAttribute("data-cat") === cat;
        cards[j].hidden = !match;
        if (!match) {
          var v = cards[j].querySelector("video");
          if (v && !v.paused) v.pause();
        }
      }
    }

    grid.textContent = "";

    items.forEach(function (item) {
      var card = el("article", "av-card av-card--" + (item.size || "standard") + " reveal");
      card.id = item.id;
      card.setAttribute("data-cat", item.category || "");

      var theaterBtn = el("button", "media-bar__act mono", "[ MODO TEATRO ]");
      theaterBtn.type = "button";

      var headLabel = item.num + " · " + (item.category || "AUDIOVISUAL") + (item.duration ? " · " + item.duration : "");
      card.appendChild(buildTermBar(headLabel, theaterBtn));

      var body = el("div", "av-card__body");

      var mediaWrap = el("div", "av-card__media");
      var video = el("video", "media-video");
      video.controls = true;
      video.playsInline = true;
      video.preload = "metadata";
      video.src = item.video.src;
      if (item.video.poster) video.poster = item.video.poster;
      video.setAttribute("aria-label", item.title);
      mediaWrap.appendChild(video);

      theaterBtn.addEventListener("click", function () {
        var t = video.currentTime || 0;
        if (!video.paused) video.pause();
        openModal({
          type: "video",
          src: item.video.src,
          poster: item.video.poster || "",
          startTime: t,
          title: item.num + " — " + item.title,
          caption: item.category + (item.year ? " · " + item.year : "")
        }, theaterBtn);
      });

      var info = el("div", "av-card__info");
      var kicker = el("p", "av-card__cat mono", item.category || "");
      info.appendChild(kicker);
      info.appendChild(el("h3", "av-card__title", item.title));
      if (item.description) {
        info.appendChild(el("p", "av-card__desc", item.description));
      }

      var dl = el("dl", "meta");
      function addRow(k, v, isPending) {
        var row = el("div");
        row.appendChild(el("dt", "mono", k));
        row.appendChild(el("dd", isPending ? "pending" : "", v));
        dl.appendChild(row);
      }
      if (item.role) {
        addRow("ROLE", item.role, item.role.indexOf("[ POR COMPLETAR") === 0);
      }
      if (item.year) {
        addRow("YEAR", item.year, false);
      }
      if (item.toolkit && item.toolkit.length) {
        addRow("METHODOLOGY / TOOLKIT", item.toolkit.join(" · "), false);
      }
      info.appendChild(dl);

      body.appendChild(mediaWrap);
      body.appendChild(info);
      card.appendChild(body);
      grid.appendChild(card);
    });
  }

  renderDigitalProjects();
  renderAudiovisual();

  window.NellRender = { openModal: openModal, closeModal: closeModal };
})();
