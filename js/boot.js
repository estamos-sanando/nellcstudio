/* Intro ASCII generativa aislada: máscaras por letra, secuencia carácter por carácter. */
(function () {
  "use strict";

  var root = document.documentElement;
  var boot = document.getElementById("boot");
  var canvas = document.getElementById("bootCanvas");
  var caret = document.getElementById("bootTypingCaret");
  var content = boot && boot.querySelector(".boot__content");
  var enter = document.getElementById("bootEnter");
  var touchExperience = window.matchMedia &&
    window.matchMedia("(hover: none), (pointer: coarse)").matches;
  var reduceMotion = window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var ctx = canvas && canvas.getContext("2d");
  var chars = "/\\|_-+=:;.*#%@MWXC8";
  var phrase = "NELL C STUDIO";
  var maskScaleY = 1.8;
  var maskFontFamily = '"Arial Narrow", "Roboto Condensed", Arial, sans-serif';
  var maskFontWeight = 500;
  var glyphs = [];
  var timeline = [];
  var activeLetter = 0;
  var drawnInLetter = 0;
  var frameId = 0;
  var resizeTimer = 0;
  var promptTimer = 0;
  var animationStart = 0;
  var totalCharacters = 0;
  var duration = reduceMotion ? 12500 : 14500;
  var letterPause = reduceMotion ? 100 : 130;
  var charInterval = 1;
  var maxCharactersPerFrame = 4;
  var finished = false;
  var logoComplete = false;
  var entered = false;
  var experienceStarted = false;
  var lastSkipInputAt = 0;
  var ignoredTouchPointers = Object.create(null);
  var siteNodes = [];
  var dpr = 1;
  var width = 0;
  var height = 0;
  var cellWidth = 0;
  var cellHeight = 0;
  var charSize = 0;

  if (!boot || !canvas || !ctx || !caret || !enter ||
      !root.classList.contains("boot-pending")) {
    root.classList.remove("boot-pending");
    return;
  }

  siteNodes = Array.prototype.filter.call(document.body.children, function (node) {
    return node !== boot;
  });
  siteNodes.forEach(function (node) { node.inert = true; });
  try { boot.focus({ preventScroll: true }); } catch (e) { boot.focus(); }

  function hash(x, y, seed) {
    var n = Math.imul(x + seed * 17 + 1, 374761393) +
      Math.imul(y + seed * 31 + 1, 668265263);
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return (n ^ (n >>> 16)) >>> 0;
  }

  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  var writingPaths = {
    N: [[0.08, 0.04], [0.08, 0.96], [0.92, 0.04], [0.92, 0.96]],
    E: [[0.08, 0.05], [0.92, 0.05], [0.08, 0.05], [0.08, 0.5],
      [0.72, 0.5], [0.08, 0.5], [0.08, 0.95], [0.92, 0.95]],
    L: [[0.1, 0.05], [0.1, 0.95], [0.92, 0.95]],
    C: [[0.92, 0.08], [0.58, 0.04], [0.28, 0.16], [0.1, 0.38],
      [0.08, 0.64], [0.24, 0.86], [0.55, 0.97], [0.92, 0.92]],
    S: [[0.9, 0.08], [0.62, 0.04], [0.28, 0.12], [0.1, 0.32],
      [0.22, 0.46], [0.76, 0.55], [0.9, 0.7], [0.78, 0.88],
      [0.45, 0.97], [0.1, 0.9]],
    T: [[0.06, 0.06], [0.94, 0.06], [0.5, 0.06], [0.5, 0.95]],
    U: [[0.08, 0.05], [0.08, 0.7], [0.2, 0.9], [0.5, 0.97],
      [0.8, 0.9], [0.92, 0.7], [0.92, 0.05]],
    D: [[0.1, 0.05], [0.1, 0.95], [0.45, 0.95], [0.76, 0.82],
      [0.92, 0.58], [0.92, 0.36], [0.76, 0.14], [0.45, 0.05],
      [0.1, 0.05]],
    I: [[0.12, 0.06], [0.88, 0.06], [0.5, 0.06], [0.5, 0.94],
      [0.88, 0.94], [0.12, 0.94]],
    O: [[0.5, 0.04], [0.77, 0.1], [0.92, 0.3], [0.95, 0.5],
      [0.92, 0.72], [0.77, 0.9], [0.5, 0.96], [0.23, 0.9],
      [0.08, 0.72], [0.05, 0.5], [0.08, 0.3], [0.23, 0.1],
      [0.5, 0.04]]
  };

  function prepareWritingPath(path) {
    var segments = [];
    var totalLength = 0;
    for (var i = 0; i < path.length - 1; i++) {
      var start = path[i];
      var end = path[i + 1];
      var dx = end[0] - start[0];
      var dy = end[1] - start[1];
      var length = Math.sqrt(dx * dx + dy * dy);
      segments.push({
        start: start,
        dx: dx,
        dy: dy,
        length: length,
        offset: totalLength
      });
      totalLength += length;
    }
    return { segments: segments, totalLength: totalLength };
  }

  function getPathOrder(cell, bounds, preparedPath) {
    var x = (cell.x + cellWidth * 0.5 - bounds.left) / bounds.width;
    var y = (cell.y + cellHeight * 0.5 - bounds.top) / bounds.height;

    var nearestProgress = 0;
    var nearestDistance = Infinity;
    preparedPath.segments.forEach(function (segment) {
      var lengthSquared = segment.length * segment.length;
      var t = lengthSquared
        ? clamp(((x - segment.start[0]) * segment.dx +
          (y - segment.start[1]) * segment.dy) / lengthSquared, 0, 1)
        : 0;
      var dx = x - (segment.start[0] + segment.dx * t);
      var dy = y - (segment.start[1] + segment.dy * t);
      var distance = Math.sqrt(dx * dx + dy * dy);
      if (distance < nearestDistance) {
        nearestDistance = distance;
        nearestProgress = (segment.offset + segment.length * t) /
          Math.max(preparedPath.totalLength, 1);
      }
    });

    return {
      order: nearestProgress + nearestDistance * 0.28,
      progress: nearestProgress,
      distance: nearestDistance
    };
  }

  function releaseSite() {
    siteNodes.forEach(function (node) { node.inert = false; });
  }

  function cleanup() {
    window.cancelAnimationFrame(frameId);
    window.clearTimeout(resizeTimer);
    window.clearTimeout(promptTimer);
    enter.removeEventListener("click", onEnterClick);
    boot.removeEventListener("pointerdown", onBootPointerDown);
    boot.removeEventListener("pointerup", onBootPointerUp);
    boot.removeEventListener("pointercancel", onBootPointerCancel);
    document.removeEventListener("keydown", onKeyDown);
    window.removeEventListener("resize", onResize);
    document.removeEventListener("visibilitychange", onVisibilityChange);
    window.removeEventListener("pagehide", onPageHide);
  }

  function prepareCanvas() {
    var rect = canvas.getBoundingClientRect();
    width = Math.max(1, rect.width);
    height = Math.max(1, rect.height);
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);
  }

  function makeGlyphs() {
    prepareCanvas();
    glyphs = [];

    var lines = width < 620 ? ["NELL C", "STUDIO"] : [phrase];
    var measure = document.createElement("canvas").getContext("2d");
    var baseSize = 220;
    var maskFont = maskFontWeight + ' ' + baseSize + 'px ' + maskFontFamily;
    measure.font = maskFont;
    var baseTracking = baseSize * 0.08;
    var maxLineWidth = Math.max.apply(null, lines.map(function (line) {
      var measuredWidth = 0;
      for (var i = 0; i < line.length; i++) {
        measuredWidth += measure.measureText(line.charAt(i)).width;
        if (i < line.length - 1) measuredWidth += baseTracking;
      }
      return measuredWidth;
    }));
    var lineHeightAtBase = baseSize * 1.2 * maskScaleY;
    var scale = Math.min(
      1,
      (width * 0.92) / maxLineWidth,
      (height * 0.92) / (lineHeightAtBase * lines.length)
    );
    var fontSize = Math.max(1, baseSize * scale);
    var fontSpec = maskFontWeight + ' ' + fontSize + 'px ' + maskFontFamily;
    measure.font = fontSpec;
    charSize = clamp(fontSize * 0.052, 4, 9);
    cellWidth = charSize * 0.62;
    cellHeight = charSize * 1.16;

    var mask = document.createElement("canvas");
    mask.width = canvas.width;
    mask.height = canvas.height;
    var maskCtx = mask.getContext("2d", { willReadFrequently: true });
    maskCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    maskCtx.fillStyle = "#fff";
    maskCtx.font = fontSpec;
    maskCtx.textAlign = "left";
    maskCtx.textBaseline = "middle";

    var tracking = fontSize * 0.08;
    var rowHeight = fontSize * 1.18 * maskScaleY;
    var allHeight = rowHeight * lines.length;
    var firstMidY = (height - allHeight) / 2 + rowHeight / 2;
    var maskGlyphs = [];

    lines.forEach(function (line, lineIndex) {
      var lineWidth = 0;
      for (var i = 0; i < line.length; i++) {
        lineWidth += measure.measureText(line.charAt(i)).width;
        if (i < line.length - 1) lineWidth += tracking;
      }
      var x = (width - lineWidth) / 2;
      var middleY = firstMidY + lineIndex * rowHeight;

      for (var charIndex = 0; charIndex < line.length; charIndex++) {
        var letter = line.charAt(charIndex);
        var advance = measure.measureText(letter).width;
        if (letter !== " ") {
          maskCtx.save();
          maskCtx.translate(0, middleY);
          maskCtx.scale(1, maskScaleY);
          maskCtx.fillText(letter, x, 0);
          maskCtx.restore();
          maskGlyphs.push({ letter: letter, x: x, advance: advance, middleY: middleY });
        }
        x += advance + tracking;
      }
    });

    /* Una sola lectura de la máscara; después solo se procesan las celdas ocupadas. */
    var maskData = maskCtx.getImageData(0, 0, canvas.width, canvas.height).data;
    maskGlyphs.forEach(function (maskGlyph, seed) {
      var cells = [];
      var col = 0;
      for (var cellX = maskGlyph.x; cellX < maskGlyph.x + maskGlyph.advance;
        cellX += cellWidth, col++) {
        var row = 0;
        for (var cellY = maskGlyph.middleY - fontSize * 0.58 * maskScaleY;
          cellY < maskGlyph.middleY + fontSize * 0.58 * maskScaleY;
          cellY += cellHeight, row++) {
          /*
           * Muestrear toda la celda evita perder trazos finos cuyos píxeles
           * antialiasados no coinciden con el centro exacto de la grilla.
           */
          var covered = false;
          for (var sampleRow = 0; sampleRow < 5 && !covered; sampleRow++) {
            for (var sampleCol = 0; sampleCol < 5; sampleCol++) {
              var sampleX = Math.floor(
                (cellX + cellWidth * (sampleCol + 0.5) / 5) * dpr
              );
              var sampleY = Math.floor(
                (cellY + cellHeight * (sampleRow + 0.5) / 5) * dpr
              );
              if (sampleX < 0 || sampleY < 0 ||
                  sampleX >= canvas.width || sampleY >= canvas.height) continue;
              if (maskData[(sampleY * canvas.width + sampleX) * 4 + 3] >= 80) {
                covered = true;
                break;
              }
            }
          }
          if (!covered) continue;

          var value = hash(col, row, seed);
          var gray = 158 + (value >>> 8) % 78;
          var color = value % 113 < 2 ? "#ff62b4" :
            value % 127 < 2 ? "#ff6500" :
            "rgb(" + gray + "," + gray + "," + gray + ")";
          cells.push({
            x: cellX,
            y: cellY,
            char: chars.charAt(value % chars.length),
            color: color
          });
        }
      }

      var bounds = cells.reduce(function (box, cell) {
        box.left = Math.min(box.left, cell.x);
        box.top = Math.min(box.top, cell.y);
        box.right = Math.max(box.right, cell.x + cellWidth);
        box.bottom = Math.max(box.bottom, cell.y + cellHeight);
        return box;
      }, { left: Infinity, top: Infinity, right: -Infinity, bottom: -Infinity });
      bounds.width = Math.max(1, bounds.right - bounds.left);
      bounds.height = Math.max(1, bounds.bottom - bounds.top);
      var path = prepareWritingPath(writingPaths[maskGlyph.letter] || writingPaths.N);
      cells.forEach(function (cell) {
        cell.pathOrder = getPathOrder(cell, bounds, path);
      });
      cells.sort(function (a, b) {
        return a.pathOrder.order - b.pathOrder.order ||
          a.pathOrder.progress - b.pathOrder.progress ||
          a.pathOrder.distance - b.pathOrder.distance;
      });
      glyphs.push({ letter: maskGlyph.letter, cells: cells });
    });

    ctx.clearRect(0, 0, width, height);
    buildTimeline();
  }

  function buildTimeline() {
    totalCharacters = glyphs.reduce(function (sum, glyph) {
      return sum + glyph.cells.length;
    }, 0);
    var pauses = Math.max(0, glyphs.length - 1) * letterPause;
    var typingTime = Math.max(
      1200,
      duration - pauses,
      totalCharacters * (1000 / (60 * maxCharactersPerFrame))
    );
    charInterval = typingTime / Math.max(1, totalCharacters);

    var cursorTime = 0;
    timeline = glyphs.map(function (glyph, index) {
      var start = cursorTime;
      var end = start + glyph.cells.length * charInterval;
      cursorTime = end + (index < glyphs.length - 1 ? letterPause : 0);
      return { start: start, end: end };
    });
  }

  function drawCells(cells, from, to) {
    ctx.font = charSize + 'px "Cascadia Mono", Consolas, monospace';
    ctx.textBaseline = "top";
    for (var i = from; i < to; i++) {
      var cell = cells[i];
      ctx.fillStyle = cell.color;
      ctx.fillText(cell.char, cell.x, cell.y);
    }
  }

  function placeCaret(cell) {
    if (!cell || !caret) return;
    var canvasRect = canvas.getBoundingClientRect();
    var contentRect = content.getBoundingClientRect();
    caret.style.left = (canvasRect.left - contentRect.left + cell.x) + "px";
    caret.style.top = (canvasRect.top - contentRect.top + cell.y) + "px";
    caret.style.fontSize = charSize + "px";
    caret.style.lineHeight = cellHeight + "px";
    caret.hidden = false;
  }

  function drawCompletedLetters(untilLetter) {
    for (var i = 0; i < untilLetter; i++) {
      drawCells(glyphs[i].cells, 0, glyphs[i].cells.length);
    }
  }

  function showPrompt() {
    if (entered) return;
    finished = true;
    caret.hidden = true;
    var prompt = enter.querySelector(touchExperience
      ? ".boot__enter-touch"
      : ".boot__enter-desktop");
    if (prompt) {
      prompt.textContent = touchExperience
        ? "[ TOUCH TO ENTER ]"
        : "[ PRESS ENTER TO ENTER ]";
    }
    enter.disabled = false;
    enter.classList.add("is-visible");
    enter.focus({ preventScroll: true });
  }

  function schedulePrompt() {
    if (logoComplete) return;
    logoComplete = true;
    caret.hidden = true;
    promptTimer = window.setTimeout(showPrompt, 2000);
  }

  function startExperience() {
    if (experienceStarted || entered) return;
    experienceStarted = true;
    enter.disabled = true;
    enter.classList.remove("is-visible");
    animationStart = performance.now();
    lastSkipInputAt = animationStart;
    placeCaret(glyphs[0] && glyphs[0].cells[0]);
    frameId = window.requestAnimationFrame(animateFrame);
  }

  function skipAnimation() {
    if (!experienceStarted || logoComplete || finished || entered) return;
    window.cancelAnimationFrame(frameId);
    glyphs.forEach(function (glyph) {
      drawCells(glyph.cells, 0, glyph.cells.length);
    });
    activeLetter = glyphs.length;
    drawnInLetter = 0;
    lastSkipInputAt = 0;
    schedulePrompt();
  }

  function animateFrame(timestamp) {
    if (entered || finished || document.hidden) return;
    if (!animationStart) animationStart = timestamp + 600;
    var elapsed = timestamp - animationStart;

    if (elapsed < 0) {
      placeCaret(glyphs[0] && glyphs[0].cells[0]);
      frameId = window.requestAnimationFrame(animateFrame);
      return;
    }

    while (activeLetter < glyphs.length) {
      var glyph = glyphs[activeLetter];
      var span = timeline[activeLetter];
      var cells = glyph.cells;

      if (!cells.length) {
        activeLetter++;
        drawnInLetter = 0;
        continue;
      }

      if (elapsed < span.start) {
        placeCaret(cells[0]);
        frameId = window.requestAnimationFrame(animateFrame);
        return;
      }

      if (elapsed < span.end) {
        var target = Math.min(
          cells.length,
          drawnInLetter + maxCharactersPerFrame,
          Math.floor((elapsed - span.start) / charInterval) + 1
        );
        if (target <= drawnInLetter) {
          placeCaret(cells[drawnInLetter]);
          frameId = window.requestAnimationFrame(animateFrame);
          return;
        }
        drawCells(cells, drawnInLetter, target);
        drawnInLetter = target;
        if (drawnInLetter < cells.length) {
          placeCaret(cells[drawnInLetter]);
        } else if (activeLetter + 1 < glyphs.length) {
          placeCaret(glyphs[activeLetter + 1].cells[0]);
        }
        frameId = window.requestAnimationFrame(animateFrame);
        return;
      }

      var remainingTarget = Math.min(
        cells.length,
        drawnInLetter + maxCharactersPerFrame
      );
      drawCells(cells, drawnInLetter, remainingTarget);
      drawnInLetter = remainingTarget;
      if (drawnInLetter < cells.length) {
        placeCaret(cells[drawnInLetter]);
        frameId = window.requestAnimationFrame(animateFrame);
        return;
      }
      activeLetter++;
      drawnInLetter = 0;
    }

    schedulePrompt();
  }

  function getProgress() {
    if (!animationStart || !glyphs.length) return { letter: 0, fraction: 0 };
    var elapsed = performance.now() - animationStart;
    for (var i = 0; i < timeline.length; i++) {
      if (elapsed < timeline[i].start) return { letter: i, fraction: 0 };
      if (elapsed < timeline[i].end) {
        return {
          letter: i,
          fraction: clamp((elapsed - timeline[i].start) /
            Math.max(1, timeline[i].end - timeline[i].start), 0, 1)
        };
      }
    }
    return { letter: glyphs.length, fraction: 0 };
  }

  function redrawOnResize() {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(function () {
      if (entered) return;
      var progress = (finished || logoComplete)
        ? { letter: glyphs.length, fraction: 0 }
        : getProgress();
      window.cancelAnimationFrame(frameId);
      makeGlyphs();
      if (!experienceStarted) {
        activeLetter = 0;
        drawnInLetter = 0;
        placeCaret(glyphs[0] && glyphs[0].cells[0]);
        return;
      }
      activeLetter = Math.min(progress.letter, glyphs.length);
      drawnInLetter = 0;
      drawCompletedLetters(activeLetter);

      if (activeLetter < glyphs.length && progress.fraction > 0) {
        var cells = glyphs[activeLetter].cells;
        drawnInLetter = Math.floor(progress.fraction * cells.length);
        drawCells(cells, 0, drawnInLetter);
      }

      if (progress.letter >= glyphs.length) {
        glyphs.forEach(function (glyph) {
          drawCells(glyph.cells, 0, glyph.cells.length);
        });
        schedulePrompt();
        return;
      }

      var currentSpan = timeline[activeLetter];
      animationStart = performance.now() -
        (currentSpan.start + drawnInLetter * charInterval);
      var nextCell = glyphs[activeLetter].cells[drawnInLetter] ||
        glyphs[activeLetter].cells[0];
      placeCaret(nextCell);
      frameId = window.requestAnimationFrame(animateFrame);
    }, 140);
  }

  function enterPortfolio() {
    if (entered || !finished) return;
    entered = true;
    cleanup();
    boot.classList.add("is-leaving");
    window.setTimeout(function () {
      root.classList.remove("boot-pending");
      boot.hidden = true;
      releaseSite();
      if (document.activeElement === enter) enter.blur();
    }, reduceMotion ? 0 : 330);
  }

  function onBootPointerDown(event) {
    if (event.pointerType !== "touch") return;
    var settings = document.getElementById("musicSettings");
    var panel = document.getElementById("musicSettingsPanel");
    ignoredTouchPointers[event.pointerId] = Boolean(
      (settings && settings.contains(event.target)) ||
      (panel && !panel.hidden)
    );
  }

  function onBootPointerUp(event) {
    if (event.pointerType !== "touch") return;
    var ignored = ignoredTouchPointers[event.pointerId];
    delete ignoredTouchPointers[event.pointerId];
    if (ignored) return;

    var settings = document.getElementById("musicSettings");
    if (settings && settings.contains(event.target)) return;
    if (!touchExperience) {
      if (finished) enterPortfolio();
      return;
    }
    if (!experienceStarted) {
      startExperience();
      return;
    }
    if (finished) {
      enterPortfolio();
      return;
    }
    if (logoComplete) {
      lastSkipInputAt = 0;
      return;
    }

    var now = performance.now();
    if (lastSkipInputAt && now - lastSkipInputAt <= 400) {
      skipAnimation();
      return;
    }
    lastSkipInputAt = now;
  }

  function onBootPointerCancel(event) {
    delete ignoredTouchPointers[event.pointerId];
  }

  function onKeyDown(event) {
    if (!root.classList.contains("boot-pending")) return;
    if (touchExperience) return;
    if (event.key === "Enter") {
      event.preventDefault();
      if (event.repeat) return;
      if (!experienceStarted) {
        startExperience();
        return;
      }
      if (finished) {
        enterPortfolio();
        return;
      }
      if (logoComplete) {
        lastSkipInputAt = 0;
        return;
      }

      var now = performance.now();
      if (lastSkipInputAt && now - lastSkipInputAt <= 400) {
        skipAnimation();
      } else {
        lastSkipInputAt = now;
      }
    } else if (event.key === "Tab") {
      event.preventDefault();
      if (!enter.disabled) enter.focus();
    }
  }

  function onResize() {
    redrawOnResize();
  }

  function onVisibilityChange() {
    if (document.hidden) {
      window.cancelAnimationFrame(frameId);
      return;
    }
    if (!experienceStarted) return;
    if (!finished && !entered) {
      var progress = getProgress();
      animationStart = performance.now() -
        (timeline[progress.letter] ? timeline[progress.letter].start +
          progress.fraction * (timeline[progress.letter].end - timeline[progress.letter].start) : 0);
      frameId = window.requestAnimationFrame(animateFrame);
    }
  }

  function onEnterClick(event) {
    if (touchExperience) {
      event.preventDefault();
      return;
    }
    if (!experienceStarted) {
      startExperience();
    } else if (finished) {
      enterPortfolio();
    }
  }

  function onPageHide() {
    cleanup();
  }

  boot.addEventListener("pointerdown", onBootPointerDown);
  boot.addEventListener("pointerup", onBootPointerUp);
  boot.addEventListener("pointercancel", onBootPointerCancel);
  enter.addEventListener("click", onEnterClick);
  document.addEventListener("keydown", onKeyDown);
  window.addEventListener("resize", onResize, { passive: true });
  document.addEventListener("visibilitychange", onVisibilityChange);
  window.addEventListener("pagehide", onPageHide, { once: true });

  makeGlyphs();
  placeCaret(glyphs[0] && glyphs[0].cells[0]);
  var startPrompt = enter.querySelector(touchExperience
    ? ".boot__enter-touch"
    : ".boot__enter-desktop");
  if (startPrompt) {
    startPrompt.textContent = touchExperience
      ? "[ TOUCH TO START ]"
      : "[ PRESS ENTER TO START ]";
  }
  enter.disabled = false;
  enter.classList.add("is-visible");
})();
