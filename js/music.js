/* ==========================================================================
   MUSIC — una instancia persistente y controles globales para intro/portfolio
   Cambiá la pista únicamente en MUSIC_CONFIG.source.
   ========================================================================== */
(function () {
  "use strict";

  if (window.NellMusic) return;

  var MUSIC_CONFIG = Object.freeze({
    source: "/assets/audio/nellcstudio-techno.mp3",
    defaultVolume: 0.5,
    loop: true
  });
  var STORAGE_KEYS = {
    volume: "nell:music:volume",
    muted: "nell:music:muted"
  };

  var settings = document.getElementById("musicSettings");
  var toggle = document.getElementById("musicSettingsToggle");
  var panel = document.getElementById("musicSettingsPanel");
  var volumeInput = document.getElementById("musicVolume");
  var volumeValue = document.getElementById("musicVolumeValue");
  var muteButton = document.getElementById("musicMute");
  var boot = document.getElementById("boot");
  var enterButton = document.getElementById("bootEnter");
  var manualIntro = Boolean(boot &&
    document.documentElement.classList.contains("boot-pending"));
  var touchExperience = Boolean(window.matchMedia &&
    window.matchMedia("(hover: none), (pointer: coarse)").matches);
  var locationSlot = document.querySelector(".topbar__locgroup");
  if (!settings || !toggle || !panel || !volumeInput || !volumeValue || !muteButton) return;

  function readPreference(key) {
    try { return window.localStorage.getItem(key); } catch (_) { return null; }
  }

  function savePreference(key, value) {
    try { window.localStorage.setItem(key, value); } catch (_) {}
  }

  var storedVolume = Number(readPreference(STORAGE_KEYS.volume));
  var volume = Number.isFinite(storedVolume) && readPreference(STORAGE_KEYS.volume) !== null
    ? Math.max(0, Math.min(1, storedVolume))
    : MUSIC_CONFIG.defaultVolume;
  var muted = readPreference(STORAGE_KEYS.muted) === "true";
  var player = new Audio();
  var playRequest = null;
  var panelOpen = false;
  var autoplayBlocked = false;
  var playbackError = null;
  var userInteracted = false;
  var lastPointerDownAt = -Infinity;

  player.src = MUSIC_CONFIG.source;
  player.preload = "auto";
  player.autoplay = !manualIntro;
  player.loop = MUSIC_CONFIG.loop;
  player.volume = volume;
  player.muted = muted;

  function updateControls() {
    var percent = Math.round(volume * 100);
    volumeInput.value = String(percent);
    volumeValue.value = percent + "%";
    volumeValue.textContent = percent + "%";
    muteButton.textContent = muted ? "[ UNMUTE ]" : "[ MUTE ]";
    muteButton.setAttribute("aria-pressed", muted ? "true" : "false");
    muteButton.setAttribute("aria-label", muted ? "Reactivar la música" : "Silenciar la música");
    settings.setAttribute("data-muted", muted ? "true" : "false");
  }

  function tryPlay(fromUserInteraction) {
    if (!player.paused || (playRequest && !fromUserInteraction)) return;
    var request;
    try {
      request = player.play();
      playRequest = request;
      request.then(function () {
        if (playRequest === request) playRequest = null;
        autoplayBlocked = false;
        playbackError = null;
      }).catch(function (error) {
        if (playRequest === request) {
          playRequest = null;
          autoplayBlocked = Boolean(error && error.name === "NotAllowedError");
          playbackError = autoplayBlocked
            ? null
            : (error && error.name ? error.name : "playback-failed");
        }
      });
    } catch (error) {
      playRequest = null;
      playbackError = error && error.name ? error.name : "playback-failed";
    }
  }

  function setVolume(value) {
    volume = Math.max(0, Math.min(1, Number(value) / 100));
    player.volume = volume;
    savePreference(STORAGE_KEYS.volume, String(volume));
    updateControls();
  }

  function setMuted(value) {
    muted = Boolean(value);
    player.muted = muted;
    savePreference(STORAGE_KEYS.muted, String(muted));
    updateControls();
  }

  function setPanelOpen(open, restoreFocus) {
    panelOpen = Boolean(open);
    panel.hidden = !panelOpen;
    toggle.setAttribute("aria-expanded", panelOpen ? "true" : "false");
    if (!panelOpen && restoreFocus) toggle.focus();
  }

  function placeSettingsAfterIntro() {
    if (!locationSlot || !settings) return;
    if (boot && !boot.hidden &&
        document.documentElement.classList.contains("boot-pending")) return;
    if (settings.parentNode !== locationSlot) locationSlot.appendChild(settings);
  }

  function onFirstInteraction(event) {
    if (event && event.isTrusted === false) return;
    if (manualIntro && document.documentElement.classList.contains("boot-pending")) {
      var target = event && event.target;
      var inAudioSettings = target && settings.contains(target);
      var onStartControl = target && enterButton.contains(target);
      var isDesktopEnter = event && event.type === "keydown" &&
        event.key === "Enter" && !touchExperience;
      var isTouchScreen = event && event.type === "pointerdown" &&
        event.pointerType === "touch" && touchExperience &&
        boot.contains(target) && !inAudioSettings;
      if (!inAudioSettings && !onStartControl && !isDesktopEnter && !isTouchScreen) return;
    }
    userInteracted = true;
    tryPlay(true);
  }

  function onPointerInteraction(event) {
    if (event && event.isTrusted === false) return;
    lastPointerDownAt = performance.now();
    onFirstInteraction(event);
  }

  function onClickInteraction(event) {
    // Pointerdown already used the same trusted gesture; don't issue a second play().
    if (event.detail > 0 && performance.now() - lastPointerDownAt < 1500) return;
    onFirstInteraction(event);
  }

  function onDocumentKeydown(event) {
    onFirstInteraction(event);

    if (event.key === "Escape" && panelOpen) {
      event.preventDefault();
      event.stopImmediatePropagation();
      setPanelOpen(false, true);
      return;
    }

    if (event.key === "Tab" && boot && !boot.hidden &&
        document.documentElement.classList.contains("boot-pending")) {
      var focusable = [enterButton, toggle];
      if (panelOpen) focusable.push(volumeInput, muteButton);
      focusable = focusable.filter(function (element) {
        return element && !element.disabled && element.getClientRects().length;
      });
      var currentIndex = focusable.indexOf(event.target);
      if (boot.contains(event.target)) {
        event.preventDefault();
        event.stopImmediatePropagation();
        var nextIndex;
        if (currentIndex < 0) {
          nextIndex = event.shiftKey ? focusable.length - 1 : 0;
        } else {
          nextIndex = (currentIndex + (event.shiftKey ? -1 : 1) + focusable.length) %
            focusable.length;
        }
        focusable[nextIndex].focus();
        return;
      }
    }

    // Keep intro shortcuts from hijacking native audio-button activation.
    if (settings.contains(event.target) &&
        (event.key === "Enter" || event.key === "Tab" ||
         event.key === " " || event.key === "Spacebar")) {
      event.stopImmediatePropagation();
    }
  }

  volumeInput.addEventListener("input", function () {
    setVolume(volumeInput.value);
  });
  muteButton.addEventListener("click", function () {
    setMuted(!muted);
  });
  toggle.addEventListener("click", function () {
    setPanelOpen(!panelOpen, false);
  });
  document.addEventListener("pointerdown", onPointerInteraction, true);
  document.addEventListener("click", onClickInteraction, true);
  document.addEventListener("keydown", onDocumentKeydown, true);
  window.addEventListener("pageshow", function () {
    if (!manualIntro || userInteracted) tryPlay(false);
  });
  document.addEventListener("visibilitychange", function () {
    if (!document.hidden && (!manualIntro || userInteracted)) tryPlay();
  });
  document.addEventListener("pointerdown", function (event) {
    if (panelOpen && !settings.contains(event.target)) setPanelOpen(false, false);
  });

  player.addEventListener("error", function () {
    playRequest = null;
    playbackError = player.error ? player.error.code : "media-load-failed";
  });
  player.addEventListener("playing", function () {
    autoplayBlocked = false;
    playbackError = null;
  });

  updateControls();
  placeSettingsAfterIntro();

  if (boot) {
    var observer = new MutationObserver(function () {
      if (boot.hidden) {
        placeSettingsAfterIntro();
        observer.disconnect();
      }
    });
    observer.observe(boot, { attributes: true, attributeFilter: ["hidden"] });
  }

  // The intro waits for its explicit start action; otherwise try autoplay immediately.
  if (!manualIntro) tryPlay();

  window.NellMusic = Object.freeze({
    audio: player,
    config: MUSIC_CONFIG,
    setVolume: setVolume,
    setMuted: setMuted,
    play: tryPlay,
    getPlaybackStatus: function () {
      return {
        playing: !player.paused,
        muted: player.muted,
        volume: player.volume,
        autoplayBlocked: autoplayBlocked,
        error: playbackError
      };
    }
  });
})();
