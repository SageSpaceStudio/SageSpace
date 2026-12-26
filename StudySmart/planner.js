
document.addEventListener("DOMContentLoaded", () => {

    // DATE
    const dateElement = document.getElementById("current-date");

    dateElement.textContent = new Date().toLocaleDateString("en-IN", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric"
    });

    // STORAGE
    let timetable = JSON.parse(
        localStorage.getItem("studysmart_timetable_v1") || "[]"
    );

    let tasks = JSON.parse(
        localStorage.getItem("studysmart_planner_tasks_v1") || "[]"
    );

    let deadlines = JSON.parse(
        localStorage.getItem("studysmart_deadlines_v1") || "[]"
    );

    function saveData() {
        localStorage.setItem("studysmart_timetable_v1", JSON.stringify(timetable));
        localStorage.setItem("studysmart_planner_tasks_v1", JSON.stringify(tasks));
        localStorage.setItem("studysmart_deadlines_v1", JSON.stringify(deadlines));
    }

    function createElement(tag, className, text) {
        const element = document.createElement(tag);
        if (className) element.className = className;
        if (text !== undefined) element.textContent = text;
        return element;
    }

    // TIMETABLE
    const timetableForm = document.getElementById("timetable-form");
    const timetableList = document.getElementById("timetable-list");

    function renderTimetable() {
        timetableList.replaceChildren();

        if (timetable.length === 0) {
            timetableList.append(
                createElement("p", "empty-message", "Your timetable will appear here.")
            );
            return;
        }

        timetable.sort((a, b) => a.time.localeCompare(b.time));

        timetable.forEach((item, index) => {
            const row = createElement("div", "planner-item");
            const details = createElement("div", "planner-item-details");

            details.append(
                createElement("strong", "", item.subject),
                createElement("span", "", item.time)
            );

            const remove = createElement("button", "delete-button", "×");
            remove.type = "button";
            remove.setAttribute("aria-label", "Delete timetable entry");
            remove.addEventListener("click", () => {
                timetable.splice(index, 1);
                saveData();
                renderTimetable();
            });

            row.append(details, remove);
            timetableList.append(row);
        });
    }

    timetableForm.addEventListener("submit", (event) => {
        event.preventDefault();

        const subject = document.getElementById("schedule-subject").value.trim();
        const time = document.getElementById("schedule-time").value;

        if (!subject || !time) return;

        timetable.push({ subject, time });
        saveData();
        renderTimetable();
        timetableForm.reset();
    });

    // TASKS
    const taskForm = document.getElementById("planner-task-form");
    const taskInput = document.getElementById("planner-task-input");
    const taskList = document.getElementById("planner-task-list");

    function renderTasks() {
        taskList.replaceChildren();

        if (tasks.length === 0) {
            taskList.append(
                createElement("p", "empty-message", "Your tasks will appear here.")
            );
            return;
        }

        tasks.forEach((task, index) => {
            const row = createElement("div", "planner-item");
            const label = createElement("label", "planner-task-label");
            const checkbox = document.createElement("input");

            checkbox.type = "checkbox";
            checkbox.checked = task.completed;

            const text = createElement("span", "", task.text);

            if (task.completed) text.classList.add("completed");

            checkbox.addEventListener("change", () => {
                tasks[index].completed = checkbox.checked;
                saveData();
                renderTasks();
            });

            label.append(checkbox, text);

            const remove = createElement("button", "delete-button", "×");
            remove.type = "button";
            remove.setAttribute("aria-label", "Delete task");
            remove.addEventListener("click", () => {
                tasks.splice(index, 1);
                saveData();
                renderTasks();
            });

            row.append(label, remove);
            taskList.append(row);
        });
    }

    taskForm.addEventListener("submit", (event) => {
        event.preventDefault();

        const text = taskInput.value.trim();
        if (!text) return;

        tasks.push({ text, completed: false });
        saveData();
        renderTasks();
        taskForm.reset();
    });

    // DEADLINES
    const deadlineForm = document.getElementById("deadline-form");
    const deadlineList = document.getElementById("deadline-list");

    function renderDeadlines() {
        deadlineList.replaceChildren();

        if (deadlines.length === 0) {
            deadlineList.append(
                createElement("p", "empty-message", "No deadlines added yet.")
            );
            return;
        }

        deadlines.sort((a, b) => a.date.localeCompare(b.date));

        deadlines.forEach((item, index) => {
            const row = createElement("div", "planner-item");
            const details = createElement("div", "planner-item-details");

            const date = new Date(item.date + "T00:00:00");
            const formattedDate = date.toLocaleDateString("en-IN", {
                day: "numeric",
                month: "short",
                year: "numeric"
            });

            details.append(
                createElement("strong", "", item.name),
                createElement("span", "", formattedDate)
            );

            const remove = createElement("button", "delete-button", "×");
            remove.type = "button";
            remove.setAttribute("aria-label", "Delete deadline");
            remove.addEventListener("click", () => {
                deadlines.splice(index, 1);
                saveData();
                renderDeadlines();
            });

            row.append(details, remove);
            deadlineList.append(row);
        });
    }

    deadlineForm.addEventListener("submit", (event) => {
        event.preventDefault();

        const name = document.getElementById("deadline-name").value.trim();
        const date = document.getElementById("deadline-date").value;

        if (!name || !date) return;

        deadlines.push({ name, date });
        saveData();
        renderDeadlines();
        deadlineForm.reset();
    });

    // INITIAL DISPLAY
    renderTimetable();
    renderTasks();
    renderDeadlines();

});
