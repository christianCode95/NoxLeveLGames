const ticTacToe = document.getElementById('tic-tac-toe');
const currentPlayerElement = document.getElementById('current-player');
const statusElement = document.getElementById('status');
const gamesPlayedElement = document.getElementById('games-played');
const resetBtn = document.getElementById('reset-btn');

let currentPlayer = 'X';
let gameBoard = ['', '', '', '', '', '', '', '', ''];
let gameActive = true;
let gamesPlayed = 0;

// Combinações vencedoras
const winningConditions = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8], // Linhas
    [0, 3, 6], [1, 4, 7], [2, 5, 8], // Colunas
    [0, 4, 8], [2, 4, 6]             // Diagonais
];

// Inicializar o jogo
function initGame() {
    // Criar células
    for (let i = 0; i < 9; i++) {
        const cell = document.createElement('div');
        cell.className = 'cell';
        cell.dataset.index = i;
        cell.addEventListener('click', () => handleCellClick(i));
        ticTacToe.appendChild(cell);
    }

    // Configurar botão
    resetBtn.addEventListener('click', resetGame);
}

// Manipular clique na célula
function handleCellClick(index) {
    if (gameBoard[index] !== '' || !gameActive) return;

    // Atualizar tabuleiro
    gameBoard[index] = currentPlayer;
    const cell = document.querySelector(`.cell[data-index="${index}"]`);
    cell.textContent = currentPlayer;
    cell.classList.add(currentPlayer.toLowerCase());

    // Verificar vitória ou empate
    if (checkWin()) {
        statusElement.textContent = `Jogador ${currentPlayer} venceu!`;
        gameActive = false;
        gamesPlayed++;
        gamesPlayedElement.textContent = gamesPlayed;
        return;
    }

    if (checkDraw()) {
        statusElement.textContent = 'Empate!';
        gameActive = false;
        gamesPlayed++;
        gamesPlayedElement.textContent = gamesPlayed;
        return;
    }

    // Alternar jogador
    currentPlayer = currentPlayer === 'X' ? 'O' : 'X';
    currentPlayerElement.textContent = currentPlayer;
}

// Verificar vitória
function checkWin() {
    for (let condition of winningConditions) {
        const [a, b, c] = condition;
        if (gameBoard[a] && gameBoard[a] === gameBoard[b] && gameBoard[a] === gameBoard[c]) {
            return true;
        }
    }
    return false;
}

// Verificar empate
function checkDraw() {
    return !gameBoard.includes('');
}

// Reiniciar o jogo
function resetGame() {
    gameBoard = ['', '', '', '', '', '', '', '', ''];
    gameActive = true;
    currentPlayer = 'X';
    currentPlayerElement.textContent = currentPlayer;
    statusElement.textContent = '';

    // Limpar células
    const cells = document.querySelectorAll('.cell');
    cells.forEach(cell => {
        cell.textContent = '';
        cell.classList.remove('x', 'o');
    });
}

// Inicializar o jogo quando a página carregar
window.onload = initGame;