
const taskList = document.querySelector("#task-list");
const taskForm = document.querySelector("#add-task-form");
const taskInput = document.querySelector("#new-task-input");

const completedCounter = document.querySelector(
  ".overview-grid .stat-card:nth-child(2) h3"
);

const progressFill = document.querySelector(".progress-fill");
const progressMessage = document.querySelector(".progress-message p");

const STORAGE_KEY = "studysmart_tasks_v2";
const OLD_STORAGE_KEY = "studysmart_tasks_v1";

let tasks = [];

function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function loadTasks() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);

    if (saved) {
      const parsed = JSON.parse(saved);

      if (Array.isArray(parsed)) {
        tasks = parsed;
        return;
      }
    }

    const oldTasks = [...taskList.querySelectorAll(".task-row")];

    const oldProgress = JSON.parse(
      localStorage.getItem(OLD_STORAGE_KEY) || "null"
    );

    tasks = oldTasks.map((row, index) => ({
      text: row.textContent.trim(),
      completed: oldProgress
        ? oldProgress[index] === true
        : row.querySelector("input").checked
    }));

    saveTasks();

  } catch (error) {
    console.error("Could not load tasks:", error);
  }
}

function updateProgress() {
  const completed = tasks.filter(task => task.completed).length;
  const total = tasks.length;

  const percentage = total === 0
    ? 0
    : Math.round((completed / total) * 100);

  completedCounter.textContent = completed;
  progressFill.style.width = percentage + "%";

  progressMessage.textContent =
    `${completed} of ${total} tasks completed (${percentage}%).`;
}

function renderTasks() {
  taskList.innerHTML = "";

  tasks.forEach((task, index) => {
    const row = document.createElement("div");
    row.className = "task-row";

    if (task.completed) {
      row.classList.add("completed");
    }

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = task.completed;
    checkbox.setAttribute("aria-label", "Complete task");

    checkbox.addEventListener("change", () => {
      tasks[index].completed = checkbox.checked;
      saveTasks();
      renderTasks();
    });

    const taskText = document.createElement("span");
    taskText.textContent = task.text;
    taskText.className = "task-text";

    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.className = "delete-task";
    deleteButton.textContent = "×";
    deleteButton.setAttribute("aria-label", "Delete " + task.text);
    deleteButton.title = "Delete task";

    deleteButton.addEventListener("click", () => {
      tasks.splice(index, 1);
      saveTasks();
      renderTasks();
    });

    row.appendChild(checkbox);
    row.appendChild(taskText);
    row.appendChild(deleteButton);

    taskList.appendChild(row);
  });

  updateProgress();
}

taskForm.addEventListener("submit", function(event) {
  event.preventDefault();

  const text = taskInput.value.trim();

  if (!text) return;

  tasks.push({
    text: text,
    completed: false
  });

  saveTasks();
  renderTasks();

  taskInput.value = "";
  taskInput.focus();
});

loadTasks();
renderTasks();

