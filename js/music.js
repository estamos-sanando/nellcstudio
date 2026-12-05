/* ==========================================================================
   MUSIC — pista local y control de reproducción
   Cambiá la ruta únicamente en MUSIC_CONFIG.source.
   ========================================================================== */
(function () {
  "use strict";

  var MUSIC_CONFIG = Object.freeze({
    source: "assets/audio/nellcstudio-techno.mp3"
  });

  var button = document.getElementById("musicToggle");
  var status = document.getElementById("musicStatus");
  if (!button) return;

  var player = new Audio();
  player.preload = "none";
  player.src = MUSIC_CONFIG.source;

  function setPlaying(playing) {
    var icon = button.querySelector(".music-toggle__icon");
    button.setAttribute("aria-pressed", playing ? "true" : "false");
    button.setAttribute("aria-label", playing ? "Pausar música" : "Reproducir música");
    button.title = playing ? "Pausar música" : "Reproducir música";
    if (icon) icon.textContent = playing ? "Ⅱ" : "♫";
    if (status) status.textContent = playing ? "Música en reproducción" : "Música pausada";
  }

  button.addEventListener("click", function () {
    if (!player.paused) {
      player.pause();
      return;
    }

    player.play().then(function () {
      setPlaying(true);
    }).catch(function () {
      setPlaying(false);
      if (status) status.textContent = "No se pudo cargar la música";
    });
  });

  player.addEventListener("play", function () { setPlaying(true); });
  player.addEventListener("pause", function () { setPlaying(false); });
  player.addEventListener("ended", function () { setPlaying(false); });
  player.addEventListener("error", function () {
    setPlaying(false);
    if (status) status.textContent = "No se pudo cargar la música";
  });
})();
