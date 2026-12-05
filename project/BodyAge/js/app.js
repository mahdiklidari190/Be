
"use strict";

/* =========================
   VitalAge - Application
========================= */

const $ = (selector) => document.querySelector(selector);

const state = {
  profile: null,
  scores: {},
  raw: {},
  hearing: {
    round: 0,
    total: 5,
    correct: 0,
    audioContext: null,
    oscillator: null,
    gain: null,
    answered: false
  },
  vision: {
    round: 0,
    total: 8,
    correct: 0,
    answer: null
  },
  reaction: {
    round: 0,
    total: 5,
    times: [],
    startedAt: 0,
    timeout: null,
    waiting: false,
    active: false
  },
  memory: {
    stage: 0,
    totalStages: 3,
    words: [],
    allWords: [],
    score: 0,
    timer: null
  },
  breathing: {
    startedAt: 0,
    interval: null,
    running: false
  },
  chart: null
};

const memorySets = [
  ["سیب", "کتاب", "دریا", "پنجره", "باران", "چراغ", "مداد", "کوه"],
  ["آینه", "پرنده", "مدرسه", "لیوان", "جنگل", "کلید", "ابر", "ساعت"],
  ["قلم", "خیابان", "گل", "دستگاه", "خورشید", "صندلی", "رودخانه", "کفش"]
];

const visionDirections = [
  { symbol: "↑", value: "up" },
  { symbol: "→", value: "right" },
  { symbol: "↓", value: "down" },
  { symbol: "←", value: "left" }
];

function showMessage(selector, message, type = "normal") {
  const element = $(selector);
  if (!element) return;

  element.textContent = message;
  element.style.color =
    type === "error" ? "#d9534f" :
    type === "success" ? "#079887" : "";
}

function saveScore(id, score) {
  if (score === null || score === undefined) {
    delete state.scores[id];
    return;
  }

  if (!Number.isFinite(score)) return;

  state.scores[id] = Math.max(0, Math.min(100, Math.round(score)));
}

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function shuffle(items) {
  const result = [...items];

  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }

  return result;
}

function normalizeText(text) {
  return text
    .trim()
    .replace(/[،,؛;]+/g, " ")
    .replace(/\s+/g, " ")
    .replace(/ي/g, "ی")
    .replace(/ك/g, "ک")
    .toLowerCase();
}

/* =========================
   Profile
========================= */

$("#saveProfile").addEventListener("click", () => {
  const name = $("#fullName").value.trim();
  const age = Number($("#age").value);
  const height = Number($("#height").value);
  const weight = Number($("#weight").value);
  const gender = $("#gender").value;

  if (!Number.isFinite(age) || age < 10 || age > 100) {
    showMessage("#profileMessage", "سن باید بین ۱۰ تا ۱۰۰ سال باشد.", "error");
    return;
  }

  if (!Number.isFinite(height) || height < 100 || height > 230) {
    showMessage("#profileMessage", "قد واردشده معتبر نیست.", "error");
    return;
  }

  if (!Number.isFinite(weight) || weight < 25 || weight > 300) {
    showMessage("#profileMessage", "وزن واردشده معتبر نیست.", "error");
    return;
  }

  if (!gender) {
    showMessage("#profileMessage", "لطفاً گزینه جنسیت را انتخاب کنید.", "error");
    return;
  }

  state.profile = {
    name: name || "کاربر",
    age,
    height,
    weight,
    gender,
    bmi: weight / ((height / 100) ** 2)
  };

  showMessage("#profileMessage", "اطلاعات با موفقیت ثبت شد.", "success");
});

/* =========================
   Vision Test
========================= */

function nextVisionRound() {
  const target = visionDirections[randomInt(0, visionDirections.length - 1)];

  state.vision.answer = target.value;
  $("#visionTarget").textContent = target.symbol;
  $("#visionStatus").textContent =
    `مرحله ${state.vision.round + 1} از ${state.vision.total}`;
}

$("#startVision").addEventListener("click", () => {
  state.vision.round = 0;
  state.vision.correct = 0;
  state.vision.answer = null;

  $("#startVision").disabled = true;
  nextVisionRound();
});

$("#visionChoices").addEventListener("click", (event) => {
  const button = event.target.closest("button[data-direction]");
  if (!button || state.vision.answer === null) return;

  if (button.dataset.direction === state.vision.answer) {
    state.vision.correct++;
  }

  state.vision.round++;

  if (state.vision.round >= state.vision.total) {
    const score = (state.vision.correct / state.vision.total) * 100;

    saveScore("vision", score);
    state.raw.vision = {
      correct: state.vision.correct,
      total: state.vision.total
    };

    $("#visionTarget").textContent = "✓";
    $("#visionStatus").textContent =
      `پایان آزمون: ${state.vision.correct} پاسخ درست از ${state.vision.total}`;
    $("#startVision").disabled = false;
    state.vision.answer = null;
    return;
  }

  nextVisionRound();
});

/* =========================
   Hearing Test
   Note: This is not a calibrated
   audiometry test.
========================= */

function stopTone() {
  try {
    if (state.hearing.oscillator) {
      state.hearing.oscillator.stop();
      state.hearing.oscillator.disconnect();
    }

    if (state.hearing.gain) {
      state.hearing.gain.disconnect();
    }
  } catch (error) {
    // The tone may already have stopped.
  }

  state.hearing.oscillator = null;
  state.hearing.gain = null;
}

function playTone() {
  stopTone();

  const AudioContextClass =
    window.AudioContext || window.webkitAudioContext;

  if (!AudioContextClass) {
    showMessage("#hearingStatus", "مرورگر شما از پخش صدای آزمایشی پشتیبانی نمی‌کند.", "error");
    return;
  }

  if (!state.hearing.audioContext) {
    state.hearing.audioContext = new AudioContextClass();
  }

  const context = state.hearing.audioContext;

  if (context.state === "suspended") {
    context.resume();
  }

  const oscillator = context.createOscillator();
  const gain = context.createGain();

  oscillator.type = "sine";
  oscillator.frequency.value = 1000;

  gain.gain.setValueAtTime(0.0001, context.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.12, context.currentTime + 0.05);
  gain.gain.setValueAtTime(0.12, context.currentTime + 0.7);
  gain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + 0.85);

  oscillator.connect(gain);
  gain.connect(context.destination);

  oscillator.start();
  oscillator.stop(context.currentTime + 0.9);

  state.hearing.oscillator = oscillator;
  state.hearing.gain = gain;

  oscillator.onended = () => {
    stopTone();
  };
}

function startHearingTest() {
  state.hearing.round = 0;
  state.hearing.correct = 0;
  state.hearing.answered = false;

  showMessage(
    "#hearingStatus",
    "صدای آزمایشی را پخش کنید و سپس پاسخ دهید."
  );
}

function answerHearing(heard) {
  if (state.hearing.answered) return;

  state.hearing.answered = true;

  // A positive response is recorded as self-report only.
  if (heard) {
    state.hearing.correct++;
  }

  state.hearing.round++;

  if (state.hearing.round >= state.hearing.total) {
    const score = (state.hearing.correct / state.hearing.total) * 100;

    saveScore("hearing", score);
    state.raw.hearing = {
      heard: state.hearing.correct,
      total: state.hearing.total
    };

    showMessage(
      "#hearingStatus",
      `ثبت شد: ${state.hearing.correct} پاسخ «شنیدم» از ${state.hearing.total} مرحله. این آزمون شنوایی‌سنجی پزشکی نیست.`,
      "success"
    );

    $("#playTone").disabled = true;
    return;
  }

  showMessage(
    "#hearingStatus",
    `مرحله ${state.hearing.round} از ${state.hearing.total} ثبت شد. صدای بعدی را پخش کنید.`
  );
  $("#playTone").disabled = false;
}

$("#playTone").addEventListener("click", () => {
  if (state.hearing.round === 0 && !state.hearing.answered) {
    startHearingTest();
  }

  if (state.hearing.answered) {
    state.hearing.answered = false;
  }

  playTone();
  $("#playTone").disabled = true;
});

$("#stopTone").addEventListener("click", () => {
  stopTone();
  $("#playTone").disabled = false;
  showMessage("#hearingStatus", "پخش صدا متوقف شد.");
});

$("#heardYes").addEventListener("click", () => answerHearing(true));
$("#heardNo").addEventListener("click", () => answerHearing(false));

/* =========================
   Reaction Test
========================= */

function resetReactionTarget() {
  const target = $("#reactionTarget");

  target.classList.remove("active");
  target.textContent = "منتظر بمانید...";
  state.reaction.waiting = true;
  state.reaction.active = false;

  const delay = randomInt(1500, 4000);

  state.reaction.timeout = setTimeout(() => {
    if (!state.reaction.waiting) return;

    target.classList.add("active");
    target.textContent = "اکنون کلیک کنید!";
    state.reaction.startedAt = performance.now();
    state.reaction.waiting = false;
    state.reaction.active = true;
  }, delay);
}

function finishReactionTest() {
  const times = state.reaction.times;
  const average = times.reduce((sum, value) => sum + value, 0) / times.length;

  // An indicative score, not a clinical reference.
  const score = Math.max(0, Math.min(100, 100 - ((average - 180) / 5)));

  saveScore("reaction", score);
  state.raw.reaction = {
    times: [...times],
    average: Math.round(average)
  };

  $("#reactionTarget").classList.remove("active");
  $("#reactionTarget").textContent = `${Math.round(average)} میلی‌ثانیه`;
  $("#reactionStatus").textContent =
    `پایان آزمون؛ میانگین زمان واکنش: ${Math.round(average)} میلی‌ثانیه`;
  $("#startReaction").disabled = false;
}

$("#startReaction").addEventListener("click", () => {
  clearTimeout(state.reaction.timeout);

  state.reaction.round = 0;
  state.reaction.times = [];
  state.reaction.waiting = false;
  state.reaction.active = false;

  $("#startReaction").disabled = true;
  $("#reactionStatus").textContent = "به محض ظاهر شدن هدف کلیک کنید.";

  resetReactionTarget();
});

$("#reactionTarget").addEventListener("click", () => {
  if (!state.reaction.active) {
    if (state.reaction.waiting) {
      clearTimeout(state.reaction.timeout);
      state.reaction.waiting = false;
      $("#reactionTarget").textContent = "زود کلیک کردی!";
      $("#reactionStatus").textContent = "این مرحله از دست رفت. آزمون را دوباره شروع کنید.";
      $("#startReaction").disabled = false;
    }
    return;
  }

  const elapsed = performance.now() - state.reaction.startedAt;

  state.reaction.times.push(elapsed);
  state.reaction.round++;
  state.reaction.active = false;

  if (state.reaction.round >= state.reaction.total) {
    finishReactionTest();
    return;
  }

  $("#reactionStatus").textContent =
    `مرحله ${state.reaction.round} ثبت شد؛ مرحله بعدی آماده می‌شود.`;

  resetReactionTarget();
});

/* =========================
   Breathing Stopwatch
   Not a breath-holding challenge.
========================= */

function formatTime(milliseconds) {
  const seconds = Math.floor(milliseconds / 1000);
  const minutes = Math.floor(seconds / 60);
  const remaining = seconds % 60;

  return `${String(minutes).padStart(2, "0")}:${String(remaining).padStart(2, "0")}`;
}

function stopBreathingTimer() {
  if (!state.breathing.running) return;

  clearInterval(state.breathing.interval);

  const elapsed = performance.now() - state.breathing.startedAt;

  state.breathing.running = false;
  state.raw.breathingMilliseconds = Math.round(elapsed);

  $("#breathTimer").textContent = formatTime(elapsed);
  $("#startBreath").disabled = false;

  showMessage(
    "#breathStatus",
    `زمان ثبت‌شده: ${formatTime(elapsed)}. این مقدار به‌تنهایی معیار سلامت ریه نیست.`,
    "success"
  );
}

$("#startBreath").addEventListener("click", () => {
  if (state.breathing.running) return;

  state.breathing.startedAt = performance.now();
  state.breathing.running = true;

  $("#startBreath").disabled = true;

  showMessage(
    "#breathStatus",
    "زمان‌سنج فعال است؛ در صورت هرگونه ناراحتی فوراً توقف کنید."
  );

  state.breathing.interval = setInterval(() => {
    const elapsed = performance.now() - state.breathing.startedAt;
    $("#breathTimer").textContent = formatTime(elapsed);
  }, 100);
});

$("#stopBreath").addEventListener("click", stopBreathingTimer);

/* =========================
   Memory Test
   Three stages, eight words each
========================= */

function showMemoryStage() {
  const stageIndex = state.memory.stage;
  const words = memorySets[stageIndex];

  state.memory.words = [...words];
  state.memory.allWords.push(...words);

  $("#memoryWords").classList.remove("blurred");
  $("#memoryWords").textContent = words.join(" · ");
  $("#memoryInputArea").hidden = true;
  $("#startMemory").disabled = true;

  showMessage(
    "#memoryStatus",
    `مرحله ${stageIndex + 1} از ${state.memory.totalStages}: واژه‌ها را به خاطر بسپارید.`
  );

  let remaining = 12;

  clearInterval(state.memory.timer);

  state.memory.timer = setInterval(() => {
    remaining--;

    if (remaining <= 0) {
      clearInterval(state.memory.timer);

      $("#memoryWords").textContent = "اکنون واژه‌ها را وارد کنید.";
      $("#memoryWords").classList.add("blurred");
      $("#memoryInputArea").hidden = false;
      $("#memoryInput").value = "";
      $("#memoryInput").focus();

      showMessage("#memoryStatus", "واژه‌هایی را که به خاطر دارید وارد کنید.");
    }
  }, 1000);
}

$("#startMemory").addEventListener("click", () => {
  state.memory.stage = 0;
  state.memory.score = 0;
  state.memory.allWords = [];

  showMemoryStage();
});

$("#submitMemory").addEventListener("click", () => {
  const input = normalizeText($("#memoryInput").value);

  const enteredWords = input.split(" ").filter(Boolean);
  const correctWords = state.memory.words.map(normalizeText);

  const uniqueCorrect = new Set(
    enteredWords.filter(word => correctWords.includes(word))
  );

  state.memory.score += uniqueCorrect.size;
  state.memory.stage++;

  if (state.memory.stage < state.memory.totalStages) {
    showMemoryStage();
    return;
  }

  const totalWords = state.memory.totalStages * 8;
  const score = (state.memory.score / totalWords) * 100;

  saveScore("memory", score);
  state.raw.memory = {
    correct: state.memory.score,
    total: totalWords
  };

  $("#memoryWords").classList.remove("blurred");
  $("#memoryWords").textContent = "آزمون حافظه پایان یافت.";
  $("#memoryInputArea").hidden = true;
  $("#startMemory").disabled = false;

  showMessage(
    "#memoryStatus",
    `پاسخ صحیح: ${state.memory.score} از ${totalWords} واژه.`,
    "success"
  );
});

/* =========================
   Chair Stand Self-Report
========================= */

$("#saveChair").addEventListener("click", () => {
  const count = Number($("#chairInput").value);

  if (!Number.isInteger(count) || count < 0 || count > 100) {
    showMessage("#reportStatus", "تعداد واردشده معتبر نیست.", "error");
    return;
  }

  state.raw.chairCount = count;
  $("#chairCount").textContent = String(count);

  // A simple display scale, not age/sex-adjusted clinical scoring.
  const score = Math.min(100, (count / 25) * 100);
  saveScore("chair", score);

  showMessage("#reportStatus", "تعداد دفعات ثبت شد.", "success");
});

/* =========================
   Lifestyle
========================= */

$("#saveLifestyle").addEventListener("click", () => {
  const sleep = $("#sleep").value;
  const activity = $("#activity").value;
  const water = $("#water").value;
  const stress = $("#stress").value;
  const smoking = $("#smoking").value;

  if ([sleep, activity, water, stress, smoking].some(value => value === "")) {
    showMessage("#lifestyleStatus", "لطفاً به همه پرسش‌ها پاسخ دهید.", "error");
    return;
  }

  const sleepScore = {
    5: 30,
    6: 65,
    7: 100,
    9: 85
  }[sleep];

  const activityScore = Number(activity) * (100 / 3);
  const waterScore = Number(water) * (100 / 3);
  const stressScore = Number(stress) * (100 / 3);
  const smokingScore = Number(smoking) * (100 / 3);

  const score = (
    sleepScore +
    activityScore +
    waterScore +
    stressScore +
    smokingScore
  ) / 5;

  saveScore("lifestyle", score);

  state.raw.lifestyle = {
    sleep,
    activity,
    water,
    stress,
    smoking
  };

  showMessage("#lifestyleStatus", "پاسخ‌های سبک زندگی ثبت شد.", "success");
});

/* =========================
   Report
========================= */

const scoreLabels = {
  vision: "آزمون تشخیص جهت",
  hearing: "گزارش خوداظهاری شنوایی",
  reaction: "زمان واکنش",
  memory: "یادآوری واژه‌ها",
  chair: "برخاستن از صندلی",
  lifestyle: "سبک زندگی"
};

function getAvailableScores() {
  return Object.entries(state.scores)
    .filter(([, score]) => Number.isFinite(score));
}

function calculateFunctionalAge(chronologicalAge, score) {
  /*
    Experimental demonstration only.
    This is not a validated biological-age algorithm.
    The mapping is intentionally disclosed in the report.
  */

  const adjustment = ((50 - score) / 50) * 5;
  const estimatedAge = chronologicalAge + adjustment;

  return Math.max(10, Math.min(100, Math.round(estimatedAge)));
}

function getScoreDescription(score) {
  if (score >= 80) {
    return "امتیاز ثبت‌شده در آزمون‌های انجام‌شده بالا است.";
  }

  if (score >= 60) {
    return "امتیاز ثبت‌شده در محدوده میانی قرار دارد.";
  }

  if (score >= 40) {
    return "برخی نتایج پایین‌تر هستند؛ شرایط انجام آزمون‌ها را بررسی کنید.";
  }

  return "امتیاز ثبت‌شده پایین است؛ در صورت نگرانی، ارزیابی تخصصی انجام دهید.";
}

function renderScoreDetails(scores) {
  const container = $("#scoreDetails");
  container.innerHTML = "";

  for (const [id, score] of scores) {
    const item = document.createElement("div");
    item.className = "score-item";

    const label = document.createElement("span");
    label.textContent = scoreLabels[id] || id;

    const value = document.createElement("strong");
    value.textContent = `${Math.round(score)} از ۱۰۰`;

    item.append(label, value);
    container.appendChild(item);
  }
}

function renderChart(scores) {
  const canvas = $("#resultChart");

  if (!canvas || typeof Chart === "undefined") return;

  const labels = scores.map(([id]) => scoreLabels[id] || id);
  const values = scores.map(([, score]) => Math.round(score));

  if (state.chart) {
    state.chart.destroy();
  }

  state.chart = new Chart(canvas, {
    type: "radar",
    data: {
      labels,
      datasets: [{
        label: "امتیاز ثبت‌شده",
        data: values,
        fill: true,
        backgroundColor: "rgba(18, 184, 166, 0.16)",
        borderColor: "#12b8a6",
        pointBackgroundColor: "#079887",
        pointBorderColor: "#ffffff",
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
          pointLabels: {
            font: {
              family: "Vazirmatn",
              size: 11
            }
          }
        }
      },
      plugins: {
        legend: {
          labels: {
            font: {
              family: "Vazirmatn"
            }
          }
        }
      }
    }
  });
}

function generateReport() {
  if (!state.profile) {
    showMessage("#reportStatus", "ابتدا اطلاعات اولیه را ثبت کنید.", "error");
    $("#assessment").scrollIntoView({ behavior: "smooth" });
    return;
  }

  const scores = getAvailableScores();

  if (scores.length === 0) {
    showMessage("#reportStatus", "هنوز هیچ آزمونی برای گزارش ثبت نشده است.", "error");
    return;
  }

  const average = scores.reduce((sum, [, score]) => sum + score, 0) / scores.length;
  const functionalAge = calculateFunctionalAge(state.profile.age, average);
  const difference = functionalAge - state.profile.age;

  $("#reportName").textContent = state.profile.name;
  $("#reportDate").textContent = new Date().toLocaleDateString("fa-IR");

  $("#resultAge").textContent = `${state.profile.age} سال`;
  $("#functionalAge").textContent = `${functionalAge} سال`;

  let differenceText = "برابر با سن تقویمی";

  if (difference < 0) {
    differenceText = `${Math.abs(difference)} سال کمتر از سن تقویمی`;
  } else if (difference > 0) {
    differenceText = `${difference} سال بیشتر از سن تقویمی`;
  }

  $("#ageDifference").textContent = differenceText;

  $("#overallScore").textContent = `${Math.round(average)} / 100`;
  $("#overallProgress").style.width = `${average}%`;
  $("#scoreDescription").textContent = getScoreDescription(average);

  renderScoreDetails(scores);
  renderChart(scores);

  showMessage("#reportStatus", "گزارش با موفقیت محاسبه شد.", "success");

  $("#report").scrollIntoView({ behavior: "smooth" });
}

$("#generateReport").addEventListener("click", generateReport);

/* =========================
   Print
========================= */

$("#printReport").addEventListener("click", () => {
  if (!state.profile || getAvailableScores().length === 0) {
    showMessage("#reportStatus", "ابتدا گزارش را محاسبه کنید.", "error");
    return;
  }

  window.print();
});

/* =========================
   Reset
========================= */

function resetAll() {
  if (!confirm("تمام اطلاعات و نتایج ثبت‌شده پاک شوند؟")) return;

  stopTone();
  clearTimeout(state.reaction.timeout);
  clearInterval(state.memory.timer);
  clearInterval(state.breathing.interval);

  if (state.hearing.audioContext) {
    state.hearing.audioContext.close();
  }

  state.profile = null;
  state.scores = {};
  state.raw = {};

  state.hearing = {
    round: 0,
    total: 5,
    correct: 0,
    audioContext: null,
    oscillator: null,
    gain: null,
    answered: false
  };

  state.vision = {
    round: 0,
    total: 8,
    correct: 0,
    answer: null
  };

  state.reaction = {
    round: 0,
    total: 5,
    times: [],
    startedAt: 0,
    timeout: null,
    waiting: false,
    active: false
  };

  state.memory = {
    stage: 0,
    totalStages: 3,
    words: [],
    allWords: [],
    score: 0,
    timer: null
  };

  state.breathing = {
    startedAt: 0,
    interval: null,
    running: false
  };

  if (state.chart) {
    state.chart.destroy();
    state.chart = null;
  }

  document.querySelectorAll("input, select, textarea").forEach(element => {
    element.value = "";
  });

  $("#visionTarget").textContent = "←";
  $("#visionStatus").textContent = "برای شروع کلیک کنید.";
  $("#startVision").disabled = false;

  $("#reactionTarget").textContent = "آماده‌ای؟";
  $("#reactionTarget").classList.remove("active");
  $("#reactionStatus").textContent = "۵ مرحله در انتظار شروع است.";
  $("#startReaction").disabled = false;

  $("#breathTimer").textContent = "00:00";
  $("#startBreath").disabled = false;

  $("#memoryWords").textContent = "آماده شروع";
  $("#memoryWords").classList.remove("blurred");
  $("#memoryInputArea").hidden = true;
  $("#startMemory").disabled = false;

  $("#chairCount").textContent = "۰";

  $("#playTone").disabled = false;

  $("#reportName").textContent = "کاربر";
  $("#reportDate").textContent = "";
  $("#resultAge").textContent = "--";
  $("#functionalAge").textContent = "--";
  $("#ageDifference").textContent = "پس از تکمیل ارزیابی";
  $("#overallScore").textContent = "--";
  $("#overallProgress").style.width = "0";
  $("#scoreDescription").textContent = "";
  $("#scoreDetails").innerHTML = "";

  showMessage("#profileMessage", "");
  showMessage("#lifestyleStatus", "");
  showMessage("#hearingStatus", "برای شروع صدا را پخش کنید.");
  showMessage("#breathStatus", "در صورت ناراحتی، فوراً متوقف کنید.");
  showMessage("#reportStatus", "");
}

$("#resetAll").addEventListener("click", resetAll);
