const memoryGame = document.getElementById('memory-game');
const movesElement = document.getElementById('moves');
const pairsElement = document.getElementById('pairs');
const messageElement = document.getElementById('message');
const resetBtn = document.getElementById('reset-btn');

let moves = 0;
let pairsFound = 0;
let canFlip = true;
let firstCard = null;
let secondCard = null;

// Símbolos para os pares
const symbols = ['🍎', '🍌', '🍇', '🍊', '🍓', '🍉', '🍒', '🥝'];

// Inicializar o jogo
function initGame() {
    // Duplicar e embaralhar os símbolos
    let cards = [...symbols, ...symbols];
    cards.sort(() => Math.random() - 0.5);

    // Criar cartas
    cards.forEach(symbol => {
        const card = document.createElement('div');
        card.className = 'memory-card';

        const cardInner = document.createElement('div');
        cardInner.className = 'memory-card-inner';

        const cardFront = document.createElement('div');
        cardFront.className = 'memory-card-front';
        cardFront.textContent = '?';

        const cardBack = document.createElement('div');
        cardBack.className = 'memory-card-back';
        cardBack.textContent = symbol;

        cardInner.appendChild(cardFront);
        cardInner.appendChild(cardBack);
        card.appendChild(cardInner);

        card.addEventListener('click', () => flipCard(card));

        memoryGame.appendChild(card);
    });

    // Configurar botão
    resetBtn.addEventListener('click', resetGame);
}

// Virar carta
function flipCard(card) {
    if (!canFlip || card === firstCard || card.classList.contains('flipped')) return;

    card.classList.add('flipped');

    if (!firstCard) {
        firstCard = card;
        return;
    }

    secondCard = card;
    canFlip = false;
    moves++;
    movesElement.textContent = moves;

    checkForMatch();
}

// Verificar se as cartas são iguais
function checkForMatch() {
    const firstSymbol = firstCard.querySelector('.memory-card-back').textContent;
    const secondSymbol = secondCard.querySelector('.memory-card-back').textContent;

    if (firstSymbol === secondSymbol) {
        // Par encontrado
        pairsFound++;
        pairsElement.textContent = pairsFound;

        firstCard = null;
        secondCard = null;
        canFlip = true;

        // Verificar se o jogo terminou
        if (pairsFound === symbols.length) {
            messageElement.textContent = `Parabéns! Você completou em ${moves} jogadas!`;
        }
    } else {
        // Cartas diferentes, virar de volta
        setTimeout(() => {
            firstCard.classList.remove('flipped');
            secondCard.classList.remove('flipped');

            firstCard = null;
            secondCard = null;
            canFlip = true;
        }, 1000);
    }
}

// Reiniciar o jogo
function resetGame() {
    memoryGame.innerHTML = '';
    moves = 0;
    pairsFound = 0;
    movesElement.textContent = moves;
    pairsElement.textContent = pairsFound;
    messageElement.textContent = '';
    firstCard = null;
    secondCard = null;
    canFlip = true;

    initGame();
}

// Inicializar o jogo quando a página carregar
window.onload = initGame;