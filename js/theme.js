/* ==========================================================
   SpeedCheck - Internet Speed Test
   File : js/theme.js
   ========================================================== */

const THEME_KEY = "speedcheck_theme";

/* ======================================
   Apply Theme
====================================== */

function applyTheme(theme) {

    document.body.setAttribute(
        "data-theme",
        theme
    );

    const icon =
        document.querySelector(
            "#themeToggle i"
        );

    if (icon) {

        icon.className =
            theme === "dark"
                ? "fa-solid fa-sun"
                : "fa-solid fa-moon";

    }

    localStorage.setItem(
        THEME_KEY,
        theme
    );

    /* Redraw Gauge */

    if (
        typeof Gauge !== "undefined"
    ) {

        Gauge.resize();

    }

    /* Redraw Chart */

    if (
        typeof drawSpeedChart === "function" &&
        appState?.lastResults
    ) {

        drawSpeedChart(

            document.getElementById(
                "speedChart"
            ),

            appState.lastResults.chartData

        );

    }

}

/* ======================================
   Toggle Theme
====================================== */

function toggleTheme() {

    const current =
        document.body.getAttribute(
            "data-theme"
        );

    applyTheme(

        current === "dark"
            ? "light"
            : "dark"

    );

}

/* ======================================
   Init
====================================== */

function themeInit() {

    const saved =

        localStorage.getItem(
            THEME_KEY
        ) ||

        (window.matchMedia(
            "(prefers-color-scheme: dark)"
        ).matches

            ? "dark"

            : "light");

    applyTheme(saved);

    document
        .getElementById(
            "themeToggle"
        )
        ?.addEventListener(
            "click",
            toggleTheme
        );

    window.matchMedia(
        "(prefers-color-scheme: dark)"
    ).addEventListener(
        "change",
        e => {

            if (
                !localStorage.getItem(
                    THEME_KEY
                )
            ) {

                applyTheme(
                    e.matches
                        ? "dark"
                        : "light"
                );

            }

        }
    );

}

/* ======================================
   Export
====================================== */

window.themeInit = themeInit;

window.toggleTheme = toggleTheme;