/* =========================================
   CHRONOPULSE SMART STOPWATCH
========================================= */


let startTime = 0;
let elapsedTime = 0;
let timer = null;

let running = false;

let laps = [];
let lastLapTime = 0;


/* ELEMENTS */

const display = document.getElementById("display");
const milliseconds = document.getElementById("milliseconds");

const startBtn = document.getElementById("startBtn");
const lapBtn = document.getElementById("lapBtn");
const resetBtn = document.getElementById("resetBtn");

const ring = document.getElementById("ring");

const statusText = document.getElementById("statusText");
const statusDot = document.getElementById("statusDot");

const focusText = document.getElementById("focusText");

const bestLap = document.getElementById("bestLap");
const averageLap = document.getElementById("averageLap");
const lapCount = document.getElementById("lapCount");
const score = document.getElementById("score");

const lapList = document.getElementById("lapList");
const sessionBadge = document.getElementById("sessionBadge");


/* =========================================
   FORMAT TIME
========================================= */

function formatTime(ms) {

    let totalMilliseconds = ms;

    let hours = Math.floor(totalMilliseconds / 3600000);

    totalMilliseconds %= 3600000;

    let minutes = Math.floor(totalMilliseconds / 60000);

    totalMilliseconds %= 60000;

    let seconds = Math.floor(totalMilliseconds / 1000);

    let milli = totalMilliseconds % 1000;


    return (
        String(hours).padStart(2, "0") +
        ":" +
        String(minutes).padStart(2, "0") +
        ":" +
        String(seconds).padStart(2, "0")
    );
}


function formatLap(ms) {

    let seconds = Math.floor(ms / 1000);

    let milli = ms % 1000;

    return (
        String(seconds).padStart(2, "0") +
        "." +
        String(milli).padStart(3, "0")
    );
}


/* =========================================
   UPDATE DISPLAY
========================================= */

function updateDisplay() {

    let currentTime = elapsedTime;

    if (running) {

        currentTime =
            Date.now() - startTime;

    }


    display.textContent = formatTime(currentTime);

    milliseconds.textContent =
        String(currentTime % 1000).padStart(3, "0") +
        " ms";


    updateRing(currentTime);

    updateFocusMessage(currentTime);
}


/* =========================================
   CIRCULAR PROGRESS
========================================= */

function updateRing(time) {

    /*
       Every 60 seconds = one full visual cycle
    */

    let seconds = (time / 1000) % 60;

    let degree = seconds * 6;


    ring.style.background = `
        conic-gradient(
            #22d3ee 0deg,
            #8b5cf6 ${degree}deg,
            rgba(255,255,255,.08) ${degree}deg
        )
    `;
}


/* =========================================
   FOCUS MESSAGE
========================================= */

function updateFocusMessage(time) {

    let seconds = Math.floor(time / 1000);


    if (!running && time === 0) {

        focusText.textContent =
            "Waiting for your focus...";

        return;

    }


    if (running) {

        if (seconds < 10) {

            focusText.textContent =
                "Getting into the zone...";

        }

        else if (seconds < 30) {

            focusText.textContent =
                "Focus mode activated";

        }

        else if (seconds < 60) {

            focusText.textContent =
                "You're building momentum";

        }

        else if (seconds < 120) {

            focusText.textContent =
                "Deep focus detected";

        }

        else {

            focusText.textContent =
                "🔥 Legendary focus";

        }

    }

}


/* =========================================
   START / PAUSE
========================================= */

function toggleTimer() {

    if (!running) {

        startTime =
            Date.now() - elapsedTime;

        timer =
            setInterval(updateDisplay, 10);

        running = true;


        startBtn.innerHTML =
            "<span>Ⅱ</span> PAUSE";

        lapBtn.disabled = false;

        statusText.textContent =
            "RUNNING";

        statusDot.style.background =
            "#22d3ee";

        document.body.classList.add("running");

    }

    else {

        clearInterval(timer);

        elapsedTime =
            Date.now() - startTime;

        running = false;


        startBtn.innerHTML =
            "<span>▶</span> RESUME";

        statusText.textContent =
            "PAUSED";

        statusDot.style.background =
            "#f59e0b";

        document.body.classList.remove("running");


        updateDisplay();

    }

}


/* =========================================
   LAP
========================================= */

function recordLap() {

    if (!running) return;


    let currentTime =
        Date.now() - startTime;


    let lapTime =
        currentTime - lastLapTime;


    lastLapTime =
        currentTime;


    laps.push(lapTime);


    renderLaps();

    updateStats();

}


/* =========================================
   RENDER LAPS
========================================= */

function renderLaps() {

    if (laps.length === 0) {

        lapList.innerHTML = `
            <div class="empty">

                <div class="empty-icon">
                    ⏱
                </div>

                <h3>Your timeline is empty</h3>

                <p>
                    Start the stopwatch and create your first lap.
                </p>

            </div>
        `;

        return;

    }


    let fastest =
        Math.min(...laps);

    let slowest =
        Math.max(...laps);


    lapList.innerHTML = "";


    /*
       Newest lap first
    */

    [...laps]
        .reverse()
        .forEach((lap, reverseIndex) => {

            let realIndex =
                laps.length - reverseIndex;


            let className = "lap-item";

            let badge = "";


            if (lap === fastest && laps.length > 1) {

                className += " fastest";

                badge =
                    `<span class="badge">⚡ FASTEST</span>`;

            }


            if (
                lap === slowest &&
                laps.length > 1 &&
                slowest !== fastest
            ) {

                className += " slowest";

                badge =
                    `<span class="badge">🐢 SLOWEST</span>`;

            }


            let item =
                document.createElement("div");

            item.className = className;


            item.innerHTML = `

                <div class="lap-number">
                    #${String(realIndex).padStart(2, "0")}
                </div>

                <div class="lap-label">
                    Interval ${realIndex}
                    ${badge}
                </div>

                <div class="lap-time">
                    ${formatLap(lap)}
                </div>

            `;


            lapList.appendChild(item);

        });


    sessionBadge.textContent =
        `${laps.length} LAP${laps.length > 1 ? "S" : ""}`;
}


/* =========================================
   STATISTICS
========================================= */

function updateStats() {

    if (laps.length === 0) {

        bestLap.textContent =
            "--:--:---";

        averageLap.textContent =
            "--:--:---";

        lapCount.textContent =
            "0";

        score.textContent =
            "--%";

        return;

    }


    let fastest =
        Math.min(...laps);

    let total =
        laps.reduce(
            (sum, value) => sum + value,
            0
        );

    let average =
        total / laps.length;


    bestLap.textContent =
        formatLap(fastest);


    averageLap.textContent =
        formatLap(average);


    lapCount.textContent =
        laps.length;


    /*
       Consistency score

       Smaller difference between
       laps = higher score
    */

    if (laps.length >= 2) {

        let variance =
            laps.map(
                lap => Math.abs(lap - average)
            );


        let avgDifference =
            variance.reduce(
                (a, b) => a + b,
                0
            ) / laps.length;


        let consistency =
            Math.max(
                0,
                Math.round(
                    100 -
                    (avgDifference / average) * 100
                )
            );


        score.textContent =
            consistency + "%";

    }

    else {

        score.textContent =
            "100%";

    }

}


/* =========================================
   RESET
========================================= */

function resetTimer() {

    clearInterval(timer);

    running = false;

    elapsedTime = 0;

    startTime = 0;

    lastLapTime = 0;

    laps = [];


    startBtn.innerHTML =
        "<span>▶</span> START";

    lapBtn.disabled = true;


    statusText.textContent =
        "READY";

    statusDot.style.background =
        "#64748b";


    focusText.textContent =
        "Waiting for your focus...";


    document.body.classList.remove("running");


    display.textContent =
        "00:00:00";

    milliseconds.textContent =
        "000 ms";


    ring.style.background = `
        conic-gradient(
            #22d3ee 0deg,
            #8b5cf6 0deg,
            rgba(255,255,255,.08) 0deg
        )
    `;


    renderLaps();

    updateStats();

}


/* =========================================
   BUTTON EVENTS
========================================= */

startBtn.addEventListener(
    "click",
    toggleTimer
);


lapBtn.addEventListener(
    "click",
    recordLap
);


resetBtn.addEventListener(
    "click",
    resetTimer
);


/* =========================================
   KEYBOARD CONTROLS
========================================= */

document.addEventListener(
    "keydown",
    function(event) {

        /*
           Space = Start / Pause
        */

        if (event.code === "Space") {

            event.preventDefault();

            toggleTimer();

        }


        /*
           L = Lap
        */

        if (
            event.key.toLowerCase() === "l"
        ) {

            recordLap();

        }


        /*
           R = Reset
        */

        if (
            event.key.toLowerCase() === "r"
        ) {

            resetTimer();

        }

    }
);


/* =========================================
   INITIAL STATE
========================================= */

updateDisplay();
updateStats();