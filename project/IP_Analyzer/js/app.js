"use strict";

/* =====================================================
   NETSCOPE v2.0
   Multi Server Internet Diagnostics Engine
   Domestic + International + Automatic Server Selection
===================================================== */

const CONFIG = {
  // تعداد درخواست‌های پینگ برای هر سرور
  PING_COUNT: 4,

  // مهلت هر درخواست پینگ
  PING_TIMEOUT: 5000,

  // مهلت آزمون دانلود و آپلود
  TRANSFER_TIMEOUT: 45000,

  // اندازه فایل دانلود بر حسب MB
  DOWNLOAD_SIZE_MB: 16,

  // اندازه فایل آپلود بر حسب MB
  UPLOAD_SIZE_MB: 4,

  // سرویس تشخیص IP
  IP_API: "https://ipapi.co/json/",

  /*
    سرورهای رسمی فهرست LibreSpeed

    برای درخواست‌های خارجی از cors=true استفاده می‌شود.
    در صورت نبود CORS یا قطع بودن سرور، سرور رد می‌شود.
  */

  LOCAL_SERVERS: [
    {
      id: "iran-fanava",
      name: "تهران - Fanava",
      location: "Tehran, Iran",
      base: "https://speedme.ir/",
      download: "backend/garbage.php",
      upload: "backend/empty.php",
      ping: "backend/empty.php"
    },
    {
      id: "iran-amin",
      name: "قم - Amin IDC",
      location: "Qom, Iran",
      base: "https://fastme.ir/",
      download: "backend/garbage.php",
      upload: "backend/empty.php",
      ping: "backend/empty.php"
    },
    {
      id: "iran-faraso",
      name: "تهران - Faraso",
      location: "Tehran, Iran",
      base: "https://st.bardia.tech/",
      download: "backend/garbage.php",
      upload: "backend/empty.php",
      ping: "backend/empty.php"
    }
  ],

  GLOBAL_SERVERS: [
    {
      id: "amsterdam",
      name: "آمستردام - Clouvider",
      location: "Amsterdam, Netherlands",
      base: "https://ams.speedtest.clouvider.net/backend/",
      download: "garbage.php",
      upload: "empty.php",
      ping: "empty.php"
    },
    {
      id: "prague",
      name: "پراگ - CESNET",
      location: "Prague, Czech Republic",
      base: "https://speedtest.cesnet.cz/backend/",
      download: "garbage.php",
      upload: "empty.php",
      ping: "empty.php"
    },
    {
      id: "vilnius",
      name: "ویلنیوس - RackRay",
      location: "Vilnius, Lithuania",
      base: "https://lt1.backend.librespeed.org/",
      download: "garbage.php",
      upload: "empty.php",
      ping: "empty.php"
    }
  ]
};

/* =====================================================
   GLOBAL STATE
===================================================== */

const $ = id => document.getElementById(id);

let isTesting = false;

const state = {
  ip: null,

  local: null,
  global: null,

  localServers: [],
  globalServers: [],

  startTime: 0,
  finishTime: 0
};

/* =====================================================
   GENERAL UTILITIES
===================================================== */

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function number(value, decimals = 2) {
  if (!Number.isFinite(value)) return "--";

  return Number(value.toFixed(decimals)).toLocaleString("en-US", {
    maximumFractionDigits: decimals
  });
}

function formatSpeed(mbps) {
  if (!Number.isFinite(mbps) || mbps < 0) {
    return "--";
  }

  // تبدیل Mbps به Bytes per second
  const bytes = mbps * 125000;

  if (bytes >= 1e9) {
    return `${number(bytes / 1e9)} GB/s`;
  }

  if (bytes >= 1e6) {
    return `${number(bytes / 1e6)} MB/s`;
  }

  if (bytes >= 1e3) {
    return `${number(bytes / 1e3)} KB/s`;
  }

  return `${number(bytes)} B/s`;
}

function makeURL(server, endpoint, params = {}) {
  const base = server.base.endsWith("/")
    ? server.base
    : server.base + "/";

  const url = new URL(endpoint, base);

  Object.entries(params).forEach(([key, value]) => {
    url.searchParams.set(key, value);
  });

  // جلوگیری از کش شدن پاسخ
  url.searchParams.set(
    "_netscope",
    `${Date.now()}_${Math.random().toString(36).slice(2)}`
  );

  // درخواست CORS برای backendهای LibreSpeed
  url.searchParams.set("cors", "true");

  return url.toString();
}

function createTimeout(ms) {
  const controller = new AbortController();

  const timer = setTimeout(() => {
    controller.abort();
  }, ms);

  return {
    signal: controller.signal,
    clear: () => clearTimeout(timer)
  };
}

function updateProgress(percent, message) {
  $("progressBar").style.width = `${percent}%`;
  $("progressPercent").textContent = `${percent}%`;
  $("progressLabel").textContent = message;
}

function setStatus(id, message, type = "") {
  const element = $(id);

  element.textContent = message;
  element.className = "server-status";

  if (type) {
    element.classList.add(type);
  }
}

function setText(id, value) {
  const element = $(id);

  if (element) {
    element.textContent = value;
  }
}

/* =====================================================
   RESET
===================================================== */

function resetResults() {
  const ids = [
    "downloadValue",
    "uploadValue",
    "pingValue",
    "jitterValue",

    "globalPing",
    "globalDownload",
    "globalUpload",

    "localPing",
    "localDownload",
    "localUpload"
  ];

  ids.forEach(id => setText(id, "--"));

  setText("ipAddress", "در حال دریافت...");
  setText("ipCountry", "--");
  setText("ipCity", "--");
  setText("ipRegion", "--");
  setText("ipISP", "--");
  setText("ipPostal", "--");
  setText("ipCoordinates", "--");

  setText("qualityScore", "--");
  setText("qualityTitle", "در حال بررسی...");
  setText(
    "qualityDescription",
    "در حال تحلیل کیفیت اتصال اینترنت"
  );

  setText("testStatus", "در حال اجرا");
  setText("testDuration", "--");

  setText("mapDescription", "در حال دریافت اطلاعات موقعیت...");

  $("mapLink").hidden = true;

  $("scoreCircle").style.background =
    "conic-gradient(var(--green) 0deg, #26342a 0deg)";

  document.querySelectorAll(".usage-item small").forEach(element => {
    element.textContent = "در انتظار بررسی";
  });

  state.local = null;
  state.global = null;
  state.localServers = [];
  state.globalServers = [];

  setStatus("localStatus", "در حال آماده‌سازی");
  setStatus("globalStatus", "در حال آماده‌سازی");

  setText("localNote", "در حال بررسی سرورهای داخلی...");
  setText("globalNote", "در حال بررسی سرورهای خارجی...");
}

/* =====================================================
   IP INFORMATION
===================================================== */

async function getIPInformation() {
  const timeout = createTimeout(12000);

  try {
    const response = await fetch(CONFIG.IP_API, {
      method: "GET",
      cache: "no-store",
      signal: timeout.signal
    });

    if (!response.ok) {
      throw new Error("IP service error");
    }

    const data = await response.json();

    if (!data.ip) {
      throw new Error("IP unavailable");
    }

    state.ip = data;

    setText("ipAddress", data.ip);

    setText(
      "ipCountry",
      [data.country_name, data.country_code]
        .filter(Boolean)
        .join(" / ") || "--"
    );

    setText("ipCity", data.city || "--");
    setText("ipRegion", data.region || "--");
    setText("ipISP", data.org || "--");
    setText("ipPostal", data.postal || "--");

    const latitude = Number(data.latitude);
    const longitude = Number(data.longitude);

    if (
      Number.isFinite(latitude) &&
      Number.isFinite(longitude)
    ) {
      setText(
        "ipCoordinates",
        `${number(latitude, 4)}, ${number(longitude, 4)}`
      );

      const map = $("mapLink");

      map.href =
        `https://www.openstreetmap.org/?mlat=${latitude}&mlon=${longitude}#map=10/${latitude}/${longitude}`;

      map.hidden = false;

      setText(
        "mapDescription",
        `${data.city || "نامشخص"}، ${data.country_name || ""}`
      );
    }

    return data;

  } finally {
    timeout.clear();
  }
}

/* =====================================================
   PING MEASUREMENT
===================================================== */

async function measurePing(server) {
  const samples = [];

  let failed = 0;

  for (let i = 0; i < CONFIG.PING_COUNT; i++) {
    const timeout = createTimeout(CONFIG.PING_TIMEOUT);

    const start = performance.now();

    try {
      const url = makeURL(
        server,
        server.ping
      );

      const response = await fetch(url, {
        method: "GET",
        cache: "no-store",
        signal: timeout.signal,
        credentials: "omit"
      });

      if (!response.ok) {
        throw new Error("Ping HTTP error");
      }

      await response.arrayBuffer();

      const elapsed = performance.now() - start;

      samples.push(elapsed);

    } catch (error) {
      failed++;
    } finally {
      timeout.clear();
    }

    await sleep(80);
  }

  if (samples.length < 2) {
    throw new Error("Server is unreachable");
  }

  const sorted = [...samples].sort((a, b) => a - b);

  const average =
    samples.reduce((sum, item) => sum + item, 0) /
    samples.length;

  const jitter =
    samples.slice(1).reduce((sum, item, index) => {
      return sum + Math.abs(item - samples[index]);
    }, 0) / (samples.length - 1);

  return {
    average,
    jitter,
    min: sorted[0],
    max: sorted[sorted.length - 1],

    successful: samples.length,
    failed,
    total: CONFIG.PING_COUNT,

    packetLoss: (failed / CONFIG.PING_COUNT) * 100
  };
}

/* =====================================================
   DOWNLOAD MEASUREMENT
===================================================== */

async function measureDownload(server) {
  const timeout = createTimeout(CONFIG.TRANSFER_TIMEOUT);

  const start = performance.now();

  let totalBytes = 0;

  try {
    const url = makeURL(
      server,
      server.download,
      {
        ckSize: CONFIG.DOWNLOAD_SIZE_MB
      }
    );

    const response = await fetch(url, {
      method: "GET",
      cache: "no-store",
      signal: timeout.signal,
      credentials: "omit"
    });

    if (!response.ok || !response.body) {
      throw new Error("Download HTTP error");
    }

    const reader = response.body.getReader();

    while (true) {
      const { done, value } = await reader.read();

      if (done) break;

      totalBytes += value.byteLength;
    }

    const elapsed = performance.now() - start;

    if (totalBytes < 1024 * 1024) {
      throw new Error("Download data incomplete");
    }

    const mbps =
      (totalBytes * 8) /
      (elapsed / 1000) /
      1000000;

    return {
      mbps,
      bytes: totalBytes,
      milliseconds: elapsed,
      readable: formatSpeed(mbps)
    };

  } finally {
    timeout.clear();
  }
}

/* =====================================================
   UPLOAD MEASUREMENT
===================================================== */

async function measureUpload(server) {
  const timeout = createTimeout(CONFIG.TRANSFER_TIMEOUT);

  const bytes = CONFIG.UPLOAD_SIZE_MB * 1024 * 1024;

  // داده تصادفی برای جلوگیری از فشرده‌سازی ناخواسته
  const payload = new Uint8Array(bytes);

  if (window.crypto && window.crypto.getRandomValues) {
    // پر کردن در قطعات کوچک برای رعایت محدودیت Web Crypto
    for (let offset = 0; offset < payload.length; offset += 65536) {
      window.crypto.getRandomValues(
        payload.subarray(
          offset,
          Math.min(offset + 65536, payload.length)
        )
      );
    }
  } else {
    payload.fill(65);
  }

  const blob = new Blob(
    [payload],
    { type: "text/plain" }
  );

  const start = performance.now();

  try {
    const url = makeURL(
      server,
      server.upload
    );

    const response = await fetch(url, {
      method: "POST",
      body: blob,
      cache: "no-store",
      signal: timeout.signal,
      credentials: "omit"
    });

    if (!response.ok) {
      throw new Error("Upload HTTP error");
    }

    await response.arrayBuffer();

    const elapsed = performance.now() - start;

    const mbps =
      (bytes * 8) /
      (elapsed / 1000) /
      1000000;

    return {
      mbps,
      bytes,
      milliseconds: elapsed,
      readable: formatSpeed(mbps)
    };

  } finally {
    timeout.clear();
  }
}

/* =====================================================
   SERVER DISCOVERY
===================================================== */

async function discoverServers(servers, groupName) {
  const results = await Promise.allSettled(
    servers.map(async (server) => {
      const ping = await measurePing(server);

      return {
        server,
        ping
      };
    })
  );

  const available = [];

  results.forEach((result, index) => {
    if (result.status === "fulfilled") {
      available.push(result.value);

      console.log(
        `[NETSCOPE] ${groupName} available:`,
        result.value.server.name,
        result.value.ping.average
      );
    } else {
      console.warn(
        `[NETSCOPE] ${groupName} unavailable:`,
        servers[index].name,
        result.reason
      );
    }
  });

  // مرتب‌سازی بر اساس کمترین پینگ
  available.sort(
    (a, b) => a.ping.average - b.ping.average
  );

  return available;
}

/* =====================================================
   TEST SELECTED SERVER
===================================================== */

async function testBestServer(candidates, groupName) {
  if (!candidates.length) {
    throw new Error(
      `هیچ سرور قابل دسترسی در گروه ${groupName} پیدا نشد.`
    );
  }

  let partialResult = null;

  // سرورها به ترتیب بهترین پینگ آزمایش می‌شوند.
  for (const candidate of candidates) {
    const server = candidate.server;

    try {
      console.log(
        `[NETSCOPE] Testing throughput: ${server.name}`
      );

      const download = await measureDownload(server);

      const result = {
        server,
        ping: candidate.ping,
        download,
        upload: null,
        complete: false
      };

      partialResult = result;

      try {
        result.upload = await measureUpload(server);
        result.complete = true;

        return result;

      } catch (uploadError) {
        console.warn(
          `[NETSCOPE] Upload failed: ${server.name}`,
          uploadError
        );
      }

    } catch (error) {
      console.warn(
        `[NETSCOPE] Throughput failed: ${server.name}`,
        error
      );
    }
  }

  // اگر آپلود همه سرورها شکست خورد، نتیجه دانلود معتبر
  // را نگه می‌داریم و آپلود را ناموجود نمایش می‌دهیم.
  if (partialResult) {
    return partialResult;
  }

  throw new Error(
    `اندازه‌گیری سرعت در سرورهای ${groupName} ناموفق بود.`
  );
}

/* =====================================================
   DISPLAY SERVER RESULTS
===================================================== */

function displayServerResult(result, prefix) {
  if (!result) return;

  const ping = result.ping;
  const download = result.download;
  const upload = result.upload;

  const local = prefix === "local";

  setText(
    local ? "localPing" : "globalPing",
    `${number(ping.average)} ms`
  );

  setText(
    local ? "localDownload" : "globalDownload",
    download.readable
  );

  setText(
    local ? "localUpload" : "globalUpload",
    upload ? upload.readable : "ناموفق"
  );

  const statusId = local
    ? "localStatus"
    : "globalStatus";

  const noteId = local
    ? "localNote"
    : "globalNote";

  setStatus(
    statusId,
    result.complete ? "موفق" : "ناقص",
    result.complete ? "success" : "error"
  );

  const serverName = result.server.name;

  setText(
    noteId,
    `سرور منتخب: ${serverName} | پینگ: ${number(ping.average)} ms | ${ping.successful}/${ping.total} درخواست موفق`
  );

  return result;
}

/* =====================================================
   MAIN NETWORK METRICS
===================================================== */

function displayMainMetrics(result) {
  const download = result.download.mbps;
  const upload = result.upload
    ? result.upload.mbps
    : null;

  setText("downloadValue", number(download));

  setText(
    "uploadValue",
    upload === null ? "--" : number(upload)
  );

  setText(
    "pingValue",
    number(result.ping.average)
  );

  setText(
    "jitterValue",
    number(result.ping.jitter)
  );

  setText(
    "downloadUnit",
    `Mbps · ${formatSpeed(download)}`
  );

  setText(
    "uploadUnit",
    upload === null
      ? "ناموفق"
      : `Mbps · ${formatSpeed(upload)}`
  );

  $("downloadValue").parentElement.title =
    formatSpeed(download);

  if (upload !== null) {
    $("uploadValue").parentElement.title =
      formatSpeed(upload);
  }
}

/* =====================================================
   QUALITY ANALYSIS
===================================================== */

function calculateQuality(ping, jitter, download, upload, loss) {
  const pingScore = Math.max(
    0,
    100 - ping * 2.5
  );

  const jitterScore = Math.max(
    0,
    100 - jitter * 5
  );

  const downloadScore = Math.min(
    100,
    download * 4
  );

  const uploadScore = Math.min(
    100,
    upload * 8
  );

  const lossScore = Math.max(
    0,
    100 - loss * 5
  );

  const score = Math.round(
    pingScore * 0.30 +
    jitterScore * 0.15 +
    downloadScore * 0.30 +
    uploadScore * 0.10 +
    lossScore * 0.15
  );

  return Math.max(
    0,
    Math.min(100, score)
  );
}

function gamingAssessment(ping, jitter, download, loss) {
  if (
    loss > 30 ||
    ping > 150 ||
    jitter > 40 ||
    download < 1
  ) {
    return "نامناسب";
  }

  if (
    loss > 10 ||
    ping > 100 ||
    jitter > 25
  ) {
    return "ضعیف";
  }

  if (
    ping <= 30 &&
    jitter <= 10 &&
    download >= 10 &&
    loss <= 2
  ) {
    return "عالی";
  }

  if (
    ping <= 60 &&
    jitter <= 20 &&
    download >= 5 &&
    loss <= 5
  ) {
    return "مناسب";
  }

  return "قابل استفاده";
}

function assessUsage(id, value) {
  const element = $(id);

  if (element) {
    element.querySelector("small").textContent = value;
  }
}

function analyzeNetwork(result) {
  const ping = result.ping.average;
  const jitter = result.ping.jitter;
  const download = result.download.mbps;

  const upload = result.upload
    ? result.upload.mbps
    : 0;

  const loss = result.ping.packetLoss;

  const score = calculateQuality(
    ping,
    jitter,
    download,
    upload,
    loss
  );

  setText("qualityScore", score);

  $("scoreCircle").style.background =
    `conic-gradient(var(--green) ${score * 3.6}deg, #26342a ${score * 3.6}deg)`;

  let title = "اینترنت ضعیف";
  let description = "کیفیت اتصال نیاز به بهبود دارد.";

  if (score >= 85) {
    title = "اینترنت عالی";

    description =
      "اتصال شما از نظر سرعت، تأخیر و پایداری وضعیت بسیار خوبی دارد.";

  } else if (score >= 70) {
    title = "اینترنت خوب";

    description =
      "برای بیشتر فعالیت‌های روزمره و آنلاین مناسب است.";

  } else if (score >= 50) {
    title = "اینترنت متوسط";

    description =
      "برای فعالیت‌های معمولی قابل استفاده است.";

  }

  setText("qualityTitle", title);
  setText("qualityDescription", description);

  // بازی آنلاین
  const gaming = gamingAssessment(
    ping,
    jitter,
    download,
    loss
  );

  assessUsage(
    "gamingResult",
    `${gaming} | ${number(ping)} ms`
  );

  // ویدئو
  let video = "مناسب";

  if (download < 3) {
    video = "ضعیف";
  } else if (download >= 25) {
    video = "عالی";
  }

  assessUsage("videoResult", video);

  // تماس تصویری
  let meeting = "مناسب";

  if (
    upload < 1 ||
    download < 2 ||
    loss > 10
  ) {
    meeting = "ضعیف";
  } else if (
    upload >= 5 &&
    ping < 60 &&
    jitter < 20 &&
    loss <= 2
  ) {
    meeting = "عالی";
  }

  assessUsage("meetingResult", meeting);

  // دانلود
  let downloading = "متوسط";

  if (download < 5) {
    downloading = "کند";
  } else if (download >= 100) {
    downloading = "بسیار سریع";
  } else if (download >= 50) {
    downloading = "سریع";
  }

  assessUsage(
    "downloadResult",
    `${downloading} | ${formatSpeed(download)}`
  );

  return {
    score,
    gaming,
    ping,
    jitter,
    download,
    upload,
    loss
  };
}

/* =====================================================
   DOM SERVER GROUP TEST
===================================================== */

async function runServerGroup(servers, groupName, prefix) {
  const isLocal = prefix === "local";

  setStatus(
    isLocal ? "localStatus" : "globalStatus",
    "در حال بررسی"
  );

  setText(
    isLocal ? "localNote" : "globalNote",
    `در حال آزمایش ${servers.length} سرور...`
  );

  // مرحله اول: پیدا کردن سرورهای پاسخ‌گو
  const available = await discoverServers(
    servers,
    groupName
  );

  if (isLocal) {
    state.localServers = available;
  } else {
    state.globalServers = available;
  }

  if (!available.length) {
    setStatus(
      isLocal ? "localStatus" : "globalStatus",
      "غیرفعال",
      "error"
    );

    setText(
      isLocal ? "localNote" : "globalNote",
      "هیچ سرور پاسخ‌گویی پیدا نشد. دسترسی شبکه یا CORS سرورها را بررسی کنید."
    );

    return null;
  }

  // مرحله دوم: تست سرعت بهترین سرورها
  const result = await testBestServer(
    available,
    groupName
  );

  if (isLocal) {
    state.local = result;
  } else {
    state.global = result;
  }

  displayServerResult(result, prefix);

  return result;
}

/* =====================================================
   COMPLETE TEST
===================================================== */

async function startTest() {
  if (isTesting) return;

  isTesting = true;

  state.startTime = performance.now();

  $("startBtn").disabled = true;
  $("startText").textContent = "در حال بررسی...";

  document.body.classList.add("testing");

  resetResults();

  try {
    // مرحله 1: IP
    updateProgress(
      5,
      "دریافت IP و اطلاعات جغرافیایی..."
    );

    try {
      await getIPInformation();
    } catch (error) {
      console.warn("IP lookup failed:", error);

      setText(
        "ipAddress",
        "سرویس IP در دسترس نیست"
      );

      setText(
        "mapDescription",
        "دریافت اطلاعات موقعیت ناموفق بود."
      );
    }

    // مرحله 2: سرورهای داخلی
    updateProgress(
      20,
      "بررسی سرورهای داخلی ایران..."
    );

    let localResult = null;

    try {
      localResult = await runServerGroup(
        CONFIG.LOCAL_SERVERS,
        "سرور داخلی",
        "local"
      );
    } catch (error) {
      console.error("Local test error:", error);

      setStatus(
        "localStatus",
        "خطا",
        "error"
      );

      setText(
        "localNote",
        "آزمون سرورهای داخلی ناموفق بود."
      );
    }

    // مرحله 3: سرورهای خارجی
    updateProgress(
      48,
      "بررسی سرورهای خارجی..."
    );

    let globalResult = null;

    try {
      globalResult = await runServerGroup(
        CONFIG.GLOBAL_SERVERS,
        "سرور خارجی",
        "global"
      );
    } catch (error) {
      console.error("Global test error:", error);

      setStatus(
        "globalStatus",
        "خطا",
        "error"
      );

      setText(
        "globalNote",
        "آزمون سرورهای خارجی ناموفق بود."
      );
    }

    // مرحله 4: تحلیل
    updateProgress(
      85,
      "تحلیل نتایج و کیفیت اینترنت..."
    );

    /*
      اولویت تحلیل کلی:
      سرور خارجی در صورت موفقیت کامل،
      در غیر این صورت سرور داخلی.
    */

    const mainResult =
      (globalResult && globalResult.complete)
        ? globalResult
        : (localResult && localResult.complete)
          ? localResult
          : globalResult || localResult;

    if (!mainResult) {
      throw new Error(
        "هیچ سروری برای اندازه‌گیری سرعت پاسخ‌گو نبود."
      );
    }

    displayMainMetrics(mainResult);

    const analysis = analyzeNetwork(mainResult);

    // مدت آزمون
    state.finishTime = performance.now();

    const duration =
      (state.finishTime - state.startTime) / 1000;

    setText(
      "testDuration",
      `${number(duration, 1)} ثانیه`
    );

    setText(
      "testStatus",
      "تکمیل شد"
    );

    updateProgress(
      100,
      "آزمون اینترنت با موفقیت تکمیل شد"
    );

    console.log("NETSCOPE FINAL REPORT", {
      IP: state.ip,

      Domestic: state.local,
      International: state.global,

      AvailableDomesticServers: state.localServers,
      AvailableInternationalServers: state.globalServers,

      MainResult: mainResult,
      Quality: analysis,

      Duration: duration
    });

  } catch (error) {
    console.error("NETSCOPE ERROR:", error);

    setText(
      "testStatus",
      "ناموفق"
    );

    setText(
      "qualityTitle",
      "آزمون ناموفق"
    );

    setText(
      "qualityDescription",
      error.message || "خطای نامشخص در آزمون اینترنت."
    );

    updateProgress(
      0,
      "آزمون کامل نشد. اتصال اینترنت و سرورها را بررسی کنید."
    );

  } finally {
    isTesting = false;

    $("startBtn").disabled = false;

    $("startText").textContent =
      "اجرای مجدد آزمون";

    document.body.classList.remove("testing");
  }
}

/* =====================================================
   INITIALIZATION
===================================================== */

function initialize() {
  $("startBtn").addEventListener(
    "click",
    startTest
  );

  setStatus(
    "localStatus",
    "آماده"
  );

  setStatus(
    "globalStatus",
    "آماده"
  );

  setText(
    "testStatus",
    "آماده"
  );

  console.log(
    "NETSCOPE v2.0 initialized."
  );

  console.log(
    "Domestic servers:",
    CONFIG.LOCAL_SERVERS
  );

  console.log(
    "International servers:",
    CONFIG.GLOBAL_SERVERS
  );
}

initialize();
