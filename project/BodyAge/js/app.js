"use strict";

/* =========================================================
   VITALAGE - Application
   ========================================================= */

const $ = (selector) => document.querySelector(selector);

const state = {
  profile: {
    name: "کاربر",
    age: null,
    height: null,
    weight: null
  },

  scores: {},
  details: {},

  hearing: {
    frequencies: [250, 500, 1000, 2000, 4000, 6000, 8000],
    index: 0,
    answers: {},
    audioContext: null,
    oscillator: null,
    gainNode: null
  },

  reaction: {
    running: false,
    round: 0,
    totalRounds: 5,
    times: [],
    timeout: null,
    startTime: 0,
    targetNumber: null,
    phase: "idle"
  },

  breathing: {
    running: false,
    startTime: 0,
    interval: null
  },

  memory: {
    running: false,
    stage: 0,
    totalStages: 3,
    words: [],
    recalled: new Set(),
    timer: null,
    secondsLeft: 0,
    stageResults: []
  }
};

const MEMORY_SETS = [
  ["سیب", "پنجره", "دریا", "کتاب", "چراغ", "باران", "کلید", "کوه"],
  ["آینه", "پرنده", "مداد", "باغ", "قطار", "ماه", "لیوان", "درخت"],
  ["ساعت", "دریاچه", "صندلی", "گل", "ابر", "خیابان", "قاشق", "ستاره"]
];

/* =========================================================
   Helpers
   ========================================================= */

function clamp(value, min = 0, max = 100) {
  return Math.max(min, Math.min(max, value));
}

function saveScore(id, score) {
  if (score === null || score === undefined) {
    delete state.scores[id];
    return;
  }

  if (!Number.isFinite(score)) return;

  state.scores[id] = clamp(Math.round(score));
  updateReport();
}

function showResult(selector, message) {
  const element = $(selector);
  if (!element) return;

  element.textContent = message;
  element.classList.add("visible");
}

function hideResult(selector) {
  const element = $(selector);
  if (!element) return;

  element.textContent = "";
  element.classList.remove("visible");
}

function formatTime(milliseconds) {
  return `${(milliseconds / 1000).toFixed(3)} ثانیه`;
}

function shuffle(array) {
  const result = [...array];

  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }

  return result;
}

/* =========================================================
   Profile
   ========================================================= */

$("#saveProfile").addEventListener("click", () => {
  const name = $("#userName").value.trim();
  const age = Number($("#userAge").value);
  const height = Number($("#userHeight").value);
  const weight = Number($("#userWeight").value);

  if (!Number.isInteger(age) || age < 10 || age > 110) {
    $("#profileMessage").textContent = "سن باید بین ۱۰ تا ۱۱۰ سال باشد.";
    return;
  }

  if (!Number.isFinite(height) || height < 100 || height > 230) {
    $("#profileMessage").textContent = "قد واردشده معتبر نیست.";
    return;
  }

  if (!Number.isFinite(weight) || weight < 20 || weight > 300) {
    $("#profileMessage").textContent = "وزن واردشده معتبر نیست.";
    return;
  }

  state.profile = {
    name: name || "کاربر",
    age,
    height,
    weight
  };

  $("#profileMessage").textContent = "اطلاعات با موفقیت ثبت شد.";

  updateReport();
});

/* =========================================================
   1. Hearing Test
   ========================================================= */

function currentFrequency() {
  return state.hearing.frequencies[state.hearing.index];
}

function updateFrequencyDisplay() {
  $("#frequencyValue").textContent = currentFrequency();
}

function stopHearingTone() {
  const hearing = state.hearing;

  if (hearing.oscillator) {
    try {
      hearing.oscillator.stop();
    } catch (error) {
      // Oscillator may already be stopped.
    }

    hearing.oscillator.disconnect();
    hearing.oscillator = null;
  }

  if (hearing.gainNode) {
    hearing.gainNode.disconnect();
    hearing.gainNode = null;
  }
}

async function playHearingTone() {
  const hearing = state.hearing;

  try {
    stopHearingTone();

    const AudioContextClass =
      window.AudioContext || window.webkitAudioContext;

    if (!AudioContextClass) {
      $("#hearingStatus").textContent =
        "مرورگر شما از پخش صدای آزمایشی پشتیبانی نمی‌کند.";
      return;
    }

    if (!hearing.audioContext) {
      hearing.audioContext = new AudioContextClass();
    }

    if (hearing.audioContext.state === "suspended") {
      await hearing.audioContext.resume();
    }

    const oscillator = hearing.audioContext.createOscillator();
    const gainNode = hearing.audioContext.createGain();

    const frequency = currentFrequency();
    const volume = Number($("#volumeRange").value) / 100;

    oscillator.type = "sine";
    oscillator.frequency.value = frequency;

    gainNode.gain.setValueAtTime(0, hearing.audioContext.currentTime);
    gainNode.gain.linearRampToValueAtTime(
      volume * 0.15,
      hearing.audioContext.currentTime + 0.08
    );

    oscillator.connect(gainNode);
    gainNode.connect(hearing.audioContext.destination);

    oscillator.start();

    hearing.oscillator = oscillator;
    hearing.gainNode = gainNode;

    $("#hearingStatus").textContent =
      `صدای ${frequency} هرتز در حال پخش است.`;

  } catch (error) {
    console.error("Hearing audio error:", error);

    $("#hearingStatus").textContent =
      "پخش صدا ناموفق بود. دوباره تلاش کنید.";
  }
}

$("#playTone").addEventListener("click", playHearingTone);

$("#stopTone").addEventListener("click", () => {
  stopHearingTone();

  $("#hearingStatus").textContent = "پخش صدا متوقف شد.";
});

function recordHearingAnswer(heard) {
  state.hearing.answers[currentFrequency()] = heard;

  const answerText = heard
    ? "پاسخ شما ثبت شد: صدا را شنیدید."
    : "پاسخ شما ثبت شد: صدا را نشنیدید.";

  $("#hearingStatus").textContent = answerText;

  stopHearingTone();

  const completed = Object.keys(state.hearing.answers).length;

  $("#hearingStatus").textContent +=
    ` (${completed} از ${state.hearing.frequencies.length} فرکانس)`;
}

$("#heardYes").addEventListener("click", () => {
  recordHearingAnswer(true);
});

$("#heardNo").addEventListener("click", () => {
  recordHearingAnswer(false);
});

$("#nextFrequency").addEventListener("click", () => {
  const hearing = state.hearing;

  if (hearing.answers[currentFrequency()] === undefined) {
    $("#hearingStatus").textContent =
      "ابتدا مشخص کنید که صدای آزمایشی را شنیدید یا خیر.";
    return;
  }

  stopHearingTone();

  if (hearing.index < hearing.frequencies.length - 1) {
    hearing.index++;
    updateFrequencyDisplay();

    $("#hearingStatus").textContent =
      "برای بررسی فرکانس جدید، روی پخش صدا بزنید.";

    return;
  }

  finishHearingTest();
});

function finishHearingTest() {
  const answers = Object.values(state.hearing.answers);

  const heardCount = answers.filter(Boolean).length;
  const percentage = Math.round(
    (heardCount / state.hearing.frequencies.length) * 100
  );

  saveScore("hearing", percentage);

  state.details.hearing =
    `${heardCount} از ${state.hearing.frequencies.length} فرکانس ثبت‌شده`;

  showResult(
    "#hearingResult",
    `آزمون تمام شد. ${heardCount} فرکانس از ${state.hearing.frequencies.length} فرکانس گزارش شد.`
  );

  $("#hearingStatus").textContent =
    "آزمون شنوایی به پایان رسید.";

  $("#nextFrequency").disabled = true;
  $("#playTone").disabled = true;
}

/* =========================================================
   2. Reaction Test
   ========================================================= */

function resetReactionDisplay() {
  $("#reactionDisplay").className = "reaction-display";
  $("#reactionNumber").textContent = "آماده‌اید؟";
  $("#reactionHint").textContent =
    "پس از نمایش عدد هدف، سریع دکمه را بزنید.";
}

function updateReactionRound() {
  $("#reactionRound").textContent =
    `${state.reaction.round} / ${state.reaction.totalRounds}`;
}

function startReactionTest() {
  const reaction = state.reaction;

  clearTimeout(reaction.timeout);

  reaction.running = true;
  reaction.round = 0;
  reaction.times = [];
  reaction.phase = "idle";

  hideResult("#reactionResult");
  resetReactionDisplay();

  $("#startReaction").disabled = true;
  $("#reactionHit").disabled = true;

  $("#reactionStatus").textContent =
    "آماده باشید. عدد هدف به‌صورت تصادفی ظاهر می‌شود.";

  updateReactionRound();

  nextReactionRound();
}

function nextReactionRound() {
  const reaction = state.reaction;

  if (!reaction.running) return;

  if (reaction.round >= reaction.totalRounds) {
    finishReactionTest();
    return;
  }

  reaction.round++;
  reaction.phase = "waiting";

  updateReactionRound();

  const randomDelay = 1500 + Math.random() * 3500;
  const randomTarget = Math.floor(Math.random() * 90) + 10;

  reaction.targetNumber = randomTarget;

  $("#reactionDisplay").className = "reaction-display waiting";
  $("#reactionNumber").textContent = "منتظر بمانید...";
  $("#reactionHint").textContent =
    "هنوز دکمه را نزنید.";

  $("#reactionHit").disabled = true;

  reaction.timeout = setTimeout(() => {
    if (!reaction.running) return;

    reaction.phase = "go";
    reaction.startTime = performance.now();

    $("#reactionDisplay").className = "reaction-display go";
    $("#reactionNumber").textContent = randomTarget;
    $("#reactionHint").textContent =
      "اکنون دکمه را بزنید!";

    $("#reactionHit").disabled = false;

    $("#reactionStatus").textContent =
      `عدد هدف ${randomTarget} نمایش داده شد.`;

  }, randomDelay);
}

function reactionClicked() {
  const reaction = state.reaction;

  if (!reaction.running) return;

  if (reaction.phase === "waiting") {
    clearTimeout(reaction.timeout);

    reaction.running = false;
    reaction.phase = "idle";

    $("#reactionDisplay").className =
      "reaction-display too-soon";

    $("#reactionNumber").textContent = "زود بود!";
    $("#reactionHint").textContent =
      "قبل از نمایش عدد دکمه را زدید.";

    $("#reactionHit").disabled = true;
    $("#startReaction").disabled = false;

    $("#reactionStatus").textContent =
      "این نوبت نامعتبر شد. آزمون را دوباره شروع کنید.";

    return;
  }

  if (reaction.phase !== "go") return;

  const elapsed = performance.now() - reaction.startTime;

  reaction.times.push(elapsed);
  reaction.phase = "answered";

  $("#reactionHit").disabled = true;

  $("#reactionNumber").textContent =
    `${Math.round(elapsed)} ms`;

  $("#reactionHint").textContent =
    "زمان واکنش ثبت شد.";

  $("#reactionStatus").textContent =
    `زمان واکنش: ${formatTime(elapsed)}`;

  const delay = 900;

  reaction.timeout = setTimeout(() => {
    nextReactionRound();
  }, delay);
}

function finishReactionTest() {
  const reaction = state.reaction;

  reaction.running = false;
  reaction.phase = "finished";

  $("#reactionHit").disabled = true;
  $("#startReaction").disabled = false;

  if (reaction.times.length === 0) {
    $("#reactionStatus").textContent =
      "هیچ زمان معتبری ثبت نشد.";
    return;
  }

  const sorted = [...reaction.times].sort((a, b) => a - b);

  const average =
    sorted.reduce((sum, value) => sum + value, 0) /
    sorted.length;

  const median =
    sorted.length % 2 === 0
      ? (sorted[sorted.length / 2 - 1] +
          sorted[sorted.length / 2]) / 2
      : sorted[Math.floor(sorted.length / 2)];

  /*
    این امتیاز فقط یک شاخص داخلی و غیرتشخیصی است.
    مبنای علمی برای تبدیل زمان واکنش به سن زیستی نیست.
  */

  const score = clamp(
    100 - ((average - 180) / 7)
  );

  saveScore("reaction", score);

  state.details.reaction =
    `میانگین ${Math.round(average)} میلی‌ثانیه، میانه ${Math.round(median)} میلی‌ثانیه`;

  showResult(
    "#reactionResult",
    `میانگین واکنش: ${Math.round(average)} میلی‌ثانیه | میانه: ${Math.round(median)} میلی‌ثانیه`
  );

  $("#reactionStatus").textContent =
    "آزمون واکنش به پایان رسید.";

  $("#reactionNumber").textContent =
    `${Math.round(average)} ms`;

  $("#reactionHint").textContent =
    "میانگین زمان واکنش شما";

  updateReactionRound();
}

$("#startReaction").addEventListener("click", startReactionTest);
$("#reactionHit").addEventListener("click", reactionClicked);

/* =========================================================
   3. Breathing Test
   ========================================================= */

function formatClock(milliseconds) {
  const totalSeconds = Math.floor(milliseconds / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;

  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

function startBreathingTest() {
  const breathing = state.breathing;

  if (breathing.running) return;

  breathing.running = true;
  breathing.startTime = performance.now();

  hideResult("#breathingResult");

  $("#startBreathing").disabled = true;
  $("#stopBreathing").disabled = false;

  $("#breathingCircle").classList.add("active");

  $("#breathingLabel").textContent =
    "زمان در حال ثبت است";

  $("#breathingStatus").textContent =
    "در صورت هرگونه ناراحتی فوراً توقف را بزنید.";

  breathing.interval = setInterval(() => {
    if (!breathing.running) return;

    const elapsed = performance.now() - breathing.startTime;

    $("#breathingTimer").textContent =
      formatClock(elapsed);

  }, 100);
}

function stopBreathingTest() {
  const breathing = state.breathing;

  if (!breathing.running) return;

  const elapsed = performance.now() - breathing.startTime;

  breathing.running = false;

  clearInterval(breathing.interval);
  breathing.interval = null;

  $("#startBreathing").disabled = false;
  $("#stopBreathing").disabled = true;

  $("#breathingCircle").classList.remove("active");

  $("#breathingLabel").textContent =
    "آزمون متوقف شد";

  $("#breathingTimer").textContent =
    formatClock(elapsed);

  const seconds = elapsed / 1000;

  /*
    زمان تنفس به‌عنوان داده خام ذخیره می‌شود.
    عمداً به امتیاز سلامت یا سن زیستی تبدیل نمی‌شود.
  */

  state.details.breathing =
    `${seconds.toFixed(1)} ثانیه`;

  saveScore("breathing", null);

  showResult(
    "#breathingResult",
    `مدت ثبت‌شده: ${seconds.toFixed(1)} ثانیه`
  );

  $("#breathingStatus").textContent =
    "زمان ثبت شد. این عدد به‌تنهایی معیار سلامت ریه نیست.";

  updateReport();
}

$("#startBreathing").addEventListener("click", startBreathingTest);
$("#stopBreathing").addEventListener("click", stopBreathingTest);

/* =========================================================
   4. Memory Test
   ========================================================= */

function startMemoryTest() {
  const memory = state.memory;

  clearInterval(memory.timer);

  memory.running = true;
  memory.stage = 0;
  memory.stageResults = [];

  hideResult("#memoryResult");

  $("#startMemory").classList.add("hidden");
  $("#submitMemory").classList.add("hidden");
  $("#memoryAnswerArea").classList.add("hidden");

  runMemoryStage();
}

function runMemoryStage() {
  const memory = state.memory;

  if (!memory.running) return;

  if (memory.stage >= memory.totalStages) {
    finishMemoryTest();
    return;
  }

  const words = MEMORY_SETS[memory.stage];

  memory.words = [...words];
  memory.recalled = new Set();

  memory.secondsLeft = 12;

  $("#memoryStage").textContent =
    `مرحله ${memory.stage + 1} از ${memory.totalStages}`;

  $("#memoryTimer").textContent =
    `${memory.secondsLeft} ثانیه`;

  $("#memoryInstruction").textContent =
    "واژه‌ها را با دقت به خاطر بسپارید.";

  $("#memoryWords").innerHTML = "";

  words.forEach((word) => {
    const item = document.createElement("span");

    item.className = "memory-word";
    item.textContent = word;

    $("#memoryWords").appendChild(item);
  });

  $("#memoryAnswerArea").classList.add("hidden");
  $("#submitMemory").classList.add("hidden");

  clearInterval(memory.timer);

  memory.timer = setInterval(() => {
    memory.secondsLeft--;

    $("#memoryTimer").textContent =
      `${memory.secondsLeft} ثانیه`;

    if (memory.secondsLeft <= 0) {
      clearInterval(memory.timer);
      beginMemoryRecall();
    }

  }, 1000);
}

function beginMemoryRecall() {
  const memory = state.memory;

  $("#memoryWords").innerHTML = "";

  $("#memoryInstruction").textContent =
    "اکنون واژه‌هایی را که به خاطر دارید وارد کنید.";

  $("#memoryTimer").textContent =
    "یادآوری";

  $("#memoryAnswerArea").classList.remove("hidden");
  $("#submitMemory").classList.remove("hidden");

  $("#memoryInput").value = "";
  $("#memoryInput").focus();

  $("#memoryStatus").textContent =
    "پاسخ‌ها را با فاصله یا ویرگول از هم جدا کنید.";
}

function normalizePersianText(text) {
  return text
    .replace(/[يى]/g, "ی")
    .replace(/ك/g, "ک")
    .replace(/[ًٌٍَُِّْـ]/g, "")
    .trim()
    .toLowerCase();
}

function submitMemoryStage() {
  const memory = state.memory;

  if (!memory.running) return;

  const input = normalizePersianText($("#memoryInput").value);

  const userWords = input
    .split(/[\s،,؛;]+/)
    .filter(Boolean);

  const correctWords = memory.words.map(normalizePersianText);

  const uniqueAnswers = [...new Set(userWords)];

  const correctCount = uniqueAnswers.filter(word =>
    correctWords.includes(word)
  ).length;

  const incorrectCount = uniqueAnswers.filter(word =>
    !correctWords.includes(word)
  ).length;

  memory.stageResults.push({
    correct: correctCount,
    incorrect: incorrectCount,
    total: memory.words.length
  });

  memory.stage++;

  $("#memoryStatus").textContent =
    `${correctCount} واژه صحیح و ${incorrectCount} واژه نامرتبط ثبت شد.`;

  $("#memoryInput").value = "";

  $("#memoryAnswerArea").classList.add("hidden");
  $("#submitMemory").classList.add("hidden");

  setTimeout(() => {
    runMemoryStage();
  }, 1000);
}

function finishMemoryTest() {
  const memory = state.memory;

  memory.running = false;

  const totalCorrect = memory.stageResults.reduce(
    (sum, result) => sum + result.correct,
    0
  );

  const totalWords = memory.stageResults.reduce(
    (sum, result) => sum + result.total,
    0
  );

  const totalIncorrect = memory.stageResults.reduce(
    (sum, result) => sum + result.incorrect,
    0
  );

  const score = Math.round(
    (totalCorrect / totalWords) * 100
  );

  saveScore("memory", score);

  state.details.memory =
    `${totalCorrect} از ${totalWords} واژه صحیح`;

  $("#memoryInstruction").textContent =
    "آزمون حافظه به پایان رسید.";

  $("#memoryTimer").textContent =
    "پایان";

  $("#memoryWords").innerHTML = "";

  $("#memoryAnswerArea").classList.add("hidden");
  $("#submitMemory").classList.add("hidden");
  $("#startMemory").classList.remove("hidden");

  $("#memoryStatus").textContent =
    "هر سه مرحله آزمون تکمیل شدند.";

  showResult(
    "#memoryResult",
    `پاسخ صحیح: ${totalCorrect} از ${totalWords} واژه | پاسخ نامرتبط: ${totalIncorrect} | امتیاز این آزمون: ${score} از ۱۰۰`
  );
}

$("#startMemory").addEventListener("click", startMemoryTest);
$("#submitMemory").addEventListener("click", submitMemoryStage);

/* =========================================================
   5. Lifestyle Assessment
   ========================================================= */

$("#saveLifestyle").addEventListener("click", () => {
  const sleep = Number($("#sleepHours").value);
  const activity = Number($("#activityLevel").value);
  const water = Number($("#waterLevel").value);

  if (!sleep || !activity || !water) {
    showResult(
      "#lifestyleResult",
      "لطفاً به تمام پرسش‌ها پاسخ دهید."
    );
    return;
  }

  const score = Math.round(
    ((sleep + activity + water) / 9) * 100
  );

  saveScore("lifestyle", score);

  state.details.lifestyle =
    `امتیاز پرسش‌نامه: ${score} از ۱۰۰`;

  showResult(
    "#lifestyleResult",
    `پاسخ‌ها ثبت شدند. امتیاز پرسش‌نامه: ${score} از ۱۰۰`
  );
});

/* =========================================================
   Report
   ========================================================= */

const TEST_NAMES = {
  hearing: "آزمون شنوایی",
  reaction: "سرعت واکنش",
  memory: "حافظه",
  breathing: "ثبت زمان تنفس",
  lifestyle: "سبک زندگی"
};

function updateReport() {
  $("#reportName").textContent =
    state.profile.name || "کاربر";

  $("#resultAge").textContent =
    state.profile.age
      ? `${state.profile.age} سال`
      : "--";

  const scores = Object.values(state.scores);

  const completed = Object.keys(state.scores).length +
    (state.details.breathing ? 1 : 0);

  $("#completedTests").textContent = completed;

  if (scores.length > 0) {
    const average = Math.round(
      scores.reduce((sum, value) => sum + value, 0) /
      scores.length
    );

    $("#overallScore").textContent =
      `${average} / 100`;

    $("#reportStatus").textContent =
      completed >= 4 ? "در حال تکمیل" : "ناقص";
  } else {
    $("#overallScore").textContent = "--";
    $("#reportStatus").textContent =
      completed ? "در حال تکمیل" : "در انتظار";
  }

  renderResults();
}

function renderResults() {
  const list = $("#resultsList");
  list.innerHTML = "";

  const keys = new Set([
    ...Object.keys(state.scores),
    ...Object.keys(state.details)
  ]);

  if (keys.size === 0) {
    list.textContent = "هنوز آزمونی ثبت نشده است.";
    return;
  }

  keys.forEach((key) => {
    const row = document.createElement("div");
    row.className = "result-row";

    const name = document.createElement("span");
    name.textContent = TEST_NAMES[key] || key;

    const value = document.createElement("strong");

    if (state.scores[key] !== undefined) {
      value.textContent = `${state.scores[key]} از ۱۰۰`;
    } else {
      value.textContent = state.details[key] || "ثبت شده";
    }

    row.append(name, value);
    list.appendChild(row);
  });
}

/* =========================================================
   Print
   ========================================================= */

$("#printReport").addEventListener("click", () => {
  updateReport();
  window.print();
});

/* =========================================================
   Reset
   ========================================================= */

function resetHearing() {
  stopHearingTone();

  state.hearing.index = 0;
  state.hearing.answers = {};

  $("#playTone").disabled = false;
  $("#nextFrequency").disabled = false;

  updateFrequencyDisplay();

  $("#hearingStatus").textContent =
    "برای شروع، روی پخش صدا بزنید.";

  hideResult("#hearingResult");
}

function resetReaction() {
  clearTimeout(state.reaction.timeout);

  state.reaction.running = false;
  state.reaction.round = 0;
  state.reaction.times = [];
  state.reaction.phase = "idle";

  $("#startReaction").disabled = false;
  $("#reactionHit").disabled = true;

  updateReactionRound();
  resetReactionDisplay();

  $("#reactionStatus").textContent =
    "ابتدا آزمون را شروع کنید.";

  hideResult("#reactionResult");
}

function resetBreathing() {
  if (state.breathing.interval) {
    clearInterval(state.breathing.interval);
  }

  state.breathing.running = false;
  state.breathing.interval = null;

  $("#startBreathing").disabled = false;
  $("#stopBreathing").disabled = true;

  $("#breathingCircle").classList.remove("active");
  $("#breathingTimer").textContent = "00:00";
  $("#breathingLabel").textContent = "آماده شروع";

  $("#breathingStatus").textContent =
    "با شروع آزمون، زمان ثبت می‌شود.";

  hideResult("#breathingResult");
}

function resetMemory() {
  clearInterval(state.memory.timer);

  state.memory.running = false;
  state.memory.stage = 0;
  state.memory.stageResults = [];

  $("#memoryStage").textContent = "مرحله ۱ از ۳";
  $("#memoryTimer").textContent = "--";
  $("#memoryInstruction").textContent =
    "برای شروع آزمون آماده شوید.";

  $("#memoryWords").innerHTML = "";
  $("#memoryInput").value = "";

  $("#memoryAnswerArea").classList.add("hidden");
  $("#submitMemory").classList.add("hidden");
  $("#startMemory").classList.remove("hidden");

  $("#memoryStatus").textContent =
    "در این آزمون سه مرحله یادآوری انجام می‌شود.";

  hideResult("#memoryResult");
}

$("#resetAll").addEventListener("click", () => {
  const confirmed = window.confirm(
    "تمام نتایج آزمون‌ها پاک شوند و ارزیابی از ابتدا شروع شود؟"
  );

  if (!confirmed) return;

  resetHearing();
  resetReaction();
  resetBreathing();
  resetMemory();

  state.scores = {};
  state.details = {};

  $("#sleepHours").value = "";
  $("#activityLevel").value = "";
  $("#waterLevel").value = "";

  hideResult("#lifestyleResult");

  updateReport();

  $("#assessment").scrollIntoView({
    behavior: "smooth"
  });
});

/* =========================================================
   Initial Setup
   ========================================================= */

function initializeApp() {
  updateFrequencyDisplay();
  updateReactionRound();
  updateReport();

  $("#stopBreathing").disabled = true;
  $("#reactionHit").disabled = true;

  console.log("VitalAge initialized successfully.");
}

initializeApp();
