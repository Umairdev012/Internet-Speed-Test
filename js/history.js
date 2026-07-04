/* ==========================================================
   SpeedCheck - Internet Speed Test
   File : js/history.js
   ========================================================== */

const STORAGE_KEY = "speedcheck_history";

/* ======================================
   Helpers
====================================== */

function getHistory() {

    try {

        return JSON.parse(
            localStorage.getItem(STORAGE_KEY)
        ) || [];

    }

    catch {

        return [];

    }

}

function saveHistory(history) {

    localStorage.setItem(

        STORAGE_KEY,

        JSON.stringify(history)

    );

}

/* ======================================
   Add History
====================================== */

function historyAdd(result) {

    const history = getHistory();

    history.unshift(result);

    if (history.length > 20) {

        history.length = 20;

    }

    saveHistory(history);

    historyRender();

    historyUpdateStats();

}

/* ======================================
   Clear
====================================== */

function historyClear() {

    localStorage.removeItem(STORAGE_KEY);

    historyRender();

    historyUpdateStats();

}

/* ======================================
   Render
====================================== */

function historyRender() {

    const list =
        document.getElementById("historyList");

    if (!list) return;

    const history = getHistory();

    if (!history.length) {

        list.innerHTML = `

        <li class="history-empty">

            <i class="fa-solid fa-clock-rotate-left"></i>

            <p>No tests yet.</p>

        </li>

        `;

        return;

    }

    list.innerHTML = history.map(item => `

    <li class="history-item">

        <div class="history-item-header">

            <strong>

                ${item.grade}

            </strong>

            <small>

                ${new Date(item.timestamp)
                    .toLocaleString()}

            </small>

        </div>

        <div class="history-item-speeds">

            <span>

                ↓ ${item.download} Mbps

            </span>

            <span>

                ↑ ${item.upload} Mbps

            </span>

            <span>

                ${item.ping} ms

            </span>

        </div>

    </li>

    `).join("");

}

/* ======================================
   Stats
====================================== */

function historyUpdateStats() {

    const history = getHistory();

    const tests =
        history.length;

    const bestDown =
        tests
            ? Math.max(
                ...history.map(
                    h => h.download
                )
            )
            : 0;

    const bestUp =
        tests
            ? Math.max(
                ...history.map(
                    h => h.upload
                )
            )
            : 0;

    const avgDown =
        tests
            ? history.reduce(
                (t, h) =>
                    t + h.download,
                0
            ) / tests
            : 0;

    const set = (id, value) => {

        const el =
            document.getElementById(id);

        if (!el) return;

        el.textContent = value;

    };

    set("hsTests", tests);

    set(
        "hsBestDown",
        bestDown
            ? bestDown.toFixed(1)
            : "—"
    );

    set(
        "hsBestUp",
        bestUp
            ? bestUp.toFixed(1)
            : "—"
    );

    set(
        "hsAvgDown",
        avgDown
            ? avgDown.toFixed(1)
            : "—"
    );

}

/* ======================================
   Export
====================================== */

window.historyAdd =
    historyAdd;

window.historyClear =
    historyClear;

window.historyRender =
    historyRender;

window.historyUpdateStats =
    historyUpdateStats;