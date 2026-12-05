
const gameArea = document.getElementById("game-area");
const gameContent = document.getElementById("game-content");
const gameTitle = document.getElementById("game-title");
const question = document.getElementById("question");
const feedback = document.getElementById("feedback");

let firstCard = null;
let locked = false;
let matches = 0;
let scoreSubmitted = false;

// Flask API address
const API_URL = `http://${window.location.hostname}:5000`;

async function submitScore(game, score) {
    if (scoreSubmitted) return;

    scoreSubmitted = true;
    feedback.textContent = "Saving your score...";

    try {
        const response = await fetch(`${API_URL}/scores`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                game: game,
                score: score
            })
        });

        if (!response.ok) {
            throw new Error("Score submission failed");
        }

        const result = await response.json();

        feedback.textContent =
            `🎉 ${result.message}! Your score: ${score}`;
    } catch (error) {
        scoreSubmitted = false;
        feedback.textContent =
            "Unable to save score. Please try again.";

        console.error("Score submission error:", error);
    }
}

function startGame(game) {
    document.querySelector("main > h2").classList.add("hidden");
    document.querySelector(".games").classList.add("hidden");
    gameArea.classList.remove("hidden");

    feedback.textContent = "";
    scoreSubmitted = false;

    if (game === "memory") {
        gameTitle.textContent = "🧠 Memory Match";
        question.textContent = "Find the matching animals!";
        startMemory();
    }

    if (game === "math") {
        gameTitle.textContent = "🔢 Number Picnic";
        startMath();
    }

    if (game === "alphabet") {
        gameTitle.textContent = "🔤 ABC Garden";
        startAlphabet();
    }
}

function goHome() {
    gameArea.classList.add("hidden");
    document.querySelector("main > h2").classList.remove("hidden");
    document.querySelector(".games").classList.remove("hidden");
    gameContent.innerHTML = "";
}

function startMemory() {
    const animals = ["🐶", "🐱", "🐸", "🐼"];
    const cards = [...animals, ...animals];

    cards.sort(() => Math.random() - 0.5);

    firstCard = null;
    locked = false;
    matches = 0;

    gameContent.innerHTML = "";

    cards.forEach(animal => {
        const card = document.createElement("button");
        card.className = "choice";
        card.textContent = "❔";
        card.dataset.animal = animal;

        card.onclick = () => {
            if (locked || card.textContent !== "❔") return;

            card.textContent = animal;

            if (!firstCard) {
                firstCard = card;
                return;
            }

            if (firstCard === card) return;

            if (firstCard.dataset.animal === animal) {
                matches++;
                firstCard = null;

                feedback.textContent = "Great match! ⭐";

                if (matches === 4) {
                    feedback.textContent =
                        "🎉 Amazing! You found every pair!";

                    submitScore("Memory Match", 100);
                }
            } else {
                locked = true;

                const previousCard = firstCard;
                firstCard = null;

                setTimeout(() => {
                    previousCard.textContent = "❔";
                    card.textContent = "❔";
                    locked = false;
                }, 800);
            }
        };

        gameContent.appendChild(card);
    });
}

function startMath() {
    const number = Math.floor(Math.random() * 5) + 1;

    question.textContent = "How many apples can you count?";

    gameContent.innerHTML = `
        <div style="width:100%;font-size:38px">
            ${"🍎".repeat(number)}
        </div>
    `;

    for (let i = 1; i <= 5; i++) {
        const button = document.createElement("button");
        button.className = "choice";
        button.textContent = i;

        button.onclick = () => {
            if (scoreSubmitted) return;

            if (i === number) {
                feedback.textContent =
                    "Correct! Great counting! 🌟";

                gameContent.querySelectorAll("button").forEach(btn => {
                    btn.disabled = true;
                });

                submitScore("Number Picnic", 20);
            } else {
                feedback.textContent = "Good try! Count again!";
            }
        };

        gameContent.appendChild(button);
    }
}

function startAlphabet() {
    const letters = [
        { letter: "A", animal: "🐜", name: "Ant" },
        { letter: "B", animal: "🐻", name: "Bear" },
        { letter: "C", animal: "🐱", name: "Cat" },
        { letter: "D", animal: "🐶", name: "Dog" }
    ];

    const item = letters[
        Math.floor(Math.random() * letters.length)
    ];

    question.textContent =
        `Which animal starts with letter ${item.letter}?`;

    gameContent.innerHTML = "";

    const choices = [
        item,
        ...letters.filter(x => x.letter !== item.letter)
            .sort(() => Math.random() - 0.5)
            .slice(0, 2)
    ].sort(() => Math.random() - 0.5);

    choices.forEach(choice => {
        const button = document.createElement("button");
        button.className = "choice";
        button.textContent = choice.animal;

        button.onclick = () => {
            if (scoreSubmitted) return;

            if (choice.letter === item.letter) {
                feedback.textContent =
                    `Excellent! ${item.letter} is for ${item.name}! ⭐`;

                gameContent.querySelectorAll("button").forEach(btn => {
                    btn.disabled = true;
                });

                submitScore("ABC Garden", 25);
            } else {
                feedback.textContent = "Try again! 😊";
            }
        };

        gameContent.appendChild(button);
    });
}

