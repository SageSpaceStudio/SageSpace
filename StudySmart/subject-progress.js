
const subjectForm = document.getElementById("subject-form");
const subjectName = document.getElementById("subject-name");
const chapterTarget = document.getElementById("chapter-target");
const subjectList = document.getElementById("subject-list");

let subjects = JSON.parse(localStorage.getItem("studysmart_subjects_v1")) || [];

function saveSubjects() {
    localStorage.setItem("studysmart_subjects_v1", JSON.stringify(subjects));
}

function updateSummary() {
    const totalSubjects = subjects.length;

    const totalChapters = subjects.reduce(
        (sum, subject) => sum + subject.total,
        0
    );

    const completedChapters = subjects.reduce(
        (sum, subject) => sum + subject.completed,
        0
    );

    const percentage = totalChapters === 0
        ? 0
        : Math.round((completedChapters / totalChapters) * 100);

    document.getElementById("total-subjects").textContent = totalSubjects;
    document.getElementById("total-completed").textContent = completedChapters;
    document.getElementById("overall-progress").textContent = percentage + "%";
}

function renderSubjects() {
    subjectList.innerHTML = "";

    if (subjects.length === 0) {
        subjectList.innerHTML = `
            <p class="empty-message">
                Your subjects will appear here. Add your first subject!
            </p>
        `;
        updateSummary();
        return;
    }

    subjects.forEach((subject, index) => {
        const percentage = Math.round(
            (subject.completed / subject.total) * 100
        );

        const card = document.createElement("article");
        card.className = "subject-card";

        card.innerHTML = `
            <div class="subject-card-header">
                <h3></h3>
                <button class="delete-subject" type="button">×</button>
            </div>

            <p class="chapter-count">
                ${subject.completed} of ${subject.total} chapters completed
            </p>

            <div class="subject-progress-track">
                <div class="subject-progress-fill"></div>
            </div>

            <p class="subject-percentage">${percentage}% completed</p>

            <div class="chapter-controls">
                <button class="chapter-minus" type="button">−</button>
                <span>Update chapters</span>
                <button class="chapter-plus" type="button">+</button>
            </div>
        `;

        card.querySelector("h3").textContent = subject.name;
        card.querySelector(".subject-progress-fill").style.width =
            percentage + "%";

        card.querySelector(".chapter-minus").addEventListener("click", () => {
            if (subject.completed > 0) {
                subject.completed--;
                saveSubjects();
                renderSubjects();
            }
        });

        card.querySelector(".chapter-plus").addEventListener("click", () => {
            if (subject.completed < subject.total) {
                subject.completed++;
                saveSubjects();
                renderSubjects();
            }
        });

        card.querySelector(".delete-subject").addEventListener("click", () => {
            if (confirm(`Delete ${subject.name}?`)) {
                subjects.splice(index, 1);
                saveSubjects();
                renderSubjects();
            }
        });

        subjectList.appendChild(card);
    });

    updateSummary();
}

subjectForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const name = subjectName.value.trim();
    const total = Number(chapterTarget.value);

    if (!name || !Number.isInteger(total) || total < 1 || total > 500) {
        alert("Please enter a subject name and a valid chapter total.");
        return;
    }

    if (subjects.some(subject =>
        subject.name.toLowerCase() === name.toLowerCase()
    )) {
        alert("This subject has already been added.");
        return;
    }

    subjects.push({
        name: name,
        total: total,
        completed: 0
    });

    saveSubjects();
    renderSubjects();
    subjectForm.reset();
});

renderSubjects();
