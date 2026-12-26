
const noteForm = document.getElementById("note-form");
const noteTitle = document.getElementById("note-title");
const noteSubject = document.getElementById("note-subject");
const noteContent = document.getElementById("note-content");
const notesList = document.getElementById("notes-list");
const notesSearch = document.getElementById("notes-search");

let notes = JSON.parse(localStorage.getItem("studysmart_notes_v1")) || [];

function saveNotes() {
    localStorage.setItem("studysmart_notes_v1", JSON.stringify(notes));
}

function updateSummary() {
    document.getElementById("total-notes").textContent = notes.length;

    const subjects = new Set(notes.map(note => note.subject));
    document.getElementById("total-subjects").textContent = subjects.size;
}

function renderNotes() {
    const searchTerm = notesSearch.value.trim().toLowerCase();

    const filteredNotes = notes.filter(note =>
        note.title.toLowerCase().includes(searchTerm) ||
        note.subject.toLowerCase().includes(searchTerm) ||
        note.content.toLowerCase().includes(searchTerm)
    );

    notesList.innerHTML = "";

    if (filteredNotes.length === 0) {
        notesList.innerHTML = `
            <p class="empty-message">
                ${notes.length === 0
                    ? "Your saved notes will appear here."
                    : "No notes match your search."}
            </p>
        `;

        updateSummary();
        return;
    }

    filteredNotes.forEach(note => {
        const card = document.createElement("article");
        card.className = "note-card";

        const heading = document.createElement("h3");
        heading.textContent = note.title;

        const subject = document.createElement("p");
        subject.className = "note-subject";
        subject.textContent = note.subject;

        const content = document.createElement("p");
        content.className = "note-preview";
        content.textContent = note.content;

        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-note";
        deleteButton.type = "button";
        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", () => {
            if (confirm("Delete this note?")) {
                notes = notes.filter(item => item.id !== note.id);
                saveNotes();
                renderNotes();
            }
        });

        card.append(heading, subject, content, deleteButton);
        notesList.appendChild(card);
    });

    updateSummary();
}

noteForm.addEventListener("submit", event => {
    event.preventDefault();

    const title = noteTitle.value.trim();
    const subject = noteSubject.value;
    const content = noteContent.value.trim();

    if (!title || !subject || !content) {
        alert("Please complete all fields.");
        return;
    }

    notes.unshift({
        id: Date.now().toString(),
        title,
        subject,
        content
    });

    saveNotes();
    noteForm.reset();
    renderNotes();
});

notesSearch.addEventListener("input", renderNotes);

renderNotes();
