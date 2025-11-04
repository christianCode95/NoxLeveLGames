document.addEventListener('DOMContentLoaded', function() {
    const wordGrid = document.getElementById('word-grid');
    const wordsContainer = document.getElementById('words-container');
    const wordsFoundElement = document.getElementById('words-found');
    const timerElement = document.getElementById('timer');
    const startButton = document.getElementById('start');
    const hintButton = document.getElementById('hint');
    const solveButton = document.getElementById('solve');
    const easyButton = document.getElementById('easy');
    const mediumButton = document.getElementById('medium');
    const hardButton = document.getElementById('hard');
    const gameOverElement = document.getElementById('game-over');
    const gameResultElement = document.getElementById('game-result');
    const finalScoreElement = document.getElementById('final-score');
    const playAgainButton = document.getElementById('play-again');
    
    // Configurações do jogo
    const GRID_SIZE = 15;
    const WORD_COUNT = 10;
    
    // Lista de palavras (exemplo)
    const wordLists = {
        easy: [
            "CASA", "CARRO", "GATO", "CACHORRO", "FLOR", 
            "SOL", "LUA", "ESTRELA", "RIO", "MAR",
            "PRAIA", "MONTANHA", "ARVORE", "JANELA", "PORTA"
        ],
        medium: [
            "ELEFANTE", "COMPUTADOR", "TELEFONE", "BICICLETA", "AVIAO",
            "BIBLIOTECA", "RESTAURANTE", "HOSPITAL", "UNIVERSIDADE", "MERCADO",
            "PASSARO", "CAMINHAO", "NAVIO", "TREM", "ONIBUS"
        ],
        hard: [
            "ARQUITETURA", "ASTRONOMIA", "BIOLOGIA", "QUIMICA", "FISICA",
            "MATEMATICA", "GEOGRAFIA", "HISTORIA", "LITERATURA", "MUSICA",
            "FILOSOFIA", "PSICOLOGIA", "SOCIOLOGIA", "ECONOMIA", "POLITICA"
        ]
    };
    
    // Estado do jogo
    let grid = [];
    let words = [];
    let foundWords = [];
    let selectedCells = [];
    let isSelecting = false;
    let gameRunning = false;
    let timer = 0;
    let timerInterval;
    let difficulty = 'easy';
    
    // Inicializar o jogo
    function initGame() {
        grid = [];
        words = [];
        foundWords = [];
        selectedCells = [];
        isSelecting = false;
        gameRunning = true;
        timer = 0;
        
        // Criar grid vazio
        for (let i = 0; i < GRID_SIZE; i++) {
            grid[i] = [];
            for (let j = 0; j < GRID_SIZE; j++) {
                grid[i][j] = {
                    letter: '',
                    isWord: false,
                    wordIndex: -1
                };
            }
        }
        
        // Selecionar palavras aleatórias
        const availableWords = [...wordLists[difficulty]];
        for (let i = 0; i < WORD_COUNT; i++) {
            if (availableWords.length === 0) break;
            
            const randomIndex = Math.floor(Math.random() * availableWords.length);
            const word = availableWords[randomIndex];
            availableWords.splice(randomIndex, 1);
            
            words.push({
                text: word,
                found: false,
                positions: []
            });
        }
        
        // Colocar palavras no grid
        placeWords();
        
        // Preencher espaços vazios com letras aleatórias
        fillEmptyCells();
        
        // Renderizar grid e lista de palavras
        renderGrid();
        renderWordList();
        
        // Iniciar temporizador
        startTimer();
        
        updateUI();
    }
    
    // Colocar palavras no grid
    function placeWords() {
        const directions = [
            { x: 1, y: 0 },   // Horizontal
            { x: 0, y: 1 },   // Vertical
            { x: 1, y: 1 },   // Diagonal direita
            { x: -1, y: 1 }   // Diagonal esquerda
        ];
        
        for (let i = 0; i < words.length; i++) {
            const word = words[i].text;
            let placed = false;
            let attempts = 0;
            
            while (!placed && attempts < 100) {
                attempts++;
                
                // Escolher direção aleatória
                const direction = directions[Math.floor(Math.random() * directions.length)];
                
                // Escolher posição inicial
                let startX, startY;
                
                if (direction.x === 1) {
                    startX = Math.floor(Math.random() * (GRID_SIZE - word.length));
                    startY = Math.floor(Math.random() * GRID_SIZE);
                } else if (direction.x === -1) {
                    startX = Math.floor(Math.random() * (GRID_SIZE - word.length)) + word.length - 1;
                    startY = Math.floor(Math.random() * GRID_SIZE);
                } else {
                    startX = Math.floor(Math.random() * GRID_SIZE);
                    startY = Math.floor(Math.random() * (GRID_SIZE - word.length));
                }
                
                // Verificar se a palavra cabe
                let canPlace = true;
                for (let j = 0; j < word.length; j++) {
                    const x = startX + j * direction.x;
                    const y = startY + j * direction.y;
                    
                    if (grid[y][x].letter !== '' && grid[y][x].letter !== word[j]) {
                        canPlace = false;
                        break;
                    }
                }
                
                // Colocar a palavra
                if (canPlace) {
                    for (let j = 0; j < word.length; j++) {
                        const x = startX + j * direction.x;
                        const y = startY + j * direction.y;
                        
                        grid[y][x].letter = word[j];
                        grid[y][x].isWord = true;
                        grid[y][x].wordIndex = i;
                        
                        words[i].positions.push({ x, y });
                    }
                    
                    placed = true;
                }
            }
        }
    }
    
    // Preencher células vazias com letras aleatórias
    function fillEmptyCells() {
        const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
        
        for (let i = 0; i < GRID_SIZE; i++) {
            for (let j = 0; j < GRID_SIZE; j++) {
                if (grid[i][j].letter === '') {
                    grid[i][j].letter = letters[Math.floor(Math.random() * letters.length)];
                }
            }
        }
    }
    
    // Renderizar grid
    function renderGrid() {
        wordGrid.innerHTML = '';
        wordGrid.style.gridTemplateColumns = `repeat(${GRID_SIZE}, 30px)`;
        
        for (let i = 0; i < GRID_SIZE; i++) {
            for (let j = 0; j < GRID_SIZE; j++) {
                const cell = document.createElement('div');
                cell.className = 'cell';
                cell.textContent = grid[i][j].letter;
                cell.dataset.row = i;
                cell.dataset.col = j;
                
                // Eventos de mouse para seleção
                cell.addEventListener('mousedown', () => startSelection(i, j));
                cell.addEventListener('mouseenter', () => continueSelection(i, j));
                cell.addEventListener('mouseup', endSelection);
                
                wordGrid.appendChild(cell);
            }
        }
        
        // Evento para finalizar seleção quando o mouse sair do grid
        document.addEventListener('mouseup', endSelection);
    }
    
    // Renderizar lista de palavras
    function renderWordList() {
        wordsContainer.innerHTML = '';
        
        for (let i = 0; i < words.length; i++) {
            const wordItem = document.createElement('div');
            wordItem.className = `word-item ${words[i].found ? 'found' : ''}`;
            wordItem.textContent = words[i].text;
            wordItem.dataset.index = i;
            
            wordsContainer.appendChild(wordItem);
        }
    }
    
    // Iniciar seleção
    function startSelection(row, col) {
        if (!gameRunning) return;
        
        isSelecting = true;
        selectedCells = [{ row, col }];
        updateSelection();
    }
    
    // Continuar seleção
    function continueSelection(row, col) {
        if (!isSelecting) return;
        
        // Adicionar célula à seleção se não estiver já selecionada
        const isAlreadySelected = selectedCells.some(cell => 
            cell.row === row && cell.col === col
        );
        
        if (!isAlreadySelected) {
            // Verificar se a célula é adjacente à última selecionada
            const lastCell = selectedCells[selectedCells.length - 1];
            const isAdjacent = 
                Math.abs(lastCell.row - row) <= 1 && 
                Math.abs(lastCell.col - col) <= 1;
            
            if (isAdjacent) {
                selectedCells.push({ row, col });
                updateSelection();
            }
        }
    }
    
    // Finalizar seleção
    function endSelection() {
        if (!isSelecting) return;
        
        isSelecting = false;
        
        // Verificar se a seleção forma uma palavra
        checkSelection();
        
        // Limpar seleção
        selectedCells = [];
        updateSelection();
    }
    
    // Atualizar visualização da seleção
    function updateSelection() {
        // Remover todas as seleções
        document.querySelectorAll('.cell').forEach(cell => {
            cell.classList.remove('selected');
        });
        
        // Aplicar seleção às células
        selectedCells.forEach(cell => {
            const cellElement = document.querySelector(
                `.cell[data-row="${cell.row}"][data-col="${cell.col}"]`
            );
            
            if (cellElement) {
                cellElement.classList.add('selected');
            }
        });
    }
    
    // Verificar seleção
    function checkSelection() {
        if (selectedCells.length < 2) return;
        
        // Obter a palavra formada pela seleção
        const selectedWord = selectedCells.map(cell => 
            grid[cell.row][cell.col].letter
        ).join('');
        
        // Verificar se a palavra está na lista
        const wordIndex = words.findIndex(word => 
            word.text === selectedWord || word.text === selectedWord.split('').reverse().join('')
        );
        
        if (wordIndex !== -1 && !words[wordIndex].found) {
            // Marcar palavra como encontrada
            words[wordIndex].found = true;
            foundWords.push(words[wordIndex].text);
            
            // Destacar células da palavra
            selectedCells.forEach(cell => {
                const cellElement = document.querySelector(
                    `.cell[data-row="${cell.row}"][data-col="${cell.col}"]`
                );
                
                if (cellElement) {
                    cellElement.classList.add('found');
                }
            });
            
            // Atualizar lista de palavras
            renderWordList();
            
            // Verificar vitória
            if (foundWords.length === words.length) {
                endGame();
            }
            
            updateUI();
        }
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
        
        finalScoreElement.textContent = `Você encontrou todas as palavras em ${timer} segundos!`;
        gameOverElement.classList.remove('hidden');
    }
    
    // Dica
    function giveHint() {
        if (!gameRunning) return;
        
        const hints = [
            "Procure palavras começando por vogais - são mais fáceis de encontrar",
            "Verifique as bordas do grid - muitas palavras começam nas extremidades",
            "Palavras longas geralmente seguem em linha reta (horizontal/vertical)",
            "Observe padrões de letras incomuns como X, Z, K, W, Y",
            "Comece procurando pelas palavras mais longas primeiro",
            "Verifique na diagonal - muitas palavras são colocadas na diagonal",
            "Use a primeira letra como ponto de partida e explore em todas as direções"
        ];
        
        const randomHint = hints[Math.floor(Math.random() * hints.length)];
        
        // Mostrar dica como mensagem temporária
        const messageElement = document.createElement('div');
        messageElement.style.position = 'fixed';
        messageElement.style.top = '50%';
        messageElement.style.left = '50%';
        messageElement.style.transform = 'translate(-50%, -50%)';
        messageElement.style.backgroundColor = 'rgba(44, 62, 80, 0.9)';
        messageElement.style.color = '#f1c40f';
        messageElement.style.padding = '20px';
        messageElement.style.borderRadius = '10px';
        messageElement.style.zIndex = '1000';
        messageElement.style.textAlign = 'center';
        messageElement.style.fontSize = '18px';
        messageElement.style.boxShadow = '0 4px 15px rgba(0,0,0,0.3)';
        messageElement.textContent = `💡 Dica: ${randomHint}`;
        
        document.body.appendChild(messageElement);
        
        // Remover dica após alguns segundos
        setTimeout(() => {
            if (messageElement.parentNode) {
                messageElement.parentNode.removeChild(messageElement);
            }
        }, 5000);
    }
    
    // Resolver
    function solvePuzzle() {
        if (!gameRunning) return;
        
        // Marcar todas as palavras como encontradas
        for (let i = 0; i < words.length; i++) {
            if (!words[i].found) {
                words[i].found = true;
                foundWords.push(words[i].text);
                
                // Destacar todas as células da palavra
                words[i].positions.forEach(position => {
                    const cellElement = document.querySelector(
                        `.cell[data-row="${position.y}"][data-col="${position.x}"]`
                    );
                    
                    if (cellElement) {
                        cellElement.classList.add('found');
                    }
                });
            }
        }
        
        renderWordList();
        endGame();
    }
    
    // Definir dificuldade
    function setDifficulty(level) {
        difficulty = level;
        
        // Atualizar botões de dificuldade
        easyButton.classList.remove('active');
        mediumButton.classList.remove('active');
        hardButton.classList.remove('active');
        
        if (level === 'easy') {
            easyButton.classList.add('active');
        } else if (level === 'medium') {
            mediumButton.classList.add('active');
        } else if (level === 'hard') {
            hardButton.classList.add('active');
        }
    }
    
    // Atualizar interface do usuário
    function updateUI() {
        wordsFoundElement.textContent = `Palavras Encontradas: ${foundWords.length}/${words.length}`;
    }
    
    // Event listeners
    startButton.addEventListener('click', initGame);
    hintButton.addEventListener('click', giveHint);
    solveButton.addEventListener('click', solvePuzzle);
    easyButton.addEventListener('click', () => setDifficulty('easy'));
    mediumButton.addEventListener('click', () => setDifficulty('medium'));
    hardButton.addEventListener('click', () => setDifficulty('hard'));
    playAgainButton.addEventListener('click', () => {
        gameOverElement.classList.add('hidden');
        initGame();
    });
    
    // Inicializar o jogo
    initGame();
});