// Palavras para o jogo da forca organizadas por categoria
const words = {
    animais: ['ELEFANTE', 'GIRAFA', 'LEOPARDO', 'RINOCERONTE', 'CANGURU', 'PINGUIM', 'TARTARUGA', 'GOLFINHO'],
    frutas: ['BANANA', 'MORANGO', 'ABACAXI', 'LARANJA', 'MELANCIA', 'UVA', 'MANGA', 'KIWI'],
    paises: ['BRASIL', 'CANADA', 'JAPAO', 'ALEMANHA', 'ARGENTINA', 'ITALIA', 'FRANCA', 'AUSTRALIA'],
    objetos: ['TELEFONE', 'COMPUTADOR', 'CADERNO', 'CANETA', 'RELOGIO', 'OCULOS', 'GUARDA-CHUVA', 'MOCHILA']
};

// Elementos do DOM
const wordDisplay = document.getElementById('word-display');
const keyboard = document.getElementById('keyboard');
const message = document.getElementById('message');
const categoryElement = document.getElementById('category');
const newGameBtn = document.getElementById('new-game');
const hintBtn = document.getElementById('hint');
const hangmanParts = document.querySelectorAll('.hangman-part');

// Variáveis do jogo
let selectedWord = '';
let selectedCategory = '';
let correctLetters = [];
let wrongLetters = [];
let gameOver = false;

// Inicializar o jogo
function initGame() {
    // Resetar variáveis
    correctLetters = [];
    wrongLetters = [];
    gameOver = false;
    message.textContent = '';
    message.className = 'message';
    
    // Escolher categoria e palavra aleatória
    const categories = Object.keys(words);
    selectedCategory = categories[Math.floor(Math.random() * categories.length)];
    const categoryWords = words[selectedCategory];
    selectedWord = categoryWords[Math.floor(Math.random() * categoryWords.length)];
    
    // Atualizar categoria
    categoryElement.textContent = `Categoria: ${selectedCategory.charAt(0).toUpperCase() + selectedCategory.slice(1)}`;
    
    // Criar display da palavra
    wordDisplay.innerHTML = '';
    for (let i = 0; i < selectedWord.length; i++) {
        const letterElement = document.createElement('div');
        letterElement.className = 'letter';
        letterElement.textContent = '_';
        letterElement.dataset.letter = selectedWord[i];
        wordDisplay.appendChild(letterElement);
    }
    
    // Criar teclado
    keyboard.innerHTML = '';
    const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    for (let i = 0; i < alphabet.length; i++) {
        const key = document.createElement('button');
        key.className = 'key';
        key.textContent = alphabet[i];
        key.dataset.letter = alphabet[i];
        key.addEventListener('click', () => handleGuess(alphabet[i]));
        keyboard.appendChild(key);
    }
    
    // Resetar desenho da forca
    hangmanParts.forEach(part => {
        part.style.display = 'none';
    });
    
    // Atualizar dica
    hintBtn.disabled = false;
}

// Processar tentativa do jogador
function handleGuess(letter) {
    if (gameOver) return;
    
    const key = document.querySelector(`.key[data-letter="${letter}"]`);
    key.disabled = true;
    
    if (selectedWord.includes(letter)) {
        // Letra correta
        key.classList.add('correct');
        correctLetters.push(letter);
        
        // Atualizar display da palavra
        const letterElements = document.querySelectorAll('.letter');
        letterElements.forEach(element => {
            if (element.dataset.letter === letter) {
                element.textContent = letter;
            }
        });
        
        // Verificar se ganhou
        if (checkWin()) {
            gameOver = true;
            message.textContent = 'Parabéns! Você ganhou!';
            message.classList.add('win');
        }
    } else {
        // Letra incorreta
        key.classList.add('incorrect');
        wrongLetters.push(letter);
        
        // Atualizar desenho da forca
        const partIndex = wrongLetters.length - 1;
        if (partIndex < hangmanParts.length) {
            hangmanParts[partIndex].style.display = 'block';
        }
        
        // Verificar se perdeu
        if (wrongLetters.length >= hangmanParts.length) {
            gameOver = true;
            message.textContent = `Game Over! A palavra era: ${selectedWord}`;
            message.classList.add('lose');
            
            // Revelar palavra
            const letterElements = document.querySelectorAll('.letter');
            letterElements.forEach(element => {
                element.textContent = element.dataset.letter;
            });
        }
    }
}

// Verificar se o jogador ganhou
function checkWin() {
    const letterElements = document.querySelectorAll('.letter');
    for (let element of letterElements) {
        if (element.textContent === '_') {
            return false;
        }
    }
    return true;
}

// Fornecer dica
function giveHint() {
    if (gameOver || hintBtn.disabled) return;
    
    const hints = [
        "Tente começar pelas vogais mais comuns: A, E, I, O, U",
        "Letras frequentes em português: R, S, T, N, L, D",
        "Observe a categoria para ter ideias sobre possíveis palavras",
        "Palavras geralmente têm mais consoantes do que vogais",
        "Se a palavra for longa, pode conter letras repetidas",
        "Evite chutar letras muito raras como X, W, Y, K no início"
    ];
    
    const randomHint = hints[Math.floor(Math.random() * hints.length)];
    message.textContent = `💡 Dica: ${randomHint}`;
    
    // Desabilitar botão de dica após uso
    hintBtn.disabled = true;
    
    // Limpar a dica após alguns segundos
    setTimeout(() => {
        if (!gameOver) {
            message.textContent = '';
        }
    }, 5000);
}

// Event Listeners
newGameBtn.addEventListener('click', initGame);
hintBtn.addEventListener('click', giveHint);

// Iniciar o jogo quando a página carregar
window.addEventListener('DOMContentLoaded', initGame);