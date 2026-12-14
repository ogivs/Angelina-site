(() => {
  "use strict";

  const board = document.getElementById("memory-board");
  if (!board) return;

  const movesElement = document.getElementById("moves");
  const timerElement = document.getElementById("timer");
  const pairsElement = document.getElementById("pairs");
  const messageElement = document.getElementById("game-message");
  const startButton = document.getElementById("start-game");
  const restartButton = document.getElementById("restart-game");

  const symbols = ["🌸", "🐱", "🎧", "🍓", "🌙", "🧸"];
  let firstCard = null;
  let secondCard = null;
  let lockBoard = false;
  let moves = 0;
  let matchedPairs = 0;
  let seconds = 0;
  let timerId = null;
  let started = false;

  function formatTime(value) {
    const minutes = String(Math.floor(value / 60)).padStart(2, "0");
    const secs = String(value % 60).padStart(2, "0");
    return `${minutes}:${secs}`;
  }

  function updateStats() {
    movesElement.textContent = String(moves);
    timerElement.textContent = formatTime(seconds);
    pairsElement.textContent = `${matchedPairs} / ${symbols.length}`;
  }

  function stopTimer() {
    if (timerId !== null) {
      window.clearInterval(timerId);
      timerId = null;
    }
  }

  function startTimer() {
    stopTimer();
    timerId = window.setInterval(() => {
      seconds += 1;
      timerElement.textContent = formatTime(seconds);
    }, 1000);
  }

  function shuffle(items) {
    const result = [...items];
    for (let i = result.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
  }

  function createBoard() {
    const deck = shuffle([...symbols, ...symbols]);
    board.replaceChildren();

    deck.forEach((symbol, index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "memory-card";
      button.dataset.symbol = symbol;
      button.dataset.index = String(index);
      button.setAttribute("aria-label", `Закрытая карточка ${index + 1}`);
      button.innerHTML = "<span>?</span>";
      button.disabled = false;
      button.addEventListener("click", () => revealCard(button));
      board.appendChild(button);
    });
  }

  function revealCard(card) {
    if (!started || lockBoard || card === firstCard ||
        card.classList.contains("is-matched") ||
        card.classList.contains("is-open")) return;

    card.classList.add("is-open");
    card.querySelector("span").textContent = card.dataset.symbol;
    card.setAttribute("aria-label", `Открытая карточка ${card.dataset.symbol}`);

    if (!firstCard) {
      firstCard = card;
      return;
    }

    secondCard = card;
    moves += 1;
    updateStats();

    if (firstCard.dataset.symbol === secondCard.dataset.symbol) {
      firstCard.classList.add("is-matched");
      secondCard.classList.add("is-matched");
      firstCard.disabled = true;
      secondCard.disabled = true;
      matchedPairs += 1;
      firstCard = null;
      secondCard = null;
      updateStats();

      if (matchedPairs === symbols.length) {
        finishGame();
      } else {
        messageElement.textContent = "Отлично! Пара найдена. Ищи следующую.";
      }
      return;
    }

    lockBoard = true;
    messageElement.textContent = "Не совпало. Попробуй запомнить эти картинки.";
    window.setTimeout(() => {
      [firstCard, secondCard].forEach((item) => {
        if (!item) return;
        item.classList.remove("is-open");
        item.querySelector("span").textContent = "?";
        item.setAttribute("aria-label", `Закрытая карточка ${Number(item.dataset.index) + 1}`);
      });
      firstCard = null;
      secondCard = null;
      lockBoard = false;
    }, 850);
  }

  function finishGame() {
    started = false;
    stopTimer();
    messageElement.textContent =
      `Победа! Все пары найдены за ${moves} ходов и ${formatTime(seconds)}.`;
    startButton.textContent = "Сыграть ещё раз";
  }

  function resetGame() {
    stopTimer();
    firstCard = null;
    secondCard = null;
    lockBoard = false;
    moves = 0;
    matchedPairs = 0;
    seconds = 0;
    started = false;
    updateStats();
    board.replaceChildren();
    for (let i = 0; i < 12; i += 1) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "memory-card";
      button.disabled = true;
      button.setAttribute("aria-label", `Карточка ${i + 1}`);
      button.innerHTML = "<span>?</span>";
      board.appendChild(button);
    }
    messageElement.textContent = "Нажми «Начать игру», чтобы попробовать.";
    startButton.textContent = "Начать игру";
  }

  function startGame() {
    resetGame();
    createBoard();
    started = true;
    messageElement.textContent = "Игра началась! Найди все 6 пар.";
    startButton.textContent = "Перезапустить";
    startTimer();
  }

  startButton.addEventListener("click", startGame);
  restartButton.addEventListener("click", resetGame);
  resetGame();
})();
