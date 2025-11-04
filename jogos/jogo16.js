document.addEventListener('DOMContentLoaded', function () {
    const nonogramGrid = document.getElementById('nonogram-grid');
    const rowCluesElement = document.getElementById('row-clues');
    const colCluesElement = document.getElementById('col-clues');
    const puzzleNumberElement = document.getElementById('puzzle-number');
    const timerElement = document.getElementById('timer');
    const mistakesElement = document.getElementById('mistakes');
    const startButton = document.getElementById('start');
    const checkButton = document.getElementById('check');
    const hintButton = document.getElementById('hint');
    const fillModeButton = document.getElementById('fill-mode');
    const crossModeButton = document.getElementById('cross-mode');
    const gameOverElement = document.getElementById('game-over');
    const gameResultElement = document.getElementById('game-result');
    const finalScoreElement = document.getElementById('final-score');
    const playAgainButton = document.getElementById('play-again');
    const hintDisplayElement = document.getElementById('hint-display');

    // Configurações do jogo
    const GRID_SIZE = 10;
    const PUZZLE_COUNT = 5;

    // Quebra-cabeças predefinidos (cada número representa uma linha/coluna de células preenchidas)
    const puzzles = [
        {
            // Puzzle 1 - Casa
            solution: [
                [0, 0, 0, 0, 1, 1, 0, 0, 0, 0],
                [0, 0, 0, 1, 1, 1, 1, 0, 0, 0],
                [0, 0, 1, 1, 1, 1, 1, 1, 0, 0],
                [0, 1, 1, 1, 1, 1, 1, 1, 1, 0],
                [1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
                [1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
                [1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
                [1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
                [0, 1, 1, 1, 1, 1, 1, 1, 1, 0],
                [0, 0, 1, 1, 0, 0, 1, 1, 0, 0]
            ]
        },
        {
            // Puzzle 2 - Coração
            solution: [
                [0, 0, 1, 1, 0, 0, 1, 1, 0, 0],
                [0, 1, 1, 1, 1, 1, 1, 1, 1, 0],
                [1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
                [1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
                [1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
                [0, 1, 1, 1, 1, 1, 1, 1, 1, 0],
                [0, 0, 1, 1, 1, 1, 1, 1, 0, 0],
                [0, 0, 0, 1, 1, 1, 1, 0, 0, 0],
                [0, 0, 0, 0, 1, 1, 0, 0, 0, 0],
                [0, 0, 0, 0, 0, 0, 0, 0, 0, 0]
            ]
        },
        {
            // Puzzle 3 - X
            solution: [
                [1, 0, 0, 0, 0, 0, 0, 0, 0, 1],
                [0, 1, 0, 0, 0, 0, 0, 0, 1, 0],
                [0, 0, 1, 0, 0, 0, 0, 1, 0, 0],
                [0, 0, 0, 1, 0, 0, 1, 0, 0, 0],
                [0, 0, 0, 0, 1, 1, 0, 0, 0, 0],
                [0, 0, 0, 0, 1, 1, 0, 0, 0, 0],
                [0, 0, 0, 1, 0, 0, 1, 0, 0, 0],
                [0, 0, 1, 0, 0, 0, 0, 1, 0, 0],
                [0, 1, 0, 0, 0, 0, 0, 0, 1, 0],
                [1, 0, 0, 0, 0, 0, 0, 0, 0, 1]
            ]
        },
        {
            // Puzzle 4 - Seta
            solution: [
                [0, 0, 0, 0, 1, 0, 0, 0, 0, 0],
                [0, 0, 0, 1, 1, 1, 0, 0, 0, 0],
                [0, 0, 1, 1, 1, 1, 1, 0, 0, 0],
                [0, 1, 1, 1, 1, 1, 1, 1, 0, 0],
                [1, 1, 1, 1, 1, 1, 1, 1, 1, 0],
                [0, 0, 0, 1, 1, 1, 0, 0, 0, 0],
                [0, 0, 0, 1, 1, 1, 0, 0, 0, 0],
                [0, 0, 0, 1, 1, 1, 0, 0, 0, 0],
                [0, 0, 0, 1, 1, 1, 0, 0, 0, 0],
                [0, 0, 0, 1, 1, 1, 0, 0, 0, 0]
            ]
        },
        {
            // Puzzle 5 - Smiley
            solution: [
                [0, 0, 1, 1, 1, 1, 1, 1, 0, 0],
                [0, 1, 0, 0, 0, 0, 0, 0, 1, 0],
                [1, 0, 1, 0, 0, 0, 0, 1, 0, 1],
                [1, 0, 0, 0, 0, 0, 0, 0, 0, 1],
                [1, 0, 1, 0, 0, 0, 0, 1, 0, 1],
                [1, 0, 0, 1, 1, 1, 1, 0, 0, 1],
                [0, 1, 0, 0, 0, 0, 0, 0, 1, 0],
                [0, 0, 1, 1, 1, 1, 1, 1, 0, 0],
                [0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
                [0, 0, 0, 0, 0, 0, 0, 0, 0, 0]
            ]
        }
    ];

    // Estado do jogo
    let currentPuzzle = 0;
    let grid = [];
    let solution = [];
    let rowClues = [];
    let colClues = [];
    let gameRunning = false;
    let timer = 0;
    let timerInterval;
    let mistakes = 0;
    let fillMode = true;

    // Inicializar o jogo
    function initGame() {
        // Selecionar quebra-cabeça
        solution = puzzles[currentPuzzle].solution;

        // Criar grid vazio
        grid = [];
        for (let i = 0; i < GRID_SIZE; i++) {
            grid[i] = [];
            for (let j = 0; j < GRID_SIZE; j++) {
                grid[i][j] = 0; // 0 = vazio, 1 = preenchido, 2 = cruzado
            }
        }

        // Calcular dicas
        calculateClues();

        // Renderizar grid e dicas
        renderGrid();
        renderClues();

        // Iniciar temporizador
        startTimer();

        gameRunning = true;
        mistakes = 0;

        updateUI();
    }

    // Calcular dicas
    function calculateClues() {
        // Dicas das linhas
        rowClues = [];
        for (let i = 0; i < GRID_SIZE; i++) {
            const clues = [];
            let count = 0;

            for (let j = 0; j < GRID_SIZE; j++) {
                if (solution[i][j] === 1) {
                    count++;
                } else if (count > 0) {
                    clues.push(count);
                    count = 0;
                }
            }

            if (count > 0) {
                clues.push(count);
            }

            if (clues.length === 0) {
                clues.push(0);
            }

            rowClues.push(clues);
        }

        // Dicas das colunas
        colClues = [];
        for (let j = 0; j < GRID_SIZE; j++) {
            const clues = [];
            let count = 0;

            for (let i = 0; i < GRID_SIZE; i++) {
                if (solution[i][j] === 1) {
                    count++;
                } else if (count > 0) {
                    clues.push(count);
                    count = 0;
                }
            }

            if (count > 0) {
                clues.push(count);
            }

            if (clues.length === 0) {
                clues.push(0);
            }

            colClues.push(clues);
        }
    }

    // Renderizar grid
    function renderGrid() {
        nonogramGrid.innerHTML = '';
        nonogramGrid.style.gridTemplateColumns = `repeat(${GRID_SIZE}, 40px)`;

        for (let i = 0; i < GRID_SIZE; i++) {
            for (let j = 0; j < GRID_SIZE; j++) {
                const cell = document.createElement('div');
                cell.className = 'cell';
                cell.dataset.row = i;
                cell.dataset.col = j;

                // Atualizar estado visual
                updateCellAppearance(cell, grid[i][j]);

                // Eventos de clique
                cell.addEventListener('click', () => handleCellClick(i, j, 'left'));
                cell.addEventListener('contextmenu', (e) => {
                    e.preventDefault();
                    handleCellClick(i, j, 'right');
                });

                nonogramGrid.appendChild(cell);
            }
        }
    }

    // Renderizar dicas
    function renderClues() {
        // Dicas das linhas
        rowCluesElement.innerHTML = '';
        for (let i = 0; i < GRID_SIZE; i++) {
            const clue = document.createElement('div');
            clue.className = 'clue row-clue';
            clue.textContent = rowClues[i].join(' ');
            rowCluesElement.appendChild(clue);
        }

        // Dicas das colunas
        colCluesElement.innerHTML = '';
        for (let j = 0; j < GRID_SIZE; j++) {
            const clue = document.createElement('div');
            clue.className = 'clue col-clue';
            clue.textContent = colClues[j].join('\n');
            colCluesElement.appendChild(clue);
        }
    }

    // Atualizar aparência da célula
    function updateCellAppearance(cell, state) {
        cell.className = 'cell';

        if (state === 1) {
            cell.classList.add('filled');
        } else if (state === 2) {
            cell.classList.add('crossed');
        }
    }

    // Manipular clique na célula
    function handleCellClick(row, col, button) {
        if (!gameRunning) return;

        const cell = document.querySelector(`.cell[data-row="${row}"][data-col="${col}"]`);

        if (button === 'left') {
            // Clique esquerdo - preencher ou limpar
            if (fillMode) {
                if (grid[row][col] === 1) {
                    grid[row][col] = 0;
                } else {
                    grid[row][col] = 1;

                    // Verificar se é um erro
                    if (solution[row][col] === 0) {
                        mistakes++;
                        updateUI();
                    }
                }
            } else {
                // No modo cruzar, clique esquerdo remove cruz
                if (grid[row][col] === 2) {
                    grid[row][col] = 0;
                }
            }
        } else {
            // Clique direito - cruzar ou limpar
            if (fillMode) {
                // No modo preencher, clique direito cruza
                if (grid[row][col] === 2) {
                    grid[row][col] = 0;
                } else {
                    grid[row][col] = 2;
                }
            } else {
                if (grid[row][col] === 2) {
                    grid[row][col] = 0;
                } else {
                    grid[row][col] = 2;

                    // Verificar se é um erro (cruzar uma célula que deveria ser preenchida)
                    if (solution[row][col] === 1) {
                        mistakes++;
                        updateUI();
                    }
                }
            }
        }

        updateCellAppearance(cell, grid[row][col]);

        // Verificar se o quebra-cabeça foi resolvido
        if (checkSolution()) {
            endGame();
        }
    }

    // Verificar solução
    function checkSolution() {
        for (let i = 0; i < GRID_SIZE; i++) {
            for (let j = 0; j < GRID_SIZE; j++) {
                // Células preenchidas devem corresponder à solução
                if (grid[i][j] === 1 && solution[i][j] !== 1) {
                    return false;
                }

                // Células que deveriam ser preenchidas devem estar preenchidas
                if (solution[i][j] === 1 && grid[i][j] !== 1) {
                    return false;
                }
            }
        }

        return true;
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
    function endGame() {
        gameRunning = false;
        clearInterval(timerInterval);

        finalScoreElement.textContent = `Você completou o quebra-cabeça em ${timer} segundos com ${mistakes} erros!`;
        gameOverElement.classList.remove('hidden');
    }

    // Verificar resposta
    function checkAnswer() {
        if (!gameRunning) return;

        let correct = true;

        for (let i = 0; i < GRID_SIZE; i++) {
            for (let j = 0; j < GRID_SIZE; j++) {
                const cell = document.querySelector(`.cell[data-row="${i}"][data-col="${j}"]`);

                if (grid[i][j] === 1 && solution[i][j] === 0) {
                    // Célula preenchida incorretamente
                    cell.style.backgroundColor = '#e74c3c';
                    correct = false;
                } else if (grid[i][j] === 0 && solution[i][j] === 1) {
                    // Célula que deveria estar preenchida
                    cell.style.backgroundColor = '#f1c40f';
                    correct = false;
                }
            }
        }

        if (correct) {
            endGame();
        } else {
            // Remover cores após 2 segundos
            setTimeout(() => {
                document.querySelectorAll('.cell').forEach(cell => {
                    cell.style.backgroundColor = '';
                });
            }, 2000);
        }
    }

    // Dica - Fornece orientações textuais
    function giveHint() {
        if (!gameRunning) return;

        // Lista de dicas estratégicas
        const hints = [
            "Dica: Procure por linhas ou colunas com números grandes, elas são mais fáceis de começar!",
            "Dica: Use marcações X para células que você tem certeza que NÃO devem ser preenchidas.",
            "Dica: Preste atenção nos espaços entre os números - eles indicam blocos separados.",
            "Dica: Comece pelas linhas/colunas que estão quase completas ou quase vazias.",
            "Dica: Se uma linha tem apenas um número '10' em uma grade 10x10, a linha inteira deve ser preenchida!",
            "Dica: Procure por padrões simétricos - muitos nonograms formam imagens reconhecíveis.",
            "Dica: Use o processo de eliminação - se você sabe onde alguns blocos NÃO podem estar, marque com X.",
            "Dica: Verifique as interseções entre linhas e colunas para encontrar células que devem ser preenchidas.",
            "Dica: Não se esqueça de contar os espaços entre os blocos - cada número representa um bloco contínuo.",
            "Dica: Se estiver travado, tente uma linha ou coluna diferente e volte depois com novas informações."
        ];

        // Selecionar uma dica aleatória
        const randomHint = hints[Math.floor(Math.random() * hints.length)];

        // Mostrar a dica em um elemento na página
        hintDisplayElement.textContent = randomHint;
        hintDisplayElement.classList.remove('hidden');
        setTimeout(() => hintDisplayElement.classList.add('hidden'), 5000);
    }

    // Alternar modo
    function toggleMode(mode) {
        fillMode = mode === 'fill';

        fillModeButton.classList.toggle('active', fillMode);
        crossModeButton.classList.toggle('active', !fillMode);
    }

    // Próximo quebra-cabeça
    function nextPuzzle() {
        currentPuzzle = (currentPuzzle + 1) % PUZZLE_COUNT;
        gameOverElement.classList.add('hidden');
        initGame();
    }

    // Atualizar interface do usuário
    function updateUI() {
        puzzleNumberElement.textContent = `Quebra-cabeça: ${currentPuzzle + 1}/${PUZZLE_COUNT}`;
        mistakesElement.textContent = `Erros: ${mistakes}`;
    }

    // Event listeners
    startButton.addEventListener('click', initGame);
    checkButton.addEventListener('click', checkAnswer);
    hintButton.addEventListener('click', giveHint);
    fillModeButton.addEventListener('click', () => toggleMode('fill'));
    crossModeButton.addEventListener('click', () => toggleMode('cross'));
    playAgainButton.addEventListener('click', nextPuzzle);

    // Inicializar o jogo
    initGame();
});