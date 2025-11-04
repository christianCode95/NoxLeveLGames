const puzzleContainer = document.getElementById('puzzle');
const movesElement = document.getElementById('moves');
const timerElement = document.getElementById('timer');
const messageElement = document.getElementById('message');
const shuffleBtn = document.getElementById('shuffle-btn');
const resetBtn = document.getElementById('reset-btn');

let moves = 0;
let timer = 0;
let timerInterval;
let gameStarted = false;
let gameWon = false;
let isShuffled = false; // Nova variável para controlar se foi embaralhado

// Inicializar o jogo
function initGame() {
    for (let i = 1; i <= 15; i++) {
        const piece = document.createElement('div');
        piece.className = 'puzzle-piece';
        piece.textContent = i;
        piece.dataset.value = i;
        puzzleContainer.appendChild(piece);
    }

    const emptyPiece = document.createElement('div');
    emptyPiece.className = 'puzzle-piece empty';
    emptyPiece.dataset.value = 16;
    puzzleContainer.appendChild(emptyPiece);

    // Não adiciona os listeners ainda - só depois de embaralhar
    // addPieceListeners();

    shuffleBtn.addEventListener('click', shufflePuzzle);
    resetBtn.addEventListener('click', resetGame);
}

// Adicionar cliques nas peças (reutilizável)
function addPieceListeners() {
    const pieces = document.querySelectorAll('.puzzle-piece:not(.empty)');
    pieces.forEach(piece => {
        piece.onclick = () => movePiece(piece);
    });
}

// Remover cliques nas peças
function removePieceListeners() {
    const pieces = document.querySelectorAll('.puzzle-piece:not(.empty)');
    pieces.forEach(piece => {
        piece.onclick = null;
    });
}

// Embaralhar o quebra-cabeça
function shufflePuzzle() {
    const pieces = Array.from(document.querySelectorAll('.puzzle-piece'));
    const values = pieces.map(piece => piece.dataset.value);

    // Embaralhar os valores
    for (let i = values.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [values[i], values[j]] = [values[j], values[i]];
    }

    // Aplicar valores embaralhados
    pieces.forEach((piece, index) => {
        piece.dataset.value = values[index];
        piece.textContent = values[index] === '16' ? '' : values[index];
        piece.className = values[index] === '16' ? 'puzzle-piece empty' : 'puzzle-piece';
    });

    // Agora sim adiciona os listeners para permitir movimentação
    addPieceListeners();
    puzzleContainer.classList.add('active');
    isShuffled = true;
    resetGame();
}

// Reiniciar o jogo
function resetGame() {
    moves = 0;
    movesElement.textContent = moves;
    timer = 0;
    timerElement.textContent = timer;
    messageElement.textContent = '';
    clearInterval(timerInterval);
    gameStarted = false;
    gameWon = false;

    // Se não foi embaralhado ainda, remove os listeners
    if (!isShuffled) {
        removePieceListeners();
        puzzleContainer.classList.remove('active'); // Remove a classe visual
    }
}

// Mover peça
function movePiece(piece) {
    // Só permite mover se já foi embaralhado
    if (!isShuffled || gameWon) return;

    if (!gameStarted) {
        startTimer();
        gameStarted = true;
    }

    const emptyPiece = document.querySelector('.empty');
    const pieceIndex = Array.from(puzzleContainer.children).indexOf(piece);
    const emptyIndex = Array.from(puzzleContainer.children).indexOf(emptyPiece);

    const row = Math.floor(pieceIndex / 4);
    const emptyRow = Math.floor(emptyIndex / 4);
    const col = pieceIndex % 4;
    const emptyCol = emptyIndex % 4;

    // Verifica se está ao lado
    if ((row === emptyRow && Math.abs(col - emptyCol) === 1) ||
        (col === emptyCol && Math.abs(row - emptyRow) === 1)) {

        const tempValue = piece.dataset.value;
        const tempText = piece.textContent;

        piece.dataset.value = emptyPiece.dataset.value;
        piece.textContent = emptyPiece.textContent;
        piece.className = emptyPiece.className;

        emptyPiece.dataset.value = tempValue;
        emptyPiece.textContent = tempText;
        emptyPiece.className = 'puzzle-piece';

        moves++;
        movesElement.textContent = moves;

        checkWin();
    }
}

// Iniciar o cronômetro
function startTimer() {
    timerInterval = setInterval(() => {
        timer++;
        timerElement.textContent = timer;
    }, 1000);
}

// Verificar vitória
function checkWin() {
    const pieces = Array.from(document.querySelectorAll('.puzzle-piece'));
    const values = pieces.map(piece => parseInt(piece.dataset.value));

    for (let i = 0; i < values.length - 1; i++) {
        if (values[i] !== i + 1) return;
    }

    clearInterval(timerInterval);
    gameWon = true;
    messageElement.textContent = `🎉 Parabéns! Você completou em ${moves} movimentos e ${timer} segundos!`;
    puzzleContainer.style.transform = "scale(1.05)";
    setTimeout(() => puzzleContainer.style.transform = "scale(1)", 500);
}

// Inicia o jogo
window.onload = initGame;