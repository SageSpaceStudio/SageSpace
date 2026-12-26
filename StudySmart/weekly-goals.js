
const goalForm = document.getElementById("goal-form");
const goalTitle = document.getElementById("goal-title");
const goalTarget = document.getElementById("goal-target");
const goalsList = document.getElementById("goals-list");

let goals = JSON.parse(localStorage.getItem("studysmart_weekly_goals_v1")) || [];

function saveGoals() {
  localStorage.setItem(
    "studysmart_weekly_goals_v1",
    JSON.stringify(goals)
  );
}

function updateProgress() {
  const totalTarget = goals.reduce((sum, goal) => sum + goal.target, 0);
  const totalCompleted = goals.reduce((sum, goal) => sum + goal.completed, 0);

  const percentage = totalTarget === 0
    ? 0
    : Math.round((totalCompleted / totalTarget) * 100);

  document.getElementById("goal-percentage").textContent = percentage + "%";

  const message = percentage === 100
    ? "You did it! Amazing work this week! 🎉"
    : percentage >= 50
      ? "You're making great progress. Keep going!"
      : "Your week starts with one small step.";

  document.getElementById("goal-message").textContent = message;
}

function renderGoals() {
  goalsList.innerHTML = "";

  if (goals.length === 0) {
    goalsList.innerHTML =
      '<p class="empty-message">Your weekly goals will appear here.</p>';
    updateProgress();
    return;
  }

  goals.forEach(goal => {
    const card = document.createElement("div");
    card.className = "weekly-goal-card";

    const heading = document.createElement("h3");
    heading.textContent = goal.title;

    const count = document.createElement("p");
    count.className = "goal-count";
    count.textContent = `${goal.completed} of ${goal.target} completed`;

    const progress = document.createElement("div");
    progress.className = "individual-progress";

    const fill = document.createElement("div");
    fill.className = "individual-progress-fill";
    fill.style.width = `${Math.min(100, (goal.completed / goal.target) * 100)}%`;

    progress.appendChild(fill);

    const actions = document.createElement("div");
    actions.className = "goal-actions";

    const completeButton = document.createElement("button");
    completeButton.type = "button";
    completeButton.textContent = "+ 1 completed";
    completeButton.disabled = goal.completed >= goal.target;

    completeButton.addEventListener("click", () => {
      if (goal.completed < goal.target) {
        goal.completed++;
        saveGoals();
        renderGoals();
      }
    });

    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.textContent = "Delete";
    deleteButton.className = "delete-goal";

    deleteButton.addEventListener("click", () => {
      if (confirm("Delete this weekly goal?")) {
        goals = goals.filter(item => item.id !== goal.id);
        saveGoals();
        renderGoals();
      }
    });

    actions.append(completeButton, deleteButton);
    card.append(heading, count, progress, actions);
    goalsList.appendChild(card);
  });

  updateProgress();
}

goalForm.addEventListener("submit", event => {
  event.preventDefault();

  const title = goalTitle.value.trim();
  const target = Number(goalTarget.value);

  if (!title || !Number.isInteger(target) || target < 1 || target > 100) {
    alert("Please enter a goal and a target between 1 and 100.");
    return;
  }

  goals.push({
    id: Date.now().toString(),
    title,
    target,
    completed: 0
  });

  saveGoals();
  goalForm.reset();
  renderGoals();
});

renderGoals();
