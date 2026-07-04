/* ==========================================================
   SpeedCheck - Internet Speed Test
   File : js/gauge.js
   Part 1
   ========================================================== */

const Gauge = (() => {

    let canvas;
    let ctx;

    let width = 0;
    let height = 0;
    let centerX = 0;
    let centerY = 0;
    let radius = 0;

    let currentValue = 0;
    let targetValue = 0;

    let currentMode = "idle";

    const MAX_SPEED = 200;

    const COLORS = {

        idle: "#94A3B8",

        ping: "#F59E0B",

        download: "#06B6D4",

        upload: "#10B981"

    };

    /* ======================================
       INIT
    ====================================== */

    function init() {

        canvas = document.getElementById("speedGauge");

        if (!canvas) return;

        ctx = canvas.getContext("2d");

        resize();

    }

    /* ======================================
       RESIZE
    ====================================== */

    function resize() {

        if (!canvas) return;

        const ratio =
            window.devicePixelRatio || 1;

        const rect =
            canvas.getBoundingClientRect();

        canvas.width =
            rect.width * ratio;

        canvas.height =
            rect.height * ratio;

        ctx.setTransform(
            ratio,
            0,
            0,
            ratio,
            0,
            0
        );

        width = rect.width;

        height = rect.height;

        centerX = width / 2;

        centerY = height - 12;

        radius =
            Math.min(width, height * 2) * 0.42;

        draw();

    }

    /* ======================================
       HELPERS
    ====================================== */

    function degToRad(deg) {

        return deg * Math.PI / 180;

    }

    function getThemeColor(name) {

        const styles =
            getComputedStyle(document.body);

        const value =
            styles.getPropertyValue(name);

        return value.trim();

    }

    function valueToAngle(value) {

        const percent =
            Math.max(
                0,
                Math.min(
                    value / MAX_SPEED,
                    1
                )
            );

        return degToRad(
            180 + percent * 180
        );

    }

    function clearCanvas() {

        ctx.clearRect(
            0,
            0,
            width,
            height
        );

    }

    /* ======================================
       DRAW
    ====================================== */

    function draw() {

        if (!ctx) return;

        clearCanvas();

        drawBackgroundArc();

        drawTicks();

        drawLabels();

        drawNeedle();

        drawCenter();

    }

    /* ======================================
       BACKGROUND ARC
    ====================================== */

    function drawBackgroundArc() {

        ctx.beginPath();

        ctx.lineWidth = 18;

        ctx.lineCap = "round";

        ctx.strokeStyle =
            getThemeColor("--border") ||
            "#E2E8F0";

        ctx.arc(

            centerX,

            centerY,

            radius,

            Math.PI,

            2 * Math.PI

        );

        ctx.stroke();

        ctx.beginPath();

        ctx.strokeStyle =
            COLORS[currentMode];

        ctx.arc(

            centerX,

            centerY,

            radius,

            Math.PI,

            valueToAngle(currentValue)

        );

        ctx.stroke();

    }
  
        /* ======================================
       TICKS
    ====================================== */

    function drawTicks() {

        const major = 10;

        const minor = 5;

        for (let i = 0; i <= major * minor; i++) {

            const angle =
                Math.PI +
                (i / (major * minor)) * Math.PI;

            const outerX =
                centerX + Math.cos(angle) * radius;

            const outerY =
                centerY + Math.sin(angle) * radius;

            const innerRadius =
                i % minor === 0
                    ? radius - 18
                    : radius - 10;

            const innerX =
                centerX +
                Math.cos(angle) * innerRadius;

            const innerY =
                centerY +
                Math.sin(angle) * innerRadius;

            ctx.beginPath();

            ctx.lineWidth =
                i % minor === 0 ? 2 : 1;

            ctx.strokeStyle =
                getThemeColor("--text2") ||
                "#94A3B8";

            ctx.moveTo(innerX, innerY);

            ctx.lineTo(outerX, outerY);

            ctx.stroke();

        }

    }

    /* ======================================
       LABELS
    ====================================== */

    function drawLabels() {

        ctx.fillStyle =
            getThemeColor("--text2") ||
            "#64748B";

        ctx.font =
            "600 13px Inter, sans-serif";

        ctx.textAlign = "center";

        const labels = [
            0,
            20,
            40,
            60,
            80,
            100,
            120,
            140,
            160,
            180,
            200
        ];

        labels.forEach((speed, index) => {

            const angle =
                Math.PI +
                (index / (labels.length - 1)) *
                Math.PI;

            const labelRadius =
                radius - 38;

            const x =
                centerX +
                Math.cos(angle) *
                labelRadius;

            const y =
                centerY +
                Math.sin(angle) *
                labelRadius;

            ctx.fillText(
                speed,
                x,
                y + 5
            );

        });

    }

    /* ======================================
       CENTER CIRCLE
    ====================================== */

    function drawCenter() {

        ctx.beginPath();

        ctx.fillStyle =
            COLORS[currentMode];

        ctx.arc(

            centerX,

            centerY,

            10,

            0,

            Math.PI * 2

        );

        ctx.fill();

        ctx.beginPath();

        ctx.fillStyle = "#FFFFFF";

        ctx.arc(

            centerX,

            centerY,

            4,

            0,

            Math.PI * 2

        );

        ctx.fill();

    }





        /* ======================================
       NEEDLE
    ====================================== */

    function drawNeedle() {

        const angle = valueToAngle(currentValue);

        const length = radius - 30;

        const x =
            centerX +
            Math.cos(angle) * length;

        const y =
            centerY +
            Math.sin(angle) * length;

        ctx.save();

        ctx.beginPath();

        ctx.lineWidth = 4;

        ctx.lineCap = "round";

        ctx.strokeStyle =
            COLORS[currentMode];

        ctx.moveTo(centerX, centerY);

        ctx.lineTo(x, y);

        ctx.stroke();

        ctx.restore();

    }

    /* ======================================
       ANIMATION
    ====================================== */

    function animate() {

        const diff =
            targetValue - currentValue;

        if (Math.abs(diff) < 0.1) {

            currentValue = targetValue;

            draw();

            return;

        }

        currentValue += diff * 0.08;

        draw();

        requestAnimationFrame(animate);

    }

    /* ======================================
       API
    ====================================== */

    function setValue(value) {

        targetValue =
            Math.max(
                0,
                Math.min(
                    value,
                    MAX_SPEED
                )
            );

        requestAnimationFrame(
            animate
        );

    }

    function setMode(mode) {

        currentMode =
            COLORS[mode]
                ? mode
                : "idle";

        draw();

    }

    function reset() {

        currentValue = 0;

        targetValue = 0;

        currentMode = "idle";

        draw();

    }

    /* ======================================
       EXPORT
    ====================================== */

    return {

        init,

        resize,

        setValue,

        setMode,

        reset

    };

})();