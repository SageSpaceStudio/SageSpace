
const form = document.getElementById("card-form");
const questionInput = document.getElementById("question");
const answerInput = document.getElementById("answer");

const flashcard = document.getElementById("flashcard");
const cardLabel = document.getElementById("card-label");
const cardContent = document.getElementById("card-content");
const cardCounter = document.getElementById("card-counter");
const flipHint = document.getElementById("flip-hint");
const emptyMessage = document.getElementById("empty-message");

const STORAGE_KEY = "studysmart_flashcards_v1";

let cards = [];
let currentIndex = 0;
let showingAnswer = false;

function saveCards() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(cards));
}

function loadCards() {
  try {
    const saved = JSON.parse(
      localStorage.getItem(STORAGE_KEY) || "[]"
    );

    if (Array.isArray(saved)) {
      cards = saved.filter(card =>
        card &&
        typeof card.question === "string" &&
        typeof card.answer === "string"
      );
    }
  } catch (error) {
    console.error("Could not load flashcards:", error);
    cards = [];
  }
}

function renderCard() {
  if (cards.length === 0) {
    cardLabel.textContent = "YOUR FLASHCARDS";
    cardContent.textContent = "Your first flashcard awaits!";
    cardCounter.textContent = "0 / 0";
    flipHint.textContent = "Add a card to get started!";
    emptyMessage.style.display = "block";
    flashcard.style.display = "flex";
    return;
  }

  emptyMessage.style.display = "none";
  flashcard.style.display = "flex";

  const card = cards[currentIndex];

  cardLabel.textContent = showingAnswer ? "ANSWER" : "QUESTION";

  cardContent.textContent = showingAnswer
    ? card.answer
    : card.question;

  flipHint.textContent = showingAnswer
    ? "Tap to see question ↻"
    : "Tap to reveal answer ↻";

  cardCounter.textContent =
    `${currentIndex + 1} / ${cards.length}`;
}

function flipCard() {
  if (cards.length === 0) return;

  showingAnswer = !showingAnswer;
  renderCard();
}

flashcard.addEventListener("click", flipCard);

flashcard.addEventListener("keydown", function(event) {
  if (event.key === "Enter" || event.key === " ") {
    event.preventDefault();
    flipCard();
  }
});

form.addEventListener("submit", function(event) {
  event.preventDefault();

  const question = questionInput.value.trim();
  const answer = answerInput.value.trim();

  if (!question || !answer) return;

  cards.push({ question, answer });

  currentIndex = cards.length - 1;
  showingAnswer = false;

  saveCards();
  renderCard();

  form.reset();
  questionInput.focus();
});

document.getElementById("next-button")
  .addEventListener("click", function() {
    if (cards.length === 0) return;

    currentIndex = (currentIndex + 1) % cards.length;
    showingAnswer = false;
    renderCard();
  });

document.getElementById("previous-button")
  .addEventListener("click", function() {
    if (cards.length === 0) return;

    currentIndex =
      (currentIndex - 1 + cards.length) % cards.length;

    showingAnswer = false;
    renderCard();
  });

document.getElementById("shuffle-button")
  .addEventListener("click", function() {
    if (cards.length < 2) return;

    for (let i = cards.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));

      [cards[i], cards[j]] = [cards[j], cards[i]];
    }

    currentIndex = 0;
    showingAnswer = false;

    saveCards();
    renderCard();
  });

loadCards();
renderCard();


