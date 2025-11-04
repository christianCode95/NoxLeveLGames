// Elementos do DOM
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreElement = document.getElementById('score');
const livesElement = document.getElementById('lives');
const levelElement = document.getElementById('level');
const startButton = document.getElementById('startButton');
const pauseButton = document.getElementById('pauseButton');
const restartButton = document.getElementById('restartButton');
const gameOverScreen = document.getElementById('gameOver');
const finalScoreElement = document.getElementById('finalScore');
const leftBtn = document.getElementById('leftBtn');
const rightBtn = document.getElementById('rightBtn');
const shootBtn = document.getElementById('shootBtn');
const hintBtn = document.getElementById('hint-btn');

// Configurações do jogo
const PLAYER_WIDTH = 50;
const PLAYER_HEIGHT = 20;
const PLAYER_SPEED = 7;
const BULLET_SPEED = 8;
const INVADER_ROWS = 5;
const INVADER_COLS = 10;
const INVADER_WIDTH = 40;
const INVADER_HEIGHT = 30;
const INVADER_PADDING = 10;
const INVADER_SPEED = 1;
const INVADER_DROP_DISTANCE = 20;

// Estado do jogo
let game = {
    score: 0,
    lives: 3,
    level: 1,
    isRunning: false,
    isPaused: false,
    player: {
        x: canvas.width / 2 - PLAYER_WIDTH / 2,
        y: canvas.height - 40,
        width: PLAYER_WIDTH,
        height: PLAYER_HEIGHT,
        speed: PLAYER_SPEED,
        color: '#00ffff'
    },
    bullets: [],
    invaders: [],
    invaderBullets: [],
    invaderDirection: 1,
    invaderDrop: false,
    lastInvaderShoot: 0,
    keys: {}
};

// Inicialização do jogo
function init() {
    game.score = 0;
    game.lives = 3;
    game.level = 1;
    game.isRunning = true;
    game.isPaused = false;
    game.player.x = canvas.width / 2 - PLAYER_WIDTH / 2;
    game.bullets = [];
    game.invaderBullets = [];
    game.invaderDirection = 1;
    game.invaderDrop = false;
    createInvaders();
    updateStats();
    gameOverScreen.style.display = 'none';
}

// Cria os invasores
function createInvaders() {
    game.invaders = [];
    const startX = (canvas.width - (INVADER_COLS * (INVADER_WIDTH + INVADER_PADDING))) / 2;
    
    for (let row = 0; row < INVADER_ROWS; row++) {
        for (let col = 0; col < INVADER_COLS; col++) {
            const type = row < 2 ? 3 : row < 4 ? 2 : 1; // Tipos diferentes de invasores
            const colors = ['', '#ff5555', '#ffaa00', '#ffff00'];
            
            game.invaders.push({
                x: startX + col * (INVADER_WIDTH + INVADER_PADDING),
                y: 50 + row * (INVADER_HEIGHT + INVADER_PADDING),
                width: INVADER_WIDTH,
                height: INVADER_HEIGHT,
                type: type,
                color: colors[type],
                alive: true
            });
        }
    }
}

// Atualiza as estatísticas na tela
function updateStats() {
    scoreElement.textContent = game.score;
    livesElement.textContent = game.lives;
    levelElement.textContent = game.level;
}

// Desenha o jogador
function drawPlayer() {
    ctx.fillStyle = game.player.color;
    ctx.fillRect(game.player.x, game.player.y, game.player.width, game.player.height);
    
    // Detalhes da nave
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(game.player.x + 10, game.player.y - 10, 5, 10);
    ctx.fillRect(game.player.x + game.player.width - 15, game.player.y - 10, 5, 10);
    ctx.fillRect(game.player.x + game.player.width / 2 - 5, game.player.y - 15, 10, 15);
}

// Desenha os projéteis
function drawBullets() {
    // Projéteis do jogador
    ctx.fillStyle = '#00ffff';
    game.bullets.forEach(bullet => {
        ctx.fillRect(bullet.x, bullet.y, bullet.width, bullet.height);
    });
    
    // Projéteis dos invasores
    ctx.fillStyle = '#ff5555';
    game.invaderBullets.forEach(bullet => {
        ctx.fillRect(bullet.x, bullet.y, bullet.width, bullet.height);
    });
}

// Desenha os invasores
function drawInvaders() {
    game.invaders.forEach(invader => {
        if (invader.alive) {
            ctx.fillStyle = invader.color;
            ctx.fillRect(invader.x, invader.y, invader.width, invader.height);
            
            // Detalhes do invasor
            ctx.fillStyle = '#000000';
            ctx.fillRect(invader.x + 5, invader.y + 5, 8, 8);
            ctx.fillRect(invader.x + invader.width - 13, invader.y + 5, 8, 8);
            ctx.fillRect(invader.x + invader.width / 2 - 4, invader.y + invader.height - 10, 8, 4);
        }
    });
}

// Atualiza a posição do jogador
function updatePlayer() {
    if (game.keys['ArrowLeft'] && game.player.x > 0) {
        game.player.x -= game.player.speed;
    }
    if (game.keys['ArrowRight'] && game.player.x < canvas.width - game.player.width) {
        game.player.x += game.player.speed;
    }
}

// Atualiza os projéteis
function updateBullets() {
    // Projéteis do jogador
    for (let i = game.bullets.length - 1; i >= 0; i--) {
        game.bullets[i].y -= BULLET_SPEED;
        
        // Remove projéteis que saíram da tela
        if (game.bullets[i].y < 0) {
            game.bullets.splice(i, 1);
        }
    }
    
    // Projéteis dos invasores
    for (let i = game.invaderBullets.length - 1; i >= 0; i--) {
        game.invaderBullets[i].y += BULLET_SPEED - 2;
        
        // Remove projéteis que saíram da tela
        if (game.invaderBullets[i].y > canvas.height) {
            game.invaderBullets.splice(i, 1);
        }
    }
}

// Atualiza os invasores
function updateInvaders() {
    let moveDown = false;
    
    // Verifica se algum invasor atingiu a borda
    for (const invader of game.invaders) {
        if (invader.alive) {
            if ((game.invaderDirection === 1 && invader.x + invader.width > canvas.width) ||
                (game.invaderDirection === -1 && invader.x < 0)) {
                moveDown = true;
                break;
            }
        }
    }
    
    // Move os invasores para baixo se necessário
    if (moveDown) {
        game.invaderDirection *= -1;
        for (const invader of game.invaders) {
            if (invader.alive) {
                invader.y += INVADER_DROP_DISTANCE;
            }
        }
    }
    
    // Move os invasores horizontalmente
    for (const invader of game.invaders) {
        if (invader.alive) {
            invader.x += INVADER_SPEED * game.invaderDirection * (1 + game.level * 0.1);
        }
    }
    
    // Invasores atiram aleatoriamente
    const now = Date.now();
    if (now - game.lastInvaderShoot > 1000 - game.level * 50) {
        const aliveInvaders = game.invaders.filter(inv => inv.alive);
        if (aliveInvaders.length > 0) {
            const shooter = aliveInvaders[Math.floor(Math.random() * aliveInvaders.length)];
            game.invaderBullets.push({
                x: shooter.x + shooter.width / 2 - 2,
                y: shooter.y + shooter.height,
                width: 4,
                height: 10
            });
            game.lastInvaderShoot = now;
        }
    }
}

// Verifica colisões
function checkCollisions() {
    // Colisão entre projéteis do jogador e invasores
    for (let i = game.bullets.length - 1; i >= 0; i--) {
        for (let j = game.invaders.length - 1; j >= 0; j--) {
            if (game.invaders[j].alive && 
                game.bullets[i].x < game.invaders[j].x + game.invaders[j].width &&
                game.bullets[i].x + game.bullets[i].width > game.invaders[j].x &&
                game.bullets[i].y < game.invaders[j].y + game.invaders[j].height &&
                game.bullets[i].y + game.bullets[i].height > game.invaders[j].y) {
                
                // Invasor atingido
                game.invaders[j].alive = false;
                game.bullets.splice(i, 1);
                game.score += game.invaders[j].type * 10;
                updateStats();
                break;
            }
        }
    }
    
    // Colisão entre projéteis dos invasores e o jogador
    for (let i = game.invaderBullets.length - 1; i >= 0; i--) {
        if (game.invaderBullets[i].x < game.player.x + game.player.width &&
            game.invaderBullets[i].x + game.invaderBullets[i].width > game.player.x &&
            game.invaderBullets[i].y < game.player.y + game.player.height &&
            game.invaderBullets[i].y + game.invaderBullets[i].height > game.player.y) {
            
            // Jogador atingido
            game.invaderBullets.splice(i, 1);
            game.lives--;
            updateStats();
            
            if (game.lives <= 0) {
                endGame();
            }
            break;
        }
    }
    
    // Colisão entre invasores e o jogador
    for (const invader of game.invaders) {
        if (invader.alive && 
            invader.x < game.player.x + game.player.width &&
            invader.x + invader.width > game.player.x &&
            invader.y < game.player.y + game.player.height &&
            invader.y + invader.height > game.player.y) {
            
            // Jogador colidiu com invasor
            game.lives = 0;
            updateStats();
            endGame();
            break;
        }
    }
    
    // Verifica se todos os invasores foram destruídos
    const aliveInvaders = game.invaders.filter(inv => inv.alive);
    if (aliveInvaders.length === 0) {
        // Avança para o próximo nível
        game.level++;
        updateStats();
        createInvaders();
    }
    
    // Verifica se os invasores chegaram muito perto do jogador
    for (const invader of game.invaders) {
        if (invader.alive && invader.y + invader.height > game.player.y - 20) {
            endGame();
            break;
        }
    }
}

// Desenha o jogo
function draw() {
    // Limpa o canvas
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Desenha os elementos do jogo
    drawPlayer();
    drawBullets();
    drawInvaders();
    
    // Desenha a "Terra" na parte inferior
    ctx.fillStyle = '#0066ff';
    ctx.fillRect(0, canvas.height - 5, canvas.width, 5);
}

// Atualiza o jogo
function update() {
    if (!game.isRunning || game.isPaused) return;
    
    updatePlayer();
    updateBullets();
    updateInvaders();
    checkCollisions();
    draw();
    
    requestAnimationFrame(update);
}

// Finaliza o jogo
function endGame() {
    game.isRunning = false;
    finalScoreElement.textContent = game.score;
    gameOverScreen.style.display = 'flex';
}

// Dispara um projétil
function shoot() {
    if (!game.isRunning || game.isPaused) return;
    
    game.bullets.push({
        x: game.player.x + game.player.width / 2 - 2,
        y: game.player.y,
        width: 4,
        height: 10
    });
}

// Fornecer dica
function giveHint() {
    const hints = [
        "Foque primeiro nos invasores da fileira de baixo - eles são mais perigosos",
        "Mantenha-se em movimento constante para evitar tiros inimigos",
        "Atire em ritmo constante, não espere os invasores chegarem muito perto",
        "Observe o padrão de movimento dos invasores para antecipar seus tiros",
        "Quando os invasores mudarem de direção, prepare-se para se mover rapidamente",
        "Não fique preso nos cantos - mantenha espaço para se mover"
    ];
    
    const randomHint = hints[Math.floor(Math.random() * hints.length)];
    
    // Mostrar dica temporariamente na tela
    const messageElement = document.createElement('div');
    messageElement.style.position = 'absolute';
    messageElement.style.top = '50%';
    messageElement.style.left = '50%';
    messageElement.style.transform = 'translate(-50%, -50%)';
    messageElement.style.backgroundColor = 'rgba(0, 0, 0, 0.8)';
    messageElement.style.color = '#f1c40f';
    messageElement.style.padding = '15px';
    messageElement.style.borderRadius = '10px';
    messageElement.style.zIndex = '100';
    messageElement.style.textAlign = 'center';
    messageElement.style.fontSize = '16px';
    messageElement.style.maxWidth = '80%';
    messageElement.textContent = `💡 Dica: ${randomHint}`;
    
    document.querySelector('.game-container').appendChild(messageElement);
    
    // Remover dica após alguns segundos
    setTimeout(() => {
        if (messageElement.parentNode) {
            messageElement.parentNode.removeChild(messageElement);
        }
    }, 5000);
}

// Event listeners para teclado
document.addEventListener('keydown', (e) => {
    game.keys[e.key] = true;
    
    if (e.key === ' ' && game.isRunning && !game.isPaused) {
        shoot();
    }
    
    if (e.key === 'p' || e.key === 'P') {
        togglePause();
    }
});

document.addEventListener('keyup', (e) => {
    game.keys[e.key] = false;
});

// Event listeners para botões
startButton.addEventListener('click', () => {
    if (!game.isRunning) {
        init();
        update();
    }
});

pauseButton.addEventListener('click', togglePause);

restartButton.addEventListener('click', () => {
    init();
    update();
});

// Controles móveis
leftBtn.addEventListener('mousedown', () => game.keys['ArrowLeft'] = true);
leftBtn.addEventListener('mouseup', () => game.keys['ArrowLeft'] = false);
leftBtn.addEventListener('touchstart', () => game.keys['ArrowLeft'] = true);
leftBtn.addEventListener('touchend', () => game.keys['ArrowLeft'] = false);

rightBtn.addEventListener('mousedown', () => game.keys['ArrowRight'] = true);
rightBtn.addEventListener('mouseup', () => game.keys['ArrowRight'] = false);
rightBtn.addEventListener('touchstart', () => game.keys['ArrowRight'] = true);
rightBtn.addEventListener('touchend', () => game.keys['ArrowRight'] = false);

shootBtn.addEventListener('mousedown', shoot);
shootBtn.addEventListener('touchstart', shoot);

// Event listener para dicas
if (hintBtn) {
    hintBtn.addEventListener('click', giveHint);
}

// Função para pausar/despausar o jogo
function togglePause() {
    if (!game.isRunning) return;
    
    game.isPaused = !game.isPaused;
    pauseButton.textContent = game.isPaused ? 'CONTINUAR' : 'PAUSAR';
    
    if (!game.isPaused) {
        update();
    }
}

// Inicializa o jogo
draw();