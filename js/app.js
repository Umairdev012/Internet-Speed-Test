/* ==========================================================
   SpeedCheck - Internet Speed Test
   File : js/app.js
   Part 1
   ========================================================== */

const appState = {

    isRunning: false,

    lastResults: null,

    currentUrl: window.location.href

};

/* ======================================
   DOM Helper
====================================== */

function app$(id) {

    return document.getElementById(id);

}

/* ======================================
   App Init
====================================== */

function appInit() {

    if (typeof Gauge !== "undefined") {

        Gauge.init();

    }

    if (typeof themeInit === "function") {

        themeInit();

    }

    if (typeof historyRender === "function") {

        historyRender();

    }

    if (typeof historyUpdateStats === "function") {

        historyUpdateStats();

    }

    if (typeof fetchConnectionInfo === "function") {

        fetchConnectionInfo();

    }

    bindEvents();

    window.addEventListener("resize", () => {

        if (typeof Gauge !== "undefined") {

            Gauge.resize();

        }

        if (

            typeof drawSpeedChart === "function" &&

            appState.lastResults

        ) {

            drawSpeedChart(

                app$("speedChart"),

                appState.lastResults.chartData

            );

        }

    });

}

/* ======================================
   Start Test
====================================== */

async function startTest() {

    if (appState.isRunning) return;

    appState.isRunning = true;

    app$("startBtn")?.classList.add("running");

    if (app$("startIcon"))

        app$("startIcon").className =
            "fa-solid fa-stop";

    if (app$("startLabel"))

        app$("startLabel").textContent =
            "Stop Test";

    if (app$("startHint"))

        app$("startHint").textContent =
            "Testing your internet connection...";

    if (app$("resultsSection"))

        app$("resultsSection").style.display =
            "none";

    if (app$("chartSection"))

        app$("chartSection").style.display =
            "none";

    if (app$("phasesBar"))

        app$("phasesBar").style.display =
            "flex";

    if (app$("progressWrap"))

        app$("progressWrap").style.display =
            "block";

    if (app$("progressFill"))

        app$("progressFill").style.width =
            "0%";

    [
        "phasePing",
        "phaseDownload",
        "phaseUpload"

    ].forEach(id => {

        const el = app$(id);

        if (!el) return;

        el.classList.remove("active");

        el.classList.remove("done");

    });

    [

        "pingValue",

        "jitterValue",

        "downloadValue",

        "uploadValue"

    ].forEach(id => {

        const el = app$(id);

        if (el)

            el.textContent = "—";

    });

    if (typeof Gauge !== "undefined") {

        Gauge.reset();

        Gauge.setMode("idle");

    }

    try {

        const results =

            await runSpeedTest();

        appState.lastResults =

            results;

        showResults(results);

    }

    catch (error) {

        console.error(error);

        showToast(

            "Speed test failed.",

            "error"

        );

        resetUI();

    }

    finally {

        appState.isRunning = false;

    }

}


/* ======================================
   Stop Test
====================================== */

function stopTest() {

    appState.isRunning = false;

    if (typeof testState !== "undefined") {

        testState.isRunning = false;

    }

    resetUI();

    showToast(
        "Test stopped.",
        "info"
    );

}

/* ======================================
   Show Results
====================================== */

function showResults(results) {

    if (!results) return;

    /* ---------- Gauge ---------- */

    if (typeof Gauge !== "undefined") {

        Gauge.setMode("download");

        Gauge.setValue(
            results.download
        );

    }

    app$("gaugeValue").textContent =
        results.download.toFixed(1);

    app$("gaugeUnit").textContent =
        "Mbps";

    app$("gaugeLabel").textContent =
        "Download";

    /* ---------- Values ---------- */

    app$("resPing").textContent =
        Math.round(results.ping);

    app$("resJitter").textContent =
        results.jitter.toFixed(1);

    app$("resDownload").textContent =
        results.download.toFixed(1);

    app$("resUpload").textContent =
        results.upload.toFixed(1);

    /* ---------- Rating ---------- */

    function rating(value, good, fair) {

        if (value >= good)
            return {
                cls: "great",
                text: "Excellent"
            };

        if (value >= fair)
            return {
                cls: "good",
                text: "Good"
            };

        return {
            cls: "poor",
            text: "Slow"
        };

    }

    function pingRating(value) {

        if (value <= 20)
            return {
                cls: "great",
                text: "Excellent"
            };

        if (value <= 50)
            return {
                cls: "good",
                text: "Good"
            };

        return {
            cls: "poor",
            text: "High"
        };

    }

    const pingRate =
        pingRating(results.ping);

    const jitterRate =
        pingRating(results.jitter);

    const downRate =
        rating(
            results.download,
            100,
            25
        );

    const upRate =
        rating(
            results.upload,
            20,
            5
        );

    [
        ["ratingPing", pingRate],
        ["ratingJitter", jitterRate],
        ["ratingDownload", downRate],
        ["ratingUpload", upRate]

    ].forEach(([id, data]) => {

        const el = app$(id);

        if (!el) return;

        el.className =
            "result-rating " +
            data.cls;

        el.textContent =
            data.text;

    });

    /* ---------- Grade ---------- */

    let score = 0;

    score +=
        Math.min(
            results.download,
            100
        );

    score +=
        Math.min(
            results.upload * 2,
            40
        );

    score +=
        Math.max(
            0,
            30 - results.ping
        );

    let grade = "D";

    if (score >= 150)
        grade = "A+";
    else if (score >= 120)
        grade = "A";
    else if (score >= 90)
        grade = "B";
    else if (score >= 60)
        grade = "C";

    app$("summaryScore").textContent =
        grade;

    /* ---------- Summary ---------- */

    let title =
        "Slow Connection";

    let desc =
        "Basic browsing only.";

    let icon =
        "fa-solid fa-triangle-exclamation";

    if (results.download >= 100) {

        title =
            "Blazing Fast";

        desc =
            "Perfect for gaming, streaming and heavy downloads.";

        icon =
            "fa-solid fa-bolt";

    }

    else if (
        results.download >= 50
    ) {

        title =
            "Excellent";

        desc =
            "Ideal for work, streaming and gaming.";

        icon =
            "fa-solid fa-circle-check";

    }

    else if (
        results.download >= 25
    ) {

        title =
            "Good";

        desc =
            "Suitable for everyday internet use.";

        icon =
            "fa-solid fa-thumbs-up";

    }

    app$("summaryTitle").textContent =
        title;

    app$("summaryDesc").textContent =
        desc;

    app$("summaryIcon").className =
        icon;

    /* ---------- Use Cases ---------- */

    function setUseCase(id, ok) {

        const item = app$(id);

        if (!item) return;

        item.classList.toggle(
            "fail",
            !ok
        );

        const badge =
            item.querySelector(
                ".usecase-badge"
            );

        if (badge) {

            badge.textContent =
                ok ? "✓" : "✗";

        }

    }

    setUseCase(
        "ucStreaming",
        results.download >= 25
    );

    setUseCase(
        "ucGaming",
        results.download >= 15 &&
        results.ping <= 50
    );

    setUseCase(
        "ucVideo",
        results.download >= 5
    );

    setUseCase(
        "ucBrowsing",
        results.download >= 2
    );

    setUseCase(
        "ucDownload",
        results.download >= 10
    );

    setUseCase(
        "ucSmartHome",
        results.download >= 5
    );

    app$("resultsTime").textContent =
        new Date().toLocaleString();

    app$("resultsSection").style.display =
        "block";

    app$("chartSection").style.display =
        "block";

    drawSpeedChart(
        app$("speedChart"),
        results.chartData
    );

    historyAdd({

        id: Date.now(),

        timestamp:
            new Date().toISOString(),

        ping:
            Math.round(results.ping),

        jitter:
            Number(
                results.jitter.toFixed(1)
            ),

        download:
            Number(
                results.download.toFixed(1)
            ),

        upload:
            Number(
                results.upload.toFixed(1)
            ),

        grade,

        location:
            app$("connLocation")
                ?.textContent ||
            "Unknown",

        isp:
            app$("connISP")
                ?.textContent ||
            "Unknown"

    });

    resetUI();

}



/* ======================================
   Reset UI
====================================== */

function resetUI() {

    appState.isRunning = false;

    app$("startBtn")?.classList.remove("running");

    if (app$("startIcon"))
        app$("startIcon").className =
            "fa-solid fa-play";

    if (app$("startLabel"))
        app$("startLabel").textContent =
            "Start Test";

    if (app$("startHint"))
        app$("startHint").textContent =
            "Click to measure your internet speed";

    if (app$("phasesBar"))
        app$("phasesBar").style.display =
            "none";

    if (app$("progressWrap"))
        app$("progressWrap").style.display =
            "none";

    if (app$("progressFill"))
        app$("progressFill").style.width =
            "0%";

    [
        "phasePing",
        "phaseDownload",
        "phaseUpload"

    ].forEach(id => {

        const el = app$(id);

        if (!el) return;

        el.classList.remove("active");
        el.classList.remove("done");

    });

}

/* ======================================
   Toast
====================================== */

let toastTimer = null;

function showToast(

    message,

    type = "success"

) {

    const toast =
        app$("toast");

    const icon =
        app$("toastIcon");

    const msg =
        app$("toastMsg");

    if (!toast) return;

    msg.textContent = message;

    icon.className =
        "fa-solid fa-circle-check";

    icon.style.color =
        "#10B981";

    if (type === "error") {

        icon.className =
            "fa-solid fa-circle-xmark";

        icon.style.color =
            "#EF4444";

    }

    if (type === "info") {

        icon.className =
            "fa-solid fa-circle-info";

        icon.style.color =
            "#3B82F6";

    }

    toast.classList.add("show");

    clearTimeout(toastTimer);

    toastTimer = setTimeout(() => {

        toast.classList.remove("show");

    }, 2500);

}

/* ======================================
   Build Result Text
====================================== */

function buildShareText() {

    if (!appState.lastResults)
        return "";

    return `SpeedCheck Results

Download : ${appState.lastResults.download.toFixed(1)} Mbps
Upload   : ${appState.lastResults.upload.toFixed(1)} Mbps
Ping     : ${Math.round(appState.lastResults.ping)} ms
Jitter   : ${appState.lastResults.jitter.toFixed(1)} ms`;

}

/* ======================================
   Copy
====================================== */

async function copyResults() {

    if (!appState.lastResults) {

        showToast(
            "No results.",
            "info"
        );

        return;

    }

    await navigator.clipboard.writeText(

        buildShareText()

    );

    showToast(
        "Copied successfully."
    );

}

/* ======================================
   Share
====================================== */

async function shareResults() {

    if (!appState.lastResults) {

        showToast(
            "No results.",
            "info"
        );

        return;

    }

    if (navigator.share) {

        try {

            await navigator.share({

                title:
                    "SpeedCheck",

                text:
                    buildShareText(),

                url:
                    location.href

            });

        }

        catch {}

    }

    else {

        copyResults();

    }

}




/* ======================================
   Bind Events
====================================== */

function bindEvents() {

    /* ---------- Start / Stop ---------- */

    app$("startBtn")?.addEventListener("click", () => {

        if (appState.isRunning) {

            stopTest();

        } else {

            startTest();

        }

    });

    /* ---------- Theme ---------- */

    app$("themeToggle")
        ?.addEventListener(
            "click",
            toggleTheme
        );

    /* ---------- History ---------- */

    function openHistory() {

        app$("historyPanel")
            ?.classList.add("open");

        app$("panelOverlay")
            ?.classList.add("active");

        historyRender();

    }

    function closeHistory() {

        app$("historyPanel")
            ?.classList.remove("open");

        app$("panelOverlay")
            ?.classList.remove("active");

    }

    app$("historyToggle")
        ?.addEventListener(
            "click",
            openHistory
        );

    app$("historyClose")
        ?.addEventListener(
            "click",
            closeHistory
        );

    app$("panelOverlay")
        ?.addEventListener(
            "click",
            closeHistory
        );

    /* ---------- Buttons ---------- */

    app$("retestBtn")
        ?.addEventListener(
            "click",
            startTest
        );

    app$("copyBtn")
        ?.addEventListener(
            "click",
            copyResults
        );

    app$("shareBtn")
        ?.addEventListener(
            "click",
            shareResults
        );

    app$("clearHistoryBtn")
        ?.addEventListener(
            "click",
            () => {

                if (
                    confirm(
                        "Clear all history?"
                    )
                ) {

                    historyClear();

                    showToast(
                        "History cleared"
                    );

                }

            }
        );

    /* ---------- ESC ---------- */

    document.addEventListener(
        "keydown",
        e => {

            if (
                e.key === "Escape"
            ) {

                closeHistory();

            }

        }
    );

    /* ---------- Resize ---------- */

    window.addEventListener(
        "resize",
        () => {

            if (
                typeof Gauge !== "undefined"
            ) {

                Gauge.resize();

            }

            if (

                appState.lastResults &&

                typeof drawSpeedChart === "function"

            ) {

                drawSpeedChart(

                    app$("speedChart"),

                    appState.lastResults.chartData

                );

            }

        }
    );

}

/* ======================================
   DOM Ready
====================================== */

document.addEventListener(

    "DOMContentLoaded",

    () => {

        appInit();

    }

);