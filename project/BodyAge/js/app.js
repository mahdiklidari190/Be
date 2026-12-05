"use strict";

/* =========================================================
   VitalAge - Application Logic
   File: js/app.js
   UI: Existing HTML/CSS preserved
========================================================= */

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

const state = {
    currentStep: 0,
    profile: null,
    answers: {},
    scores: {},

    visionIndex: 0,
    visionCorrect: 0,

    hearingIndex: 0,
    hearingResponses: [],
    hearingOscillator: null,
    hearingGain: null,

    memoryStage: 0,
    memoryCorrect: 0,
    memoryAnswers: [],
    memoryWords: [],

    reactionTrial: 0,
    reactionTimes: [],
    reactionCorrect: 0,
    reactionStarted: false,
    reactionStartTime: 0,
    reactionWaiting: false,
    reactionTimeout: null,

    breathingStart: null,
    breathingInterval: null,
    breathingElapsed: 0,

    chairCount: 0,
    chart: null,

    timers: [],
    completed: false
};

const steps = [
    { id: "profile", title: "اطلاعات اولیه" },
    { id: "vision", title: "آزمون بینایی" },
    { id: "hearing", title: "آزمون شنوایی" },
    { id: "lungs", title: "آزمون تنفس" },
    { id: "cognition", title: "آزمون حافظه" },
    { id: "reaction", title: "سرعت واکنش" },
    { id: "physical", title: "عملکرد جسمانی" },
    { id: "lifestyle", title: "سبک زندگی" }
];

const recommendations = {
    vision: {
        title: "سلامت بینایی",
        text: "در صورت وجود تاری دید یا دشواری در تشخیص، معاینه چشم‌پزشکی توصیه می‌شود."
    },
    hearing: {
        title: "سلامت شنوایی",
        text: "در صورت احساس کاهش شنوایی، ارزیابی تخصصی شنوایی‌سنجی انجام دهید."
    },
    lungs: {
        title: "سلامت تنفس",
        text: "برای بررسی عملکرد ریه، آزمایش‌های معتبر مانند اسپیرومتری مناسب‌تر هستند."
    },
    cognition: {
        title: "حافظه و تمرکز",
        text: "تمرین‌های شناختی، خواب کافی و فعالیت ذهنی منظم می‌توانند مفید باشند."
    },
    reaction: {
        title: "سرعت واکنش",
        text: "تمرین هماهنگی چشم و دست و خواب منظم می‌توانند به عملکرد واکنشی کمک کنند."
    },
    physical: {
        title: "عملکرد جسمانی",
        text: "فعالیت بدنی متناسب با توانایی فرد را به‌صورت منظم انجام دهید."
    },
    lifestyle: {
        title: "سبک زندگی",
        text: "توجه به خواب، تغذیه، فعالیت بدنی و مدیریت استرس اهمیت دارد."
    }
};

/* =========================================================
   General utilities
========================================================= */

function addTimer(id) {
    state.timers.push(id);
    return id;
}

function clearTimers() {
    state.timers.forEach(id => {
        clearTimeout(id);
        clearInterval(id);
    });

    state.timers = [];

    if (state.reactionTimeout) {
        clearTimeout(state.reactionTimeout);
        state.reactionTimeout = null;
    }

    stopHearingSound();
    stopBreathingTimer();
}

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);
}

function clamp(value, min = 0, max = 100) {
    return Math.max(min, Math.min(max, value));
}

function showToast(message) {
    let toast = $("#toast");

    if (!toast) {
        toast = document.createElement("div");
        toast.id = "toast";
        toast.className = "toast";
        document.body.appendChild(toast);
    }

    toast.textContent = message;
    toast.classList.add("show");

    const id = setTimeout(() => {
        toast.classList.remove("show");
    }, 2500);

    addTimer(id);
}

function button(label, action, extraClass = "") {
    return `
        <button type="button"
            class="big-action ${extraClass}"
            data-action="${escapeHTML(action)}">
            ${escapeHTML(label)}
        </button>
    `;
}

function optionButton(label, value, action = "answer") {
    return `
        <button type="button"
            class="option-btn"
            data-action="${escapeHTML(action)}"
            data-value="${escapeHTML(value)}">
            ${escapeHTML(label)}
        </button>
    `;
}

function renderTestHeading(title, description = "") {
    return `
        <div class="test-heading">
            <h2>${escapeHTML(title)}</h2>
            <p>${escapeHTML(description)}</p>
        </div>
    `;
}

function saveScore(id, score) {
    if (
        score === null ||
        score === undefined ||
        !Number.isFinite(Number(score))
    ) {
        delete state.scores[id];
        return;
    }

    state.scores[id] = Math.round(clamp(Number(score)));
}

/* =========================================================
   Navigation and progress
========================================================= */

function goToSection(id) {
    const section = document.getElementById(id);

    if (section) {
        section.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });
    }
}

function updateProgress() {
    const total = steps.length;
    const current = state.currentStep;
    const percent = Math.round((current / total) * 100);

    const label = $("#progressLabel");
    const percentElement = $("#progressPercent");
    const fill = $("#progressFill");

    if (label) {
        label.textContent = `مرحله ${current + 1} از ${total}`;
    }

    if (percentElement) {
        percentElement.textContent = `${percent}%`;
    }

    if (fill) {
        fill.style.width = `${percent}%`;
    }

    const list = $("#stepList");

    if (list) {
        list.innerHTML = steps.map((step, index) => `
            <div class="step-item
                ${index === current ? "active" : ""}
                ${index < current ? "completed" : ""}">
                <span class="step-number">${index + 1}</span>
                <span>${escapeHTML(step.title)}</span>
            </div>
        `).join("");
    }
}

function renderStep() {
    clearTimers();
    updateProgress();

    const content = $("#testContent");
    if (!content) return;

    const step = steps[state.currentStep];

    const renderers = {
        profile: renderProfile,
        vision: renderVision,
        hearing: renderHearing,
        lungs: renderLungs,
        cognition: renderCognition,
        reaction: renderReaction,
        physical: renderPhysical,
        lifestyle: renderLifestyle
    };

    if (renderers[step.id]) {
        renderers[step.id](content);
    }
}

function nextStep() {
    clearTimers();

    if (state.currentStep < steps.length - 1) {
        state.currentStep++;
        renderStep();
        goToSection("assessment");
    } else {
        calculateResults();
    }
}

function previousStep() {
    if (state.currentStep <= 0) return;

    clearTimers();
    state.currentStep--;
    renderStep();
}

function skipCurrentTest() {
    const id = steps[state.currentStep].id;

    if (id !== "profile") {
        delete state.scores[id];
        state.answers[id] = {
            skipped: true
        };
    }

    nextStep();
}

/* =========================================================
   Profile
========================================================= */

function renderProfile(container) {
    container.innerHTML = `
        ${renderTestHeading(
            "اطلاعات اولیه",
            "برای محاسبه سن تقویمی و ثبت نتایج، اطلاعات زیر را وارد کنید."
        )}

        <div class="profile-form">
            <label>
                سن
                <input id="profileAge" type="number"
                    min="5" max="110" placeholder="سن به سال">
            </label>

            <label>
                جنسیت
                <select id="profileGender">
                    <option value="">انتخاب کنید</option>
                    <option value="male">مرد</option>
                    <option value="female">زن</option>
                    <option value="other">ترجیح می‌دهم نگویم</option>
                </select>
            </label>

            <label>
                قد (سانتی‌متر)
                <input id="profileHeight" type="number"
                    min="50" max="250" placeholder="مثلاً 175">
            </label>

            <label>
                وزن (کیلوگرم)
                <input id="profileWeight" type="number"
                    min="10" max="300" placeholder="مثلاً 70">
            </label>
        </div>

        <div class="test-actions">
            ${button("شروع ارزیابی", "save-profile")}
        </div>
    `;
}

function saveProfile() {
    const age = Number($("#profileAge")?.value);
    const height = Number($("#profileHeight")?.value);
    const weight = Number($("#profileWeight")?.value);
    const gender = $("#profileGender")?.value || "";

    if (!Number.isFinite(age) || age < 5 || age > 110) {
        showToast("سن واردشده معتبر نیست.");
        return;
    }

    if (
        height && (height < 50 || height > 250) ||
        weight && (weight < 10 || weight > 300)
    ) {
        showToast("قد یا وزن واردشده معتبر نیست.");
        return;
    }

    state.profile = {
        age,
        height: height || null,
        weight: weight || null,
        gender
    };

    state.answers.profile = { ...state.profile };

    nextStep();
}

/* =========================================================
   Vision test
========================================================= */

const visionDirections = [
    "↑", "↓", "←", "→"
];

function renderVision(container) {
    state.visionIndex = 0;
    state.visionCorrect = 0;

    showVisionQuestion(container);
}

function showVisionQuestion(container) {
    if (state.visionIndex >= 5) {
        const score = Math.round(
            (state.visionCorrect / 5) * 100
        );

        saveScore("vision", score);

        state.answers.vision = {
            correct: state.visionCorrect,
            total: 5
        };

        container.innerHTML = `
            ${renderTestHeading("آزمون بینایی تکمیل شد")}
            <div class="test-center">
                <h2>${score} از 100</h2>
                <p>پاسخ صحیح: ${state.visionCorrect} از 5</p>
                ${button("مرحله بعد", "next")}
            </div>
        `;

        return;
    }

    const correct = visionDirections[
        Math.floor(Math.random() * visionDirections.length)
    ];

    state.visionTarget = correct;

    container.innerHTML = `
        ${renderTestHeading(
            "آزمون بینایی",
            "جهت فلش نمایش‌داده‌شده را انتخاب کنید."
        )}

        <div class="test-center">
            <div class="progress-label">
                سؤال ${state.visionIndex + 1} از 5
            </div>

            <div class="vision-target">${correct}</div>

            <div class="option-grid">
                ${visionDirections.map(direction =>
                    optionButton(direction, direction, "vision-answer")
                ).join("")}
            </div>
        </div>
    `;
}

function answerVision(value) {
    if (value === state.visionTarget) {
        state.visionCorrect++;
    }

    state.visionIndex++;
    showVisionQuestion($("#testContent"));
}

/* =========================================================
   Hearing test
========================================================= */

const hearingFrequencies = [500, 1000, 2000, 3000];

let hearingContext = null;

function renderHearing(container) {
    state.hearingIndex = 0;
    state.hearingResponses = [];

    showHearingQuestion(container);
}

function stopHearingSound() {
    if (state.hearingOscillator) {
        try {
            state.hearingOscillator.stop();
        } catch (_) {}

        try {
            state.hearingOscillator.disconnect();
        } catch (_) {}

        state.hearingOscillator = null;
    }

    if (state.hearingGain) {
        try {
            state.hearingGain.disconnect();
        } catch (_) {}

        state.hearingGain = null;
    }
}

function playHearingTone() {
    stopHearingSound();

    const frequency = hearingFrequencies[state.hearingIndex];

    try {
        const AudioContextClass =
            window.AudioContext || window.webkitAudioContext;

        if (!AudioContextClass) {
            showToast("مرورگر از پخش صدای آزمون پشتیبانی نمی‌کند.");
            return;
        }

        if (!hearingContext) {
            hearingContext = new AudioContextClass();
        }

        if (hearingContext.state === "suspended") {
            hearingContext.resume();
        }

        const oscillator = hearingContext.createOscillator();
        const gain = hearingContext.createGain();

        oscillator.type = "sine";
        oscillator.frequency.value = frequency;

        gain.gain.setValueAtTime(0.0001, hearingContext.currentTime);
        gain.gain.exponentialRampToValueAtTime(
            0.06,
            hearingContext.currentTime + 0.08
        );

        gain.gain.setTargetAtTime(
            0.0001,
            hearingContext.currentTime + 0.65,
            0.08
        );

        oscillator.connect(gain);
        gain.connect(hearingContext.destination);

        state.hearingOscillator = oscillator;
        state.hearingGain = gain;

        oscillator.start();

        const id = setTimeout(() => {
            stopHearingSound();
        }, 900);

        addTimer(id);

    } catch (error) {
        console.error(error);
        showToast("پخش صدا انجام نشد.");
    }
}

function showHearingQuestion(container) {
    if (state.hearingIndex >= hearingFrequencies.length) {
        finishHearing(container);
        return;
    }

    const frequency = hearingFrequencies[state.hearingIndex];

    container.innerHTML = `
        ${renderTestHeading(
            "آزمون شنوایی",
            "در محیطی آرام، صدای آزمون را پخش کنید. این آزمون جایگزین شنوایی‌سنجی نیست."
        )}

        <div class="test-center">
            <div class="progress-label">
                مرحله ${state.hearingIndex + 1} از 4
            </div>

            <div class="notice">
                فرکانس آزمایشی: ${frequency} هرتز
            </div>

            <p>برای شنیدن صدا روی پخش مجدد بزنید.</p>

            ${button("پخش صدا", "hearing-play")}

            <div class="test-actions">
                <button class="option-btn"
                    data-action="hearing-stop">
                    توقف صدا
                </button>
            </div>

            <div class="option-grid">
                ${optionButton("بله، صدا را شنیدم", "yes", "hearing-answer")}
                ${optionButton("خیر، صدا را نشنیدم", "no", "hearing-answer")}
            </div>
        </div>
    `;
}

function answerHearing(value) {
    stopHearingSound();

    state.hearingResponses.push({
        frequency: hearingFrequencies[state.hearingIndex],
        heard: value === "yes"
    });

    state.hearingIndex++;
    showHearingQuestion($("#testContent"));
}

function finishHearing(container) {
    const heard = state.hearingResponses.filter(
        item => item.heard
    ).length;

    const score = Math.round(
        (heard / hearingFrequencies.length) * 100
    );

    saveScore("hearing", score);

    state.answers.hearing = {
        responses: [...state.hearingResponses],
        heard,
        total: hearingFrequencies.length
    };

    container.innerHTML = `
        ${renderTestHeading("آزمون شنوایی تکمیل شد")}

        <div class="test-center">
            <h2>${heard} از 4</h2>
            <p>تعداد صداهایی که گزارش کردید شنیده‌اید.</p>

            <div class="notice">
                این نتیجه تشخیص کاهش شنوایی یا تعیین آستانه شنوایی نیست.
                برای ارزیابی دقیق، شنوایی‌سنجی استاندارد لازم است.
            </div>

            ${button("مرحله بعد", "next")}
        </div>
    `;
}

/* =========================================================
   Breathing timer
========================================================= */

function stopBreathingTimer() {
    if (state.breathingInterval) {
        clearInterval(state.breathingInterval);
        state.breathingInterval = null;
    }
}

function formatTime(milliseconds) {
    const total = Math.max(0, milliseconds);
    const seconds = Math.floor(total / 1000);
    const tenths = Math.floor((total % 1000) / 100);

    return `${seconds}.${tenths}`;
}

function renderLungs(container) {
    state.breathingStart = null;
    state.breathingElapsed = 0;

    container.innerHTML = `
        ${renderTestHeading(
            "ثبت زمان حبس نفس",
            "این بخش فقط برای ثبت شخصی زمان است و آزمون تشخیصی عملکرد ریه نیست."
        )}

        <div class="test-center">
            <div class="notice">
                حبس نفس را به رکوردگیری تبدیل نکنید.
                در صورت هرگونه ناراحتی، نیاز به تنفس، سرگیجه یا تنگی نفس،
                فوراً آزمون را متوقف کنید. این آزمون را در آب یا هنگام رانندگی
                انجام ندهید و برای ادامه دادن به خود فشار وارد نکنید.
            </div>

            <div class="timer-display" id="breathingTimer">
                0.0
            </div>

            <p id="breathingStatus">زمان‌سنج آماده است.</p>

            <div class="test-actions">
                ${button("شروع زمان‌سنج", "breathing-start")}
                <button type="button"
                    class="option-btn"
                    data-action="breathing-stop">
                    توقف فوری
                </button>
            </div>
        </div>
    `;
}

function startBreathingTimer() {
    if (state.breathingStart !== null) return;

    state.breathingStart = performance.now();

    const status = $("#breathingStatus");
    if (status) {
        status.textContent = "زمان‌سنج فعال است؛ هر زمان لازم بود متوقف کنید.";
    }

    state.breathingInterval = setInterval(() => {
        if (state.breathingStart === null) return;

        state.breathingElapsed =
            performance.now() - state.breathingStart;

        const display = $("#breathingTimer");

        if (display) {
            display.textContent = formatTime(
                state.breathingElapsed
            );
        }
    }, 50);
}

function finishBreathingTimer() {
    if (state.breathingStart === null) {
        showToast("زمان‌سنج هنوز شروع نشده است.");
        return;
    }

    state.breathingElapsed =
        performance.now() - state.breathingStart;

    stopBreathingTimer();

    const elapsed = state.breathingElapsed;

    state.breathingStart = null;

    state.answers.lungs = {
        recordedMilliseconds: Math.round(elapsed),
        recordedSeconds: Number((elapsed / 1000).toFixed(2)),
        informationalOnly: true
    };

    // عمداً برای زمان حبس نفس امتیاز سلامت ثبت نمی‌شود.
    delete state.scores.lungs;

    const container = $("#testContent");

    container.innerHTML = `
        ${renderTestHeading("ثبت زمان پایان یافت")}

        <div class="test-center">
            <div class="timer-display">
                ${formatTime(elapsed)}
            </div>

            <p>زمان ثبت‌شده: ${formatTime(elapsed)} ثانیه</p>

            <div class="notice">
                این عدد فقط یک ثبت شخصی است و نشان‌دهنده سلامت ریه،
                ظرفیت حیاتی ریه یا سن زیستی نیست.
            </div>

            ${button("مرحله بعد", "next")}
        </div>
    `;
}

/* =========================================================
   Memory test
========================================================= */

const memoryWordPool = [
    "سیب", "کتاب", "دریا", "پنجره",
    "چراغ", "باران", "مداد", "کوه",
    "ساعت", "درخت", "پرنده", "لیوان",
    "آینه", "جاده", "گل", "کلید",
    "ابر", "میز", "کفش", "خورشید",
    "دستگاه", "رودخانه", "دفتر", "صندلی"
];

function shuffle(array) {
    const result = [...array];

    for (let i = result.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [result[i], result[j]] = [result[j], result[i]];
    }

    return result;
}

function renderCognition(container) {
    state.memoryStage = 0;
    state.memoryCorrect = 0;
    state.memoryAnswers = [];
    state.memoryWords = [];

    showMemoryStage(container);
}

function showMemoryStage(container) {
    if (state.memoryStage >= 3) {
        finishMemory(container);
        return;
    }

    const words = shuffle(memoryWordPool).slice(0, 8);

    state.memoryWords[state.memoryStage] = words;

    let remaining = 12;

    container.innerHTML = `
        ${renderTestHeading(
            "آزمون حافظه",
            "کلمات نمایش‌داده‌شده را به خاطر بسپارید."
        )}

        <div class="test-center">
            <div class="progress-label">
                مرحله ${state.memoryStage + 1} از 3
            </div>

            <div class="timer-display" id="memoryTimer">
                12
            </div>

            <div class="memory-words" id="memoryWords">
                ${words.map(word => `
                    <span>${escapeHTML(word)}</span>
                `).join("")}
            </div>

            <p id="memoryStatus">
                کلمات را به خاطر بسپارید.
            </p>
        </div>
    `;

    const interval = setInterval(() => {
        remaining--;

        const timer = $("#memoryTimer");

        if (timer) {
            timer.textContent = String(remaining);
        }

        if (remaining <= 0) {
            clearInterval(interval);
            askMemoryQuestion(container);
        }
    }, 1000);

    addTimer(interval);
}

function askMemoryQuestion(container) {
    const words = state.memoryWords[state.memoryStage];

    const target = words[
        Math.floor(Math.random() * words.length)
    ];

    const distractors = shuffle(
        memoryWordPool.filter(word => !words.includes(word))
    ).slice(0, 3);

    const options = shuffle([target, ...distractors]);

    container.innerHTML = `
        ${renderTestHeading(
            "بازیابی حافظه",
            "کدام کلمه در فهرست قبلی نمایش داده شده بود؟"
        )}

        <div class="test-center">
            <div class="progress-label">
                مرحله ${state.memoryStage + 1} از 3
            </div>

            <h2 class="memory-question">
                ${escapeHTML(target)}
            </h2>

            <p>آیا این کلمه را به خاطر دارید؟</p>

            <div class="option-grid">
                ${options.map(word =>
                    optionButton(
                        word,
                        word,
                        "memory-answer"
                    )
                ).join("")}
            </div>
        </div>
    `;

    state.memoryTarget = target;
}

function answerMemory(value) {
    const correct = value === state.memoryTarget;

    if (correct) {
        state.memoryCorrect++;
    }

    state.memoryAnswers.push({
        stage: state.memoryStage + 1,
        selected: value,
        correctAnswer: state.memoryTarget,
        correct
    });

    state.memoryStage++;

    showMemoryStage($("#testContent"));
}

function finishMemory(container) {
    const score = Math.round(
        (state.memoryCorrect / 3) * 100
    );

    saveScore("cognition", score);

    state.answers.cognition = {
        correct: state.memoryCorrect,
        total: 3,
        stages: [...state.memoryAnswers]
    };

    container.innerHTML = `
        ${renderTestHeading("آزمون حافظه تکمیل شد")}

        <div class="test-center">
            <h2>${state.memoryCorrect} از 3</h2>
            <p>پاسخ صحیح در سه مرحله</p>
            <h3>امتیاز: ${score} از 100</h3>

            ${button("مرحله بعد", "next")}
        </div>
    `;
}

/* =========================================================
   Reaction test
========================================================= */

const REACTION_TARGET = "7";
const REACTION_TRIALS = 5;

function renderReaction(container) {
    state.reactionTrial = 0;
    state.reactionTimes = [];
    state.reactionCorrect = 0;
    state.reactionStarted = false;
    state.reactionWaiting = false;

    showReactionIntro(container);
}

function showReactionIntro(container) {
    container.innerHTML = `
        ${renderTestHeading(
            "آزمون سرعت واکنش",
            "با ظاهر شدن عدد هدف، در سریع‌ترین زمان ممکن روی دکمه بزنید."
        )}

        <div class="test-center">
            <div class="notice">
                عدد هدف: ${REACTION_TARGET}
                <br>
                پیش از ظاهر شدن عدد، کلیک نکنید.
                کلیک زودهنگام پاسخ صحیح محسوب نمی‌شود.
            </div>

            <p>تعداد مراحل: ${REACTION_TRIALS}</p>

            ${button("شروع آزمون", "reaction-start")}
        </div>
    `;
}

function startReactionTrial() {
    const container = $("#testContent");

    if (state.reactionTrial >= REACTION_TRIALS) {
        finishReaction(container);
        return;
    }

    state.reactionStarted = false;
    state.reactionWaiting = true;

    container.innerHTML = `
        ${renderTestHeading("آزمون سرعت واکنش")}

        <div class="test-center">
            <div class="progress-label">
                مرحله ${state.reactionTrial + 1} از ${REACTION_TRIALS}
            </div>

            <div class="timer-display" id="reactionTarget">
                آماده
            </div>

            <p id="reactionStatus">
                منتظر ظاهر شدن عدد هدف بمانید.
            </p>

            <button type="button"
                class="big-action"
                data-action="reaction-click"
                id="reactionButton">
                منتظر بمانید
            </button>
        </div>
    `;

    const delay = 1200 + Math.floor(Math.random() * 2300);

    state.reactionTimeout = setTimeout(() => {
        state.reactionWaiting = false;
        state.reactionStarted = true;
        state.reactionStartTime = performance.now();

        const target = $("#reactionTarget");
        const buttonElement = $("#reactionButton");
        const status = $("#reactionStatus");

        if (target) {
            target.textContent = REACTION_TARGET;
        }

        if (buttonElement) {
            buttonElement.textContent = "اکنون کلیک کنید";
            buttonElement.classList.add("ready");
        }

        if (status) {
            status.textContent = "عدد هدف ظاهر شد.";
        }
    }, delay);
}

function handleReactionClick() {
    if (state.reactionStarted) {
        const elapsed =
            performance.now() - state.reactionStartTime;

        state.reactionTimes.push(elapsed);
        state.reactionCorrect++;

        state.reactionStarted = false;
        state.reactionTrial++;

        const status = $("#reactionStatus");

        if (status) {
            status.textContent =
                `زمان واکنش: ${Math.round(elapsed)} میلی‌ثانیه`;
        }

        const id = setTimeout(() => {
            startReactionTrial();
        }, 900);

        addTimer(id);

        return;
    }

    if (state.reactionWaiting) {
        if (state.reactionTimeout) {
            clearTimeout(state.reactionTimeout);
            state.reactionTimeout = null;
        }

        state.reactionWaiting = false;
        state.reactionTrial++;

        const status = $("#reactionStatus");

        if (status) {
            status.textContent =
                "کلیک زودهنگام ثبت شد و این مرحله پاسخ صحیح ندارد.";
        }

        const id = setTimeout(() => {
            startReactionTrial();
        }, 1100);

        addTimer(id);
    }
}

function finishReaction(container) {
    const average = state.reactionTimes.length
        ? state.reactionTimes.reduce((sum, value) => sum + value, 0) /
            state.reactionTimes.length
        : null;

    const accuracy =
        state.reactionCorrect / REACTION_TRIALS;

    let speedScore = 0;

    if (average !== null) {
        speedScore = clamp(
            100 - Math.max(0, average - 150) / 8
        );
    }

    const score = Math.round(
        (accuracy * 0.6 + (speedScore / 100) * 0.4) * 100
    );

    if (state.reactionCorrect > 0) {
        saveScore("reaction", score);
    } else {
        delete state.scores.reaction;
    }

    state.answers.reaction = {
        trials: REACTION_TRIALS,
        correct: state.reactionCorrect,
        times: [...state.reactionTimes],
        averageMilliseconds: average === null
            ? null
            : Math.round(average)
    };

    container.innerHTML = `
        ${renderTestHeading("آزمون واکنش تکمیل شد")}

        <div class="test-center">
            <h2>${state.reactionCorrect} از ${REACTION_TRIALS}</h2>

            <p>پاسخ‌های صحیح</p>

            <h3>
                میانگین زمان واکنش:
                ${average === null
                    ? "ثبت نشد"
                    : `${Math.round(average)} میلی‌ثانیه`}
            </h3>

            <p>امتیاز: ${state.reactionCorrect > 0 ? score : "قابل محاسبه نیست"}</p>

            ${button("مرحله بعد", "next")}
        </div>
    `;
}

/* =========================================================
   Physical performance
========================================================= */

function renderPhysical(container) {
    state.chairCount = 0;

    container.innerHTML = `
        ${renderTestHeading(
            "آزمون عملکرد جسمانی",
            "تعداد دفعات برخاستن و نشستن کنترل‌شده روی صندلی را ثبت کنید."
        )}

        <div class="test-center">
            <div class="notice">
                فقط در صورت نداشتن درد یا محدودیت جسمانی انجام دهید.
                در صورت سرگیجه، درد یا ناراحتی آزمون را متوقف کنید.
            </div>

            <div class="timer-display" id="chairTimer">
                30
            </div>

            <h2 id="chairCount">0</h2>

            <div class="test-actions">
                ${button("شروع ۳۰ ثانیه", "chair-start")}
                <button class="option-btn"
                    data-action="chair-add">ثبت یک تکرار</button>
                <button class="option-btn"
                    data-action="chair-stop">توقف</button>
            </div>

            <p id="chairStatus">آماده شروع</p>
        </div>
    `;
}

function startChairTest() {
    if (state.chairInterval) return;

    state.chairCount = 0;

    let remaining = 30;

    const countElement = $("#chairCount");
    const timerElement = $("#chairTimer");
    const status = $("#chairStatus");

    if (countElement) countElement.textContent = "0";

    if (status) status.textContent = "آزمون شروع شد.";

    state.chairInterval = setInterval(() => {
        remaining--;

        if (timerElement) {
            timerElement.textContent = String(remaining);
        }

        if (remaining <= 0) {
            finishChairTest();
        }
    }, 1000);
}

function addChairCount() {
    if (!state.chairInterval) return;

    state.chairCount++;

    const countElement = $("#chairCount");

    if (countElement) {
        countElement.textContent = String(state.chairCount);
    }
}

function finishChairTest() {
    if (state.chairInterval) {
        clearInterval(state.chairInterval);
        state.chairInterval = null;
    }

    const score = clamp(state.chairCount * 8);

    saveScore("physical", score);

    state.answers.physical = {
        repetitions: state.chairCount,
        durationSeconds: 30
    };

    const container = $("#testContent");

    container.innerHTML = `
        ${renderTestHeading("آزمون جسمانی تکمیل شد")}

        <div class="test-center">
            <h2>${state.chairCount}</h2>
            <p>تعداد تکرارهای ثبت‌شده</p>
            <h3>امتیاز آزمایشی: ${score} از 100</h3>
            ${button("مرحله بعد", "next")}
        </div>
    `;
}

/* =========================================================
   Lifestyle
========================================================= */

function renderLifestyle(container) {
    const questions = [
        {
            id: "sleep",
            title: "میانگین خواب شبانه شما چقدر است؟",
            options: [
                ["کمتر از 5 ساعت", 25],
                ["5 تا 6 ساعت", 50],
                ["7 تا 9 ساعت", 100],
                ["بیشتر از 9 ساعت", 70]
            ]
        },
        {
            id: "activity",
            title: "میزان فعالیت بدنی هفتگی شما چقدر است؟",
            options: [
                ["تقریباً هیچ", 20],
                ["کم", 45],
                ["متوسط", 75],
                ["منظم و کافی", 100]
            ]
        },
        {
            id: "nutrition",
            title: "وضعیت تغذیه روزانه شما چگونه است؟",
            options: [
                ["نامنظم", 25],
                ["نیازمند بهبود", 50],
                ["نسبتاً متعادل", 75],
                ["متعادل و متنوع", 100]
            ]
        },
        {
            id: "stress",
            title: "سطح استرس روزانه شما چقدر است؟",
            options: [
                ["بسیار زیاد", 20],
                ["زیاد", 40],
                ["متوسط", 70],
                ["کم", 100]
            ]
        }
    ];

    container.innerHTML = `
        ${renderTestHeading(
            "سبک زندگی",
            "نزدیک‌ترین گزینه به شرایط معمول خود را انتخاب کنید."
        )}

        <div class="lifestyle-questions">
            ${questions.map(question => `
                <div class="lifestyle-question">
                    <h3>${escapeHTML(question.title)}</h3>

                    <div class="option-grid">
                        ${question.options.map(([label, value]) => `
                            <button type="button"
                                class="option-btn"
                                data-action="lifestyle-answer"
                                data-question="${question.id}"
                                data-value="${value}">
                                ${escapeHTML(label)}
                            </button>
                        `).join("")}
                    </div>
                </div>
            `).join("")}
        </div>

        ${button("ثبت پاسخ‌ها و مشاهده نتیجه", "finish-lifestyle")}
    `;

    state.answers.lifestyle = {};
}

function answerLifestyle(question, value, element) {
    state.answers.lifestyle[question] = Number(value);

    const parent = element.closest(".lifestyle-question");

    if (parent) {
        $$(".option-btn", parent).forEach(button => {
            button.classList.remove("selected");
        });
    }

    element.classList.add("selected");
}

function finishLifestyle() {
    const answers = state.answers.lifestyle || {};
    const required = ["sleep", "activity", "nutrition", "stress"];

    const completed = required.filter(
        key => Number.isFinite(answers[key])
    );

    if (completed.length !== required.length) {
        showToast("لطفاً به همه سؤال‌ها پاسخ دهید.");
        return;
    }

    const average = completed.reduce(
        (sum, key) => sum + answers[key], 0
    ) / completed.length;

    saveScore("lifestyle", average);

    calculateResults();
}

/* =========================================================
   Results and report
========================================================= */

function calculateResults() {
    clearTimers();

    const entries = Object.entries(state.scores)
        .filter(([key, value]) =>
            Number.isFinite(value) &&
            key !== "lungs"
        );

    const completedCount = entries.length;

    const totalScore = completedCount
        ? Math.round(
            entries.reduce((sum, [, score]) => sum + score, 0) /
            completedCount
        )
        : null;

    const attentionCount = entries.filter(
        ([, score]) => score < 60
    ).length;

    const skippedCount = 7 - completedCount;

    const scoreElement = $("#finalScore");
    const scoreRing = $("#scoreRing");
    const title = $("#resultTitle");
    const description = $("#resultDescription");

    if (scoreElement) {
        scoreElement.textContent =
            totalScore === null ? "—" : String(totalScore);
    }

    if (scoreRing) {
        scoreRing.style.setProperty(
            "--score",
            totalScore === null ? 0 : totalScore
        );
    }

    if (title) {
        if (totalScore === null) {
            title.textContent = "اطلاعات کافی ثبت نشده است";
        } else if (totalScore >= 85) {
            title.textContent = "عملکرد ثبت‌شده بسیار خوب";
        } else if (totalScore >= 70) {
            title.textContent = "عملکرد ثبت‌شده خوب";
        } else if (totalScore >= 50) {
            title.textContent = "عملکرد ثبت‌شده متوسط";
        } else {
            title.textContent = "نیازمند توجه بیشتر";
        }
    }

    if (description) {
        description.textContent = totalScore === null
            ? "برای محاسبه امتیاز کلی، باید آزمون‌های بیشتری تکمیل شوند."
            : "این امتیاز میانگین آزمون‌های تکمیل‌شده است و تشخیص پزشکی یا سن زیستی معتبر محسوب نمی‌شود.";
    }

    const ageElement = $("#resultAge");

    if (ageElement) {
        ageElement.textContent = state.profile
            ? `${state.profile.age} سال`
            : "ثبت نشده";
    }

    const completedElement = $("#completedCount");
    if (completedElement) {
        completedElement.textContent = String(completedCount);
    }

    const attentionElement = $("#attentionCount");
    if (attentionElement) {
        attentionElement.textContent = String(attentionCount);
    }

    renderRecommendations(entries, skippedCount);
    renderChart(entries);

    state.completed = true;

    const resultSection = $("#resultSection");

    if (resultSection) {
        resultSection.classList.remove("hidden");
        resultSection.style.display = "";
        resultSection.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });
    }
}

function renderRecommendations(entries, skippedCount) {
    const container = $("#recommendations");
    if (!container) return;

    const lowScores = entries.filter(
        ([, score]) => score < 60
    );

    const html = lowScores.map(([id]) => {
        const item = recommendations[id];

        if (!item) return "";

        return `
            <div class="recommendation-item">
                <h3>${escapeHTML(item.title)}</h3>
                <p>${escapeHTML(item.text)}</p>
            </div>
        `;
    }).join("");

    container.innerHTML = `
        ${html}

        ${skippedCount > 0 ? `
            <div class="notice">
                تعداد ${skippedCount} آزمون تکمیل نشده است.
                آزمون‌های ردشده در محاسبه امتیاز کلی وارد نشده‌اند.
            </div>
        ` : ""}

        <div class="notice">
            نتایج این سامانه آموزشی و غیرتشخیصی هستند.
            برای بررسی سلامت بدن و عملکرد اندام‌ها باید از ارزیابی
            استاندارد پزشکی استفاده شود.
        </div>
    `;
}

function renderChart(entries) {
    const canvas = $("#healthChart");

    if (!canvas || typeof Chart === "undefined") {
        return;
    }

    if (state.chart) {
        state.chart.destroy();
        state.chart = null;
    }

    if (!entries.length) return;

    const labels = entries.map(([id]) =>
        steps.find(step => step.id === id)?.title || id
    );

    const values = entries.map(([, score]) => score);

    state.chart = new Chart(canvas, {
        type: "radar",

        data: {
            labels,

            datasets: [{
                label: "امتیاز آزمون‌ها",
                data: values,

                fill: true,
                borderWidth: 2,
                pointRadius: 4
            }]
        },

        options: {
            responsive: true,
            maintainAspectRatio: false,

            scales: {
                r: {
                    beginAtZero: true,
                    min: 0,
                    max: 100,
                    ticks: {
                        stepSize: 20
                    }
                }
            },

            plugins: {
                legend: {
                    display: true
                }
            }
        }
    });
}

/* =========================================================
   Reset
========================================================= */

function resetAssessment() {
    clearTimers();

    if (state.chart) {
        state.chart.destroy();
        state.chart = null;
    }

    Object.assign(state, {
        currentStep: 0,
        profile: null,
        answers: {},
        scores: {},

        visionIndex: 0,
        visionCorrect: 0,

        hearingIndex: 0,
        hearingResponses: [],

        memoryStage: 0,
        memoryCorrect: 0,
        memoryAnswers: [],
        memoryWords: [],

        reactionTrial: 0,
        reactionTimes: [],
        reactionCorrect: 0,
        reactionStarted: false,
        reactionWaiting: false,

        breathingStart: null,
        breathingElapsed: 0,

        chairCount: 0,
        completed: false
    });

    const resultSection = $("#resultSection");

    if (resultSection) {
        resultSection.classList.add("hidden");
        resultSection.style.display = "none";
    }

    renderStep();
    goToSection("assessment");
}

/* =========================================================
   Event delegation
========================================================= */

document.addEventListener("click", event => {
    const target = event.target.closest("[data-action]");

    if (!target) return;

    const action = target.dataset.action;
    const value = target.dataset.value;

    switch (action) {
        case "save-profile":
            saveProfile();
            break;

        case "next":
            nextStep();
            break;

        case "back":
            previousStep();
            break;

        case "skip":
            skipCurrentTest();
            break;

        case "vision-answer":
            answerVision(value);
            break;

        case "hearing-play":
            playHearingTone();
            break;

        case "hearing-stop":
            stopHearingSound();
            break;

        case "hearing-answer":
            answerHearing(value);
            break;

        case "breathing-start":
            startBreathingTimer();
            break;

        case "breathing-stop":
            finishBreathingTimer();
            break;

        case "memory-answer":
            answerMemory(value);
            break;

        case "reaction-start":
            startReactionTrial();
            break;

        case "reaction-click":
            handleReactionClick();
            break;

        case "chair-start":
            startChairTest();
            break;

        case "chair-add":
            addChairCount();
            break;

        case "chair-stop":
            finishChairTest();
            break;

        case "lifestyle-answer":
            answerLifestyle(
                target.dataset.question,
                value,
                target
            );
            break;

        case "finish-lifestyle":
            finishLifestyle();
            break;
    }
});

/* =========================================================
   Main buttons
========================================================= */

$("#startBtn")?.addEventListener("click", () => {
    state.currentStep = 0;
    renderStep();
    goToSection("assessment");
});

$("#learnBtn")?.addEventListener("click", () => {
    goToSection("features");
});

$("#printBtn")?.addEventListener("click", () => {
    window.print();
});

$("#restartBtn")?.addEventListener("click", resetAssessment);

/* =========================================================
   Initialization
========================================================= */

document.addEventListener("DOMContentLoaded", () => {
    const resultSection = $("#resultSection");

    if (resultSection) {
        resultSection.classList.add("hidden");
    }

    updateProgress();
});
