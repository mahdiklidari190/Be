"use strict";

/* =========================================
   VITALAGE - HEALTH ASSESSMENT ENGINE
========================================= */

const $ = (selector) => document.querySelector(selector);

const state = {
  currentStep: 0,
  profile: null,
  answers: {},
  scores: {},
  visionIndex: 0,
  visionCorrect: 0,
  hearingIndex: 0,
  hearingCorrect: 0,
  memoryTarget: "",
  reactionTimes: [],
  reactionStarted: false,
  reactionStartTime: 0,
  chairCount: 0,
  chart: null,
  timers: [],
  audioContext: null
};

const steps = [
  { id: "profile", title: "اطلاعات اولیه", icon: "01" },
  { id: "vision", title: "آزمون بینایی", icon: "02" },
  { id: "hearing", title: "آزمون شنوایی", icon: "03" },
  { id: "lungs", title: "ارزیابی تنفس", icon: "04" },
  { id: "cognition", title: "حافظه و شناخت", icon: "05" },
  { id: "reaction", title: "سرعت واکنش", icon: "06" },
  { id: "physical", title: "توان جسمانی", icon: "07" },
  { id: "lifestyle", title: "سبک زندگی", icon: "08" }
];

const testNames = {
  vision: "بینایی",
  hearing: "شنوایی",
  lungs: "تنفس و ریه",
  cognition: "حافظه و شناخت",
  reaction: "سرعت واکنش",
  physical: "توان جسمانی",
  lifestyle: "سبک زندگی"
};

const recommendationData = {
  vision: "در صورت مشکل در تشخیص نمادها یا تاری دید، برای معاینه به اپتومتریست یا چشم‌پزشک مراجعه کنید.",
  hearing: "در صورت مشکل در شنیدن صداها، وزوز یا تفاوت شنوایی دو گوش، ارزیابی تخصصی ادیومتری توصیه می‌شود.",
  lungs: "در صورت وجود سرفه مداوم، خس‌خس یا تنگی نفس، بررسی پزشکی و در صورت نیاز اسپیرومتری انجام شود.",
  cognition: "تمرین منظم حافظه، مطالعه، خواب کافی و فعالیت ذهنی مفید است. این آزمون تشخیص اختلال شناختی نیست.",
  reaction: "خواب کافی، استراحت و فعالیت بدنی منظم می‌توانند به عملکرد توجه و واکنش کمک کنند.",
  physical: "برای بهبود قدرت عضلات، فعالیت بدنی تدریجی و متناسب با شرایط جسمی پیشنهاد می‌شود.",
  lifestyle: "اصلاح عادات خواب، تغذیه متعادل، تحرک منظم و پرهیز از دخانیات به سلامت عمومی کمک می‌کند."
};

/* =========================================
   HELPERS
========================================= */

function addTimer(timer) {
  state.timers.push(timer);
  return timer;
}

function clearTimers() {
  state.timers.forEach(clearTimeout);
  state.timers = [];
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[char]);
}

function showToast(message) {
  let toast = $("#toast");

  if (!toast) {
    toast = document.createElement("div");
    toast.id = "toast";
    toast.style.cssText = `
      position:fixed;
      bottom:25px;
      left:50%;
      transform:translateX(-50%);
      background:#173c43;
      color:white;
      padding:13px 22px;
      border-radius:12px;
      font-size:13px;
      z-index:9999;
      box-shadow:0 10px 30px #0002;
      max-width:90%;
      text-align:center;
    `;
    document.body.appendChild(toast);
  }

  toast.textContent = message;
  toast.style.display = "block";

  addTimer(setTimeout(() => {
    toast.style.display = "none";
  }, 3000));
}

function goToSection(selector) {
  const element = $(selector);
  if (element) {
    element.scrollIntoView({
      behavior: "smooth",
      block: "start"
    });
  }
}

function button(label, action, secondary = false) {
  return `
    <button class="${secondary ? "btn-secondary" : "btn-primary"}"
      type="button" data-action="${action}">
      ${label}
    </button>
  `;
}

function optionButton(value, label) {
  return `
    <button class="option-btn" type="button"
      data-option="${escapeHTML(value)}">
      ${label}
    </button>
  `;
}

function renderOptions(options) {
  return `
    <div class="option-grid">
      ${options.map(item => optionButton(item.value, item.label)).join("")}
    </div>
  `;
}

function renderTestHeading(title, description) {
  return `
    <div class="test-heading animate-in">
      <h3>${title}</h3>
      <p>${description}</p>
    </div>
  `;
}

function saveScore(id, score) {
  if (score === null || score === undefined || !Number.isFinite(Number(score))) {
    state.scores[id] = null;
    return;
  }
  state.scores[id] = Math.max(0, Math.min(100, Math.round(Number(score))));
}

function clamp(value, min = 0, max = 100) {
  return Math.max(min, Math.min(max, value));
}

/* =========================================
   INITIALIZATION
========================================= */

document.addEventListener("DOMContentLoaded", () => {

  $("#startBtn").addEventListener("click", () => {
    goToSection("#assessment");
  });

  $("#learnBtn").addEventListener("click", () => {
    goToSection("#features");
  });

  $("#profileStart").addEventListener("click", () => {
    renderStep(0);
  });

  $("#printBtn").addEventListener("click", () => {
    window.print();
  });

  $("#restartBtn").addEventListener("click", resetAssessment);

  renderStepList();
  initAnimations();

});

/* =========================================
   ANIMATIONS
========================================= */

function initAnimations() {
  const cards = document.querySelectorAll(".feature-card");

  if (!("IntersectionObserver" in window)) {
    cards.forEach(card => card.classList.add("visible"));
    return;
  }

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  cards.forEach(card => observer.observe(card));
}

/* =========================================
   STEP NAVIGATION
========================================= */

function renderStepList() {
  $("#stepList").innerHTML = steps.map((step, index) => {
    let className = "";

    if (index < state.currentStep) className = "completed";
    if (index === state.currentStep) className = "active";

    return `
      <div class="step-item ${className}">
        <div class="step-number">
          ${index < state.currentStep ? "✓" : step.icon}
        </div>
        <span>${step.title}</span>
      </div>
    `;
  }).join("");
}

function updateProgress() {
  const percent = Math.round(
    (state.currentStep / steps.length) * 100
  );

  $("#progressFill").style.width = `${percent}%`;
  $("#progressLabel").textContent =
    `مرحله ${state.currentStep + 1} از ${steps.length}`;

  $("#progressPercent").textContent = `${percent}٪`;

  renderStepList();
}

function renderStep(index) {
  if (index < 0 || index >= steps.length) return;

  clearTimers();

  state.currentStep = index;

  updateProgress();

  const content = $("#testContent");

  content.innerHTML = "";

  content.classList.remove("animate-in");
  void content.offsetWidth;
  content.classList.add("animate-in");

  const renderers = [
    renderProfile,
    renderVision,
    renderHearing,
    renderLungs,
    renderCognition,
    renderReaction,
    renderPhysical,
    renderLifestyle
  ];

  renderers[index]();

  goToSection("#assessment");
}

function nextStep() {
  if (state.currentStep < steps.length - 1) {
    renderStep(state.currentStep + 1);
  } else {
    calculateResults();
  }
}

function previousStep() {
  if (state.currentStep > 0) {
    renderStep(state.currentStep - 1);
  }
}

/* =========================================
   STEP 1 - PROFILE
========================================= */

function renderProfile() {
  $("#testContent").innerHTML = `
    ${renderTestHeading(
      "اطلاعات اولیه",
      "این اطلاعات برای تفسیر بهتر نتایج ضروری هستند."
    )}

    <div class="notice">
      اطلاعات شما در این نسخه فقط در حافظه همین صفحه نگهداری می‌شود.
    </div>

    <form id="profileForm">

      <div class="form-grid">

        <div class="form-field">
          <label for="age">سن تقویمی (سال)</label>
          <input id="age" type="number" min="18" max="100"
            placeholder="مثلاً ۲۵" required>
        </div>

        <div class="form-field">
          <label for="gender">جنسیت</label>
          <select id="gender" required>
            <option value="">انتخاب کنید</option>
            <option value="male">مرد</option>
            <option value="female">زن</option>
            <option value="other">ترجیح می‌دهم اعلام نکنم</option>
          </select>
        </div>

        <div class="form-field">
          <label for="height">قد (سانتی‌متر)</label>
          <input id="height" type="number"
            min="100" max="230" placeholder="مثلاً ۱۷۵" required>
        </div>

        <div class="form-field">
          <label for="weight">وزن (کیلوگرم)</label>
          <input id="weight" type="number"
            min="25" max="300" step="0.1"
            placeholder="مثلاً ۷۰" required>
        </div>

      </div>

      <div class="test-actions">
        <button class="btn-primary" type="submit">
          ثبت اطلاعات و ادامه
        </button>
      </div>

    </form>
  `;

  $("#profileForm").addEventListener("submit", event => {
    event.preventDefault();

    const age = Number($("#age").value);
    const height = Number($("#height").value);
    const weight = Number($("#weight").value);
    const gender = $("#gender").value;

    if (
      !Number.isInteger(age) || age < 18 || age > 100 ||
      !Number.isFinite(height) || height < 100 || height > 230 ||
      !Number.isFinite(weight) || weight < 25 || weight > 300 ||
      !gender
    ) {
      showToast("لطفاً اطلاعات معتبر وارد کنید.");
      return;
    }

    state.profile = {
      age,
      height,
      weight,
      gender,
      bmi: weight / ((height / 100) ** 2)
    };

    nextStep();
  });
}

/* =========================================
   STEP 2 - VISION
========================================= */

const directions = [
  { symbol: "↑", value: "up" },
  { symbol: "→", value: "right" },
  { symbol: "↓", value: "down" },
  { symbol: "←", value: "left" }
];

let currentVisionAnswer = null;

function renderVision() {
  state.visionIndex = 0;
  state.visionCorrect = 0;

  $("#testContent").innerHTML = `
    ${renderTestHeading(
      "آزمون تشخیص نماد",
      "جهت فلشی که روی صفحه مشاهده می‌کنید را انتخاب کنید."
    )}

    <div class="notice warning">
      این آزمون سنجش حدت بینایی نیست. اندازه صفحه و فاصله مشاهده
      استاندارد نشده‌اند. برای بررسی دقیق بینایی به معاینه تخصصی نیاز است.
    </div>

    <div class="test-center">
      <p id="visionProgress">سؤال ۱ از ۵</p>

      <div class="eye-symbol" id="eyeSymbol">↑</div>

      <div id="visionOptions" class="option-grid">
        ${directions.map(d =>
          optionButton(d.value, d.symbol)
        ).join("")}
      </div>

      <p id="visionFeedback" class="notice">
        جهت نماد را انتخاب کنید.
      </p>
    </div>
  `;

  const options = $("#visionOptions");

  options.addEventListener("click", event => {
    const target = event.target.closest("[data-option]");
    if (!target || target.disabled) return;

    const selected = target.dataset.option;

    if (selected === currentVisionAnswer) {
      state.visionCorrect++;
      $("#visionFeedback").textContent = "پاسخ درست بود.";
    } else {
      $("#visionFeedback").textContent = "پاسخ با جهت نماد مطابقت نداشت.";
    }

    options.querySelectorAll("button").forEach(btn => {
      btn.disabled = true;
    });

    addTimer(setTimeout(() => {
      state.visionIndex++;

      if (state.visionIndex >= 5) {
        saveScore("vision", state.visionCorrect * 20);
        showVisionResult();
      } else {
        showVisionQuestion();
      }
    }, 650));
  });

  showVisionQuestion();
}

function showVisionQuestion() {
  const random = directions[
    Math.floor(Math.random() * directions.length)
  ];

  currentVisionAnswer = random.value;

  $("#visionProgress").textContent =
    `سؤال ${state.visionIndex + 1} از ۵`;

  $("#eyeSymbol").textContent = random.symbol;

  $("#visionOptions").innerHTML = directions.map(d =>
    optionButton(d.value, d.symbol)
  ).join("");

  $("#visionFeedback").textContent = "جهت نماد را انتخاب کنید.";
}

function showVisionResult() {
  $("#testContent").innerHTML = `
    ${renderTestHeading("نتیجه آزمون بینایی", "پاسخ‌های ثبت‌شده")}

    <div class="test-center">
      <div class="timer-display">
        ${state.visionCorrect} / 5
      </div>
      <p>پاسخ صحیح</p>

      <div class="notice">
        این نتیجه فقط عملکرد تشخیص نماد در این تمرین را نشان می‌دهد.
      </div>

      <div class="test-actions">
        ${button("ادامه", "next")}
        ${button("مرحله قبل", "back", true)}
      </div>
    </div>
  `;

  updateProgress();
}

/* =========================================
   STEP 3 - HEARING
========================================= */

function renderHearing() {
  state.hearingIndex = 0;
  state.hearingCorrect = 0;
  state.hearingPlaying = false;

  $("#testContent").innerHTML = `
    ${renderTestHeading("آزمون شنیدن صدا", "در محیطی آرام و با صدای کم، آزمون را انجام دهید.")}
    <div class="notice warning">
      این آزمون ادیومتری نیست. بلندگوها و هدفون‌ها کالیبره نیستند.
      صدا را تا سطح آزاردهنده زیاد نکنید. در صورت نامناسب بودن شرایط، آزمون را رد کنید.
    </div>
    <div class="test-center">
      <div class="welcome-icon">♫</div>
      <h3 id="hearingTitle">آماده شنیدن هستید؟</h3>
      <p id="hearingDescription">
        یک صدای کوتاه پخش می‌شود. در صورت نیاز می‌توانید آن را دوباره پخش کنید.
      </p>
      <div class="timer-display" id="hearingFrequency">---</div>
      <div class="test-actions" style="justify-content:center">
        <button class="btn-primary" id="playSoundBtn" type="button">پخش صدای آزمایشی</button>
        <button class="btn-secondary" id="skipHearing" type="button">رد کردن آزمون</button>
      </div>
      <div id="hearingOptions" class="option-grid hidden">
        ${optionButton("yes", "صدا را شنیدم")}
        ${optionButton("no", "صدا را نشنیدم")}
      </div>
      <p id="hearingFeedback" class="notice" aria-live="polite">
        برای شروع، دکمه پخش را بزنید.
      </p>
    </div>
  `;

  $("#playSoundBtn").addEventListener("click", playHearingTone);
  $("#skipHearing").addEventListener("click", () => {
    if (state.hearingOscillator) {
      try { state.hearingOscillator.stop(); } catch (_) {}
      state.hearingOscillator = null;
    }
    state.hearingPlaying = false;
    saveScore("hearing", null);
    showToast("آزمون شنوایی رد شد.");
    nextStep();
  });

  $("#hearingOptions").addEventListener("click", event => {
    const target = event.target.closest("[data-option]");
    if (!target || target.disabled || state.hearingPlaying) return;

    $("#hearingOptions").querySelectorAll("button").forEach(btn => {
      btn.disabled = true;
    });

    if (target.dataset.option === "yes") state.hearingCorrect++;
    state.hearingIndex++;

    if (state.hearingIndex >= 4) {
      saveScore("hearing", state.hearingCorrect * 25);
      showHearingResult();
      return;
    }

    $("#hearingOptions").classList.add("hidden");
    $("#playSoundBtn").disabled = false;
    $("#hearingFrequency").textContent = "---";
    $("#hearingTitle").textContent = `مرحله ${state.hearingIndex + 1} از ۴`;
    $("#hearingDescription").textContent = "برای پخش صدای بعدی دکمه را بزنید.";
    $("#hearingFeedback").textContent = "پاسخ قبلی ثبت شد.";
  });
}

async function playHearingTone() {
  if (state.hearingPlaying) return;

  const frequencies = [500, 1000, 2000, 3000];
  const frequency = frequencies[state.hearingIndex];
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;

  if (!AudioContextClass) {
    showToast("پخش صوت در این مرورگر پشتیبانی نمی‌شود.");
    return;
  }

  const playButton = $("#playSoundBtn");
  const options = $("#hearingOptions");
  if (!playButton || !options) return;

  state.hearingPlaying = true;
  playButton.disabled = true;
  options.querySelectorAll("button").forEach(btn => {
    btn.disabled = true;
  });
  $("#hearingFeedback").textContent = "در حال پخش صدا...";
  $("#hearingFrequency").textContent = "♪";

  try {
    let context = state.audioContext;
    if (!context || context.state === "closed") {
      context = new AudioContextClass();
      state.audioContext = context;
    }
    if (context.state === "suspended") await context.resume();

    const oscillator = context.createOscillator();
    const gain = context.createGain();
    const startAt = context.currentTime;

    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(frequency, startAt);
    gain.gain.setValueAtTime(0.0001, startAt);
    gain.gain.exponentialRampToValueAtTime(0.025, startAt + 0.05);
    gain.gain.setValueAtTime(0.025, startAt + 0.45);
    gain.gain.exponentialRampToValueAtTime(0.0001, startAt + 0.65);

    oscillator.connect(gain);
    gain.connect(context.destination);

    state.hearingOscillator = oscillator;
    oscillator.onended = () => {
      state.hearingPlaying = false;
      state.hearingOscillator = null;
      const button = $("#playSoundBtn");
      if (button) button.disabled = false;
      const currentOptions = $("#hearingOptions");
      if (currentOptions) {
        currentOptions.classList.remove("hidden");
        currentOptions.querySelectorAll("button").forEach(btn => {
          btn.disabled = false;
        });
      }
      const feedback = $("#hearingFeedback");
      if (feedback) feedback.textContent =
        "در صورت نیاز صدا را دوباره پخش کنید؛ سپس پاسخ خود را انتخاب کنید.";
    };

    oscillator.start(startAt);
    oscillator.stop(startAt + 0.7);
    $("#hearingTitle").textContent = `صدای ${frequency} هرتز`;
    $("#hearingDescription").textContent =
      "پس از پایان پخش، اعلام کنید آیا صدا را شنیدید یا خیر.";
  } catch (error) {
    state.hearingPlaying = false;
    playButton.disabled = false;
    showToast("پخش صدا انجام نشد. دوباره تلاش کنید یا آزمون را رد کنید.");
  }
}

function showHearingResult() {
  $("#testContent").innerHTML = `
    ${renderTestHeading("نتیجه آزمون شنوایی", "ثبت پاسخ‌های صوتی")}

    <div class="test-center">
      <div class="timer-display">
        ${state.hearingCorrect} / 4
      </div>

      <p>صداهای گزارش‌شده به‌عنوان شنیده‌شده</p>

      <div class="notice">
        نتیجه فقط گزارش شنیدن صداهای تولیدشده توسط دستگاه است و
        آستانه شنوایی یا سلامت گوش را مشخص نمی‌کند.
      </div>

      ${button("ادامه", "next")}
    </div>
  `;
}

/* =========================================
   STEP 4 - RESPIRATORY ASSESSMENT
========================================= */

function renderLungs() {
  const questions = [
    {
      id: "cough",
      title: "آیا سرفه مداوم یا طولانی‌مدت دارید؟",
      options: [["0", "خیر"], ["1", "گاهی"], ["2", "بله، مکرر"]]
    },
    {
      id: "breath",
      title: "آیا هنگام فعالیت معمولی دچار تنگی نفس می‌شوید؟",
      options: [["0", "خیر"], ["1", "گاهی"], ["2", "بله"]]
    },
    {
      id: "wheezing",
      title: "آیا هنگام تنفس صدای خس‌خس احساس می‌کنید؟",
      options: [["0", "خیر"], ["1", "گاهی"], ["2", "بله"]]
    },
    {
      id: "smoking",
      title: "وضعیت مصرف دخانیات شما چگونه است؟",
      options: [["0", "هرگز"], ["1", "قبلاً مصرف می‌کردم"], ["2", "در حال حاضر مصرف می‌کنم"]]
    }
  ];

  $("#testContent").innerHTML = `
    ${renderTestHeading(
      "ارزیابی تنفس و ریه",
      "ابتدا به چهار پرسش پاسخ دهید؛ سپس تمرین زمان‌دار حبس نفس نمایش داده می‌شود."
    )}
    <div class="notice warning">
      این پرسش‌ها جایگزین معاینه یا اسپیرومتری نیستند. تنگی نفس شدید یا ناگهانی
      نیازمند رسیدگی فوری پزشکی است.
    </div>
    <form id="lungForm">
      ${questions.map(question => `
        <div class="question-block" style="margin-bottom:25px">
          <h4 style="font-size:14px;margin-bottom:12px">${question.title}</h4>
          ${renderOptions(question.options.map(item => ({
            value: item[0], label: item[1]
          })))}
          <input type="hidden" name="${question.id}">
        </div>
      `).join("")}
      <div class="test-actions">
        <button class="btn-primary" type="submit">ثبت پاسخ‌ها و ادامه</button>
      </div>
    </form>
  `;

  $("#lungForm").addEventListener("click", event => {
    const target = event.target.closest("[data-option]");
    if (!target) return;
    const group = target.closest(".question-block");
    group.querySelectorAll(".option-btn").forEach(btn => btn.classList.remove("selected"));
    target.classList.add("selected");
    group.querySelector("input").value = target.dataset.option;
  });

  $("#lungForm").addEventListener("submit", event => {
    event.preventDefault();
    const inputs = [...$("#lungForm").querySelectorAll('input[type="hidden"]')];
    if (inputs.some(input => input.value === "")) {
      showToast("لطفاً به همه سؤال‌ها پاسخ دهید.");
      return;
    }

    const values = inputs.map(input => Number(input.value));
    const total = values.reduce((sum, value) => sum + value, 0);
    const questionnaireScore = Math.round((1 - total / 8) * 100);
    state.answers.lungs = values;
    renderBreathHoldTest(questionnaireScore);
  });
}

function renderBreathHoldTest(questionnaireScore) {
  const TARGET_SECONDS = 30;
  let intervalId = null;
  let startedAt = 0;
  let finished = false;

  $("#testContent").innerHTML = `
    ${renderTestHeading(
      "آزمون زمان حبس نفس",
      "در حالت نشسته و بدون فشار آوردن به خود، مدت زمان را ثبت کنید."
    )}
    <div class="notice warning">
      این تمرین آزمون تشخیصی ریه نیست و زمان آن معیار استاندارد پزشکی محسوب نمی‌شود.
      فقط در حالت نشسته انجام دهید؛ پیش از شروع نفس‌نفس نزنید و عمداً تنفس عمیق و سریع انجام ندهید.
      در صورت سرگیجه، درد، تنگی نفس یا هرگونه ناراحتی فوراً توقف کنید.
      اگر بیماری قلبی یا تنفسی، سابقه غش یا محدودیت پزشکی دارید، این تمرین را انجام ندهید.
      هرگز در آب یا هنگام رانندگی انجام ندهید.
    </div>
    <div class="test-center">
      <p id="breathStatus">برای شروع، در وضعیت راحت بنشینید.</p>
      <div class="breath-timer" id="breathTimer" role="timer" aria-label="زمان باقی‌مانده">
        <svg class="breath-timer-svg" viewBox="0 0 220 220" aria-hidden="true">
          <circle class="breath-timer-track" cx="110" cy="110" r="96"></circle>
          <circle class="breath-timer-progress" id="breathProgress" cx="110" cy="110" r="96"></circle>
        </svg>
        <div class="breath-timer-value">
          <strong id="breathCountdown">۳۰</strong><span>ثانیه</span>
        </div>
      </div>
      <p id="breathElapsed" class="notice">سقف زمان این تمرین: ۳۰ ثانیه</p>
      <div class="test-actions" style="justify-content:center">
        <button class="btn-primary" id="breathStart" type="button">شروع حبس نفس</button>
        <button class="btn-secondary" id="breathStop" type="button" disabled>توقف و ثبت زمان</button>
      </div>
      <p class="notice" id="breathResultNote">
        هر زمان احساس ناراحتی کردید، دکمه توقف را بزنید.
      </p>
    </div>
  `;

  const circumference = 2 * Math.PI * 96;
  const progress = $("#breathProgress");
  progress.style.strokeDasharray = `${circumference}`;
  progress.style.strokeDashoffset = "0";

  const startButton = $("#breathStart");
  const stopButton = $("#breathStop");

  function finishBreathTest(completed) {
    if (finished) return;
    finished = true;
    if (intervalId !== null) {
      clearInterval(intervalId);
      intervalId = null;
    }

    const elapsed = completed
      ? TARGET_SECONDS
      : Math.min(TARGET_SECONDS, Math.max(0, (Date.now() - startedAt) / 1000));
    const recordedSeconds = Math.round(elapsed);
    const breathScore = (recordedSeconds / TARGET_SECONDS) * 100;
    const combinedScore = (questionnaireScore * 0.7) + (breathScore * 0.3);

    saveScore("lungs", combinedScore);
    state.answers.breathHoldSeconds = recordedSeconds;

    $("#breathCountdown").textContent = String(recordedSeconds);
    $("#breathElapsed").textContent = `زمان ثبت‌شده: ${recordedSeconds} ثانیه`;
    $("#breathStatus").textContent = completed
      ? "به سقف زمانی تمرین رسیدید."
      : "تمرین متوقف شد و زمان سپری‌شده ثبت شد.";
    $("#breathResultNote").textContent =
      "زمان این تمرین همراه با پاسخ‌های پرسشنامه در امتیاز آموزشی ثبت شد؛ این نتیجه ظرفیت ریه یا سلامت پزشکی را تعیین نمی‌کند.";

    startButton.disabled = true;
    stopButton.disabled = true;

    $("#testContent").insertAdjacentHTML(
      "beforeend",
      `<div class="test-actions">${button("ادامه", "next")}</div>`
    );
  }

  startButton.addEventListener("click", () => {
    if (finished || intervalId !== null) return;
    startedAt = Date.now();
    startButton.disabled = true;
    stopButton.disabled = false;
    $("#breathStatus").textContent =
      "تمرین آغاز شد؛ در صورت نیاز هر لحظه توقف را انتخاب کنید.";

    intervalId = setInterval(() => {
      const elapsed = Math.min(TARGET_SECONDS, (Date.now() - startedAt) / 1000);
      const remaining = Math.max(0, TARGET_SECONDS - elapsed);
      $("#breathCountdown").textContent = String(Math.ceil(remaining));
      progress.style.strokeDashoffset =
        String(circumference * (elapsed / TARGET_SECONDS));
      if (remaining <= 0) finishBreathTest(true);
    }, 100);
    addTimer(intervalId);
  });

  stopButton.addEventListener("click", () => {
    if (intervalId === null || finished) return;
    finishBreathTest(false);
  });
}

/* =========================================
   STEP 5 - COGNITION / MEMORY
========================================= */

function renderCognition() {
  const words = [
    "دریا", "سیب", "کتاب", "پنجره",
    "باران", "درخت", "چراغ", "کوه"
  ];

  const target = words.sort(() => Math.random() - .5).slice(0, 5);

  state.memoryTarget = target[0];
  state.answers.memoryWords = target;

  $("#testContent").innerHTML = `
    ${renderTestHeading(
      "آزمون حافظه کوتاه‌مدت",
      "پنج کلمه را به خاطر بسپارید و سپس کلمه موردنظر را پیدا کنید."
    )}

    <div class="test-center">

      <h3>این کلمات را به خاطر بسپارید</h3>

      <div class="memory-words" id="memoryWords">
        ${target.join(" - ")}
      </div>

      <div class="timer-display" id="memoryTimer">۵</div>

      <button class="btn-primary" id="memoryStart">
        شروع آزمون
      </button>

    </div>
  `;

  $("#memoryStart").addEventListener("click", () => {
    let remaining = 5;

    $("#memoryStart").disabled = true;
    $("#memoryWords").style.visibility = "visible";

    const timer = setInterval(() => {
      remaining--;

      $("#memoryTimer").textContent = remaining;

      if (remaining <= 0) {
        clearInterval(timer);

        $("#memoryWords").style.visibility = "hidden";

        showMemoryQuestion();
      }
    }, 1000);

    addTimer(timer);
  });
}

function showMemoryQuestion() {
  const alternatives = [
    state.memoryTarget,
    "میز", "دریچه", "مداد"
  ].sort(() => Math.random() - .5);

  $("#testContent").innerHTML = `
    ${renderTestHeading(
      "مرحله یادآوری",
      "کدام یک از کلمات نمایش‌داده‌شده در فهرست قبلی وجود داشت؟"
    )}

    <div class="test-center">
      <div class="welcome-icon">✳</div>

      ${renderOptions(alternatives.map(word => ({
        value: word,
        label: word
      })))}

      <div id="memoryFeedback"></div>
    </div>
  `;

  $("#testContent").addEventListener("click", event => {
    const target = event.target.closest("[data-option]");
    if (!target) return;

    const correct = target.dataset.option === state.memoryTarget;

    saveScore("cognition", correct ? 100 : 0);

    $("#testContent").innerHTML = `
      ${renderTestHeading("نتیجه حافظه", "پاسخ ثبت شد.")}

      <div class="test-center">
        <div class="timer-display">
          ${correct ? "۱۰۰" : "۰"}
        </div>
        <p>${correct ? "پاسخ صحیح بود." : "پاسخ صحیح نبود."}</p>
        <div class="notice">
          این یک تمرین ساده حافظه است، نه آزمون تشخیصی شناخت یا IQ.
        </div>
        ${button("ادامه", "next")}
      </div>
    `;
  }, { once: true });
}

/* =========================================
   STEP 6 - REACTION TIME
========================================= */

function renderReaction() {
  state.reactionTimes = [];
  state.reactionStarted = false;
  state.reactionTarget = null;

  $("#testContent").innerHTML = `
    ${renderTestHeading(
      "آزمون سرعت واکنش",
      "عدد هدف هر مرحله را به خاطر بسپارید و هنگام ظاهر شدن همان عدد، سریع دکمه را بزنید."
    )}
    <div class="notice">
      آزمون در سه مرحله انجام می‌شود. در هر مرحله یک عدد هدف تصادفی نمایش داده می‌شود.
      شمارش اعداد را دنبال کنید و فقط وقتی عدد هدف ظاهر شد، دکمه را بزنید.
      زدن دکمه پیش از نمایش هدف، خطا محسوب می‌شود.
    </div>
    <div class="test-center">
      <p id="reactionInstruction">برای شروع مرحله اول آماده شوید.</p>
      <div class="timer-display" id="reactionTargetLabel">هدف: ـ</div>
      <div class="timer-display" id="reactionDisplay">---</div>
      <button class="big-action" id="reactionBtn" type="button">شروع مرحله</button>
      <p id="reactionStatus" class="notice" aria-live="polite">سه تلاش ثبت خواهد شد.</p>
    </div>
  `;
  $("#reactionBtn").addEventListener("click", reactionHandler);
}

function reactionHandler() {
  const btn = $("#reactionBtn");
  const display = $("#reactionDisplay");
  const status = $("#reactionStatus");
  const instruction = $("#reactionInstruction");

  if (state.reactionStarted) {
    const reaction = performance.now() - state.reactionStartTime;
    state.reactionStarted = false;
    state.reactionTimes.push(reaction);
    display.textContent = `${Math.round(reaction)} ms`;
    btn.style.background = "var(--primary)";

    if (state.reactionTimes.length >= 3) {
      finishReaction();
      return;
    }

    btn.disabled = false;
    btn.textContent = "مرحله بعد";
    status.textContent =
      `زمان واکنش ثبت شد. ${state.reactionTimes.length} تلاش از ۳ تلاش تکمیل شده است.`;
    instruction.textContent = "برای اجرای مرحله بعد دکمه را بزنید.";
    return;
  }

  if (state.reactionTimes.length >= 3 || btn.disabled) return;

  const target = Math.floor(3 + Math.random() * 6); // عدد تصادفی ۳ تا ۸
  state.reactionTarget = target;
  $("#reactionTargetLabel").textContent = `عدد هدف: ${target}`;
  display.textContent = "آماده...";
  instruction.textContent =
    `وقتی شمارنده به عدد ${target} رسید، فوراً همین دکمه را بزنید.`;

  btn.disabled = true;
  btn.textContent = "منتظر عدد هدف...";
  status.textContent = "شمارش آغاز می‌شود؛ زودتر کلیک نکنید.";

  let current = 0;
  const interval = setInterval(() => {
    current++;
    display.textContent = String(current);

    if (current >= target) {
      clearInterval(interval);
      state.reactionStarted = true;
      state.reactionStartTime = performance.now();
      btn.disabled = false;
      btn.textContent = "توقف";
      btn.style.background = "#15ae65";
      status.textContent = "اکنون! عدد هدف ظاهر شده است.";
    }
  }, 650);

  addTimer(interval);
}

function finishReaction() {
  const sorted = [...state.reactionTimes].sort((a, b) => a - b);
  const median = sorted[Math.floor(sorted.length / 2)];
  const score = clamp(100 - (median - 200) / 6);
  saveScore("reaction", score);

  $("#testContent").innerHTML = `
    ${renderTestHeading("نتیجه سرعت واکنش", "سه تلاش تکمیل شد.")}
    <div class="test-center">
      <div class="timer-display">${Math.round(median)} ms</div>
      <p>میانه زمان واکنش شما</p>
      <div class="notice">
        زمان ثبت‌شده به نمایشگر، مرورگر، دستگاه، نرخ تازه‌سازی و شرایط اجرای آزمون
        وابسته است. این آزمون معیار تشخیصی پزشکی یا عصبی نیست.
      </div>
      ${button("ادامه", "next")}
    </div>
  `;
}

/* =========================================
   STEP 7 - PHYSICAL FUNCTION
========================================= */

function renderPhysical() {
  state.chairCount = 0;

  $("#testContent").innerHTML = `
    ${renderTestHeading(
      "آزمون نشستن و برخاستن",
      "تعداد دفعات برخاستن از صندلی در ۳۰ ثانیه را ثبت کنید."
    )}

    <div class="notice warning">
      فقط در صورت نداشتن درد، سرگیجه، عدم تعادل یا محدودیت حرکتی
      این آزمون را انجام دهید. از صندلی محکم و بدون چرخ استفاده کنید.
      صندلی را کنار دیوار قرار دهید و در صورت نیاز فردی کنار شما باشد.
      در صورت بروز ناراحتی، فوراً توقف کنید.
    </div>

    <div class="test-center">
      <div class="timer-display" id="chairTimer">۳۰</div>

      <h3 id="chairCount">۰ بار</h3>

      <p>تعداد برخاستن‌ها را وارد کنید:</p>

      <div class="test-actions" style="justify-content:center">
        <button class="btn-primary" id="chairMinus">−</button>
        <button class="btn-primary" id="chairPlus">+ ثبت یک بار</button>
      </div>

      <div class="test-actions" style="justify-content:center">
        <button class="btn-primary" id="chairStart">
          شروع ۳۰ ثانیه
        </button>
        <button class="btn-secondary" id="chairSkip">
          رد کردن آزمون
        </button>
      </div>

      <p class="notice" id="chairStatus">
        قبل از شروع، وضعیت ایمن صندلی و محیط را بررسی کنید.
      </p>
    </div>
  `;

  let running = false;
  let remaining = 30;
  let interval = null;

  const updateCount = () => {
    $("#chairCount").textContent = `${state.chairCount} بار`;
  };

  $("#chairPlus").addEventListener("click", () => {
    if (!running) return;

    state.chairCount++;
    updateCount();
  });

  $("#chairMinus").addEventListener("click", () => {
    if (!running || state.chairCount <= 0) return;

    state.chairCount--;
    updateCount();
  });

  $("#chairStart").addEventListener("click", () => {
    if (running) return;

    running = true;
    $("#chairStart").disabled = true;

    interval = setInterval(() => {
      remaining--;

      $("#chairTimer").textContent = remaining;

      if (remaining <= 0) {
        clearInterval(interval);
        running = false;

        saveScore(
          "physical",
          Math.min(100, state.chairCount * 8)
        );

        $("#chairStatus").textContent =
          `آزمون پایان یافت. تعداد ثبت‌شده: ${state.chairCount}`;

        $("#testContent").insertAdjacentHTML(
          "beforeend",
          `<div class="test-actions">${button("ادامه", "next")}</div>`
        );
      }
    }, 1000);

    addTimer(interval);
  });

  $("#chairSkip").addEventListener("click", () => {
    clearInterval(interval);
    saveScore("physical", null);
    showToast("آزمون جسمانی رد شد.");
    nextStep();
  });
}

/* =========================================
   STEP 8 - LIFESTYLE
========================================= */

function renderLifestyle() {
  const questions = [
    {
      id: "sleep",
      title: "به طور متوسط چند ساعت در شبانه‌روز می‌خوابید؟",
      options: [
        ["100", "۷ تا ۹ ساعت"],
        ["70", "۶ تا کمتر از ۷ ساعت"],
        ["50", "بیش از ۹ ساعت"],
        ["20", "کمتر از ۶ ساعت"]
      ]
    },
    {
      id: "exercise",
      title: "میزان فعالیت بدنی هفتگی شما چقدر است؟",
      options: [
        ["100", "حداقل ۱۵۰ دقیقه فعالیت متوسط"],
        ["75", "حدود ۹۰ تا ۱۴۹ دقیقه"],
        ["50", "حدود ۳۰ تا ۸۹ دقیقه"],
        ["20", "کمتر از ۳۰ دقیقه"]
      ]
    },
    {
      id: "nutrition",
      title: "وضعیت تغذیه شما چگونه است؟",
      options: [
        ["100", "متنوع و متعادل"],
        ["70", "نسبتاً متعادل"],
        ["40", "اغلب نامنظم"],
        ["20", "بسیار نامنظم"]
      ]
    },
    {
      id: "stress",
      title: "سطح استرس روزانه شما چقدر است؟",
      options: [
        ["100", "کم"],
        ["75", "متوسط"],
        ["40", "زیاد"],
        ["20", "بسیار زیاد"]
      ]
    }
  ];

  $("#testContent").innerHTML = `
    ${renderTestHeading(
      "سبک زندگی",
      "چهار سؤال درباره عادت‌های روزمره شما"
    )}

    <form id="lifestyleForm">

      ${questions.map(question => `
        <div class="question-block" style="margin-bottom:25px">
          <h4 style="font-size:14px;margin-bottom:12px">
            ${question.title}
          </h4>

          ${renderOptions(question.options.map(item => ({
            value: item[0],
            label: item[1]
          })))}

          <input type="hidden" name="${question.id}">
        </div>
      `).join("")}

      <div class="test-actions">
        <button class="btn-primary" type="submit">
          پایان ارزیابی و مشاهده گزارش
        </button>
      </div>

    </form>
  `;

  $("#lifestyleForm").addEventListener("click", event => {
    const target = event.target.closest("[data-option]");
    if (!target) return;

    const group = target.closest(".question-block");

    group.querySelectorAll(".option-btn").forEach(btn => {
      btn.classList.remove("selected");
    });

    target.classList.add("selected");

    group.querySelector("input").value = target.dataset.option;
  });

  $("#lifestyleForm").addEventListener("submit", event => {
    event.preventDefault();

    const inputs = [
      ...$("#lifestyleForm").querySelectorAll('input[type="hidden"]')
    ];

    if (inputs.some(input => input.value === "")) {
      showToast("لطفاً به همه سؤال‌ها پاسخ دهید.");
      return;
    }

    const values = inputs.map(input => Number(input.value));

    const average =
      values.reduce((sum, value) => sum + value, 0) / values.length;

    state.answers.lifestyle = values;

    saveScore("lifestyle", average);

    calculateResults();
  });
}

/* =========================================
   FINAL RESULT CALCULATION
========================================= */

function calculateResults() {
  clearTimers();

  const entries = Object.entries(state.scores)
    .filter(([key, value]) =>
      key !== "profile" &&
      typeof value === "number" &&
      Number.isFinite(value)
    );

  if (entries.length === 0) {
    showToast("برای تولید گزارش، حداقل یک آزمون معتبر لازم است.");
    return;
  }

  const total = entries.reduce((sum, [, score]) => sum + score, 0);

  const average = Math.round(total / entries.length);

  const lowScores = entries.filter(([, score]) => score < 60);

  const completed = entries.length;
  const totalAssessments = 7;
  const skipped = Math.max(0, totalAssessments - completed);

  // برآورد نمایشی و غیرپزشکی بر پایه امتیاز ترکیبی غربالگری.
  const ageAdjustment = Math.round((50 - average) * 0.1);
  const estimatedBodyAge = clamp(state.profile.age + ageAdjustment, 18, 100);

  $("#finalScore").textContent = average;
  $("#resultAge").textContent = `${estimatedBodyAge} سال`;
  $("#completedCount").textContent = `${completed} از ۷`;
  $("#attentionCount").textContent = lowScores.length;

  let title = "نیازمند بررسی بیشتر";
  let description = "برخی حوزه‌ها نیاز به توجه و بررسی دقیق‌تر دارند.";

  if (average >= 85) {
    title = "عملکرد ثبت‌شده مطلوب";
    description = "امتیاز ترکیبی غربالگری شما در محدوده بالاتری قرار دارد.";
  } else if (average >= 70) {
    title = "عملکرد ثبت‌شده متوسط";
    description = "بخشی از شاخص‌ها می‌توانند با توجه بیشتر بهبود پیدا کنند.";
  } else if (average >= 50) {
    title = "نیازمند توجه";
    description = "بررسی بیشتر عادت‌ها و حوزه‌های دارای امتیاز پایین پیشنهاد می‌شود.";
  }

  $("#resultTitle").textContent = title;

  $("#resultDescription").textContent =
    description + ` سن بدنی نمایش‌داده‌شده (${estimatedBodyAge} سال) فقط یک برآورد تقریبی و آموزشی بر پایه امتیاز همین آزمون‌هاست؛ اعتبارسنجی بالینی ندارد و سن زیستی واقعی محسوب نمی‌شود.`;

  const ring = $("#scoreRing");

  ring.style.background =
    `conic-gradient(var(--primary) ${average}%, #e9f2f0 ${average}%)`;

  renderRecommendations(entries, skipped);
  renderChart(entries);

  $("#assessment").classList.add("hidden");
  $("#resultSection").classList.remove("hidden");

  $("#progressFill").style.width = "100%";
  $("#progressLabel").textContent = "ارزیابی تکمیل شد";
  $("#progressPercent").textContent = "۱۰۰٪";

  goToSection("#resultSection");
}

/* =========================================
   RECOMMENDATIONS
========================================= */

function renderRecommendations(entries, skipped) {
  const recommendations = [];

  entries.forEach(([id, score]) => {
    if (score < 60 && recommendationData[id]) {
      recommendations.push({
        title: testNames[id],
        text: recommendationData[id]
      });
    }
  });

  if (recommendations.length === 0) {
    recommendations.push({
      title: "حفظ عادت‌های سالم",
      text: "به حفظ فعالیت بدنی، خواب منظم، تغذیه متعادل و پیگیری دوره‌ای سلامت ادامه دهید."
    });
  }

  if (skipped > 0) {
    recommendations.push({
      title: "آزمون‌های انجام‌نشده",
      text: `${skipped} آزمون تکمیل نشده است. گزارش فعلی بر اساس آزمون‌های تکمیل‌شده محاسبه شده است.`
    });
  }

  recommendations.push({
    title: "بررسی پزشکی",
    text: "در صورت وجود علائم، بیماری زمینه‌ای یا نتایج نگران‌کننده، ارزیابی حضوری توسط متخصص ضروری است."
  });

  $("#recommendations").innerHTML = recommendations.map(item => `
    <div class="recommendation-item">
      <div class="recommendation-icon">✓</div>
      <div>
        <strong>${item.title}</strong>
        <p>${item.text}</p>
      </div>
    </div>
  `).join("");
}

/* =========================================
   CHART.JS
========================================= */

function renderChart(entries) {
  if (state.chart) {
    state.chart.destroy();
    state.chart = null;
  }

  const canvas = $("#healthChart");

  if (!canvas || typeof Chart === "undefined") {
    return;
  }

  const labels = entries.map(([id]) => testNames[id]);
  const values = entries.map(([, score]) => score);

  state.chart = new Chart(canvas, {
    type: "radar",

    data: {
      labels,

      datasets: [{
        label: "امتیاز غربالگری",
        data: values,
        backgroundColor: "rgba(19,184,170,.15)",
        borderColor: "#13b8aa",
        borderWidth: 2,
        pointBackgroundColor: "#07998e",
        pointRadius: 4
      }]
    },

    options: {
      responsive: true,
      maintainAspectRatio: false,

      scales: {
        r: {
          min: 0,
          max: 100,
          ticks: {
            stepSize: 20,
            backdropColor: "transparent"
          },
          grid: {
            color: "#e5efed"
          },
          angleLines: {
            color: "#e5efed"
          },
          pointLabels: {
            color: "#527174",
            font: {
              family: "Vazirmatn",
              size: 11
            }
          }
        }
      },

      plugins: {
        legend: {
          display: false
        },

        tooltip: {
          callbacks: {
            label: context => `امتیاز: ${context.raw} از ۱۰۰`
          }
        }
      }
    }
  });
}

/* =========================================
   RESET
========================================= */

function resetAssessment() {
  clearTimers();

  if (state.chart) {
    state.chart.destroy();
    state.chart = null;
  }

  if (state.audioContext) {
    state.audioContext.close().catch(() => {});
    state.audioContext = null;
  }

  state.currentStep = 0;
  state.profile = null;
  state.answers = {};
  state.scores = {};
  state.visionIndex = 0;
  state.visionCorrect = 0;
  state.hearingIndex = 0;
  state.hearingCorrect = 0;
  state.hearingPlaying = false;
  state.hearingOscillator = null;
  state.memoryTarget = "";
  state.reactionTimes = [];
  state.reactionStarted = false;
  state.chairCount = 0;

  $("#resultSection").classList.add("hidden");
  $("#assessment").classList.remove("hidden");

  $("#testContent").innerHTML = `
    <div class="welcome-test">
      <div class="welcome-icon">✚</div>
      <h3>آماده شروع هستید؟</h3>
      <p>برای تحلیل دقیق‌تر، ابتدا اطلاعات پایه خود را وارد کنید.</p>
      <button class="btn-primary" id="profileStart">
        شروع مرحله اول
      </button>
    </div>
  `;

  $("#profileStart").addEventListener("click", () => {
    renderStep(0);
  });

  updateProgress();

  goToSection("#assessment");
}

/* =========================================
   GLOBAL ACTION HANDLER
========================================= */

document.addEventListener("click", event => {
  const target = event.target.closest("[data-action]");

  if (!target) return;

  switch (target.dataset.action) {
    case "next":
      nextStep();
      break;

    case "back":
      previousStep();
      break;
  }
});
