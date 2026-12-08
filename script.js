
"use strict";

// HTML elements
const dealerCardsElement = document.getElementById("dealer-cards");
const playerCardsElement = document.getElementById("player-cards");

const dealerScoreElement = document.getElementById("dealer-score");
const playerScoreElement = document.getElementById("player-score");

const gameMessageElement = document.getElementById("game-message");

const newGameButton = document.getElementById("new-game-btn");
const hitButton = document.getElementById("hit-btn");
const standButton = document.getElementById("stand-btn");

// Game variables
let deck = [];
let playerCards = [];
let dealerCards = [];

let gameOver = true;
let dealerHiddenCard = true;

// Card suits
const suits = ["♠", "♥", "♦", "♣"];

// Card ranks
const ranks = [
    "A", "2", "3", "4", "5", "6", "7",
    "8", "9", "10", "J", "Q", "K"
];

// Create a deck of 52 cards
function createDeck() {
    deck = [];

    for (let suit of suits) {
        for (let rank of ranks) {

            let value;

            if (rank === "A") {
                value = 11;
            } else if (["J", "Q", "K"].includes(rank)) {
                value = 10;
            } else {
                value = Number(rank);
            }

            deck.push({
                rank: rank,
                suit: suit,
                value: value
            });
        }
    }

    shuffleDeck();
}

// Shuffle the deck
function shuffleDeck() {
    for (let i = deck.length - 1; i > 0; i--) {

        const randomIndex = Math.floor(Math.random() * (i + 1));

        [deck[i], deck[randomIndex]] =
            [deck[randomIndex], deck[i]];
    }
}

// Draw one card
function drawCard() {
    return deck.pop();
}

// Calculate the total score
function calculateScore(cards) {
    let score = 0;
    let aceCount = 0;

    for (let card of cards) {
        score += card.value;

        if (card.rank === "A") {
            aceCount++;
        }
    }

    // Change Ace from 11 to 1 if score exceeds 21
    while (score > 21 && aceCount > 0) {
        score -= 10;
        aceCount--;
    }

    return score;
}

// Display a playing card
function createCardElement(card, hidden = false) {
    const cardElement = document.createElement("div");
    cardElement.classList.add("card");

    if (hidden) {
        cardElement.classList.add("card-back");
        cardElement.textContent = "🂠";
        return cardElement;
    }

    const isRed = card.suit === "♥" || card.suit === "♦";

    if (isRed) {
        cardElement.classList.add("red");
    }

    const top = document.createElement("span");
    top.textContent = card.rank + card.suit;

    const center = document.createElement("span");
    center.textContent = card.suit;
    center.style.textAlign = "center";

    const bottom = document.createElement("span");
    bottom.classList.add("card-bottom");
    bottom.textContent = card.rank + card.suit;

    cardElement.appendChild(top);
    cardElement.appendChild(center);
    cardElement.appendChild(bottom);

    return cardElement;
}

// Display all cards on the table
function renderCards() {
    dealerCardsElement.innerHTML = "";
    playerCardsElement.innerHTML = "";

    dealerCards.forEach((card, index) => {
        const isHidden = dealerHiddenCard && index === 1;

        dealerCardsElement.appendChild(
            createCardElement(card, isHidden)
        );
    });

    playerCards.forEach(card => {
        playerCardsElement.appendChild(
            createCardElement(card)
        );
    });

    // Show player's complete score
    playerScoreElement.textContent =
        calculateScore(playerCards);

    // Hide dealer's hole-card value during player's turn
    if (dealerHiddenCard) {
        dealerScoreElement.textContent =
            dealerCards.length > 0
                ? dealerCards[0].value
                : 0;
    } else {
        dealerScoreElement.textContent =
            calculateScore(dealerCards);
    }
}

// Start a new game
function startGame() {
    createDeck();

    playerCards = [];
    dealerCards = [];

    gameOver = false;
    dealerHiddenCard = true;

    // Deal two cards to each player
    playerCards.push(drawCard());
    dealerCards.push(drawCard());

    playerCards.push(drawCard());
    dealerCards.push(drawCard());

    renderCards();

    gameMessageElement.textContent =
        "Your turn! Choose Hit or Stand.";

    hitButton.disabled = false;
    standButton.disabled = false;

    // Check for natural Blackjack
    const playerScore = calculateScore(playerCards);
    const dealerScore = calculateScore(dealerCards);

    if (playerScore === 21 || dealerScore === 21) {
        dealerHiddenCard = false;
        renderCards();

        if (playerScore === 21 && dealerScore === 21) {
            finishGame("Both have Blackjack! It's a Draw.");
        } else if (playerScore === 21) {
            finishGame("Blackjack! You win!");
        } else {
            finishGame("Dealer has Blackjack! You lose.");
        }
    }
}

// Player takes another card
function hit() {
    if (gameOver) {
        return;
    }

    playerCards.push(drawCard());

    renderCards();

    const playerScore = calculateScore(playerCards);

    if (playerScore > 21) {
        dealerHiddenCard = false;
        renderCards();

        finishGame("Bust! You went over 21. You lose.");
    } else if (playerScore === 21) {
        stand();
    } else {
        gameMessageElement.textContent =
            "Your score is " + playerScore +
            ". Hit or Stand?";
    }
}

// Player stands
function stand() {
    if (gameOver) {
        return;
    }

    dealerHiddenCard = false;

    // Dealer draws until score reaches at least 17
    while (calculateScore(dealerCards) < 17) {
        dealerCards.push(drawCard());
    }

    renderCards();

    const playerScore = calculateScore(playerCards);
    const dealerScore = calculateScore(dealerCards);

    if (dealerScore > 21) {
        finishGame("Dealer busts! You win!");
    } else if (playerScore > dealerScore) {
        finishGame("You win! Your score is higher.");
    } else if (playerScore < dealerScore) {
        finishGame("Dealer wins! Better luck next time.");
    } else {
        finishGame("It's a Draw!");
    }
}

// End the game
function finishGame(message) {
    gameOver = true;

    gameMessageElement.textContent = message;

    hitButton.disabled = true;
    standButton.disabled = true;
}

// Button event listeners
newGameButton.addEventListener("click", startGame);

hitButton.addEventListener("click", hit);

standButton.addEventListener("click", stand);

console.log("Blackjack Card Game is ready!");
