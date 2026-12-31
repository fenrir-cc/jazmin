/* ==========================================================================
   JAZMIN — Animations, Canvas Particles, Golden Fireworks & Audio Engine
   - Zero external audio dependency (built-in soft cinematic Web Audio music)
   - Easy one-line switch to plug in your own assets/audio/music.mp3
   ========================================================================== */

window.JazminFX = (() => {
  const prefersReducedMotion =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ------------------------------------------------------------------------
     Optional custom MP3 configuration:
     When you place your MP3 inside assets/audio/music.mp3, set this value to:
     "assets/audio/music.mp3"
  ------------------------------------------------------------------------ */
  const CUSTOM_AUDIO_SRC = null;

  /* ------------------------------------------------------------------------
     1. AUDIO ENGINE (Soft instrumental synthesizer + UI chimes + MP3 option)
  ------------------------------------------------------------------------ */
  const AudioEngine = {
    ctx: null,
    masterGain: null,
    musicGain: null,
    sfxGain: null,
    isPlaying: false,
    isMuted: false,
    volume: 0.55,
    loopTimer: null,
    chordIndex: 0,
    customAudio: null,
    usingCustom: false,

    ensureContext() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
        this.masterGain = this.ctx.createGain();
        this.musicGain = this.ctx.createGain();
        this.sfxGain = this.ctx.createGain();

        this.masterGain.gain.value = this.isMuted ? 0 : this.volume;
        this.musicGain.gain.value = 0.55;
        this.sfxGain.gain.value = 0.5;

        this.musicGain.connect(this.masterGain);
        this.sfxGain.connect(this.masterGain);
        this.masterGain.connect(this.ctx.destination);
      }
      if (this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    },

    initCustomAudio() {
      if (!CUSTOM_AUDIO_SRC || this.customAudio) return;
      const el = new Audio(CUSTOM_AUDIO_SRC);
      el.loop = true;
      el.preload = "auto";
      el.volume = this.isMuted ? 0 : this.volume * 0.85;
      el.addEventListener("error", () => {
        this.usingCustom = false;
      });
      this.customAudio = el;
      this.usingCustom = true;
    },

    // Warm cinematic progression: Fmaj7 -> Dm9 -> Bbmaj7 -> Csus4/C
    chords: [
      { pad: [174.61, 220.0, 261.63, 329.63], arp: [349.23, 440.0, 523.25, 659.25] },
      { pad: [146.83, 220.0, 261.63, 329.63], arp: [293.66, 349.23, 440.0, 523.25] },
      { pad: [116.54, 174.61, 220.0, 293.66], arp: [293.66, 349.23, 440.0, 587.33] },
      { pad: [130.81, 196.0, 261.63, 329.63], arp: [261.63, 329.63, 392.0, 523.25] },
    ],

    playPadChord(notes, duration) {
      const ctx = this.ctx;
      if (!ctx || !this.isPlaying) return;
      const now = ctx.currentTime;

      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(520, now);
      filter.frequency.linearRampToValueAtTime(920, now + duration * 0.45);
      filter.frequency.linearRampToValueAtTime(420, now + duration);
      filter.connect(this.musicGain);

      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = idx === 0 ? "triangle" : "sine";
        osc.frequency.setValueAtTime(freq, now);
        osc.detune.setValueAtTime((idx - 1.5) * 4, now);

        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(0.045, now + 1.4);
        gain.gain.exponentialRampToValueAtTime(0.025, now + duration - 0.8);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + duration + 0.6);

        osc.connect(gain);
        gain.connect(filter);
        osc.start(now);
        osc.stop(now + duration + 0.7);
      });
    },

    playPianoNote(freq, startOffset, velocity = 0.055) {
      const ctx = this.ctx;
      if (!ctx || !this.isPlaying) return;
      const t = ctx.currentTime + startOffset;

      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      osc1.type = "sine";
      osc2.type = "triangle";
      osc1.frequency.setValueAtTime(freq, t);
      osc2.frequency.setValueAtTime(freq * 2, t);

      const overtoneGain = ctx.createGain();
      overtoneGain.gain.value = 0.14;

      filter.type = "lowpass";
      filter.frequency.setValueAtTime(1900, t);
      filter.frequency.exponentialRampToValueAtTime(520, t + 2.4);

      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(velocity, t + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 2.8);

      osc1.connect(filter);
      osc2.connect(overtoneGain);
      overtoneGain.connect(filter);
      filter.connect(gain);
      gain.connect(this.musicGain);

      osc1.start(t);
      osc2.start(t);
      osc1.stop(t + 2.9);
      osc2.stop(t + 2.9);
    },

    scheduleNextBar() {
      if (!this.isPlaying || this.usingCustom) return;
      const barMs = 4400;
      const chord = this.chords[this.chordIndex % this.chords.length];
      this.chordIndex += 1;

      this.playPadChord(chord.pad, 4.4);
      // Gentle arpeggiated piano shimmer
      chord.arp.forEach((note, idx) => {
        this.playPianoNote(note, 0.35 + idx * 0.72, idx === 3 ? 0.048 : 0.042);
      });
      // Delicate high sparkle note occasionally
      if (this.chordIndex % 2 === 0) {
        this.playPianoNote(chord.arp[2] * 2, 3.05, 0.022);
      }

      this.loopTimer = window.setTimeout(() => this.scheduleNextBar(), barMs);
    },

    startMusic() {
      this.ensureContext();
      this.initCustomAudio();
      if (this.isPlaying) return true;
      this.isPlaying = true;

      if (this.usingCustom && this.customAudio) {
        this.customAudio.volume = this.isMuted ? 0 : this.volume * 0.85;
        this.customAudio.play().catch(() => {
          this.usingCustom = false;
          this.scheduleNextBar();
        });
      } else {
        this.scheduleNextBar();
      }
      this.syncUI();
      return true;
    },

    stopMusic() {
      this.isPlaying = false;
      if (this.loopTimer) {
        window.clearTimeout(this.loopTimer);
        this.loopTimer = null;
      }
      if (this.customAudio) {
        this.customAudio.pause();
      }
      this.syncUI();
    },

    toggleMusic() {
      if (this.isPlaying) {
        this.stopMusic();
      } else {
        this.startMusic();
      }
      this.playClick();
      return this.isPlaying;
    },

    setVolume(val01) {
      this.volume = Math.max(0, Math.min(1, val01));
      if (this.volume > 0 && this.isMuted) {
        this.isMuted = false;
      }
      if (this.masterGain && this.ctx) {
        this.masterGain.gain.setTargetAtTime(
          this.isMuted ? 0 : this.volume,
          this.ctx.currentTime,
          0.05
        );
      }
      if (this.customAudio) {
        this.customAudio.volume = this.isMuted ? 0 : this.volume * 0.85;
      }
      this.syncUI();
    },

    toggleMute() {
      this.isMuted = !this.isMuted;
      if (this.masterGain && this.ctx) {
        this.masterGain.gain.setTargetAtTime(
          this.isMuted ? 0 : this.volume,
          this.ctx.currentTime,
          0.05
        );
      }
      if (this.customAudio) {
        this.customAudio.volume = this.isMuted ? 0 : this.volume * 0.85;
      }
      this.syncUI();
    },

    playClick() {
      const ctx = this.ensureContext();
      if (!ctx || this.isMuted || this.volume <= 0.01) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(660, now);
      osc.frequency.exponentialRampToValueAtTime(980, now + 0.09);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.08, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.2);
    },

    playChime(success = true) {
      const ctx = this.ensureContext();
      if (!ctx || this.isMuted || this.volume <= 0.01) return;
      const notes = success ? [523.25, 659.25, 783.99] : [349.23, 311.13];
      notes.forEach((freq, i) => {
        const t = ctx.currentTime + i * 0.085;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(0.0001, t);
        gain.gain.linearRampToValueAtTime(0.075, t + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.55);
        osc.connect(gain);
        gain.connect(this.sfxGain);
        osc.start(t);
        osc.stop(t + 0.6);
      });
    },

    playSparkle() {
      const ctx = this.ensureContext();
      if (!ctx || this.isMuted || this.volume <= 0.01) return;
      const notes = [880, 1174.66, 1318.51];
      notes.forEach((freq, i) => {
        const t = ctx.currentTime + i * 0.05;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(0.0001, t);
        gain.gain.linearRampToValueAtTime(0.032, t + 0.012);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.35);
        osc.connect(gain);
        gain.connect(this.sfxGain);
        osc.start(t);
        osc.stop(t + 0.38);
      });
    },

    syncUI() {
      const toggleBtn = document.getElementById("audio-toggle-btn");
      const muteBtn = document.getElementById("audio-mute-btn");
      const volSlider = document.getElementById("audio-volume-slider");
      if (toggleBtn) {
        toggleBtn.classList.toggle("is-playing", this.isPlaying && !this.isMuted);
        toggleBtn.setAttribute("aria-pressed", String(this.isPlaying));
      }
      if (volSlider) {
        volSlider.value = String(Math.round((this.isMuted ? 0 : this.volume) * 100));
      }
      if (muteBtn) {
        const iconName = this.isMuted || this.volume === 0 ? "volume-x" : "volume-2";
        muteBtn.innerHTML = `<i data-lucide="${iconName}"></i>`;
        if (window.lucide) window.lucide.createIcons({ nodes: [muteBtn] });
      }
    },
  };

  /* ------------------------------------------------------------------------
     2. FLOATING GOLDEN PARTICLES CANVAS
  ------------------------------------------------------------------------ */
  const Particles = {
    canvas: null,
    ctx: null,
    w: 0,
    h: 0,
    dots: [],
    rafId: null,

    init() {
      this.canvas = document.getElementById("particles-canvas");
      if (!this.canvas) return;
      this.ctx = this.canvas.getContext("2d");
      this.resize();
      window.addEventListener("resize", () => this.resize());
      this.seed();
      if (!prefersReducedMotion) {
        this.loop();
      } else {
        this.drawFrame(0);
      }
    },

    resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.w = window.innerWidth;
      this.h = window.innerHeight;
      this.canvas.width = Math.floor(this.w * dpr);
      this.canvas.height = Math.floor(this.h * dpr);
      this.canvas.style.width = `${this.w}px`;
      this.canvas.style.height = `${this.h}px`;
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    },

    seed() {
      const count = this.w < 640 ? 44 : 74;
      this.dots = Array.from({ length: count }, () => ({
        x: Math.random() * this.w,
        y: Math.random() * this.h,
        r: Math.random() * 2.1 + 0.5,
        vy: -(Math.random() * 0.24 + 0.06),
        vx: (Math.random() - 0.5) * 0.14,
        alpha: Math.random() * 0.58 + 0.18,
        phase: Math.random() * Math.PI * 2,
        twinkleSpeed: Math.random() * 0.02 + 0.008,
        color: Math.random() > 0.28 ? "216, 183, 121" : "245, 239, 227",
      }));
    },

    drawFrame(t) {
      const ctx = this.ctx;
      ctx.clearRect(0, 0, this.w, this.h);

      for (const p of this.dots) {
        p.x += p.vx;
        p.y += p.vy;
        p.phase += p.twinkleSpeed;

        if (p.y < -12) {
          p.y = this.h + 12;
          p.x = Math.random() * this.w;
        }
        if (p.x < -12) p.x = this.w + 12;
        if (p.x > this.w + 12) p.x = -12;

        const twinkle = 0.55 + Math.sin(p.phase + t * 0.0004) * 0.45;
        const a = p.alpha * twinkle;

        // Soft optical halo on larger motes
        if (p.r > 1.7) {
          const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 5.2);
          grad.addColorStop(0, `rgba(${p.color}, ${a * 0.5})`);
          grad.addColorStop(1, `rgba(${p.color}, 0)`);
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r * 5.2, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.fillStyle = `rgba(${p.color}, ${a})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
    },

    loop(t = 0) {
      this.drawFrame(t);
      this.rafId = window.requestAnimationFrame((ts) => this.loop(ts));
    },
  };

  /* ------------------------------------------------------------------------
     3. GOLDEN CANVAS FIREWORKS (Scene 7 — Año Nuevo 2027)
  ------------------------------------------------------------------------ */
  const Fireworks = {
    canvas: null,
    ctx: null,
    w: 0,
    h: 0,
    rockets: [],
    sparks: [],
    active: false,
    rafId: null,
    autoTimer: null,

    init() {
      this.canvas = document.getElementById("fireworks-canvas");
      if (!this.canvas) return;
      this.ctx = this.canvas.getContext("2d");
      this.resize();
      window.addEventListener("resize", () => this.resize());
    },

    resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.w = window.innerWidth;
      this.h = window.innerHeight;
      this.canvas.width = Math.floor(this.w * dpr);
      this.canvas.height = Math.floor(this.h * dpr);
      this.canvas.style.width = `${this.w}px`;
      this.canvas.style.height = `${this.h}px`;
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    },

    start() {
      if (this.active) return;
      this.active = true;
      this.ctx.clearRect(0, 0, this.w, this.h);

      // Opening grand salute
      this.launch(this.w * 0.25, this.h * 0.24);
      window.setTimeout(() => this.active && this.launch(this.w * 0.75, this.h * 0.2), 360);
      window.setTimeout(() => this.active && this.launch(this.w * 0.5, this.h * 0.16), 720);

      this.scheduleAuto();
      this.loop();
    },

    stop() {
      this.active = false;
      if (this.autoTimer) {
        window.clearTimeout(this.autoTimer);
        this.autoTimer = null;
      }
      if (this.rafId) {
        window.cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
      this.rockets = [];
      this.sparks = [];
      if (this.ctx) this.ctx.clearRect(0, 0, this.w, this.h);
    },

    scheduleAuto() {
      if (!this.active) return;
      const delay = 1400 + Math.random() * 1400;
      this.autoTimer = window.setTimeout(() => {
        if (!this.active) return;
        const tx = this.w * (0.14 + Math.random() * 0.72);
        const ty = this.h * (0.12 + Math.random() * 0.34);
        this.launch(tx, ty);
        this.scheduleAuto();
      }, delay);
    },

    burstSalute() {
      if (!this.active) this.start();
      for (let i = 0; i < 3; i += 1) {
        window.setTimeout(() => {
          if (!this.active) return;
          this.launch(
            this.w * (0.2 + Math.random() * 0.6),
            this.h * (0.14 + Math.random() * 0.28)
          );
        }, i * 190);
      }
      AudioEngine.playSparkle();
    },

    launch(targetX, targetY) {
      const startX = targetX + (Math.random() - 0.5) * 90;
      const startY = this.h + 10;
      const frames = 38 + Math.random() * 16;
      this.rockets.push({
        x: startX,
        y: startY,
        vx: (targetX - startX) / frames,
        vy: (targetY - startY) / frames,
        targetY,
        trail: [],
      });
    },

    explode(x, y) {
      const palette = ["#F5EFE3", "#F0DBA8", "#D8B779", "#E7C57E", "#C89F59"];
      const count = this.w < 640 ? 48 : 74;
      const power = this.w < 640 ? 3.2 : 4.2;

      for (let i = 0; i < count; i += 1) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.16;
        const speed = (0.45 + Math.random() * 0.9) * power;
        const color = palette[Math.floor(Math.random() * palette.length)];
        this.sparks.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          alpha: 1,
          decay: 0.011 + Math.random() * 0.012,
          size: Math.random() * 2.1 + 1,
          color,
          flicker: Math.random() > 0.55,
          trail: [],
        });
      }

      // Inner champagne ring
      for (let i = 0; i < 18; i += 1) {
        const angle = (Math.PI * 2 * i) / 18;
        const speed = 1.4 + Math.random() * 0.4;
        this.sparks.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          alpha: 0.95,
          decay: 0.018,
          size: 1.4,
          color: "#FFF6DE",
          flicker: false,
          trail: [],
        });
      }
    },

    loop() {
      if (!this.active) return;
      const ctx = this.ctx;

      // Gently fade previous trails to transparent (keeps midnight gradient visible!)
      ctx.globalCompositeOperation = "destination-out";
      ctx.fillStyle = "rgba(0, 0, 0, 0.2)";
      ctx.fillRect(0, 0, this.w, this.h);
      ctx.globalCompositeOperation = "lighter";

      // Update rockets
      for (let i = this.rockets.length - 1; i >= 0; i -= 1) {
        const r = this.rockets[i];
        r.trail.push({ x: r.x, y: r.y });
        if (r.trail.length > 8) r.trail.shift();
        r.x += r.vx;
        r.y += r.vy;

        for (let t = 0; t < r.trail.length; t += 1) {
          const pt = r.trail[t];
          ctx.fillStyle = `rgba(240, 219, 168, ${(t / r.trail.length) * 0.55})`;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, 1.8, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.fillStyle = "#FFF4D2";
        ctx.beginPath();
        ctx.arc(r.x, r.y, 2.3, 0, Math.PI * 2);
        ctx.fill();

        if (r.y <= r.targetY) {
          this.explode(r.x, r.y);
          this.rockets.splice(i, 1);
        }
      }

      // Update sparks
      for (let i = this.sparks.length - 1; i >= 0; i -= 1) {
        const s = this.sparks[i];
        s.trail.push({ x: s.x, y: s.y });
        if (s.trail.length > 4) s.trail.shift();

        s.vx *= 0.98;
        s.vy = s.vy * 0.98 + 0.045;
        s.x += s.vx;
        s.y += s.vy;
        s.alpha -= s.decay;

        if (s.alpha <= 0.02) {
          this.sparks.splice(i, 1);
          continue;
        }

        const flickerAlpha = s.flicker ? s.alpha * (0.55 + Math.random() * 0.45) : s.alpha;

        if (s.trail.length > 1) {
          ctx.strokeStyle = s.color;
          ctx.globalAlpha = flickerAlpha * 0.45;
          ctx.lineWidth = s.size * 0.8;
          ctx.beginPath();
          ctx.moveTo(s.trail[0].x, s.trail[0].y);
          ctx.lineTo(s.x, s.y);
          ctx.stroke();
        }

        ctx.globalAlpha = flickerAlpha;
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "source-over";
      this.rafId = window.requestAnimationFrame(() => this.loop());
    },
  };

  /* ------------------------------------------------------------------------
     4. GSAP SCENE CHOREOGRAPHY (with safe fallback if CDN is blocked)
  ------------------------------------------------------------------------ */
  function hasGSAP() {
    return typeof window.gsap !== "undefined" && !prefersReducedMotion;
  }

  function animateWelcome() {
    const items = document.querySelectorAll("#scene-welcome .reveal-item");
    if (!hasGSAP()) return;
    window.gsap.killTweensOf(items);
    window.gsap.fromTo(
      items,
      { opacity: 0, y: 20 },
      {
        opacity: 1,
        y: 0,
        duration: 0.78,
        stagger: 0.24,
        ease: "power3.out",
        clearProps: "transform",
      }
    );
  }

  function animateSceneEnter(sceneEl) {
    const nodes = sceneEl.querySelectorAll(".anim-enter");
    if (!hasGSAP()) return;
    window.gsap.killTweensOf(nodes);
    window.gsap.fromTo(
      nodes,
      { opacity: 0, y: 22 },
      {
        opacity: 1,
        y: 0,
        duration: 0.72,
        stagger: 0.1,
        ease: "power3.out",
        clearProps: "transform",
      }
    );
  }

  function animateExpediente() {
    const fill = document.getElementById("expediente-progress-fill");
    const percentEl = document.getElementById("expediente-percent");
    const stages = document.querySelectorAll("#scene-expediente .stage-item");
    const badge = document.getElementById("unlocked-badge");

    if (!fill || !percentEl) return;

    if (!hasGSAP()) {
      fill.style.width = "67%";
      percentEl.textContent = "67%";
      return;
    }

    const counter = { val: 0 };
    window.gsap.killTweensOf([fill, stages, badge]);
    window.gsap.fromTo(
      stages,
      { opacity: 0, x: -16 },
      { opacity: 1, x: 0, duration: 0.58, stagger: 0.22, ease: "power2.out", delay: 0.2 }
    );
    window.gsap.fromTo(
      fill,
      { width: "0%" },
      { width: "67%", duration: 1.45, ease: "power3.out", delay: 0.25 }
    );
    window.gsap.to(counter, {
      val: 67,
      duration: 1.45,
      ease: "power3.out",
      delay: 0.25,
      onUpdate: () => {
        percentEl.textContent = `${Math.round(counter.val)}%`;
      },
    });
    if (badge) {
      window.gsap.fromTo(
        badge,
        { opacity: 0, scale: 0.88 },
        {
          opacity: 1,
          scale: 1,
          duration: 0.6,
          ease: "back.out(1.6)",
          delay: 1.05,
          onStart: () => AudioEngine.playSparkle(),
        }
      );
    }
  }

  function animateLetter() {
    const lines = document.querySelectorAll("#scene-reconocimiento [data-letter]");
    if (!hasGSAP()) return;
    window.gsap.killTweensOf(lines);
    window.gsap.fromTo(
      lines,
      { opacity: 0, y: 16 },
      {
        opacity: 1,
        y: 0,
        duration: 0.9,
        stagger: 0.52,
        ease: "power2.out",
        delay: 0.3,
      }
    );
  }

  function animateFinale() {
    const msg1 = document.querySelector("#scene-finale .finale-msg-1");
    const msg2 = document.querySelector("#scene-finale .finale-msg-2");
    if (!hasGSAP()) return;
    window.gsap.killTweensOf([msg1, msg2]);
    window.gsap.fromTo(
      msg1,
      { opacity: 0, y: 16 },
      { opacity: 1, y: 0, duration: 0.9, ease: "power2.out", delay: 0.45 }
    );
    window.gsap.fromTo(
      msg2,
      { opacity: 0, y: 16 },
      { opacity: 1, y: 0, duration: 1.0, ease: "power2.out", delay: 1.35 }
    );
  }

  function animateIndirecta() {
    const lines = document.querySelectorAll("#scene-indirecta [data-final-line]");
    if (!hasGSAP()) return;
    window.gsap.killTweensOf(lines);
    window.gsap.fromTo(
      lines,
      { opacity: 0, y: 14 },
      {
        opacity: 1,
        y: 0,
        duration: 0.72,
        stagger: 0.34,
        ease: "power2.out",
        delay: 0.16,
      }
    );
  }

  function transitionVeil(callback) {
    const veil = document.getElementById("transition-veil");
    if (!veil || !hasGSAP()) {
      callback();
      return;
    }
    window.gsap.killTweensOf(veil);
    window.gsap.to(veil, {
      opacity: 0.92,
      duration: 0.28,
      ease: "power2.in",
      onComplete: () => {
        callback();
        window.gsap.to(veil, {
          opacity: 0,
          duration: 0.48,
          ease: "power2.out",
        });
      },
    });
  }

  return {
    AudioEngine,
    Particles,
    Fireworks,
    animateWelcome,
    animateSceneEnter,
    animateExpediente,
    animateLetter,
    animateFinale,
    animateIndirecta,
    transitionVeil,
  };
})();
