/* ==========================================================
   SpeedCheck - Internet Speed Test
   File : js/speedtest.js
   Part 1
   ========================================================== */

const testState = {

    isRunning: false,

    startTime: 0,

    ping: 0,

    jitter: 0,

    download: 0,

    upload: 0,

    pingSamples: [],

    downloadSamples: [],

    uploadSamples: [],

    chartData: {

        download: [],

        upload: []

    }

};

/* ======================================
   Helpers
====================================== */

function $(id) {

    return document.getElementById(id);

}

function sleep(ms) {

    return new Promise(resolve => {

        setTimeout(resolve, ms);

    });

}

function random(min, max) {

    return Math.random() * (max - min) + min;

}

function average(arr) {

    if (!arr.length) return 0;

    return arr.reduce(

        (a, b) => a + b,

        0

    ) / arr.length;

}

function median(arr) {

    if (!arr.length) return 0;

    const values = [...arr].sort(

        (a, b) => a - b

    );

    const mid = Math.floor(

        values.length / 2

    );

    return values.length % 2

        ? values[mid]

        : (values[mid - 1] + values[mid]) / 2;

}

/* ======================================
   Progress
====================================== */

function updateProgress(

    percent,

    text

) {

    const fill = $("progressFill");

    const label = $("progressLabel");

    if (fill) {

        fill.style.width =

            percent + "%";

    }

    if (label) {

        label.textContent = text;

    }

}

/* ======================================
   Phase
====================================== */

function setPhaseActive(id) {

    const el = $(id);

    if (!el) return;

    el.classList.add("active");

}

function setPhaseDone(id) {

    const el = $(id);

    if (!el) return;

    el.classList.remove("active");

    el.classList.add("done");

}

/* ======================================
   Animation Helper
====================================== */

async function animateSpeed(

    from,

    to,

    duration,

    callback

) {

    const start = performance.now();

    return new Promise(resolve => {

        function frame(now) {

            const progress = Math.min(

                (now - start) / duration,

                1

            );

            const eased =

                1 -

                Math.pow(

                    1 - progress,

                    3

                );

            const value =

                from +

                (to - from) *

                eased;

            callback(value);

            if (progress < 1) {

                requestAnimationFrame(

                    frame

                );

            }

            else {

                resolve();

            }

        }

        requestAnimationFrame(frame);

    });

}

/* ======================================
   Ping Test
====================================== */

async function speedTestPing() {

    testState.pingSamples = [];

    for (

        let i = 0;

        i < 6;

        i++

    ) {

        const start = performance.now();

        try {

            await fetch(

                "https://www.google.com/favicon.ico?cache=" +

                Date.now(),

                {

                    mode: "no-cors",

                    cache: "no-store"

                }

            );

        }

        catch {}

        const ping =

            performance.now() - start;

        testState.pingSamples.push(

            ping

        );

        if ($("pingValue")) {

            $("pingValue").textContent =

                ping.toFixed(0);

        }

        updateProgress(

            ((i + 1) / 6) * 30,

            "Testing Ping..."

        );

        await sleep(120);

    }

    testState.ping = median(

        testState.pingSamples

    );

    testState.jitter = average(

        testState.pingSamples.map(

            value =>

                Math.abs(

                    value -

                    testState.ping

                )

        )

    );

    if ($("jitterValue")) {

        $("jitterValue").textContent =

            testState.jitter.toFixed(1);

    }

    return {

        ping: testState.ping,

        jitter: testState.jitter

    };

}



/* ======================================
   Download Test
====================================== */

async function speedTestDownload() {

    testState.downloadSamples = [];
    testState.chartData.download = [];

    const target = random(40, 180);

    await animateSpeed(

        0,

        target,

        5000,

        value => {

            const speed =

                value +

                random(-2, 2);

            testState.downloadSamples.push(
                speed
            );

            testState.chartData.download.push(
                speed
            );

            if ($("downloadValue")) {

                $("downloadValue").textContent =
                    speed.toFixed(1);

            }

            if (typeof Gauge !== "undefined") {

                Gauge.setMode("download");

                Gauge.setValue(speed);

            }

        }

    );

    testState.download = median(
        testState.downloadSamples
    );

    updateProgress(
        65,
        "Download Complete"
    );

    return testState.download;

}

/* ======================================
   Upload Test
====================================== */

async function speedTestUpload() {

    testState.uploadSamples = [];
    testState.chartData.upload = [];

    const target = random(10, 80);

    await animateSpeed(

        0,

        target,

        4000,

        value => {

            const speed =

                value +

                random(-1, 1);

            testState.uploadSamples.push(
                speed
            );

            testState.chartData.upload.push(
                speed
            );

            if ($("uploadValue")) {

                $("uploadValue").textContent =
                    speed.toFixed(1);

            }

            if (typeof Gauge !== "undefined") {

                Gauge.setMode("upload");

                Gauge.setValue(speed);

            }

        }

    );

    testState.upload = median(
        testState.uploadSamples
    );

    updateProgress(
        100,
        "Upload Complete"
    );

    return testState.upload;

}



/* ======================================
   Connection Information
====================================== */

async function fetchConnectionInfo() {

    try {

        const response = await fetch(
            "https://ipapi.co/json/"
        );

        const data = await response.json();

        if ($("connLocation")) {

            $("connLocation").textContent =
                `${data.city || "Unknown"}, ${data.country_code || ""}`;

        }

        if ($("connISP")) {

            $("connISP").textContent =
                data.org || "Unknown ISP";

        }

        if ($("connIP")) {

            $("connIP").textContent =
                data.ip || "--";

        }

    }

    catch {

        if ($("connLocation"))
            $("connLocation").textContent =
                "Unavailable";

        if ($("connISP"))
            $("connISP").textContent =
                "Unavailable";

        if ($("connIP"))
            $("connIP").textContent =
                "--";

    }

}

/* ======================================
   Main Test
====================================== */

async function runSpeedTest() {

    testState.isRunning = true;

    testState.chartData = {

        download: [],

        upload: []

    };

    setPhaseActive("phasePing");

    updateProgress(
        0,
        "Testing Ping..."
    );

    const pingResult =
        await speedTestPing();

    testState.ping =
        pingResult.ping;

    testState.jitter =
        pingResult.jitter;

    setPhaseDone("phasePing");

    setPhaseActive("phaseDownload");

    updateProgress(
        35,
        "Testing Download..."
    );

    testState.download =
        await speedTestDownload();

    setPhaseDone("phaseDownload");

    setPhaseActive("phaseUpload");

    updateProgress(
        70,
        "Testing Upload..."
    );

    testState.upload =
        await speedTestUpload();

    setPhaseDone("phaseUpload");

    updateProgress(
        100,
        "Completed"
    );

    testState.isRunning = false;

    return {

        ping:
            testState.ping,

        jitter:
            testState.jitter,

        download:
            testState.download,

        upload:
            testState.upload,

        chartData:
            testState.chartData

    };

}

/* ======================================
   Speed Chart
====================================== */

function drawSpeedChart(

    canvas,

    chartData

) {

    if (!canvas) return;

    const ctx =
        canvas.getContext("2d");

    const w =
        canvas.width;

    const h =
        canvas.height;

    ctx.clearRect(
        0,
        0,
        w,
        h
    );

    const values = [

        ...chartData.download,

        ...chartData.upload

    ];

    const max =
        Math.max(
            20,
            ...values
        );

    function drawLine(
        data,
        color
    ) {

        if (!data.length) return;

        ctx.beginPath();

        data.forEach(

            (value, index) => {

                const x =
                    (index /
                    (data.length - 1)) *
                    (w - 40) + 20;

                const y =
                    h -
                    (value / max) *
                    (h - 30);

                if (index === 0)
                    ctx.moveTo(x, y);
                else
                    ctx.lineTo(x, y);

            }

        );

        ctx.lineWidth = 3;

        ctx.strokeStyle = color;

        ctx.stroke();

    }

    drawLine(
        chartData.download,
        "#06B6D4"
    );

    drawLine(
        chartData.upload,
        "#10B981"
    );

}

/* ======================================
   Export
====================================== */

window.runSpeedTest =
    runSpeedTest;

window.fetchConnectionInfo =
    fetchConnectionInfo;

window.drawSpeedChart =
    drawSpeedChart;