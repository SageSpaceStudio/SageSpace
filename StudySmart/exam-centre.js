
const examDateInput = document.getElementById("examDate");
const daysLeftDisplay = document.getElementById("daysLeft");
const countdownText = document.getElementById("countdownText");

const topicInput = document.getElementById("topicInput");
const addTopicBtn = document.getElementById("addTopicBtn");
const topicList = document.getElementById("topicList");

const progressPercent = document.getElementById("progressPercent");
const progressFill = document.getElementById("progressFill");
const progressMessage = document.getElementById("progressMessage");

let topics = JSON.parse(
    localStorage.getItem("studysmart_exam_topics") || "[]"
);

function saveTopics() {
    localStorage.setItem(
        "studysmart_exam_topics",
        JSON.stringify(topics)
    );
}

function updateProgress() {
    const total = topics.length;
    const completed = topics.filter(topic => topic.completed).length;

    const percent = total === 0
        ? 0
        : Math.round((completed / total) * 100);

    progressPercent.textContent = percent + "%";
    progressFill.style.width = percent + "%";

    if (total === 0) {
        progressMessage.textContent =
            "Start with one topic. You've got this!";
    } else if (percent === 100) {
        progressMessage.textContent =
            "Amazing! You've revised every topic.";
    } else {
        progressMessage.textContent =
            completed + " of " + total + " topics completed.";
    }
}

function renderTopics() {
    topicList.innerHTML = "";

    if (topics.length === 0) {
        topicList.innerHTML =
            '<p class="empty-message">Add your subjects and chapters to begin.</p>';
        updateProgress();
        return;
    }

    topics.forEach((topic, index) => {
        const row = document.createElement("div");
        row.className = "topic-item";

        if (topic.completed) {
            row.classList.add("completed");
        }

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = topic.completed;

        checkbox.addEventListener("change", () => {
            topics[index].completed = checkbox.checked;
            saveTopics();
            renderTopics();
        });

        const name = document.createElement("span");
        name.textContent = topic.name;

        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-topic";
        deleteButton.textContent = "×";
        deleteButton.setAttribute("aria-label", "Delete topic");

        deleteButton.addEventListener("click", () => {
            topics.splice(index, 1);
            saveTopics();
            renderTopics();
        });

        row.appendChild(checkbox);
        row.appendChild(name);
        row.appendChild(deleteButton);

        topicList.appendChild(row);
    });

    updateProgress();
}

function addTopic() {
    const name = topicInput.value.trim();

    if (name === "") {
        topicInput.focus();
        return;
    }

    topics.push({
        name: name,
        completed: false
    });

    topicInput.value = "";

    saveTopics();
    renderTopics();
}

addTopicBtn.addEventListener("click", addTopic);

topicInput.addEventListener("keydown", event => {
    if (event.key === "Enter") {
        addTopic();
    }
});

function updateCountdown() {
    if (!examDateInput.value) {
        daysLeftDisplay.textContent = "—";
        countdownText.textContent = "days remaining";
        return;
    }

    const selectedDate = new Date(
        examDateInput.value + "T00:00:00"
    );

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const difference = selectedDate - today;
    const days = Math.ceil(
        difference / (1000 * 60 * 60 * 24)
    );

    if (days > 0) {
        daysLeftDisplay.textContent = days;
        countdownText.textContent = "days remaining";
    } else if (days === 0) {
        daysLeftDisplay.textContent = "Today";
        countdownText.textContent = "your exam day";
    } else {
        daysLeftDisplay.textContent = "0";
        countdownText.textContent = "exam date has passed";
    }
}

examDateInput.addEventListener("change", () => {
    localStorage.setItem(
        "studysmart_exam_date",
        examDateInput.value
    );

    updateCountdown();
});

const savedExamDate = localStorage.getItem("studysmart_exam_date");

if (savedExamDate) {
    examDateInput.value = savedExamDate;
}

updateCountdown();
renderTopics();
