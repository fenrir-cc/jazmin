/* ==========================================================================
   JAZMIN — Main SPA Controller
   Handles navigation, progress bar, WhatsApp share link, audio controls,
   fireworks interaction & replay flow.
   ========================================================================== */

window.JazminApp = (() => {
  const TOTAL_SCENES = 8;
  const STATE_CLASSES = [
    "state-welcome",
    "state-expediente",
    "state-quiz",
    "state-diagnostico",
    "state-reconocimiento",
    "state-predicciones",
    "state-finale",
    "state-indirecta",
  ];

  let currentScene = 0;
  let isTransitioning = false;
  let scenes = [];
  let toastTimer = null;

  function showToast(message) {
    const toast = document.getElementById("toast");
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("is-visible");
    if (toastTimer) window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toast.classList.remove("is-visible");
    }, 2400);
  }

  function updateHeader(sceneIndex) {
    const sceneEl = scenes[sceneIndex];
    const label = sceneEl?.getAttribute("data-label") || "";
    const labelEl = document.getElementById("chrome-scene-label");
    const counterEl = document.getElementById("chrome-counter");
    const fillEl = document.getElementById("chrome-fill");
    const progressEl = document.getElementById("chrome-progressbar");
    const backBtn = document.getElementById("header-back-btn");

    if (labelEl) labelEl.textContent = label;
    if (counterEl) {
      counterEl.textContent = `${String(sceneIndex + 1).padStart(2, "0")} / ${String(
        TOTAL_SCENES
      ).padStart(2, "0")}`;
    }
    if (fillEl) {
      fillEl.style.width = `${((sceneIndex + 1) / TOTAL_SCENES) * 100}%`;
    }
    if (progressEl) {
      progressEl.setAttribute("aria-valuenow", String(sceneIndex + 1));
    }
    if (backBtn) {
      backBtn.style.visibility = sceneIndex === 0 ? "hidden" : "visible";
    }
  }

  function applyScene(targetIndex) {
    const prevIndex = currentScene;
    currentScene = targetIndex;

    // Toggle active scene section
    scenes.forEach((el, idx) => {
      el.classList.toggle("is-active", idx === targetIndex);
    });

    // Body atmosphere class
    STATE_CLASSES.forEach((cls) => document.body.classList.remove(cls));
    document.body.classList.add(STATE_CLASSES[targetIndex] || "state-welcome");

    // Reset scroll cleanly to top for mobile Safari/Chrome
    window.scrollTo({ top: 0, behavior: "instant" });

    // Update progress chrome
    updateHeader(targetIndex);

    // Fireworks only run on Scene 7 (index 6)
    if (targetIndex === 6) {
      window.JazminFX.Fireworks.start();
    } else if (prevIndex === 6) {
      window.JazminFX.Fireworks.stop();
    }

    // Scene-specific entrance choreography
    const activeEl = scenes[targetIndex];
    if (targetIndex === 0) {
      window.JazminFX.animateWelcome();
    } else {
      window.JazminFX.animateSceneEnter(activeEl);
      if (targetIndex === 1) window.JazminFX.animateExpediente();
      if (targetIndex === 4) window.JazminFX.animateLetter();
      if (targetIndex === 6) window.JazminFX.animateFinale();
      if (targetIndex === 7) window.JazminFX.animateIndirecta();
    }
  }

  function goTo(targetIndex, { playSound = true } = {}) {
    if (
      isTransitioning ||
      targetIndex < 0 ||
      targetIndex >= TOTAL_SCENES ||
      targetIndex === currentScene
    ) {
      return;
    }

    if (playSound) {
      window.JazminFX.AudioEngine.playClick();
    }

    isTransitioning = true;
    window.JazminFX.transitionVeil(() => {
      applyScene(targetIndex);
      isTransitioning = false;
    });
  }

  function restart() {
    window.JazminFX.AudioEngine.playClick();
    window.JazminGames.Quiz.reset();
    window.JazminGames.Predictions.reset();
    goTo(0, { playSound: false });
  }

  function wireNavigation() {
    // Open Surprise CTA (also starts soft music after explicit user click!)
    const openBtn = document.getElementById("btn-open-surprise");
    if (openBtn) {
      openBtn.addEventListener("click", () => {
        window.JazminFX.AudioEngine.startMusic();
        window.JazminFX.AudioEngine.playSparkle();
        goTo(1, { playSound: false });
      });
    }

    // Generic data-go buttons
    document.querySelectorAll("[data-go]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.getAttribute("data-go"));
        if (!Number.isNaN(idx)) goTo(idx);
      });
    });

    // Header back & restart
    const headerBack = document.getElementById("header-back-btn");
    if (headerBack) {
      headerBack.addEventListener("click", () => {
        if (currentScene > 0) goTo(currentScene - 1);
      });
    }

    const headerRestart = document.getElementById("header-restart-btn");
    if (headerRestart) {
      headerRestart.addEventListener("click", restart);
    }

    const replayBtn = document.getElementById("btn-replay");
    if (replayBtn) {
      replayBtn.addEventListener("click", restart);
    }

    // Keyboard arrow support on desktop (nice touch, skips when typing/slider focused)
    window.addEventListener("keydown", (e) => {
      const tag = document.activeElement?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      if (e.key === "ArrowRight" && currentScene < TOTAL_SCENES - 1 && currentScene !== 0) {
        goTo(currentScene + 1);
      } else if (e.key === "ArrowLeft" && currentScene > 0) {
        goTo(currentScene - 1);
      }
    });
  }

  function wireAudioControls() {
    const toggleBtn = document.getElementById("audio-toggle-btn");
    const expandBtn = document.getElementById("audio-expand-btn");
    const panel = document.getElementById("audio-volume-panel");
    const muteBtn = document.getElementById("audio-mute-btn");
    const slider = document.getElementById("audio-volume-slider");

    if (toggleBtn) {
      toggleBtn.addEventListener("click", () => {
        window.JazminFX.AudioEngine.toggleMusic();
      });
    }

    if (expandBtn && panel) {
      expandBtn.addEventListener("click", () => {
        const open = panel.classList.toggle("is-open");
        expandBtn.setAttribute("aria-expanded", String(open));
        panel.setAttribute("aria-hidden", String(!open));
        window.JazminFX.AudioEngine.playClick();
      });
    }

    if (muteBtn) {
      muteBtn.addEventListener("click", () => {
        window.JazminFX.AudioEngine.toggleMute();
      });
    }

    if (slider) {
      slider.addEventListener("input", (e) => {
        const val = Number(e.target.value) / 100;
        window.JazminFX.AudioEngine.setVolume(val);
      });
    }

    // Close volume panel when tapping outside
    document.addEventListener("click", (e) => {
      if (!panel || !panel.classList.contains("is-open")) return;
      const widget = document.getElementById("audio-widget");
      if (widget && !widget.contains(e.target)) {
        panel.classList.remove("is-open");
        expandBtn?.setAttribute("aria-expanded", "false");
        panel.setAttribute("aria-hidden", "true");
      }
    });
  }

  function wireFireworksInteractions() {
    const launchBtn = document.getElementById("btn-launch-fireworks");
    if (launchBtn) {
      launchBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        window.JazminFX.Fireworks.burstSalute();
      });
    }

    const finaleScene = document.getElementById("scene-finale");
    if (finaleScene) {
      finaleScene.addEventListener("click", (e) => {
        if (currentScene !== 6) return;
        if (e.target.closest("button, a, .audio-widget")) return;
        window.JazminFX.Fireworks.launch(e.clientX, Math.min(e.clientY, window.innerHeight * 0.55));
        window.JazminFX.AudioEngine.playSparkle();
      });
    }
  }

  function wireShareAndImageFallback() {
    // Graceful fallback if illustration fails to load
    const img = document.getElementById("recognition-img");
    const frame = img?.closest(".illustration-frame");
    if (img && frame) {
      img.addEventListener("error", () => {
        frame.classList.add("use-fallback");
      });
    }

    // WhatsApp reply link
    const waBtn = document.getElementById("btn-whatsapp-share");
    if (waBtn) {
      const text = encodeURIComponent(
        "Acabo de ver la sorpresa de Año Nuevo 2027 ✨😉 — creo que acepto esas citas pendientes."
      );
      waBtn.href = `https://wa.me/51951155733?text=${text}`;
    }

    // Copy shareable URL
    const copyBtn = document.getElementById("btn-copy-link");
    const copyLabel = document.getElementById("copy-link-label");
    if (copyBtn) {
      copyBtn.addEventListener("click", async () => {
        const shareUrl = window.location.href.split("#")[0];
        try {
          if (navigator.clipboard && window.isSecureContext) {
            await navigator.clipboard.writeText(shareUrl);
          } else {
            const temp = document.createElement("textarea");
            temp.value = shareUrl;
            temp.setAttribute("readonly", "");
            temp.style.position = "absolute";
            temp.style.left = "-9999px";
            document.body.appendChild(temp);
            temp.select();
            document.execCommand("copy");
            document.body.removeChild(temp);
          }
          if (copyLabel) copyLabel.textContent = "¡Enlace copiado!";
          showToast("Enlace listo para enviar por WhatsApp");
          window.JazminFX.AudioEngine.playSparkle();
          window.setTimeout(() => {
            if (copyLabel) copyLabel.textContent = "Copiar enlace";
          }, 2200);
        } catch {
          showToast("Copia la dirección desde tu navegador");
        }
      });
    }
  }

  function init() {
    scenes = Array.from(document.querySelectorAll(".scene"));

    if (window.lucide) {
      window.lucide.createIcons();
    }

    window.JazminFX.Particles.init();
    window.JazminFX.Fireworks.init();
    window.JazminFX.AudioEngine.syncUI();

    window.JazminGames.Quiz.init();
    window.JazminGames.Predictions.init();

    wireNavigation();
    wireAudioControls();
    wireFireworksInteractions();
    wireShareAndImageFallback();

    updateHeader(0);
    window.JazminFX.animateWelcome();
  }

  return {
    init,
    goTo,
    restart,
  };
})();

document.addEventListener("DOMContentLoaded", () => {
  window.JazminApp.init();
});
