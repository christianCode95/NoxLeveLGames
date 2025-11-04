document.addEventListener('DOMContentLoaded', function() {
    const boardElement = document.getElementById('board');
    const minesCountElement = document.getElementById('mines-count');
    const timerElement = document.getElementById('timer');
    const flagsElement = document.getElementById('flags');
    const resetButton = document.getElementById('reset');
    const hintButton = document.getElementById('hint');
    const gameOverElement = document.getElementById('game-over');
    const gameResultElement = document.getElementById('game-result');
    const playAgainButton = document.getElementById('play-again');
    
    const BOARD_SIZE = 10;
    const MINES_COUNT = 15;
    
    let board = [];
    let gameOver = false;
    let timer = 0;
    let timerInterval;
    let flagsPlaced = 0;
    let cellsRevealed = 0;
    
    // Inicializar o jogo
    function initGame() {
        board = [];
        gameOver = false;
        timer = 0;
        flagsPlaced = 0;
        cellsRevealed = 0;
        
        // Criar tabuleiro vazio
        for (let i = 0; i < BOARD_SIZE; i++) {
            board[i] = [];
            for (let j = 0; j < BOARD_SIZE; j++) {
                board[i][j] = {
                    isMine: false,
                    isRevealed: false,
                    isFlagged: false,
                    adjacentMines: 0
                };
            }
        }
        
        // Colocar minas aleatoriamente
        let minesPlaced = 0;
        while (minesPlaced < MINES_COUNT) {
            const row = Math.floor(Math.random() * BOARD_SIZE);
            const col = Math.floor(Math.random() * BOARD_SIZE);
            
            if (!board[row][col].isMine) {
                board[row][col].isMine = true;
                minesPlaced++;
            }
        }
        
        // Calcular minas adjacentes
        for (let i = 0; i < BOARD_SIZE; i++) {
            for (let j = 0; j < BOARD_SIZE; j++) {
                if (!board[i][j].isMine) {
                    board[i][j].adjacentMines = countAdjacentMines(i, j);
                }
            }
        }
        
        renderBoard();
        updateUI();
        startTimer();
    }
    
    // Contar minas adjacentes
    function countAdjacentMines(row, col) {
        let count = 0;
        for (let i = -1; i <= 1; i++) {
            for (let j = -1; j <= 1; j++) {
                const newRow = row + i;
                const newCol = col + j;
                
                if (newRow >= 0 && newRow < BOARD_SIZE && 
                    newCol >= 0 && newCol < BOARD_SIZE && 
                    board[newRow][newCol].isMine) {
                    count++;
                }
            }
        }
        return count;
    }
    
    // Renderizar o tabuleiro
    function renderBoard() {
        boardElement.innerHTML = '';
        boardElement.style.gridTemplateColumns = `repeat(${BOARD_SIZE}, 40px)`;
        
        for (let i = 0; i < BOARD_SIZE; i++) {
            for (let j = 0; j < BOARD_SIZE; j++) {
                const cell = document.createElement('div');
                cell.className = 'cell';
                cell.dataset.row = i;
                cell.dataset.col = j;
                
                // Adicionar evento de clique esquerdo
                cell.addEventListener('click', () => revealCell(i, j));
                
                // Adicionar evento de clique direito para bandeira
                cell.addEventListener('contextmenu', (e) => {
                    e.preventDefault();
                    toggleFlag(i, j);
                });
                
                boardElement.appendChild(cell);
            }
        }
    }
    
    // Atualizar a interface do usuário
    function updateUI() {
        minesCountElement.textContent = `Minas: ${MINES_COUNT}`;
        flagsElement.textContent = `Bandeiras: ${flagsPlaced}`;
        
        // Atualizar células
        for (let i = 0; i < BOARD_SIZE; i++) {
            for (let j = 0; j < BOARD_SIZE; j++) {
                const cell = document.querySelector(`.cell[data-row="${i}"][data-col="${j}"]`);
                const cellData = board[i][j];
                
                cell.className = 'cell';
                
                if (cellData.isRevealed) {
                    cell.classList.add('revealed');
                    
                    if (cellData.isMine) {
                        cell.classList.add('mine');
                        cell.textContent = '💣';
                    } else if (cellData.adjacentMines > 0) {
                        cell.textContent = cellData.adjacentMines;
                        cell.classList.add(`number-${cellData.adjacentMines}`);
                    }
                } else if (cellData.isFlagged) {
                    cell.classList.add('flagged');
                }
            }
        }
    }
    
    // Revelar célula
    function revealCell(row, col) {
        if (gameOver || board[row][col].isRevealed || board[row][col].isFlagged) {
            return;
        }
        
        board[row][col].isRevealed = true;
        cellsRevealed++;
        
        // Se for uma mina, fim de jogo
        if (board[row][col].isMine) {
            endGame(false);
            return;
        }
        
        // Se não houver minas adjacentes, revelar células vizinhas
        if (board[row][col].adjacentMines === 0) {
            revealAdjacentCells(row, col);
        }
        
        // Verificar vitória
        if (cellsRevealed === BOARD_SIZE * BOARD_SIZE - MINES_COUNT) {
            endGame(true);
        }
        
        updateUI();
    }
    
    // Revelar células adjacentes
    function revealAdjacentCells(row, col) {
        for (let i = -1; i <= 1; i++) {
            for (let j = -1; j <= 1; j++) {
                const newRow = row + i;
                const newCol = col + j;
                
                if (newRow >= 0 && newRow < BOARD_SIZE && 
                    newCol >= 0 && newCol < BOARD_SIZE && 
                    !board[newRow][newCol].isRevealed && 
                    !board[newRow][newCol].isFlagged) {
                    revealCell(newRow, newCol);
                }
            }
        }
    }
    
    // Alternar bandeira
    function toggleFlag(row, col) {
        if (gameOver || board[row][col].isRevealed) {
            return;
        }
        
        if (board[row][col].isFlagged) {
            board[row][col].isFlagged = false;
            flagsPlaced--;
        } else {
            board[row][col].isFlagged = true;
            flagsPlaced++;
        }
        
        updateUI();
    }
    
    // Iniciar temporizador
    function startTimer() {
        clearInterval(timerInterval);
        timer = 0;
        timerElement.textContent = `Tempo: ${timer}s`;
        
        timerInterval = setInterval(() => {
            timer++;
            timerElement.textContent = `Tempo: ${timer}s`;
        }, 1000);
    }
    
    // Fim de jogo
    function endGame(isWin) {
        gameOver = true;
        clearInterval(timerInterval);
        
        // Revelar todas as minas
        for (let i = 0; i < BOARD_SIZE; i++) {
            for (let j = 0; j < BOARD_SIZE; j++) {
                if (board[i][j].isMine) {
                    board[i][j].isRevealed = true;
                }
            }
        }
        
        updateUI();
        
        // Mostrar tela de fim de jogo
        gameResultElement.textContent = isWin ? 'Você Venceu!' : 'Game Over!';
        gameOverElement.classList.remove('hidden');
    }
    
    // Dica
    function giveHint() {
        if (gameOver) return;
        
        const hints = [
            "Comece clicando no centro do tabuleiro - menos chance de minas",
            "Use a lógica: se um número 1 tem uma bandeira ao lado, as outras células são seguras",
            "Procure por padrões como '1-2-1' - o meio geralmente é seguro",
            "Quando um número é igual ao número de células não reveladas ao redor, todas são minas",
            "Use bandeiras para marcar minas confirmadas e ajudar no raciocínio",
            "Se estiver travado, procure por áreas com mais informações (números revelados)",
            "Células com números baixos (1-2) são mais fáceis de resolver primeiro"
        ];
        
        const randomHint = hints[Math.floor(Math.random() * hints.length)];
        
        // Mostrar dica como overlay
        const hintOverlay = document.createElement('div');
        hintOverlay.style.position = 'fixed';
        hintOverlay.style.top = '0';
        hintOverlay.style.left = '0';
        hintOverlay.style.width = '100%';
        hintOverlay.style.height = '100%';
        hintOverlay.style.backgroundColor = 'rgba(0, 0, 0, 0.7)';
        hintOverlay.style.display = 'flex';
        hintOverlay.style.justifyContent = 'center';
        hintOverlay.style.alignItems = 'center';
        hintOverlay.style.zIndex = '1000';
        
        const hintContent = document.createElement('div');
        hintContent.style.backgroundColor = '#2c3e50';
        hintContent.style.color = '#f1c40f';
        hintContent.style.padding = '30px';
        hintContent.style.borderRadius = '15px';
        hintContent.style.textAlign = 'center';
        hintContent.style.maxWidth = '80%';
        hintContent.style.boxShadow = '0 5px 25px rgba(0,0,0,0.5)';
        hintContent.innerHTML = `
            <h3 style="margin-bottom: 15px; color: #f1c40f;">💡 Dica Estratégica</h3>
            <p style="font-size: 16px; line-height: 1.5;">${randomHint}</p>
            <button id="close-hint" style="margin-top: 20px; padding: 10px 20px; background: #e74c3c; color: white; border: none; border-radius: 5px; cursor: pointer;">Fechar</button>
        `;
        
        hintOverlay.appendChild(hintContent);
        document.body.appendChild(hintOverlay);
        
        // Fechar dica
        document.getElementById('close-hint').addEventListener('click', function() {
            document.body.removeChild(hintOverlay);
        });
        
        // Fechar automaticamente após 8 segundos
        setTimeout(() => {
            if (hintOverlay.parentNode) {
                document.body.removeChild(hintOverlay);
            }
        }, 8000);
    }
    
    // Event listeners
    resetButton.addEventListener('click', initGame);
    hintButton.addEventListener('click', giveHint);
    playAgainButton.addEventListener('click', () => {
        gameOverElement.classList.add('hidden');
        initGame();
    });
    
    // Iniciar o jogo
    initGame();
});