document.addEventListener("DOMContentLoaded", function () {
            const checkersBoard = document.getElementById('checkers-board');
            const currentPlayerElement = document.getElementById('current-player');
            const capturedElement = document.getElementById('captured');
            const messageElement = document.getElementById('message');
            const newGameBtn = document.getElementById('new-game');
            const hintBtn = document.getElementById('hint');
            const undoBtn = document.getElementById('undo');

            let board = [];
            let currentPlayer = 'player';
            let selectedPiece = null;
            let validMoves = [];
            let playerPieces = 12;
            let computerPieces = 12;
            let moveHistory = [];

            function initGame() {
                createBoard();
                setupPieces();
                updateDisplay();

                newGameBtn.addEventListener('click', newGame);
                hintBtn.addEventListener('click', showHint);
                undoBtn.addEventListener('click', undoMove);
            }

            function createBoard() {
                checkersBoard.innerHTML = '';
                for (let row = 0; row < 8; row++) {
                    board[row] = [];
                    for (let col = 0; col < 8; col++) {
                        const cell = document.createElement('div');
                        cell.className = `cell ${(row + col) % 2 === 0 ? 'light' : 'dark'}`;
                        cell.dataset.row = row;
                        cell.dataset.col = col;
                        cell.addEventListener('click', () => handleCellClick(row, col));
                        checkersBoard.appendChild(cell);
                        board[row][col] = null;
                    }
                }
            }

            function setupPieces() {
                for (let row = 0; row < 8; row++) {
                    for (let col = 0; col < 8; col++) {
                        board[row][col] = null;
                    }
                }
                // Computador em cima
                for (let row = 0; row < 3; row++) {
                    for (let col = 0; col < 8; col++) {
                        if ((row + col) % 2 === 1) {
                            board[row][col] = { type: 'computer', king: false };
                        }
                    }
                }
                // Jogador embaixo
                for (let row = 5; row < 8; row++) {
                    for (let col = 0; col < 8; col++) {
                        if ((row + col) % 2 === 1) {
                            board[row][col] = { type: 'player', king: false };
                        }
                    }
                }
                playerPieces = 12;
                computerPieces = 12;
                currentPlayer = 'player';
                selectedPiece = null;
                validMoves = [];
                moveHistory = [];
                updateBoardView();
            }

            function updateBoardView() {
                document.querySelectorAll('.piece').forEach(piece => piece.remove());
                for (let row = 0; row < 8; row++) {
                    for (let col = 0; col < 8; col++) {
                        const piece = board[row][col];
                        if (piece) {
                            const cell = document.querySelector(`.cell[data-row="${row}"][data-col="${col}"]`);
                            const pieceElement = document.createElement('div');
                            pieceElement.className = `piece ${piece.type} ${piece.king ? 'king' : ''}`;
                            pieceElement.dataset.row = row;
                            pieceElement.dataset.col = col;
                            cell.appendChild(pieceElement);
                        }
                    }
                }
                document.querySelectorAll('.cell.highlight').forEach(c => c.classList.remove('highlight'));
                validMoves.forEach(move => {
                    const cell = document.querySelector(`.cell[data-row="${move.row}"][data-col="${move.col}"]`);
                    if (cell) cell.classList.add('highlight');
                });
            }

            function handleCellClick(row, col) {
                if (currentPlayer !== 'player') return;
                const piece = board[row][col];
                if (selectedPiece) {
                    const move = validMoves.find(m => m.row === row && m.col === col);
                    if (move) {
                        movePiece(selectedPiece.row, selectedPiece.col, row, col);
                        return;
                    }
                }
                if (piece && piece.type === 'player') {
                    selectedPiece = { row, col };
                    validMoves = getValidMoves(row, col);
                    updateBoardView();
                    const pieceElement = document.querySelector(`.piece[data-row="${row}"][data-col="${col}"]`);
                    if (pieceElement) pieceElement.classList.add('selected');
                    if (validMoves.length === 0) {
                        showMessage('Nenhum movimento válido para esta peça', 'error');
                    }
                } else {
                    selectedPiece = null;
                    validMoves = [];
                    updateBoardView();
                }
            }

            function getValidMoves(row, col) {
                const piece = board[row][col];
                if (!piece) return [];
                const moves = [];
                const directions = [];
                if (piece.type === 'player' || piece.king) {
                    directions.push({ row: -1, col: -1 });
                    directions.push({ row: -1, col: 1 });
                }
                if (piece.type === 'computer' || piece.king) {
                    directions.push({ row: 1, col: -1 });
                    directions.push({ row: 1, col: 1 });
                }
                for (const dir of directions) {
                    const newRow = row + dir.row;
                    const newCol = col + dir.col;
                    if (isValidPosition(newRow, newCol) && board[newRow][newCol] === null) {
                        moves.push({ row: newRow, col: newCol, capture: false });
                    }
                }
                for (const dir of directions) {
                    const newRow = row + dir.row;
                    const newCol = col + dir.col;
                    if (isValidPosition(newRow, newCol) && board[newRow][newCol] && board[newRow][newCol].type !== piece.type) {
                        const jumpRow = newRow + dir.row;
                        const jumpCol = newCol + dir.col;
                        if (isValidPosition(jumpRow, jumpCol) && board[jumpRow][jumpCol] === null) {
                            moves.push({ row: jumpRow, col: jumpCol, capture: true, capturedRow: newRow, capturedCol: newCol });
                        }
                    }
                }
                return moves;
            }

            function movePiece(fromRow, fromCol, toRow, toCol) {
                const move = validMoves.find(m => m.row === toRow && m.col === toCol);
                if (!move) return false;
                moveHistory.push({
                    board: JSON.parse(JSON.stringify(board)),
                    playerPieces, computerPieces, currentPlayer
                });
                const piece = board[fromRow][fromCol];
                board[toRow][toCol] = piece;
                board[fromRow][fromCol] = null;
                if ((piece.type === 'player' && toRow === 0) || (piece.type === 'computer' && toRow === 7)) {
                    piece.king = true;
                }
                if (move.capture) {
                    board[move.capturedRow][move.capturedCol] = null;
                    if (piece.type === 'player') computerPieces--; else playerPieces--;
                }
                if (playerPieces === 0 || computerPieces === 0) { endGame(); return true; }
                currentPlayer = currentPlayer === 'player' ? 'computer' : 'player';
                selectedPiece = null;
                validMoves = [];
                updateDisplay();
                if (currentPlayer === 'computer') setTimeout(computerMove, 1000);
                return true;
            }

            function computerMove() {
                // Encontrar todas as peças do computador
                const computerPiecesList = [];
                for (let row = 0; row < 8; row++) {
                    for (let col = 0; col < 8; col++) {
                        if (board[row][col] && board[row][col].type === 'computer') {
                            computerPiecesList.push({ row, col });
                        }
                    }
                }

                // Encontrar todos os movimentos possíveis
                const allMoves = [];
                computerPiecesList.forEach(piece => {
                    const moves = getValidMoves(piece.row, piece.col);
                    moves.forEach(move => {
                        allMoves.push({
                            fromRow: piece.row,
                            fromCol: piece.col,
                            toRow: move.row,
                            toCol: move.col,
                            capture: move.capture,
                            capturedRow: move.capturedRow,
                            capturedCol: move.capturedCol
                        });
                    });
                });

                // Priorizar capturas
                const captureMoves = allMoves.filter(move => move.capture);
                const movesToUse = captureMoves.length > 0 ? captureMoves : allMoves;

                if (movesToUse.length > 0) {
                    const randomMove = movesToUse[Math.floor(Math.random() * movesToUse.length)];

                    // Mover peça do computador
                    selectedPiece = { row: randomMove.fromRow, col: randomMove.fromCol };
                    validMoves = [{
                        row: randomMove.toRow,
                        col: randomMove.toCol,
                        capture: randomMove.capture,
                        capturedRow: randomMove.capturedRow,
                        capturedCol: randomMove.capturedCol
                    }];
                    movePiece(randomMove.fromRow, randomMove.fromCol, randomMove.toRow, randomMove.toCol);
                } else {
                    // Sem movimentos possíveis, turno volta para o jogador
                    currentPlayer = 'player';
                    updateDisplay();
                    showMessage('Computador não tem movimentos possíveis. Sua vez!');
                }
            }


            function isValidPosition(row, col) { return row >= 0 && row < 8 && col >= 0 && col < 8; }

            function endGame() {
                if (playerPieces === 0) showMessage('Fim de jogo! O computador venceu!', 'error');
                else showMessage('Parabéns! Você venceu!', 'success');
                currentPlayer = null;
            }

            function showHint() {
                if (currentPlayer !== 'player') return;
                const allMoves = [];
                for (let row = 0; row < 8; row++) {
                    for (let col = 0; col < 8; col++) {
                        if (board[row][col] && board[row][col].type === 'player') {
                            const moves = getValidMoves(row, col);
                            moves.forEach(move => allMoves.push({ fromRow: row, fromCol: col, toRow: move.row, toCol: move.col, capture: move.capture }));
                        }
                    }
                }
                if (allMoves.length > 0) {
                    const captureMoves = allMoves.filter(m => m.capture);
                    const bestMoves = captureMoves.length > 0 ? captureMoves : allMoves;
                    const hintMove = bestMoves[Math.floor(Math.random() * bestMoves.length)];
                    selectedPiece = { row: hintMove.fromRow, col: hintMove.fromCol };
                    validMoves = [{ row: hintMove.toRow, col: hintMove.toCol, capture: hintMove.capture }];
                    updateBoardView();
                    const pieceElement = document.querySelector(`.piece[data-row="${hintMove.fromRow}"][data-col="${hintMove.fromCol}"]`);
                    if (pieceElement) pieceElement.classList.add('selected');
                    showMessage(`Dica: Mova a peça para (${hintMove.toRow + 1}, ${hintMove.toCol + 1})`);
                } else {
                    showMessage('Nenhum movimento disponível', 'error');
                }
            }

            function undoMove() {
                if (moveHistory.length === 0) { showMessage('Nenhum movimento para desfazer', 'error'); return; }
                const previousState = moveHistory.pop();
                board = JSON.parse(JSON.stringify(previousState.board));
                playerPieces = previousState.playerPieces;
                computerPieces = previousState.computerPieces;
                currentPlayer = previousState.currentPlayer;
                selectedPiece = null;
                validMoves = [];
                updateDisplay();
                showMessage('Movimento desfeito!');
            }

            function updateDisplay() {
                updateBoardView();
                currentPlayerElement.textContent = currentPlayer === 'player' ? 'Jogador (Pretas)' : 'Computador (Vermelhas)';
                capturedElement.textContent = `Jogador capturou: ${12 - computerPieces} | Computador capturou: ${12 - playerPieces}`;
            }

            function newGame() {
                setupPieces();
                updateDisplay();
                showMessage('Novo jogo iniciado!');
            }

            function showMessage(message, type) {
                messageElement.textContent = message;
                messageElement.className = 'message ' + (type || '');
            }

            initGame();
        });