const screens = [...document.querySelectorAll(".screen")];
const dots = [...document.querySelectorAll(".dot")];

const hearts = document.getElementById("hearts");
const sparkles = document.getElementById("sparkles");

const envelopeIntro = document.getElementById("envelopeIntro");
const envelopeBtn = document.getElementById("envelopeBtn");

const siteMain = document.getElementById("siteMain");

const dobLock = document.getElementById("dobLock");
const dobCard = document.getElementById("dobCard");
const dobInput = document.getElementById("dobInput");
const dobUnlockBtn = document.getElementById("dobUnlockBtn");
const dobError = document.getElementById("dobError");

const yesBtn = document.getElementById("yesBtn");
const timeBtn = document.getElementById("timeBtn");
const restartBtn = document.getElementById("restart");
const response = document.getElementById("response");

let sparkleTimer;
let heartTimer;

const prefersReducedMotion =
  window.matchMedia &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* Soft cap on concurrent decorative nodes so a fast tapper
   (or a long idle session) never builds up an unbounded
   number of DOM elements on a low-end phone. */

const MAX_HEARTS = 40;
const MAX_SPARKLES = 40;


/* =========================================
   SCROLL / SITE LOCK
   (keeps the real content out of reach —
   no tab focus, no scroll, no pointer events —
   until the DOB lock has been passed and the
   envelope has finished opening)
========================================= */

function lockScroll() {
  document.documentElement.classList.add("no-scroll");
  document.body.classList.add("no-scroll", "site-locked");
}

function unlockScroll() {
  document.documentElement.classList.remove("no-scroll");
  document.body.classList.remove("no-scroll", "site-locked");
}

lockScroll();

if (siteMain) {
  siteMain.setAttribute("aria-hidden", "true");
}


/* =========================================
   DOB LOCK
========================================= */

/* Accepted birthdates. <input type="date"> always returns
   ISO format (YYYY-MM-DD) regardless of the visitor's locale,
   so these are listed the same way. Add/remove entries here
   if the accepted dates ever need to change. */

const VALID_DOBS = [
  "2008-06-05",
  "2009-06-05",
  "2010-06-05",
  "2011-06-05"
];

function showDobError(message) {

  if (!dobError) return;

  dobError.textContent = message;
  dobError.classList.add("show");

  if (dobCard) {
    dobCard.classList.remove("shake");
    void dobCard.offsetWidth; // restart the animation
    dobCard.classList.add("shake");
  }
}

function clearDobError() {

  if (!dobError) return;

  dobError.textContent = "";
  dobError.classList.remove("show");
}

function revealEnvelope() {

  if (!envelopeIntro) return;

  envelopeIntro.classList.remove("dob-pending");

  /* two rAFs: one to let the browser paint the display:flex
     state at opacity 0, the next to actually start the
     opacity/transform transition to visible */

  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      envelopeIntro.classList.remove("fade-in");
    });
  });
}

function attemptDobUnlock() {

  if (!dobInput) return;

  const value = dobInput.value;

  if (!value) {
    showDobError("Please choose your birthdate first 💗");
    return;
  }

  if (!VALID_DOBS.includes(value)) {
    showDobError("That doesn't seem right 🤍 Try again.");
    return;
  }

  clearDobError();

  if (dobUnlockBtn) dobUnlockBtn.disabled = true;

  burstHearts(6);
  createSparkles(10);

  if (dobLock) {
    dobLock.classList.add("closing");
  }

  setTimeout(() => {

    if (dobLock) {
      dobLock.classList.add("lock-done");
    }

    revealEnvelope();

  }, 500);

}

if (dobUnlockBtn) {

  dobUnlockBtn.addEventListener("click", attemptDobUnlock);

}

if (dobInput) {

  dobInput.addEventListener("keydown", (e) => {

    if (e.key === "Enter") {
      e.preventDefault();
      attemptDobUnlock();
    }

  });

  dobInput.addEventListener("input", clearDobError);

  /* Focus the field on load so a keyboard/desktop visitor
     can start typing a date immediately. Wrapped in a timeout
     so it doesn't fight the initial page paint on slower phones. */

  setTimeout(() => {
    dobInput.focus({ preventScroll: true });
  }, 300);

}


/* =========================================
   ENVELOPE INTRO
========================================= */

if (envelopeBtn && envelopeIntro) {

  envelopeBtn.addEventListener("click", () => {

    if (envelopeBtn.classList.contains("opened")) {
      return;
    }

    envelopeBtn.classList.add("opened");
    envelopeBtn.disabled = true;

    envelopeBtn.setAttribute(
      "aria-label",
      "Envelope opened"
    );

    burstHearts(10);
    createSparkles(16);

    /* let the flap open + heart glow play first,
       then fade the whole intro away */

    setTimeout(() => {

      envelopeIntro.classList.add("closing");

      /* kick off the Home page's slow reveal as the
         envelope fades out from view */

      revealScreen("home");

    }, 650);

    /* fully remove it from layout once the
       fade-out transition has finished */

    setTimeout(() => {

      envelopeIntro.classList.add("intro-done");

      unlockScroll();

      if (siteMain) {
        siteMain.setAttribute("aria-hidden", "false");
      }

    }, 1350);

  });

} else if (document.getElementById("home")) {

  /* No envelope intro present for some reason —
     still reveal the Home page content. */

  unlockScroll();

  if (siteMain) {
    siteMain.setAttribute("aria-hidden", "false");
  }

  revealScreen("home");

}


/* =========================================
   SCREEN NAVIGATION
========================================= */

/* Restarts the premium slow reveal for a screen's
   .reveal-item / .reveal-photo / .reveal-fade children
   by re-triggering the "screen-animation" class (a clean
   reflow forces the transition to replay from scratch). */

function revealScreen(id) {

  const screen = document.getElementById(id);

  if (!screen) return;

  screen.classList.remove("screen-animation");

  void screen.offsetWidth;

  screen.classList.add("screen-animation");

}

function showScreen(id) {

  screens.forEach(screen => {
    screen.classList.toggle(
      "active",
      screen.id === id
    );
  });

  dots.forEach(dot => {
    dot.classList.toggle(
      "active",
      dot.dataset.next === id
    );
  });

  window.scrollTo({
    top: 0,
    behavior: "smooth"
  });

  /* Restart the entrance + slow-reveal animation
     when changing screen */

  revealScreen(id);


  /* Special effects */

  if (id === "home") {
    burstHearts(5);
    createSparkles(8);
  }

  if (id === "story") {
    createSparkles(5);
  }

  if (id === "memories") {
    burstHearts(6);
    createSparkles(15);
  }

  if (id === "sorry") {
    createSparkles(6);
  }

  if (id === "qa") {
    burstHearts(4);
    createSparkles(10);
  }

  if (id === "question") {
    createSparkles(8);
  }

  if (id === "final") {
    burstHearts(28);
    createSparkles(25);
  }
}


/* =========================================
   NAVIGATION BUTTONS
========================================= */

document
  .querySelectorAll("[data-next]")
  .forEach(button => {

    button.addEventListener("click", () => {

      const nextScreen =
        button.dataset.next;

      showScreen(nextScreen);

    });

  });


/* =========================================
   YES BUTTON
========================================= */

if (yesBtn) {

  yesBtn.addEventListener("click", () => {

    response.textContent =
      "Then whenever you're ready, I'll be here. ❤️";

    burstHearts(25);
    createSparkles(18);

    yesBtn.disabled = true;

    setTimeout(() => {

      yesBtn.disabled = false;

      showScreen("final");

    }, 1700);

  });

}


/* =========================================
   TIME BUTTON
========================================= */

if (timeBtn) {

  timeBtn.addEventListener("click", () => {

    response.textContent =
      "Of course. Take all the time you need. I respect that. 🤍";

    createSparkles(8);

  });

}


/* =========================================
   RESTART
========================================= */

if (restartBtn) {

  restartBtn.addEventListener("click", () => {

    response.textContent = "";

    burstHearts(8);

    showScreen("home");

  });

}


/* =========================================
   FLOATING HEARTS
========================================= */

function burstHearts(count = 1) {

  if (!hearts || prefersReducedMotion) return;

  const room = MAX_HEARTS - hearts.childElementCount;
  if (room <= 0) return;
  count = Math.min(count, room);

  for (let i = 0; i < count; i++) {

    const heart =
      document.createElement("span");

    heart.className =
      "floating-heart";

    heart.textContent =
      Math.random() > .25
        ? "♥"
        : "♡";


    /* Random position */

    heart.style.left =
      `${Math.random() * 100}%`;


    /* Random size */

    heart.style.fontSize =
      `${12 + Math.random() * 22}px`;


    /* Random speed */

    heart.style.animationDuration =
      `${3 + Math.random() * 4}s`;


    /* Random delay */

    heart.style.animationDelay =
      `${Math.random() * .6}s`;


    /* Slight random opacity */

    heart.style.opacity =
      `${.35 + Math.random() * .4}`;


    hearts.appendChild(heart);


    setTimeout(() => {

      heart.remove();

    }, 8000);

  }

}


/* =========================================
   SPARKLES
========================================= */

function createSparkles(count = 1) {

  if (!sparkles || prefersReducedMotion) return;

  const room = MAX_SPARKLES - sparkles.childElementCount;
  if (room <= 0) return;
  count = Math.min(count, room);

  for (let i = 0; i < count; i++) {

    const sparkle =
      document.createElement("span");

    sparkle.className =
      "sparkle";

    sparkle.textContent =
      Math.random() > .5
        ? "✦"
        : "✧";


    /* Random position */

    sparkle.style.left =
      `${Math.random() * 100}%`;

    sparkle.style.top =
      `${Math.random() * 100}%`;


    /* Random size */

    sparkle.style.fontSize =
      `${7 + Math.random() * 12}px`;


    /* Random animation speed */

    sparkle.style.animationDuration =
      `${1.5 + Math.random() * 2.5}s`;


    /* Random delay */

    sparkle.style.animationDelay =
      `${Math.random() * .8}s`;


    sparkles.appendChild(sparkle);


    setTimeout(() => {

      sparkle.remove();

    }, 5000);

  }

}


/* =========================================
   CONTINUOUS HEARTS
========================================= */

heartTimer = setInterval(() => {

  if (
    document.visibilityState ===
    "visible"
  ) {

    burstHearts(1);

  }

}, 1800);


/* =========================================
   CONTINUOUS SPARKLES
========================================= */

sparkleTimer = setInterval(() => {

  if (
    document.visibilityState ===
    "visible"
  ) {

    createSparkles(
      Math.random() > .5 ? 1 : 2
    );

  }

}, 900);


/* =========================================
   INITIAL EFFECT
========================================= */

window.addEventListener("load", () => {

  burstHearts(4);

  createSparkles(10);

});


/* =========================================
   PREVENT DOUBLE CLICK SPAM
========================================= */

document
  .querySelectorAll("button")
  .forEach(button => {

    button.addEventListener(
      "click",
      () => {

        button.style.transform =
          "scale(.96)";

        setTimeout(() => {

          button.style.transform = "";

        }, 120);

      }
    );

  });


/* =========================================
   QUICK Q&A
   (sends each answer to Formspree —
   no email or key is ever visible here)
========================================= */

const FORMSPREE_ENDPOINT =
  "https://formspree.io/f/xrpzapgv";

const SITE_NAME =
  "NIKITA \u2764\ufe0f site";

const qaStage =
  document.querySelector(".qa-stage");

const qaQuestions =
  [...document.querySelectorAll(".qa-question")];

const qaReceived =
  document.getElementById("qaReceived");

const qaProgressFill =
  document.getElementById("qaProgressFill");

const qaStepLabel =
  document.getElementById("qaStepLabel");

let qaTypeTimer = null;


/* Simple, lightweight typewriter reveal
   (short lines only, so it stays smooth) */

function typeQaText(el, text, speed = 26) {

  if (!el) return;

  clearInterval(qaTypeTimer);

  if (prefersReducedMotion) {
    el.textContent = text;
    el.classList.remove("typing");
    return;
  }

  el.textContent = "";
  el.classList.add("typing");

  let i = 0;

  qaTypeTimer = setInterval(() => {

    el.textContent += text.charAt(i);
    i++;

    if (i >= text.length) {

      clearInterval(qaTypeTimer);

      el.classList.remove("typing");

    }

  }, speed);

}


function updateQaProgress(step) {

  if (qaProgressFill) {

    qaProgressFill.style.width =
      `${(step / qaQuestions.length) * 100}%`;

  }

  if (qaStepLabel) {

    qaStepLabel.textContent =
      `Question ${step} of ${qaQuestions.length}`;

  }

}


function activateQaStep(step) {

  qaQuestions.forEach(q => {

    const isActive =
      Number(q.dataset.step) === step;

    q.classList.toggle("active", isActive);

    if (isActive) {

      q.querySelectorAll(".qa-answer")
        .forEach(btn => btn.disabled = false);

      typeQaText(
        q.querySelector(".qa-question-text"),
        q.dataset.question
      );

    }

  });

  updateQaProgress(step);

}


function resetQa() {

  if (qaStage) {
    qaStage.classList.remove("receiving");
  }

  if (qaReceived) {
    qaReceived.classList.remove("show");
  }

  activateQaStep(1);

}


/* Sends one answer to Formspree.
   Fails silently on the visitor's screen —
   a network hiccup should never interrupt
   the experience. */

function sendQaAnswer(payload) {

  fetch(FORMSPREE_ENDPOINT, {

    method: "POST",

    headers: {
      "Accept": "application/json",
      "Content-Type": "application/json"
    },

    body: JSON.stringify(payload)

  }).catch(() => {});

}


qaQuestions.forEach(questionBlock => {

  const answerButtons =
    questionBlock.querySelectorAll(".qa-answer");

  answerButtons.forEach(btn => {

    btn.addEventListener("click", () => {

      const step =
        Number(questionBlock.dataset.step);

      const qnum =
        questionBlock.dataset.qnum;

      const questionText =
        questionBlock.dataset.question;

      const answerText =
        btn.dataset.answer;

      /* stop double taps on this question */

      answerButtons.forEach(b => b.disabled = true);

      sendQaAnswer({
        question: questionText,
        answer: answerText,
        question_number: qnum,
        website: SITE_NAME,
        timestamp: new Date().toISOString(),
        _subject:
          `New answer \u2014 Question ${qnum} \u2014 ${SITE_NAME}`
      });

      burstHearts(6);
      createSparkles(10);

      if (qaStage) {
        qaStage.classList.add("receiving");
      }

      setTimeout(() => {

        if (qaStage) {
          qaStage.classList.remove("receiving");
        }

        const nextStep = step + 1;

        if (nextStep <= qaQuestions.length) {

          activateQaStep(nextStep);

        } else {

          showScreen("question");

        }

      }, 1300);

    });

  });

});


/* Reset the quiz to question 1 every time
   the qa screen is opened */

document
  .querySelectorAll('[data-next="qa"]')
  .forEach(trigger => {

    trigger.addEventListener("click", () => {

      setTimeout(resetQa, 50);

    });

  });