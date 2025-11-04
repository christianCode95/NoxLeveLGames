 const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');
const scoreElement = document.getElementById('score');
const highScoreElement = document.getElementById('high-score');
const speedElement = document.getElementById('speed');
const finalScoreElement = document.getElementById('final-score');
const finalHighScoreElement = document.getElementById('final-high-score');
const startBtn = document.getElementById('start-btn');
const pauseBtn = document.getElementById('pause-btn');
const resetBtn = document.getElementById('reset-btn');
const restartBtn = document.getElementById('restart-btn');
const gameOverElement = document.getElementById('game-over');

// Controles móveis
const upBtn = document.querySelector('.up-btn');
const leftBtn = document.querySelector('.left-btn');
const rightBtn = document.querySelector('.right-btn');
const downBtn = document.querySelector('.down-btn');

const gridSize = 20;
const tileCount = canvas.width / gridSize;

let snake = [];
let food = {};
let dx = 0;
let dy = 0;
let score = 0;
let highScore = localStorage.getItem('snakeHighScore') || 0;
let gameSpeed = 10;
let gameInterval = null;
let isPaused = false;
let isGameOver = true; // Inicia como true para evitar Game Over imediato

highScoreElement.textContent = highScore;

// Inicializar o jogo
function initGame() {
    // Inicializar cobra
    snake = [
        { x: 10, y: 10 },
        { x: 9, y: 10 },
        { x: 8, y: 10 }
    ];

    // Gerar comida
    generateFood();

    // Resetar direção e pontuação
    dx = gridSize; // Começa se movendo para a direita
    dy = 0;
    score = 0;
    scoreElement.textContent = score;
    speedElement.textContent = gameSpeed;

    // Esconder tela de game over
    gameOverElement.style.display = 'none';
    isGameOver = false;
    isPaused = false;

    // Desenhar estado inicial
    drawGame();
}

// Gerar comida em posição aleatória
function generateFood() {
    food = {
        x: Math.floor(Math.random() * tileCount),
        y: Math.floor(Math.random() * tileCount)
    };

    // Verificar se a comida não está em cima da cobra
    for (let part of snake) {
        if (part.x === food.x && part.y === food.y) {
            generateFood();
            break;
        }
    }
}

// Desenhar cobra
function drawSnake() {
    snake.forEach((part, index) => {
        // Cabeça com cor diferente
        if (index === 0) {
            ctx.fillStyle = '#2ecc71'; // Verde mais claro para a cabeça
            ctx.fillRect(part.x * gridSize, part.y * gridSize, gridSize, gridSize);

            // Olhos da cobra
            ctx.fillStyle = '#2c3e50';
            ctx.beginPath();

            // Direção determina a posição dos olhos
            if (dx > 0) { // Direita
                ctx.arc(part.x * gridSize + gridSize - 4, part.y * gridSize + 6, 2, 0, Math.PI * 2);
                ctx.arc(part.x * gridSize + gridSize - 4, part.y * gridSize + gridSize - 6, 2, 0, Math.PI * 2);
            } else if (dx < 0) { // Esquerda
                ctx.arc(part.x * gridSize + 4, part.y * gridSize + 6, 2, 0, Math.PI * 2);
                ctx.arc(part.x * gridSize + 4, part.y * gridSize + gridSize - 6, 2, 0, Math.PI * 2);
            } else if (dy > 0) { // Baixo
                ctx.arc(part.x * gridSize + 6, part.y * gridSize + gridSize - 4, 2, 0, Math.PI * 2);
                ctx.arc(part.x * gridSize + gridSize - 6, part.y * gridSize + gridSize - 4, 2, 0, Math.PI * 2);
            } else { // Cima
                ctx.arc(part.x * gridSize + 6, part.y * gridSize + 4, 2, 0, Math.PI * 2);
                ctx.arc(part.x * gridSize + gridSize - 6, part.y * gridSize + 4, 2, 0, Math.PI * 2);
            }

            ctx.fill();
        } else {
            // Corpo com gradiente
            const gradient = ctx.createLinearGradient(
                part.x * gridSize,
                part.y * gridSize,
                part.x * gridSize + gridSize,
                part.y * gridSize + gridSize
            );
            gradient.addColorStop(0, '#27ae60');
            gradient.addColorStop(1, '#219653');
            ctx.fillStyle = gradient;
            ctx.fillRect(part.x * gridSize, part.y * gridSize, gridSize, gridSize);
        }

        ctx.strokeStyle = '#2c3e50';
        ctx.strokeRect(part.x * gridSize, part.y * gridSize, gridSize, gridSize);
    });
}

// Desenhar comida
function drawFood() {
    // Maçã com detalhes
    ctx.fillStyle = '#e74c3c';
    ctx.beginPath();
    ctx.arc(
        food.x * gridSize + gridSize / 2,
        food.y * gridSize + gridSize / 2,
        gridSize / 2 - 2,
        0,
        Math.PI * 2
    );
    ctx.fill();

    // Brilho na maçã
    ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
    ctx.beginPath();
    ctx.arc(
        food.x * gridSize + gridSize / 2 - 3,
        food.y * gridSize + gridSize / 2 - 3,
        3,
        0,
        Math.PI * 2
    );
    ctx.fill();

    // Cabo da maçã
    ctx.fillStyle = '#8B4513';
    ctx.fillRect(
        food.x * gridSize + gridSize / 2 - 1,
        food.y * gridSize - 2,
        2,
        4
    );

    // Folha
    ctx.fillStyle = '#2ecc71';
    ctx.beginPath();
    ctx.ellipse(
        food.x * gridSize + gridSize / 2 + 3,
        food.y * gridSize - 1,
        4,
        3,
        Math.PI / 4,
        0,
        Math.PI * 2
    );
    ctx.fill();
}

// Desenhar grade de fundo
function drawGrid() {
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
    ctx.lineWidth = 1;

    for (let i = 0; i < tileCount; i++) {
        // Linhas verticais
        ctx.beginPath();
        ctx.moveTo(i * gridSize, 0);
        ctx.lineTo(i * gridSize, canvas.height);
        ctx.stroke();

        // Linhas horizontais
        ctx.beginPath();
        ctx.moveTo(0, i * gridSize);
        ctx.lineTo(canvas.width, i * gridSize);
        ctx.stroke();
    }
}

// Mover cobra
function moveSnake() {
    const head = { x: snake[0].x + dx / gridSize, y: snake[0].y + dy / gridSize };

    // Verificar colisão com as paredes
    if (head.x < 0 || head.x >= tileCount || head.y < 0 || head.y >= tileCount) {
        gameOver();
        return;
    }

    // Verificar colisão com o próprio corpo
    for (let i = 1; i < snake.length; i++) {
        if (head.x === snake[i].x && head.y === snake[i].y) {
            gameOver();
            return;
        }
    }

    // Adicionar nova cabeça
    snake.unshift(head);

    // Verificar se comeu a comida
    if (head.x === food.x && head.y === food.y) {
        score += 10;
        scoreElement.textContent = score;
        generateFood();

        // Aumentar velocidade a cada 50 pontos
        if (score % 50 === 0 && gameSpeed < 20) {
            gameSpeed += 1;
            speedElement.textContent = gameSpeed;
            clearInterval(gameInterval);
            gameInterval = setInterval(gameLoop, 1000 / gameSpeed);
        }
    } else {
        // Remover cauda se não comeu
        snake.pop();
    }
}

// Desenhar o jogo
function drawGame() {
    // Limpar o canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Desenhar grade de fundo
    drawGrid();

    // Desenhar comida e cobra
    drawFood();
    drawSnake();
}

// Loop principal do jogo
function gameLoop() {
    if (isPaused || isGameOver) return;

    moveSnake();
    drawGame();
}

// Game over
function gameOver() {
    isGameOver = true;
    clearInterval(gameInterval);
    gameInterval = null;

    // Atualizar recorde se necessário
    if (score > highScore) {
        highScore = score;
        highScoreElement.textContent = highScore;
        localStorage.setItem('snakeHighScore', highScore);
    }

    // Mostrar tela de game over
    finalScoreElement.textContent = score;
    finalHighScoreElement.textContent = highScore;
    gameOverElement.style.display = 'block';
}

// Iniciar jogo
function startGame() {
    if (isGameOver) {
        initGame();
    }

    if (!gameInterval) {
        gameInterval = setInterval(gameLoop, 1000 / gameSpeed);
        isPaused = false;
    }
}

// Pausar jogo
function pauseGame() {
    isPaused = !isPaused;
    pauseBtn.textContent = isPaused ? 'Continuar' : 'Pausar';
}

// Reiniciar jogo
function resetGame() {
    clearInterval(gameInterval);
    gameInterval = null;
    initGame();
}

// Controles do teclado
document.addEventListener('keydown', (e) => {
    switch (e.key) {
        case 'ArrowUp':
            if (dy !== gridSize) {
                dx = 0;
                dy = -gridSize;
            }
            break;
        case 'ArrowDown':
            if (dy !== -gridSize) {
                dx = 0;
                dy = gridSize;
            }
            break;
        case 'ArrowLeft':
            if (dx !== gridSize) {
                dx = -gridSize;
                dy = 0;
            }
            break;
        case 'ArrowRight':
            if (dx !== -gridSize) {
                dx = gridSize;
                dy = 0;
            }
            break;
        case ' ':
            pauseGame();
            break;
        case 'Enter':
            if (isGameOver) {
                resetGame();
                startGame();
            }
            break;
    }
});

// Configurar botões
startBtn.addEventListener('click', startGame);
pauseBtn.addEventListener('click', pauseGame);
resetBtn.addEventListener('click', resetGame);
restartBtn.addEventListener('click', () => {
    resetGame();
    startGame();
});

// Controles móveis
upBtn.addEventListener('click', () => {
    if (dy !== gridSize) {
        dx = 0;
        dy = -gridSize;
    }
});

downBtn.addEventListener('click', () => {
    if (dy !== -gridSize) {
        dx = 0;
        dy = gridSize;
    }
});

leftBtn.addEventListener('click', () => {
    if (dx !== gridSize) {
        dx = -gridSize;
        dy = 0;
    }
});

rightBtn.addEventListener('click', () => {
    if (dx !== -gridSize) {
        dx = gridSize;
        dy = 0;
    }
});

// Inicializar o jogo quando a página carregar
window.onload = function () {
    initGame();
    drawGame();
};