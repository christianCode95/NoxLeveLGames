// Elementos do DOM
const sudokuGrid = document.getElementById('sudoku-grid');
const timerElement = document.getElementById('timer');
const errorsElement = document.getElementById('errors');
const messageElement = document.getElementById('message');
const newGameBtn = document.getElementById('new-game');
const validateBtn = document.getElementById('validate');
const hintBtn = document.getElementById('hint');
const solveBtn = document.getElementById('solve');
const difficultyBtns = document.querySelectorAll('.difficulty-btn');

// Variáveis do jogo
let board = [];
let solution = [];
let initialBoard = [];
let selectedCell = null;
let errors = 0;
let maxErrors = 3;
let timer = 0;
let timerInterval = null;
let gameOver = false;
let currentDifficulty = 'easy';

// Inicializar o jogo
function initGame() {
    // Resetar variáveis
    errors = 0;
    timer = 0;
    gameOver = false;
    selectedCell = null;
    messageElement.textContent = '';
    messageElement.className = 'message';
    
    // Parar timer anterior se existir
    if (timerInterval) {
        clearInterval(timerInterval);
    }
    
    // Iniciar novo timer
    updateTimer();
    timerInterval = setInterval(updateTimer, 1000);
    
    // Atualizar contador de erros
    updateErrors();
    
    // Gerar um novo tabuleiro de Sudoku
    generateSudoku();
    
    // Criar a grade na interface
    createGrid();
    
    // Criar teclado numérico
    createNumberPad();
}

// Gerar um tabuleiro de Sudoku
function generateSudoku() {
    // Primeiro, criar uma solução válida
    solution = generateSolution();
    
    // Copiar a solução para o tabuleiro inicial
    initialBoard = JSON.parse(JSON.stringify(solution));
    
    // Remover números com base na dificuldade
    let cellsToRemove;
    switch(currentDifficulty) {
        case 'easy':
            cellsToRemove = 30;
            break;
        case 'medium':
            cellsToRemove = 40;
            break;
        case 'hard':
            cellsToRemove = 50;
            break;
        default:
            cellsToRemove = 30;
    }
    
    // Remover células
    removeCells(initialBoard, cellsToRemove);
    
    // Copiar o tabuleiro inicial para o tabuleiro de jogo
    board = JSON.parse(JSON.stringify(initialBoard));
}

// Gerar uma solução válida de Sudoku
function generateSolution() {
    // Criar um tabuleiro vazio 9x9
    const emptyBoard = Array(9).fill().map(() => Array(9).fill(0));
    
    // Preencher a diagonal de caixas 3x3 (mais fácil de gerar)
    fillDiagonalBoxes(emptyBoard);
    
    // Preencher o restante do tabuleiro usando backtracking
    solveSudoku(emptyBoard);
    
    return emptyBoard;
}

// Preencher as caixas diagonais 3x3
function fillDiagonalBoxes(board) {
    for (let i = 0; i < 9; i += 3) {
        fillBox(board, i, i);
    }
}

// Preencher uma caixa 3x3 com números aleatórios
function fillBox(board, row, col) {
    const numbers = [1, 2, 3, 4, 5, 6, 7, 8, 9];
    shuffleArray(numbers);
    
    for (let i = 0; i < 3; i++) {
        for (let j = 0; j < 3; j++) {
            board[row + i][col + j] = numbers.pop();
        }
    }
}

// Resolver Sudoku usando backtracking
function solveSudoku(board) {
    const emptyCell = findEmptyCell(board);
    if (!emptyCell) return true; // Tabuleiro completo
    
    const [row, col] = emptyCell;
    
    // Tentar números de 1 a 9
    for (let num = 1; num <= 9; num++) {
        if (isValidMove(board, row, col, num)) {
            board[row][col] = num;
            
            if (solveSudoku(board)) {
                return true;
            }
            
            // Backtrack
            board[row][col] = 0;
        }
    }
    
    return false; // Nenhum número válido encontrado
}

// Encontrar uma célula vazia
function findEmptyCell(board) {
    for (let i = 0; i < 9; i++) {
        for (let j = 0; j < 9; j++) {
            if (board[i][j] === 0) {
                return [i, j];
            }
        }
    }
    return null;
}

// Verificar se um movimento é válido
function isValidMove(board, row, col, num) {
    // Verificar linha
    for (let i = 0; i < 9; i++) {
        if (board[row][i] === num) return false;
    }
    
    // Verificar coluna
    for (let i = 0; i < 9; i++) {
        if (board[i][col] === num) return false;
    }
    
    // Verificar caixa 3x3
    const boxRow = Math.floor(row / 3) * 3;
    const boxCol = Math.floor(col / 3) * 3;
    
    for (let i = 0; i < 3; i++) {
        for (let j = 0; j < 3; j++) {
            if (board[boxRow + i][boxCol + j] === num) return false;
        }
    }
    
    return true;
}

// Remover células do tabuleiro
function removeCells(board, count) {
    let removed = 0;
    
    while (removed < count) {
        const row = Math.floor(Math.random() * 9);
        const col = Math.floor(Math.random() * 9);
        
        if (board[row][col] !== 0) {
            board[row][col] = 0;
            removed++;
        }
    }
}

// Criar a grade na interface
function createGrid() {
    sudokuGrid.innerHTML = '';
    
    for (let i = 0; i < 9; i++) {
        for (let j = 0; j < 9; j++) {
            const cell = document.createElement('div');
            cell.className = 'cell';
            cell.dataset.row = i;
            cell.dataset.col = j;
            
            if (initialBoard[i][j] !== 0) {
                cell.textContent = initialBoard[i][j];
                cell.classList.add('fixed');
            } else {
                cell.textContent = '';
                cell.addEventListener('click', () => selectCell(cell));
            }
            
            sudokuGrid.appendChild(cell);
        }
    }
}

// Selecionar uma célula
function selectCell(cell) {
    if (gameOver) return;
    
    // Remover seleção anterior
    if (selectedCell) {
        selectedCell.classList.remove('selected');
        clearHighlights();
    }
    
    // Selecionar nova célula
    selectedCell = cell;
    cell.classList.add('selected');
    
    // Destacar células relacionadas
    highlightRelatedCells(cell);
}

// Destacar células relacionadas (mesma linha, coluna ou caixa)
function highlightRelatedCells(cell) {
    const row = parseInt(cell.dataset.row);
    const col = parseInt(cell.dataset.col);
    const value = board[row][col];
    
    // Destacar mesma linha e coluna
    for (let i = 0; i < 9; i++) {
        const rowCell = document.querySelector(`.cell[data-row="${row}"][data-col="${i}"]`);
        const colCell = document.querySelector(`.cell[data-row="${i}"][data-col="${col}"]`);
        
        if (rowCell !== cell) rowCell.classList.add('highlighted');
        if (colCell !== cell) colCell.classList.add('highlighted');
    }
    
    // Destacar mesma caixa 3x3
    const boxRow = Math.floor(row / 3) * 3;
    const boxCol = Math.floor(col / 3) * 3;
    
    for (let i = 0; i < 3; i++) {
        for (let j = 0; j < 3; j++) {
            const boxCell = document.querySelector(`.cell[data-row="${boxRow + i}"][data-col="${boxCol + j}"]`);
            if (boxCell !== cell) boxCell.classList.add('highlighted');
        }
    }
    
    // Destacar células com o mesmo número
    if (value !== 0) {
        const sameNumberCells = document.querySelectorAll(`.cell:not([data-row="${row}"][data-col="${col}"])`);
        sameNumberCells.forEach(sameCell => {
            if (sameCell.textContent === value.toString()) {
                sameCell.classList.add('same-number');
            }
        });
    }
}

// Limpar destaque das células
function clearHighlights() {
    const cells = document.querySelectorAll('.cell');
    cells.forEach(cell => {
        cell.classList.remove('highlighted', 'same-number');
    });
}

// Criar teclado numérico
function createNumberPad() {
    const numberPad = document.querySelector('.number-pad');
    numberPad.innerHTML = '';
    
    // Botões de 1 a 9
    for (let i = 1; i <= 9; i++) {
        const btn = document.createElement('div');
        btn.className = 'number-btn';
        btn.textContent = i;
        btn.addEventListener('click', () => inputNumber(i));
        numberPad.appendChild(btn);
    }
    
    // Botão para limpar
    const clearBtn = document.createElement('div');
    clearBtn.className = 'number-btn clear';
    clearBtn.textContent = 'Limpar';
    clearBtn.addEventListener('click', clearCell);
    numberPad.appendChild(clearBtn);
}

// Inserir número na célula selecionada
function inputNumber(num) {
    if (gameOver || !selectedCell || selectedCell.classList.contains('fixed')) return;
    
    const row = parseInt(selectedCell.dataset.row);
    const col = parseInt(selectedCell.dataset.col);
    
    // Verificar se o movimento é válido
    const isValid = isValidMove(board, row, col, num);
    
    // Atualizar o tabuleiro
    board[row][col] = num;
    selectedCell.textContent = num;
    
    // Aplicar estilos com base na validade
    selectedCell.classList.remove('error');
    if (!isValid) {
        selectedCell.classList.add('error');
        errors++;
        updateErrors();
        
        if (errors >= maxErrors) {
            gameOver = true;
            messageElement.textContent = 'Game Over! Você excedeu o limite de erros.';
            messageElement.classList.add('win');
            clearInterval(timerInterval);
        }
    }
    
    // Verificar se o jogo foi completado
    if (isBoardComplete() && isBoardValid()) {
        gameOver = true;
        messageElement.textContent = 'Parabéns! Você resolveu o Sudoku!';
        messageElement.classList.add('win');
        clearInterval(timerInterval);
    }
    
    // Atualizar destaque
    clearHighlights();
    highlightRelatedCells(selectedCell);
}

// Limpar célula selecionada
function clearCell() {
    if (gameOver || !selectedCell || selectedCell.classList.contains('fixed')) return;
    
    const row = parseInt(selectedCell.dataset.row);
    const col = parseInt(selectedCell.dataset.col);
    
    board[row][col] = 0;
    selectedCell.textContent = '';
    selectedCell.classList.remove('error');
    
    // Atualizar destaque
    clearHighlights();
    highlightRelatedCells(selectedCell);
}

// Verificar se o tabuleiro está completo
function isBoardComplete() {
    for (let i = 0; i < 9; i++) {
        for (let j = 0; j < 9; j++) {
            if (board[i][j] === 0) return false;
        }
    }
    return true;
}

// Verificar se o tabuleiro está válido
function isBoardValid() {
    for (let i = 0; i < 9; i++) {
        for (let j = 0; j < 9; j++) {
            if (board[i][j] !== 0 && !isValidMove(board, i, j, board[i][j])) {
                return false;
            }
        }
    }
    return true;
}

// Validar o tabuleiro atual
function validateBoard() {
    if (gameOver) return;
    
    let hasErrors = false;
    const cells = document.querySelectorAll('.cell:not(.fixed)');
    
    cells.forEach(cell => {
        const row = parseInt(cell.dataset.row);
        const col = parseInt(cell.dataset.col);
        const value = board[row][col];
        
        if (value !== 0 && !isValidMove(board, row, col, value)) {
            cell.classList.add('error');
            hasErrors = true;
        } else {
            cell.classList.remove('error');
        }
    });
    
    if (hasErrors) {
        messageElement.textContent = 'Existem erros no tabuleiro. Corrija-os para continuar.';
    } else {
        messageElement.textContent = 'Tabuleiro válido! Continue assim.';
    }
    
    // Limpar mensagem após 3 segundos
    setTimeout(() => {
        messageElement.textContent = '';
    }, 3000);
}

// Fornecer uma dica
function giveHint() {
    if (gameOver) return;
    
    const hints = [
        "Procure por números que só podem estar em uma posição específica",
        "Verifique linhas, colunas e caixas 3x3 para eliminar possibilidades",
        "Comece preenchendo os números mais frequentes no tabuleiro",
        "Procure por 'números obrigatórios' em cada caixa 3x3",
        "Use a técnica de eliminação para reduzir opções",
        "Verifique se há números que faltam apenas em uma linha ou coluna",
        "Observe padrões - se um número aparece muito, talvez falte onde não aparece"
    ];
    
    const randomHint = hints[Math.floor(Math.random() * hints.length)];
    messageElement.textContent = `💡 Dica: ${randomHint}`;
    
    // Limpar a dica após alguns segundos
    setTimeout(() => {
        if (!gameOver) {
            messageElement.textContent = '';
        }
    }, 6000);
}

// Resolver o tabuleiro automaticamente
function solveBoard() {
    if (gameOver) return;
    
    // Parar o timer
    clearInterval(timerInterval);
    
    // Preencher o tabuleiro com a solução
    for (let i = 0; i < 9; i++) {
        for (let j = 0; j < 9; j++) {
            board[i][j] = solution[i][j];
            
            const cell = document.querySelector(`.cell[data-row="${i}"][data-col="${j}"]`);
            cell.textContent = solution[i][j];
            cell.classList.add('fixed');
        }
    }
    
    gameOver = true;
    messageElement.textContent = 'Tabuleiro resolvido!';
    messageElement.classList.add('win');
}

// Atualizar o timer
function updateTimer() {
    timer++;
    const minutes = Math.floor(timer / 60).toString().padStart(2, '0');
    const seconds = (timer % 60).toString().padStart(2, '0');
    timerElement.textContent = `Tempo: ${minutes}:${seconds}`;
}

// Atualizar contador de erros
function updateErrors() {
    errorsElement.textContent = `Erros: ${errors}/${maxErrors}`;
}

// Alterar dificuldade
function changeDifficulty(difficulty) {
    currentDifficulty = difficulty;
    
    // Atualizar botões de dificuldade
    difficultyBtns.forEach(btn => {
        btn.classList.remove('active');
        if (btn.dataset.difficulty === difficulty) {
            btn.classList.add('active');
        }
    });
    
    // Reiniciar o jogo com a nova dificuldade
    initGame();
}

// Utilitário: Embaralhar array
function shuffleArray(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
}

// Event Listeners
newGameBtn.addEventListener('click', initGame);
validateBtn.addEventListener('click', validateBoard);
hintBtn.addEventListener('click', giveHint);
solveBtn.addEventListener('click', solveBoard);

difficultyBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        changeDifficulty(btn.dataset.difficulty);
    });
});

// Iniciar o jogo quando a página carregar
window.addEventListener('DOMContentLoaded', initGame);