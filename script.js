// Global game state
let score = 0;
let highScore = localStorage.getItem('highScore') || 0;
let flippedCards = [];
let matchedPairs = 0;
const emojis = ['😺', '🚀', '🌟', '🍎', '🎉', '🦁'].flatMap(e => [e, e]); // Duplicate for pairs

// Initialize game
function initializeGame() {
    score = 0;
    flippedCards = [];
    matchedPairs = 0;
    updateScore();
    document.getElementById('high-score').textContent = highScore;
    
    // Shuffle emojis
    const shuffledEmojis = shuffleArray([...emojis]);
    
    // Generate cards dynamically
    const cardContainer = document.querySelector('.card-container');
    cardContainer.innerHTML = '';
    shuffledEmojis.forEach((emoji, index) => {
        const card = document.createElement('div');
        card.className = 'card';
        card.setAttribute('data-emoji', emoji);
        card.setAttribute('tabindex', '0');
        card.innerHTML = `
            <div class="card-inner">
                <div class="card-front">?</div>
                <div class="card-back">${emoji}</div>
            </div>
        `;
        card.addEventListener('click', () => flipCard(card));
        card.addEventListener('keypress', (e) => {
            if (e.key === 'Enter' || e.key === ' ') flipCard(card);
        });
        cardContainer.appendChild(card);
    });
}

// Shuffle array (Fisher-Yates algorithm)
function shuffleArray(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
}

// Flip card function
function flipCard(card) {
    if (flippedCards.length < 2 && !card.classList.contains('flipped') && !card.classList.contains('matched')) {
        card.classList.add('flipped');
        flippedCards.push(card);
        playSound('flip-sound');
        createParticles(card);
        
        if (flippedCards.length === 2) {
            checkMatch();
        }
    }
}

// Check for card match
function checkMatch() {
    const [card1, card2] = flippedCards;
    const emoji1 = card1.getAttribute('data-emoji');
    const emoji2 = card2.getAttribute('data-emoji');
    
    if (emoji1 === emoji2) {
        card1.classList.add('matched');
        card2.classList.add('matched');
        score += 10;
        matchedPairs++;
        playSound('match-sound');
        updateScore();
        checkGameOver();
        flippedCards = [];
    } else {
        setTimeout(() => {
            card1.classList.remove('flipped');
            card2.classList.remove('flipped');
            flippedCards = [];
        }, 1000);
    }
}

// Update score display
function updateScore() {
    document.getElementById('score').textContent = score;
    if (score > highScore) {
        highScore = score;
        localStorage.setItem('highScore', highScore);
        document.getElementById('high-score').textContent = highScore;
    }
}

// Check if game is over
function checkGameOver() {
    if (matchedPairs === emojis.length / 2) {
        showModal(`Congratulations! You won with a score of ${score}!`);
    }
}

// Show modal
function showModal(message) {
    const modal = document.getElementById('modal');
    document.getElementById('modal-message').textContent = message;
    modal.style.display = 'flex';
}

// Close modal
function closeModal() {
    document.getElementById('modal').style.display = 'none';
    startNewGame();
}

// Start new game
function startNewGame() {
    initializeGame();
    document.querySelector('button').classList.add('pulse');
    setTimeout(() => document.querySelector('button').classList.remove('pulse'), 1500);
}

// Play sound
function playSound(id) {
    const sound = document.getElementById(id);
    sound.currentTime = 0;
    sound.play();
}

// Create particle effect
function createParticles(card) {
    const rect = card.getBoundingClientRect();
    for (let i = 0; i < 10; i++) {
        const particle = document.createElement('div');
        particle.className = 'particle';
        particle.style.left = `${rect.left + Math.random() * rect.width}px`;
        particle.style.top = `${rect.top + Math.random() * rect.height}px`;
        document.body.appendChild(particle);
        setTimeout(() => particle.remove(), 500);
    }
}

// Initialize game on page load
document.addEventListener('DOMContentLoaded', initializeGame);