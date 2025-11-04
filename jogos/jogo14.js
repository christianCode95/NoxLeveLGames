document.addEventListener('DOMContentLoaded', function() {
    const greenButton = document.getElementById('green');
    const redButton = document.getElementById('red');
    const yellowButton = document.getElementById('yellow');
    const blueButton = document.getElementById('blue');
    const roundElement = document.getElementById('round');
    const statusElement = document.getElementById('status');
    const highScoreElement = document.getElementById('high-score');
    const centerTextElement = document.getElementById('center-text');
    const centerScoreElement = document.getElementById('center-score');
    const startButton = document.getElementById('start');
    const strictButton = document.getElementById('strict');
    const easyButton = document.getElementById('easy');
    const mediumButton = document.getElementById('medium');
    const hardButton = document.getElementById('hard');
    const gameOverElement = document.getElementById('game-over');
    const gameResultElement = document.getElementById('game-result');
    const finalScoreElement = document.getElementById('final-score');
    const playAgainButton = document.getElementById('play-again');
    
    // Configurações do jogo
    const colors = ['green', 'red', 'yellow', 'blue'];
    const sounds = {
        green: new Audio('https://www.soundjay.com/button/beep-07.wav'),
        red: new Audio('https://www.soundjay.com/button/beep-07.wav'),
        yellow: new Audio('https://www.soundjay.com/button/beep-07.wav'),
        blue: new Audio('https://www.soundjay.com/button/beep-07.wav')
    };
    
    // Ajustar sons para terem pitches diferentes
    sounds.green.playbackRate = 1.0;
    sounds.red.playbackRate = 1.2;
    sounds.yellow.playbackRate = 1.4;
    sounds.blue.playbackRate = 1.6;
    
    // Estado do jogo
    let sequence = [];
    let playerSequence = [];
    let round = 1;
    let highScore = localStorage.getItem('simonHighScore') || 0;
    let isPlaying = false;
    let isPlayerTurn = false;
    let strictMode = false;
    let difficulty = 'easy'; // 'easy', 'medium', 'hard'
    let speed = 1000; // Velocidade inicial
    
    // Inicializar o jogo
    function initGame() {
        sequence = [];
        playerSequence = [];
        round = 1;
        isPlaying = false;
        isPlayerTurn = false;
        
        updateUI();
        setButtonsInactive();
    }
    
    // Iniciar rodada
    function startRound() {
        isPlaying = true;
        isPlayerTurn = false;
        playerSequence = [];
        
        // Adicionar nova cor à sequência
        const randomColor = colors[Math.floor(Math.random() * colors.length)];
        sequence.push(randomColor);
        
        // Atualizar interface
        roundElement.textContent = `Rodada: ${round}`;
        statusElement.textContent = 'Observe a sequência...';
        centerTextElement.textContent = 'SIMON';
        centerScoreElement.textContent = round;
        
        // Reproduzir sequência
        playSequence();
    }
    
    // Reproduzir sequência
    function playSequence() {
        let i = 0;
        
        const playNext = () => {
            if (i < sequence.length) {
                activateButton(sequence[i]);
                i++;
                setTimeout(playNext, speed);
            } else {
                // Hora do jogador
                isPlayerTurn = true;
                statusElement.textContent = 'Sua vez! Repita a sequência.';
            }
        };
        
        playNext();
    }
    
    // Ativar botão (com som e efeito visual)
    function activateButton(color) {
        const button = document.getElementById(color);
        const sound = sounds[color];
        
        button.classList.add('active');
        sound.currentTime = 0;
        sound.play();
        
        setTimeout(() => {
            button.classList.remove('active');
        }, speed / 2);
    }
    
    // Manipular clique do jogador
    function handlePlayerClick(color) {
        if (!isPlaying || !isPlayerTurn) return;
        
        // Adicionar à sequência do jogador
        playerSequence.push(color);
        
        // Ativar o botão clicado
        activateButton(color);
        
        // Verificar se está correto
        const currentIndex = playerSequence.length - 1;
        
        if (playerSequence[currentIndex] !== sequence[currentIndex]) {
            // Erro
            gameOver();
            return;
        }
        
        // Verificar se completou a sequência
        if (playerSequence.length === sequence.length) {
            // Próxima rodada
            round++;
            updateUI();
            
            // Aumentar velocidade com base na dificuldade
            if (difficulty === 'medium') {
                speed = Math.max(500, 1000 - (round * 50));
            } else if (difficulty === 'hard') {
                speed = Math.max(300, 1000 - (round * 70));
            }
            
            setTimeout(startRound, 1000);
        }
    }
    
    // Fim de jogo
    function gameOver() {
        isPlaying = false;
        isPlayerTurn = false;
        
        // Atualizar recorde
        if (round - 1 > highScore) {
            highScore = round - 1;
            localStorage.setItem('simonHighScore', highScore);
        }
        
        // Efeito de piscar
        let blinkCount = 0;
        const blinkInterval = setInterval(() => {
            setButtonsInactive();
            
            setTimeout(() => {
                colors.forEach(color => {
                    document.getElementById(color).classList.add('active');
                });
            }, 100);
            
            blinkCount++;
            
            if (blinkCount >= 3) {
                clearInterval(blinkInterval);
                setButtonsInactive();
                
                // Mostrar tela de fim de jogo
                finalScoreElement.textContent = `Você chegou à rodada: ${round - 1}`;
                gameOverElement.classList.remove('hidden');
            }
        }, 500);
    }
    
    // Definir botões como inativos
    function setButtonsInactive() {
        colors.forEach(color => {
            document.getElementById(color).classList.remove('active');
        });
    }
    
    // Atualizar interface do usuário
    function updateUI() {
        roundElement.textContent = `Rodada: ${round}`;
        highScoreElement.textContent = `Recorde: ${highScore}`;
        centerScoreElement.textContent = round;
        
        if (!isPlaying) {
            statusElement.textContent = 'Pressione Iniciar para jogar';
            centerTextElement.textContent = 'SIMON';
        }
    }
    
    // Alternar modo restrito
    function toggleStrictMode() {
        strictMode = !strictMode;
        strictButton.textContent = `Modo Restrito: ${strictMode ? 'ON' : 'OFF'}`;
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
            speed = 1000;
        } else if (level === 'medium') {
            mediumButton.classList.add('active');
            speed = 800;
        } else if (level === 'hard') {
            hardButton.classList.add('active');
            speed = 600;
        }
    }
    
    // Event listeners para os botões de cores
    greenButton.addEventListener('click', () => handlePlayerClick('green'));
    redButton.addEventListener('click', () => handlePlayerClick('red'));
    yellowButton.addEventListener('click', () => handlePlayerClick('yellow'));
    blueButton.addEventListener('click', () => handlePlayerClick('blue'));
    
    // Event listeners para controles
    startButton.addEventListener('click', () => {
        if (!isPlaying) {
            initGame();
            startRound();
        }
    });
    
    strictButton.addEventListener('click', toggleStrictMode);
    easyButton.addEventListener('click', () => setDifficulty('easy'));
    mediumButton.addEventListener('click', () => setDifficulty('medium'));
    hardButton.addEventListener('click', () => setDifficulty('hard'));
    
    playAgainButton.addEventListener('click', () => {
        gameOverElement.classList.add('hidden');
        initGame();
    });
    
    // Inicializar o jogo
    initGame();
    updateUI();
});