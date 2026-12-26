
const timerDisplay = document.getElementById("timer");
const modeTitle = document.getElementById("mode-title");
const startButton = document.getElementById("start-button");
const resetButton = document.getElementById("reset-button");
const modeButtons = document.querySelectorAll(".mode-button");
const sessionCountDisplay = document.getElementById("session-count");
const focusTimeDisplay = document.getElementById("focus-time");
const timerMessage = document.getElementById("timer-message");

let selectedMode = "focus";
let timeLeft = 25 * 60;
let timerInterval = null;
let isRunning = false;

const today = new Date().toLocaleDateString();
const storageKey = "studysmart_focus_room_v1";

let dailyStats;

try {
    dailyStats = JSON.parse(localStorage.getItem(storageKey));
} catch (error) {
    dailyStats = null;
}

if (!dailyStats || dailyStats.date !== today) {
    dailyStats = {
        date: today,
        sessions: 0,
        focusSeconds: 0
    };
}

function saveStats() {
    localStorage.setItem(storageKey, JSON.stringify(dailyStats));
}

function updateStats() {
    sessionCountDisplay.textContent = dailyStats.sessions;

    const minutes = Math.floor(dailyStats.focusSeconds / 60);
    focusTimeDisplay.textContent = minutes + " min";
}

function updateTimerDisplay() {
    const minutes = Math.floor(timeLeft / 60);
    const seconds = timeLeft % 60;

    timerDisplay.textContent =
        String(minutes).padStart(2, "0") + ":" +
        String(seconds).padStart(2, "0");
}

function stopTimer() {
    clearInterval(timerInterval);
    timerInterval = null;
    isRunning = false;
    startButton.textContent = "Start focusing";
    saveStats();
}

function selectMode(button) {
    stopTimer();

    selectedMode = button.dataset.mode;
    timeLeft = Number(button.dataset.minutes) * 60;

    modeButtons.forEach(function (item) {
        item.classList.remove("active");
    });

    button.classList.add("active");

    if (selectedMode === "focus") {
        modeTitle.textContent = "Time to focus";
        timerMessage.textContent = "Small steps. Strong progress.";
    } else if (selectedMode === "short") {
        modeTitle.textContent = "Take a short break";
        timerMessage.textContent = "Rest is part of progress.";
    } else {
        modeTitle.textContent = "Take a longer break";
        timerMessage.textContent = "Recharge. You've earned it.";
    }

    updateTimerDisplay();
}

function finishTimer() {
    stopTimer();

    if (selectedMode === "focus") {
        dailyStats.sessions += 1;
        saveStats();
        updateStats();

        timerMessage.textContent = "Focus session complete. Well done!";
        modeTitle.textContent = "Session complete!";
    } else {
        timerMessage.textContent = "Break complete. Ready when you are!";
        modeTitle.textContent = "Break finished!";
    }

    alert(selectedMode === "focus"
        ? "Amazing! Your focus session is complete."
        : "Your break is complete. Welcome back!");
}

function startTimer() {
    if (isRunning) {
        stopTimer();
        timerMessage.textContent = "Timer paused. Resume whenever you're ready.";
        return;
    }

    isRunning = true;
    startButton.textContent = "Pause";
    timerMessage.textContent = "You've got this. Stay focused!";

    timerInterval = setInterval(function () {
        if (timeLeft > 0) {
            timeLeft--;

            // Save each second of actual focus time immediately.
            if (selectedMode === "focus") {
                dailyStats.focusSeconds += 1;
                saveStats();
                updateStats();
            }

            updateTimerDisplay();
        } else {
            finishTimer();
        }
    }, 1000);
}

function resetTimer() {
    stopTimer();

    const activeButton = document.querySelector(".mode-button.active");
    timeLeft = Number(activeButton.dataset.minutes) * 60;

    updateTimerDisplay();
    timerMessage.textContent = "Timer reset. Start whenever you're ready.";
}

modeButtons.forEach(function (button) {
    button.addEventListener("click", function () {
        selectMode(button);
    });
});

startButton.addEventListener("click", startTimer);
resetButton.addEventListener("click", resetTimer);

// Save statistics when the user leaves the page.
window.addEventListener("pagehide", saveStats);

updateTimerDisplay();
updateStats();
