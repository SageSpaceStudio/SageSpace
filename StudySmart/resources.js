
const resourceForm = document.getElementById("resource-form");
const resourcesList = document.getElementById("resources-list");
const searchInput = document.getElementById("resource-search");
const subjectFilter = document.getElementById("subject-filter");

const totalResourcesDisplay = document.getElementById("total-resources");
const totalSubjectsDisplay = document.getElementById("total-subjects");

const STORAGE_KEY = "studysmart_resources_v1";

let resources = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];

function saveResources() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(resources));
}

function updateSummary() {
    totalResourcesDisplay.textContent = resources.length;

    const subjects = [...new Set(resources.map(resource => resource.subject))];
    totalSubjectsDisplay.textContent = subjects.length;
}

function renderResources() {
    const searchTerm = searchInput.value.toLowerCase().trim();
    const selectedSubject = subjectFilter.value;

    const filteredResources = resources.filter(resource => {
        const matchesSearch =
            resource.title.toLowerCase().includes(searchTerm) ||
            resource.description.toLowerCase().includes(searchTerm) ||
            resource.subject.toLowerCase().includes(searchTerm);

        const matchesSubject =
            selectedSubject === "all" ||
            resource.subject === selectedSubject;

        return matchesSearch && matchesSubject;
    });

    resourcesList.innerHTML = "";

    if (filteredResources.length === 0) {
        resourcesList.innerHTML = `
            <div class="empty-state">
                <span>📚</span>
                <h3>${resources.length === 0 ? "Your library is waiting!" : "No resources found"}</h3>
                <p>${resources.length === 0
                    ? "Add your first learning resource above."
                    : "Try another search or subject filter."}</p>
            </div>
        `;
        updateSummary();
        return;
    }

    filteredResources.forEach(resource => {
        const card = document.createElement("article");
        card.className = "resource-card";

        const top = document.createElement("div");
        top.className = "resource-card-top";

        const subject = document.createElement("span");
        subject.className = "resource-subject";
        subject.textContent = resource.subject;

        const type = document.createElement("span");
        type.className = "resource-type";
        type.textContent = resource.type;

        top.append(subject, type);

        const title = document.createElement("h3");
        title.textContent = resource.title;

        const description = document.createElement("p");
        description.textContent = resource.description || "No description added.";

        const actions = document.createElement("div");
        actions.className = "resource-card-actions";

        const link = document.createElement("a");
        link.className = "open-resource";
        link.href = resource.link;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        link.textContent = "Open resource ↗";

        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-resource";
        deleteButton.type = "button";
        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", () => {
            resources = resources.filter(item => item.id !== resource.id);
            saveResources();
            renderResources();
        });

        actions.append(link, deleteButton);
        card.append(top, title, description, actions);
        resourcesList.appendChild(card);
    });

    updateSummary();
}

resourceForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const title = document.getElementById("resource-title").value.trim();
    const subject = document.getElementById("resource-subject").value;
    const type = document.getElementById("resource-type").value;
    const link = document.getElementById("resource-link").value.trim();
    const description = document.getElementById("resource-description").value.trim();

    if (!title || !subject || !type || !link) {
        alert("Please complete all required fields.");
        return;
    }

    try {
        const parsedURL = new URL(link);

        if (parsedURL.protocol !== "https:" && parsedURL.protocol !== "http:") {
            alert("Please enter a valid web link starting with http:// or https://");
            return;
        }
    } catch {
        alert("Please enter a valid web link.");
        return;
    }

    const newResource = {
        id: Date.now().toString(),
        title,
        subject,
        type,
        link,
        description
    };

    resources.unshift(newResource);

    saveResources();
    resourceForm.reset();
    renderResources();
});

searchInput.addEventListener("input", renderResources);
subjectFilter.addEventListener("change", renderResources);

renderResources();
