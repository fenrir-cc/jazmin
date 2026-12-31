/* ==========================================================================
   JAZMIN — Interactive Games
   1. Mini Examen de Jazmin (5 playful, non-clinical Obstetrics questions)
   2. Predicciones 2027 (3 interactive 3D flip cards)
   ========================================================================== */

window.JazminGames = (() => {
  /* ------------------------------------------------------------------------
     1. MINI EXAMEN DE JAZMIN
  ------------------------------------------------------------------------ */
  const QUESTIONS = [
    {
      question: "¿Qué necesita una obstetra después de terminar un año de internado?",
      options: [
        { letter: "A", text: "Otro año de internado." },
        { letter: "B", text: "Un descanso bien merecido." },
        { letter: "C", text: "Más guardias." },
      ],
      correctIndex: 1,
      rightMsg: "¡Exacto! Oficialmente tienes permiso para dormir sin alarmas… al menos un ratito.",
      wrongMsg: "¿De verdad elegiste esa? Alerta de exceso de vocación. La respuesta correcta era un descanso bien merecido.",
    },
    {
      question: "¿Qué hace especial a la Obstetricia?",
      options: [
        { letter: "A", text: "Acompañar el nacimiento de una nueva vida." },
        { letter: "B", text: "Llenar informes todo el día." },
        { letter: "C", text: "No volver a madrugar." },
      ],
      correctIndex: 0,
      rightMsg: "¡Totalmente! Pocas vocaciones tienen el privilegio de estar presentes en un comienzo así.",
      wrongMsg: "Bueno, los informes existen… pero la verdadera magia es acompañar el nacimiento de una nueva vida.",
    },
    {
      question: "¿Qué debería recetarse para empezar el 2027?",
      options: [
        { letter: "A", text: "Más estrés." },
        { letter: "B", text: "Cero diversión." },
        { letter: "C", text: "Muchas alegrías y nuevas aventuras." },
      ],
      correctIndex: 2,
      rightMsg: "¡Receta aprobada! Dosis diaria recomendada durante todo el 2027.",
      wrongMsg: "Esa receta queda rechazada por el comité de celebración. ¡Mejor muchas alegrías y nuevas aventuras!",
    },
    {
      question: "¿Cuál es el superpoder secreto que se desarrolla en el internado?",
      options: [
        { letter: "A", text: "Sonreír incluso después de turnos eternos." },
        { letter: "B", text: "Multiplicar las horas del reloj con la mente." },
        { letter: "C", text: "Teletransportarse a la cama en 2 segundos." },
      ],
      correctIndex: 0,
      rightMsg: "¡Brillante! Porque con todo ese esfuerzo, tu buena energía sigue intacta.",
      wrongMsg: "Aunque teletransportarse a la cama sería increíble, el verdadero superpoder es mantener esa actitud incluso tras turnos eternos.",
    },
    {
      question: "Tras celebrar el fin de año, ¿qué plan suena mejor para inaugurar el 2027?",
      options: [
        { letter: "A", text: "Quedarse mirando el techo sin salir." },
        { letter: "B", text: "Repetir los exámenes finales por nostalgia." },
        { letter: "C", text: "Un buen café, buenas risas y una gran conversación." },
      ],
      correctIndex: 2,
      rightMsg: "Excelente criterio… tomo nota para futuras invitaciones. 😉",
      wrongMsg: "Nadie pidió nostalgia de exámenes. Mejor un buen café, buenas risas y una gran conversación.",
    },
  ];

  const Quiz = {
    index: 0,
    score: 0,
    answered: false,
    container: null,

    init() {
      this.container = document.getElementById("quiz-shell");
      if (!this.container) return;
      this.reset();
    },

    reset() {
      this.index = 0;
      this.score = 0;
      this.answered = false;
      this.renderQuestion();
    },

    renderQuestion() {
      if (!this.container) return;
      const q = QUESTIONS[this.index];
      const progressPct = ((this.index + 1) / QUESTIONS.length) * 100;

      this.container.innerHTML = `
        <div class="quiz-top-bar">
          <span>Pregunta ${this.index + 1} de ${QUESTIONS.length}</span>
          <span class="quiz-score-pill">Puntos: ${this.score}</span>
        </div>
        <div class="quiz-track">
          <div class="quiz-track-fill" style="width: ${progressPct}%"></div>
        </div>
        <h3 class="quiz-question">${q.question}</h3>
        <div class="quiz-options" role="group" aria-label="Opciones de respuesta">
          ${q.options
            .map(
              (opt, idx) => `
              <button type="button" class="quiz-option" data-idx="${idx}">
                <span class="quiz-letter">${opt.letter}</span>
                <span class="quiz-option-text">${opt.text}</span>
                <span class="quiz-option-mark" aria-hidden="true"></span>
              </button>
            `
            )
            .join("")}
        </div>
        <div id="quiz-feedback-slot"></div>
        <div class="quiz-next-wrap" id="quiz-next-slot"></div>
      `;

      this.answered = false;
      const buttons = this.container.querySelectorAll(".quiz-option");
      buttons.forEach((btn) => {
        btn.addEventListener("click", () => {
          const idx = Number(btn.getAttribute("data-idx"));
          this.selectOption(idx);
        });
      });

      if (window.gsap) {
        window.gsap.fromTo(
          this.container.querySelectorAll(".quiz-question, .quiz-option"),
          { opacity: 0, y: 12 },
          { opacity: 1, y: 0, duration: 0.42, stagger: 0.06, ease: "power2.out" }
        );
      }
    },

    selectOption(selectedIdx) {
      if (this.answered) return;
      this.answered = true;

      const q = QUESTIONS[this.index];
      const isRight = selectedIdx === q.correctIndex;
      if (isRight) this.score += 1;

      window.JazminFX?.AudioEngine.playChime(isRight);

      const buttons = this.container.querySelectorAll(".quiz-option");
      buttons.forEach((btn, idx) => {
        btn.disabled = true;
        const mark = btn.querySelector(".quiz-option-mark");
        if (idx === q.correctIndex) {
          btn.classList.add("is-correct");
          if (mark) mark.innerHTML = `<i data-lucide="check-circle-2"></i>`;
        } else if (idx === selectedIdx && !isRight) {
          btn.classList.add("is-wrong");
          if (mark) mark.innerHTML = `<i data-lucide="x-circle"></i>`;
        } else {
          btn.classList.add("is-dimmed");
        }
      });

      // Update score badge
      const scorePill = this.container.querySelector(".quiz-score-pill");
      if (scorePill) scorePill.textContent = `Puntos: ${this.score}`;

      // Show witty feedback
      const feedbackSlot = document.getElementById("quiz-feedback-slot");
      if (feedbackSlot) {
        feedbackSlot.innerHTML = `
          <div class="quiz-feedback ${isRight ? "is-ok" : "is-wrong"}" role="status">
            ${isRight ? q.rightMsg : q.wrongMsg}
          </div>
        `;
      }

      // Show next / finish button
      const nextSlot = document.getElementById("quiz-next-slot");
      const isLast = this.index === QUESTIONS.length - 1;
      if (nextSlot) {
        nextSlot.innerHTML = `
          <button type="button" class="btn btn-primary" id="quiz-next-btn">
            <span class="btn-sheen" aria-hidden="true"></span>
            <span>${isLast ? "VER MI RESULTADO" : "SIGUIENTE PREGUNTA"}</span>
            <i data-lucide="arrow-right"></i>
          </button>
        `;
        const nextBtn = document.getElementById("quiz-next-btn");
        nextBtn.addEventListener("click", () => {
          window.JazminFX?.AudioEngine.playClick();
          if (isLast) {
            this.renderResult();
          } else {
            this.index += 1;
            this.renderQuestion();
          }
        });
      }

      if (window.lucide) {
        window.lucide.createIcons({ nodes: [this.container] });
      }
      if (window.gsap && feedbackSlot) {
        window.gsap.fromTo(
          [feedbackSlot, nextSlot],
          { opacity: 0, y: 10 },
          { opacity: 1, y: 0, duration: 0.4, stagger: 0.08, ease: "power2.out" }
        );
      }
    },

    renderResult() {
      const total = QUESTIONS.length;
      let rankLine = "Vocación confirmada y sentido del humor aprobado.";
      if (this.score === total) {
        rankLine = "Puntaje perfecto: claramente naciste para destacar.";
      } else if (this.score >= total - 1) {
        rankLine = "Casi perfecto… solo quedó pendiente aceptar ese descanso.";
      }

      window.JazminFX?.AudioEngine.playSparkle();

      this.container.innerHTML = `
        <div class="quiz-result">
          <div class="quiz-result-icon">
            <i data-lucide="award"></i>
          </div>
          <h3 class="quiz-result-title">¡EXAMEN SUPERADO!</h3>
          <div class="quiz-score-big">
            <strong>${this.score}/${total}</strong>
            <span>aciertos</span>
          </div>
          <p class="quiz-result-msg">
            “Se confirma que tienes talento… aunque sospecho que ya lo sabías.”
          </p>
          <p class="quiz-result-note">${rankLine}</p>
          <div class="quiz-result-actions">
            <button type="button" class="btn btn-primary" id="quiz-to-diagnosis">
              <span class="btn-sheen" aria-hidden="true"></span>
              <span>VER MI DIAGNÓSTICO</span>
              <i data-lucide="arrow-right"></i>
            </button>
            <button type="button" class="btn btn-ghost" id="quiz-retry-btn">
              <i data-lucide="rotate-ccw"></i>
              <span>Repetir examen</span>
            </button>
          </div>
        </div>
      `;

      const toDiag = document.getElementById("quiz-to-diagnosis");
      if (toDiag) {
        toDiag.addEventListener("click", () => {
          window.JazminApp?.goTo(3);
        });
      }

      const retryBtn = document.getElementById("quiz-retry-btn");
      if (retryBtn) {
        retryBtn.addEventListener("click", () => {
          window.JazminFX?.AudioEngine.playClick();
          this.reset();
        });
      }

      if (window.lucide) {
        window.lucide.createIcons({ nodes: [this.container] });
      }
      if (window.gsap) {
        window.gsap.fromTo(
          this.container.querySelector(".quiz-result"),
          { opacity: 0, scale: 0.94, y: 12 },
          { opacity: 1, scale: 1, y: 0, duration: 0.6, ease: "back.out(1.4)" }
        );
      }
    },
  };

  /* ------------------------------------------------------------------------
     2. PREDICCIONES 2027 (3D Flip Cards)
  ------------------------------------------------------------------------ */
  const CARDS = [
    {
      id: "logros",
      icon: "trophy",
      title: "Nuevos logros",
      label: "Predicción 01",
      message: "“Este año promete grandes cosas. La titulación ya está en el radar.”",
    },
    {
      id: "aventuras",
      icon: "compass",
      title: "Nuevas aventuras",
      label: "Predicción 02",
      message: "“Se recomienda salir de la rutina y conocer lugares nuevos.”",
    },
    {
      id: "momentos",
      icon: "sparkles",
      title: "Momentos inesperados",
      label: "Predicción 03",
      message: "“Advertencia: podrían aparecer personas que despierten una sonrisa inesperada.”",
    },
  ];

  const Predictions = {
    revealed: new Set(),
    grid: null,

    init() {
      this.grid = document.getElementById("predictions-grid");
      if (!this.grid) return;
      this.reset();
    },

    reset() {
      this.revealed.clear();
      this.render();
      this.updateStatus();
    },

    render() {
      if (!this.grid) return;
      this.grid.innerHTML = CARDS.map(
        (card) => `
          <button
            type="button"
            class="flip-card"
            data-card="${card.id}"
            aria-pressed="false"
            aria-label="Tarjeta ${card.title}. Toca para revelar la predicción."
          >
            <div class="flip-card-inner">
              <div class="flip-face flip-front">
                <span class="flip-front-emblem">
                  <i data-lucide="${card.icon}"></i>
                </span>
                <span class="flip-front-title">${card.title}</span>
                <span class="flip-front-tap">Toca para revelar</span>
              </div>
              <div class="flip-face flip-back">
                <span class="flip-back-label">${card.title}</span>
                <p class="flip-back-text">${card.message}</p>
              </div>
            </div>
          </button>
        `
      ).join("");

      const cardBtns = this.grid.querySelectorAll(".flip-card");
      cardBtns.forEach((btn) => {
        btn.addEventListener("click", () => {
          const id = btn.getAttribute("data-card");
          const flipped = btn.classList.toggle("is-flipped");
          btn.setAttribute("aria-pressed", String(flipped));
          this.revealed.add(id);
          window.JazminFX?.AudioEngine.playSparkle();
          this.updateStatus();
        });
      });

      if (window.lucide) {
        window.lucide.createIcons({ nodes: [this.grid] });
      }
    },

    updateStatus() {
      const counter = document.getElementById("cards-counter");
      const allDone = document.getElementById("predictions-all-done");
      const count = this.revealed.size;

      if (counter) {
        counter.textContent = `${count} / ${CARDS.length} reveladas`;
      }
      if (allDone) {
        allDone.classList.toggle("is-visible", count === CARDS.length);
      }
    },
  };

  return {
    Quiz,
    Predictions,
  };
})();
