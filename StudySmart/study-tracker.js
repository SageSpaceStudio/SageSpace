
const timerDisplay = document.getElementById("timer");
const subjectInput = document.getElementById("subject");

const startButton = document.getElementById("start-button");
const pauseButton = document.getElementById("pause-button");
const stopButton = document.getElementById("stop-button");
const resetButton = document.getElementById("reset-button");

const timerMessage = document.getElementById("timer-message");
const totalTimeDisplay = document.getElementById("total-time");
const sessionList = document.getElementById("session-list");

const STORAGE_KEY = "studysmart_study_sessions_v1";

let elapsedSeconds = 0;
let startedAt = null;
let interval = null;
let running = false;

let sessions = [];

function loadSessions() {
  try {
    const saved = JSON.parse(
      localStorage.getItem(STORAGE_KEY) || "[]"
    );

    sessions = Array.isArray(saved) ? saved : [];
  } catch (error) {
    sessions = [];
  }
}

function saveSessions() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(sessions));
}

function formatTime(seconds) {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;

  return [hours, minutes, secs]
    .map(number => String(number).padStart(2, "0"))
    .join(":");
}

function updateTimer() {
  let total = elapsedSeconds;

  if (running && startedAt !== null) {
    total += Math.floor((Date.now() - startedAt) / 1000);
  }

  timerDisplay.textContent = formatTime(total);
}

function getToday() {
  const now = new Date();

  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function renderSessions() {
  sessionList.innerHTML = "";

  const today = getToday();

  const todaysSessions = sessions.filter(
    session => session.date === today
  );

  const totalSeconds = todaysSessions.reduce(
    (total, session) => total + session.seconds,
    0
  );

  const totalMinutes = Math.floor(totalSeconds / 60);

  totalTimeDisplay.textContent =
    `Total study time today: ${totalMinutes} minutes`;

  if (todaysSessions.length === 0) {
    sessionList.textContent =
      "No sessions yet. Start studying to see your progress! 🌱";
    return;
  }

  todaysSessions.slice().reverse().forEach(session => {
    const item = document.createElement("div");
    item.className = "session-item";

    const subject = document.createElement("strong");
    subject.textContent = session.subject;

    const duration = document.createElement("span");
    duration.textContent = formatTime(session.seconds);

    item.appendChild(subject);
    item.appendChild(duration);

    sessionList.appendChild(item);
  });
}

function updateButtons() {
  startButton.disabled = running;
  pauseButton.disabled = !running;
  stopButton.disabled = elapsedSeconds === 0 && !running;
  subjectInput.disabled = running || elapsedSeconds > 0;
}

startButton.addEventListener("click", function() {
  if (running) return;

  if (elapsedSeconds === 0 && !subjectInput.value.trim()) {
    timerMessage.textContent =
      "Please enter the subject you're studying first.";
    subjectInput.focus();
    return;
  }

  running = true;
  startedAt = Date.now();

  interval = setInterval(updateTimer, 250);

  timerMessage.textContent = "You're doing great. Keep going! 💚";

  updateButtons();
  updateTimer();
});

pauseButton.addEventListener("click", function() {
  if (!running) return;

  elapsedSeconds += Math.floor(
    (Date.now() - startedAt) / 1000
  );

  running = false;
  startedAt = null;

  clearInterval(interval);

  timerMessage.textContent =
    "Session paused. Take a breath!";

  updateButtons();
  updateTimer();
});

stopButton.addEventListener("click", function() {
  if (running) {
    elapsedSeconds += Math.floor(
      (Date.now() - startedAt) / 1000
    );
  }

  running = false;
  startedAt = null;

  clearInterval(interval);

  if (elapsedSeconds > 0) {
    sessions.push({
      subject: subjectInput.value.trim() || "Study Session",
      seconds: elapsedSeconds,
      date: getToday()
    });

    saveSessions();
    renderSessions();

    timerMessage.textContent =
      "Session saved successfully! Great work! ✨";
  }

  elapsedSeconds = 0;

  updateTimer();
  updateButtons();

  subjectInput.disabled = false;
  subjectInput.value = "";
});

resetButton.addEventListener("click", function() {
  running = false;
  startedAt = null;
  elapsedSeconds = 0;

  clearInterval(interval);

  updateTimer();
  updateButtons();

  subjectInput.disabled = false;

  timerMessage.textContent =
    "Timer reset. Ready for a fresh session!";
});

loadSessions();
renderSessions();
updateTimer();
updateButtons();
