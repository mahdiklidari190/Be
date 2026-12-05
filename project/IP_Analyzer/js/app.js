"use strict";

/* =========================================================
   NETSCOPE - INTERNET SPEED TEST
   Version: 2.1
   Local servers endpoint correction
========================================================= */

const CONFIG = {
    PING_COUNT: 4,
    PING_TIMEOUT: 7000,
    TRANSFER_TIMEOUT: 45000,

    DOWNLOAD_SIZE_MB: 16,
    UPLOAD_SIZE_MB: 4,

    IP_API: "https://ipapi.co/json/",

    /*
       Iranian LibreSpeed servers
       Correct backend endpoints
    */
    LOCAL_SERVERS: [
        {
            name: "تهران - فناوا",
            base: "https://speedme.ir/",
            ping: "backend/empty.php",
            download: "backend/garbage.php",
            upload: "backend/empty.php"
        },
        {
            name: "قم - امین IDC",
            base: "https://fastme.ir/",
            ping: "backend/empty.php",
            download: "backend/garbage.php",
            upload: "backend/empty.php"
        },
        {
            name: "تهران - فراسو",
            base: "https://st.bardia.tech/",
            ping: "backend/empty.php",
            download: "backend/garbage.php",
            upload: "backend/empty.php"
        }
    ],

    /*
       International LibreSpeed servers
    */
    GLOBAL_SERVERS: [
        {
            name: "آمستردام - Clouvider",
            base: "https://ams.speedtest.clouvider.net/backend/",
            ping: "empty.php",
            download: "garbage.php",
            upload: "empty.php"
        },
        {
            name: "پراگ - CESNET",
            base: "https://speedtest.cesnet.cz/backend/",
            ping: "empty.php",
            download: "garbage.php",
            upload: "empty.php"
        },
        {
            name: "ویلنیوس - RackRay",
            base: "https://lt1.backend.librespeed.org/",
            ping: "empty.php",
            download: "garbage.php",
            upload: "empty.php"
        }
    ]
};


/* =========================================================
   STATE
========================================================= */

const state = {
    running: false,

    localServers: [],
    globalServers: [],

    localResult: null,
    globalResult: null,

    ipInfo: null,

    startedAt: 0,
    completedAt: 0
};


/* =========================================================
   DOM HELPERS
========================================================= */

function getElement(id) {
    return document.getElementById(id);
}

function setText(id, value) {
    const element = getElement(id);

    if (element) {
        element.textContent = value;
    }
}

function setHTML(id, value) {
    const element = getElement(id);

    if (element) {
        element.innerHTML = value;
    }
}

function setStatus(id, text, type = "") {
    const element = getElement(id);

    if (!element) return;

    element.textContent = text;

    element.classList.remove(
        "success",
        "error",
        "warning",
        "loading"
    );

    if (type) {
        element.classList.add(type);
    }
}

function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}


/* =========================================================
   URL BUILDER
========================================================= */

function makeURL(base, path, params = {}) {
    const url = new URL(path, base);

    url.searchParams.set("cors", "true");
    url.searchParams.set("_netscope", Date.now().toString());
    url.searchParams.set(
        "_random",
        Math.random().toString(36).slice(2)
    );

    Object.entries(params).forEach(([key, value]) => {
        url.searchParams.set(key, value);
    });

    return url.toString();
}


/* =========================================================
   FETCH WITH TIMEOUT
========================================================= */

async function fetchWithTimeout(url, options = {}, timeout = CONFIG.PING_TIMEOUT) {
    const controller = new AbortController();

    const timeoutId = setTimeout(() => {
        controller.abort();
    }, timeout);

    try {
        return await fetch(url, {
            ...options,
            signal: controller.signal,
            cache: "no-store"
        });
    } finally {
        clearTimeout(timeoutId);
    }
}


/* =========================================================
   SPEED FORMAT
========================================================= */

function formatSpeed(mbps) {
    if (
        mbps === null ||
        mbps === undefined ||
        !Number.isFinite(mbps)
    ) {
        return "--";
    }

    const kbps = mbps * 125;
    const MBps = mbps / 8;
    const GBps = MBps / 1024;

    if (mbps < 1) {
        return `${kbps.toFixed(2)} KB/s`;
    }

    if (MBps >= 1024) {
        return `${GBps.toFixed(3)} GB/s`;
    }

    return `${MBps.toFixed(2)} MB/s`;
}

function formatMbps(value) {
    if (!Number.isFinite(value)) return "--";

    return `${value.toFixed(2)} Mbps`;
}

function average(values) {
    if (!values.length) return null;

    return values.reduce((a, b) => a + b, 0) / values.length;
}


/* =========================================================
   PROGRESS
========================================================= */

function updateProgress(percent, label) {
    const progress = Math.max(0, Math.min(100, percent));

    const bar = getElement("progressBar");

    if (bar) {
        if (bar.tagName === "PROGRESS") {
            bar.value = progress;
        } else {
            bar.style.width = `${progress}%`;
        }
    }

    setText("progressPercent", `${Math.round(progress)}%`);

    if (label) {
        setText("progressLabel", label);
    }
}


/* =========================================================
   IP INFORMATION
========================================================= */

async function getIPInformation() {
    try {
        const response = await fetchWithTimeout(
            CONFIG.IP_API,
            {},
            10000
        );

        if (!response.ok) {
            throw new Error("IP service unavailable");
        }

        const data = await response.json();

        state.ipInfo = data;

        setText("ipAddress", data.ip || "نامشخص");
        setText("ipCountry", data.country_name || "نامشخص");
        setText("ipCity", data.city || "نامشخص");
        setText("ipRegion", data.region || "نامشخص");
        setText("ipISP", data.org || "نامشخص");
        setText("ipPostal", data.postal || "نامشخص");

        if (data.latitude && data.longitude) {
            const coordinates =
                `${data.latitude}, ${data.longitude}`;

            setText("ipCoordinates", coordinates);

            setText(
                "mapDescription",
                `${data.city || ""}، ${data.country_name || ""}`
            );

            const mapLink = getElement("mapLink");

            if (mapLink) {
                mapLink.href =
                    `https://www.google.com/maps?q=${data.latitude},${data.longitude}`;

                mapLink.target = "_blank";
                mapLink.rel = "noopener noreferrer";
            }
        }

        return data;

    } catch (error) {
        console.warn("IP detection failed:", error);

        setText("ipAddress", "دریافت نشد");
        setText("ipCountry", "--");
        setText("ipCity", "--");
        setText("ipRegion", "--");
        setText("ipISP", "--");
        setText("ipPostal", "--");
        setText("ipCoordinates", "--");

        return null;
    }
}


/* =========================================================
   PING TEST
   Browser HTTP latency, not ICMP
========================================================= */

async function measurePing(server) {
    const results = [];

    for (let i = 0; i < CONFIG.PING_COUNT; i++) {
        const url = makeURL(
            server.base,
            server.ping
        );

        const start = performance.now();

        try {
            const response = await fetchWithTimeout(
                url,
                {
                    method: "GET"
                },
                CONFIG.PING_TIMEOUT
            );

            if (!response.ok) {
                throw new Error(`HTTP ${response.status}`);
            }

            await response.arrayBuffer();

            const latency = performance.now() - start;

            results.push(latency);

        } catch (error) {
            console.warn(
                `Ping failed: ${server.name}`,
                error
            );
        }

        await sleep(80);
    }

    if (!results.length) {
        throw new Error("Ping failed");
    }

    const avg = average(results);

    const differences = [];

    for (let i = 1; i < results.length; i++) {
        differences.push(
            Math.abs(results[i] - results[i - 1])
        );
    }

    return {
        ping: avg,
        jitter: average(differences) ?? 0,
        packetLoss:
            ((CONFIG.PING_COUNT - results.length) /
                CONFIG.PING_COUNT) * 100
    };
}


/* =========================================================
   DOWNLOAD TEST
========================================================= */

async function measureDownload(server) {
    const url = makeURL(
        server.base,
        server.download,
        {
            ckSize: CONFIG.DOWNLOAD_SIZE_MB
        }
    );

    const start = performance.now();

    const response = await fetchWithTimeout(
        url,
        {
            method: "GET"
        },
        CONFIG.TRANSFER_TIMEOUT
    );

    if (!response.ok) {
        throw new Error(`Download HTTP ${response.status}`);
    }

    if (!response.body) {
        throw new Error("Readable stream unavailable");
    }

    const reader = response.body.getReader();

    let receivedBytes = 0;

    try {
        while (true) {
            const result = await reader.read();

            if (result.done) break;

            receivedBytes += result.value.byteLength;
        }
    } catch (error) {
        try {
            await reader.cancel();
        } catch (_) {}

        throw error;
    }

    const duration = (performance.now() - start) / 1000;

    if (receivedBytes <= 0 || duration <= 0) {
        throw new Error("Invalid download result");
    }

    const mbps =
        (receivedBytes * 8) /
        duration /
        1000000;

    return {
        speed: mbps,
        bytes: receivedBytes,
        duration
    };
}


/* =========================================================
   UPLOAD TEST
========================================================= */

async function measureUpload(server) {
    const totalBytes =
        CONFIG.UPLOAD_SIZE_MB * 1024 * 1024;

    const payload = new Uint8Array(totalBytes);

    /*
       Fill payload in chunks.
       crypto.getRandomValues has a 65536-byte limit.
    */

    for (
        let offset = 0;
        offset < payload.length;
        offset += 65536
    ) {
        const chunk = payload.subarray(
            offset,
            Math.min(offset + 65536, payload.length)
        );

        crypto.getRandomValues(chunk);
    }

    const blob = new Blob(
        [payload],
        {
            type: "text/plain"
        }
    );

    const url = makeURL(
        server.base,
        server.upload
    );

    const start = performance.now();

    const response = await fetchWithTimeout(
        url,
        {
            method: "POST",
            headers: {
                "Content-Type": "text/plain"
            },
            body: blob
        },
        CONFIG.TRANSFER_TIMEOUT
    );

    if (!response.ok) {
        throw new Error(`Upload HTTP ${response.status}`);
    }

    await response.arrayBuffer();

    const duration =
        (performance.now() - start) / 1000;

    if (duration <= 0) {
        throw new Error("Invalid upload result");
    }

    const mbps =
        (totalBytes * 8) /
        duration /
        1000000;

    return {
        speed: mbps,
        bytes: totalBytes,
        duration
    };
}


/* =========================================================
   SERVER DISCOVERY
========================================================= */

async function discoverServers(servers, groupName) {
    const available = [];

    const checks = await Promise.allSettled(
        servers.map(async server => {
            const pingResult = await measurePing(server);

            return {
                ...server,
                ...pingResult
            };
        })
    );

    checks.forEach(result => {
        if (result.status === "fulfilled") {
            available.push(result.value);
        }
    });

    available.sort((a, b) => a.ping - b.ping);

    console.log(
        `${groupName} available servers:`,
        available
    );

    return available;
}


/* =========================================================
   BEST SERVER TEST
========================================================= */

async function testBestServer(servers, groupName, progressStart, progressEnd) {
    if (!servers.length) {
        return {
            complete: false,
            error: "هیچ سروری در دسترس نیست"
        };
    }

    let partialResult = null;

    /*
       Test up to three available servers.
       Prefer lower-latency servers.
    */

    const candidates = servers.slice(0, 3);

    for (let i = 0; i < candidates.length; i++) {
        const server = candidates[i];

        const progress =
            progressStart +
            ((progressEnd - progressStart) * i) /
            candidates.length;

        updateProgress(
            progress,
            `در حال آزمایش ${server.name}`
        );

        const result = {
            server: server.name,
            ping: server.ping,
            jitter: server.jitter,
            packetLoss: server.packetLoss,
            download: null,
            upload: null,
            complete: false
        };

        try {
            result.download = (
                await measureDownload(server)
            ).speed;

        } catch (error) {
            console.warn(
                `Download failed: ${server.name}`,
                error
            );

            continue;
        }

        partialResult = result;

        try {
            result.upload = (
                await measureUpload(server)
            ).speed;

            result.complete = true;

            console.log(
                `${groupName} test completed:`,
                result
            );

            return result;

        } catch (error) {
            console.warn(
                `Upload failed: ${server.name}`,
                error
            );

            /*
               Continue to the next server.
               Do not report a failed upload as zero speed.
            */
        }
    }

    if (partialResult) {
        return {
            ...partialResult,
            error: "دانلود موفق بود اما آپلود تکمیل نشد"
        };
    }

    return {
        complete: false,
        error: "تست انتقال اطلاعات ناموفق بود"
    };
}


/* =========================================================
   SERVER GROUP
========================================================= */

async function runServerGroup(
    servers,
    groupName,
    progressStart,
    progressEnd
) {
    const available = await discoverServers(
        servers,
        groupName
    );

    if (!available.length) {
        return {
            complete: false,
            error: "اتصال به سرورهای این بخش برقرار نشد"
        };
    }

    return await testBestServer(
        available,
        groupName,
        progressStart,
        progressEnd
    );
}


/* =========================================================
   DISPLAY SERVER RESULTS
========================================================= */

function displayServerResult(result, prefix) {
    if (!result || !result.server) {
        setStatus(
            `${prefix}Status`,
            "سرور در دسترس نیست",
            "error"
        );

        setText(`${prefix}Ping`, "--");
        setText(`${prefix}Download`, "--");
        setText(`${prefix}Upload`, "--");

        setText(
            `${prefix}Note`,
            result?.error || "هیچ سروری پاسخ نداد"
        );

        return;
    }

    setStatus(
        `${prefix}Status`,
        result.complete
            ? "آزمایش تکمیل شد"
            : "آزمایش ناقص",
        result.complete ? "success" : "warning"
    );

    setText(
        `${prefix}Ping`,
        `${result.ping.toFixed(1)} ms`
    );

    setText(
        `${prefix}Download`,
        result.download !== null
            ? formatMbps(result.download)
            : "--"
    );

    setText(
        `${prefix}Upload`,
        result.upload !== null
            ? formatMbps(result.upload)
            : "--"
    );

    setText(
        `${prefix}Note`,
        result.complete
            ? `سرور انتخاب‌شده: ${result.server}`
            : `${result.server} - ${result.error || "تست ناقص"}`
    );
}


/* =========================================================
   MAIN METRICS
========================================================= */

function displayMainMetrics(result) {
    if (!result) return;

    setText(
        "downloadValue",
        result.download !== null
            ? formatMbps(result.download)
            : "--"
    );

    setText(
        "uploadValue",
        result.upload !== null
            ? formatMbps(result.upload)
            : "--"
    );

    setText(
        "pingValue",
        result.ping !== null
            ? `${result.ping.toFixed(1)} ms`
            : "--"
    );

    setText(
        "jitterValue",
        result.jitter !== null
            ? `${result.jitter.toFixed(1)} ms`
            : "--"
    );
}


/* =========================================================
   NETWORK QUALITY
========================================================= */

function analyzeNetwork(result) {
    if (!result) return;

    const download = result.download ?? 0;
    const upload = result.upload ?? 0;
    const ping = result.ping ?? 999;
    const jitter = result.jitter ?? 999;
    const packetLoss = result.packetLoss ?? 100;

    /*
       Heuristic quality score.
       Not an official ISP rating.
    */

    const downloadScore = Math.min(
        download / 100,
        1
    ) * 25;

    const uploadScore = Math.min(
        upload / 50,
        1
    ) * 15;

    const pingScore =
        Math.max(0, 1 - ping / 250) * 25;

    const jitterScore =
        Math.max(0, 1 - jitter / 80) * 15;

    const lossScore =
        Math.max(0, 1 - packetLoss / 100) * 20;

    const score = Math.round(
        downloadScore +
        uploadScore +
        pingScore +
        jitterScore +
        lossScore
    );

    setText("qualityScore", score);

    const circle = getElement("scoreCircle");

    if (circle) {
        circle.style.setProperty(
            "--score",
            score
        );

        circle.style.setProperty(
            "--progress",
            `${score}%`
        );

        circle.setAttribute(
            "aria-valuenow",
            score
        );
    }

    let title;
    let description;

    if (score >= 85) {
        title = "عالی";
        description = "کیفیت اتصال اینترنت بسیار خوب است.";
    } else if (score >= 70) {
        title = "خوب";
        description = "اتصال اینترنت برای بیشتر فعالیت‌ها مناسب است.";
    } else if (score >= 50) {
        title = "متوسط";
        description = "اتصال اینترنت برای برخی فعالیت‌ها محدودیت دارد.";
    } else if (score >= 30) {
        title = "ضعیف";
        description = "کیفیت اتصال اینترنت پایین است.";
    } else {
        title = "بسیار ضعیف";
        description = "اتصال اینترنت نیازمند بررسی است.";
    }

    setText("qualityTitle", title);
    setText("qualityDescription", description);


    /* Gaming */

    let gaming;

    if (ping <= 30 && jitter <= 10 && packetLoss <= 1) {
        gaming = "عالی";
    } else if (ping <= 60 && jitter <= 20 && packetLoss <= 2) {
        gaming = "خوب";
    } else if (ping <= 100 && jitter <= 35) {
        gaming = "متوسط";
    } else {
        gaming = "ضعیف";
    }

    setText("gamingResult", gaming);


    /* Video streaming */

    let video;

    if (download >= 25) {
        video = "عالی";
    } else if (download >= 10) {
        video = "خوب";
    } else if (download >= 5) {
        video = "متوسط";
    } else {
        video = "ضعیف";
    }

    setText("videoResult", video);


    /* Video meetings */

    let meeting;

    if (
        upload >= 10 &&
        download >= 10 &&
        ping <= 100 &&
        jitter <= 30
    ) {
        meeting = "عالی";
    } else if (
        upload >= 3 &&
        download >= 5 &&
        ping <= 150
    ) {
        meeting = "خوب";
    } else if (upload >= 1) {
        meeting = "متوسط";
    } else {
        meeting = "ضعیف";
    }

    setText("meetingResult", meeting);


    /* Download */

    let downloadQuality;

    if (download >= 50) {
        downloadQuality = "عالی";
    } else if (download >= 20) {
        downloadQuality = "خوب";
    } else if (download >= 5) {
        downloadQuality = "متوسط";
    } else {
        downloadQuality = "ضعیف";
    }

    setText("downloadResult", downloadQuality);
}


/* =========================================================
   TEST DETAILS
========================================================= */

function displayTestDetails() {
    const duration =
        (state.completedAt - state.startedAt) / 1000;

    setText(
        "testDuration",
        `${duration.toFixed(1)} ثانیه`
    );

    setText(
        "testStatus",
        "آزمایش تکمیل شد"
    );
}


/* =========================================================
   RESET RESULTS
========================================================= */

function resetResults() {
    const ids = [
        "downloadValue",
        "uploadValue",
        "pingValue",
        "jitterValue",
        "localPing",
        "localDownload",
        "localUpload",
        "globalPing",
        "globalDownload",
        "globalUpload"
    ];

    ids.forEach(id => setText(id, "--"));

    setText("qualityScore", "--");
    setText("qualityTitle", "در انتظار آزمایش");
    setText("qualityDescription", "برای بررسی کیفیت اینترنت، آزمایش را شروع کنید.");

    setText("gamingResult", "--");
    setText("videoResult", "--");
    setText("meetingResult", "--");
    setText("downloadResult", "--");

    setText("testDuration", "--");
    setText("testStatus", "در حال آماده‌سازی");

    setStatus("localStatus", "در انتظار");
    setStatus("globalStatus", "در انتظار");

    setText("localNote", "--");
    setText("globalNote", "--");
}


/* =========================================================
   MAIN TEST
========================================================= */

async function startTest() {
    if (state.running) return;

    if (!navigator.onLine) {
        setText(
            "testStatus",
            "اتصال اینترنت برقرار نیست"
        );

        return;
    }

    state.running = true;

    state.startedAt = performance.now();
    state.completedAt = 0;

    state.localServers = [];
    state.globalServers = [];

    state.localResult = null;
    state.globalResult = null;

    resetResults();

    const startButton = getElement("startBtn");

    if (startButton) {
        startButton.disabled = true;
        startButton.textContent = "در حال بررسی...";
    }

    try {
        updateProgress(
            3,
            "در حال دریافت اطلاعات اتصال"
        );

        /*
           IP detection does not block speed testing.
        */

        const ipPromise = getIPInformation();

        updateProgress(
            10,
            "در حال شناسایی سرورهای داخلی"
        );

        state.localResult = await runServerGroup(
            CONFIG.LOCAL_SERVERS,
            "سرور داخلی",
            10,
            45
        );

        displayServerResult(
            state.localResult,
            "local"
        );

        updateProgress(
            48,
            "در حال شناسایی سرورهای خارجی"
        );

        state.globalResult = await runServerGroup(
            CONFIG.GLOBAL_SERVERS,
            "سرور خارجی",
            48,
            85
        );

        displayServerResult(
            state.globalResult,
            "global"
        );

        updateProgress(
            90,
            "در حال تحلیل کیفیت اینترنت"
        );

        await ipPromise;

        /*
           Prefer a complete international result.
           Otherwise use a complete local result.
           Partial results are fallback only.
        */

        let mainResult = null;

        if (state.globalResult?.complete) {
            mainResult = state.globalResult;
        } else if (state.localResult?.complete) {
            mainResult = state.localResult;
        } else if (
            state.globalResult?.download !== null &&
            state.globalResult?.download !== undefined
        ) {
            mainResult = state.globalResult;
        } else if (
            state.localResult?.download !== null &&
            state.localResult?.download !== undefined
        ) {
            mainResult = state.localResult;
        }

        if (mainResult) {
            displayMainMetrics(mainResult);
            analyzeNetwork(mainResult);
        } else {
            setText(
                "testStatus",
                "ارتباط با سرورهای تست ناموفق بود"
            );

            setText(
                "qualityTitle",
                "نتیجه‌ای ثبت نشد"
            );

            setText(
                "qualityDescription",
                "سرورهای تست پاسخ مناسبی ارسال نکردند."
            );
        }

        state.completedAt = performance.now();

        displayTestDetails();

        updateProgress(
            100,
            "آزمایش به پایان رسید"
        );

    } catch (error) {
        console.error("NETSCOPE error:", error);

        setText(
            "testStatus",
            "خطا در اجرای آزمایش"
        );

        setText(
            "qualityDescription",
            error.message || "خطای نامشخص"
        );

    } finally {
        state.running = false;

        if (startButton) {
            startButton.disabled = false;
            startButton.textContent = "شروع بررسی";
        }
    }
}


/* =========================================================
   INITIALIZATION
========================================================= */

function initialize() {
    const startButton = getElement("startBtn");

    if (startButton) {
        startButton.addEventListener(
            "click",
            startTest
        );
    }

    resetResults();

    updateProgress(
        0,
        "آماده بررسی اتصال اینترنت"
    );

    getIPInformation().catch(error => {
        console.warn("Initial IP lookup failed:", error);
    });

    console.log(
        "NETSCOPE v2.1 initialized successfully."
    );
}


/* =========================================================
   START APPLICATION
========================================================= */

if (document.readyState === "loading") {
    document.addEventListener(
        "DOMContentLoaded",
        initialize
    );
} else {
    initialize();
}
