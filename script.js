// Script para criar partículas animadas
document.addEventListener("DOMContentLoaded", function () {
  const particlesContainer = document.getElementById("particles-container");
  const particleCount = 30; // Aumentei o número de partículas

  for (let i = 0; i < particleCount; i++) {
    const particle = document.createElement("div");
    particle.classList.add("particle");

    // Tamanho aleatório entre 80px e 200px (aumentei o tamanho)
    const size = Math.random() * 120 + 80;
    particle.style.width = `${size}px`;
    particle.style.height = `${size}px`;

    // Posição aleatória
    particle.style.left = `${Math.random() * 100}%`;
    particle.style.top = `${Math.random() * 100}%`;

    // Duração da animação aleatória
    const duration = Math.random() * 20 + 15; // Entre 15 e 35 segundos
    particle.style.animationDuration = `${duration}s`;

    // Delay aleatório para animação
    particle.style.animationDelay = `${Math.random() * 10}s`;

    particlesContainer.appendChild(particle);
  }

  // Adiciona classe de carregamento para animação
  document.body.classList.add("loaded");

  // Adiciona delay para a animação de entrada
  const gameItems = document.querySelectorAll(".game-item");
  gameItems.forEach((item, index) => {
    item.style.animationDelay = `${index * 0.1}s`;
  });

  // LÓGICA DE FILTRO DE GÊNEROS
  const genreItems = document.querySelectorAll(".genre-item");

  genreItems.forEach((item) => {
    item.addEventListener("click", function () {
      const selectedGenre = this.getAttribute("data-filter");

      // 1. Remove 'active' de todos os itens e adiciona ao clicado
      genreItems.forEach((i) => i.classList.remove("active"));
      this.classList.add("active");

      // 2. Filtra a lista de jogos
      gameItems.forEach((game) => {
        const gameGenre = game.getAttribute("data-genre");

        // Esconde/Mostra o jogo
        if (selectedGenre === "Todos" || gameGenre === selectedGenre) {
          // O jogo é visível
          game.classList.remove("hidden");
        } else {
          // O jogo é escondido
          game.classList.add("hidden");
        }
      });

      // Opcional: Rola para o topo da lista de jogos para melhor UX em mobile
      const h2 = document.querySelector(".main-content h2");
      if (h2) {
        h2.scrollIntoView({ behavior: "smooth" });
      }
    });
  });

  // CORREÇÃO: Remove completamente a prevenção de clique
  // Apenas adiciona efeito visual nos jogos em desenvolvimento
  const comingSoonItems = document.querySelectorAll(".game-item .coming-soon");
  comingSoonItems.forEach((overlay) => {
    const gameItem = overlay.closest(".game-item");

    // Apenas mostra efeito visual, mas não previne clique
    gameItem.addEventListener("click", function (e) {
      const link = this.querySelector("a");
      if (
        !link ||
        !link.getAttribute("href") ||
        link.getAttribute("href") === "#"
      ) {
        // Só mostra efeito se não tiver link válido
        overlay.style.opacity = "1";
        this.style.animation = "shake 0.5s";

        setTimeout(() => {
          this.style.animation = "";
        }, 500);

        setTimeout(() => {
          overlay.style.opacity = "0";
        }, 2000);
      }
      // Jogos com links válidos abrem normalmente
    });
  });
});
