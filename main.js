
let gameStartTime = null;

function showScreen(id) {
  document.querySelectorAll(".menu-screen, .hidden").forEach(el => el.classList.add("hidden"));
  document.getElementById(id).classList.remove("hidden");
}

function startGame() {
  showScreen("game-screen");
  window.dungeon = new Dungeon();
  dungeon.processRoom();
  gameStartTime = Date.now();
  updateUI();
}

function backToMenu() {
  showScreen("main-menu");
}

function showRules() {
  showScreen("rules-screen");
  updateRulesText();
}

function showRecords() {
  showScreen("records-screen");
  loadRecords();
}

function updateRulesText() {
  const text = {
    ua: "Твоє завдання — знайти та знищити Вампуса. Уникай пасток і кажанів. Збирай стріли та використовуй мотузку, щоб вижити! Після 10 ходів Вампус прокидається і пересувається кожні 3 ходи.",
    en: "Your goal is to find and kill the Wumpus. Avoid traps and bats. Collect arrows and use rope to survive! After 10 turns, the Wumpus wakes and moves every 3 turns.",
    de: "Dein Ziel ist es, den Wumpus zu finden und zu töten. Vermeide Fallen und Fledermäuse. Sammle Pfeile und benutze das Seil! Nach 10 Zügen erwacht der Wumpus und bewegt sich alle 3 Züge."
  };
  document.getElementById("rules-text").textContent = text[currentLang];
}

function updateUI() {
  document.getElementById("map").textContent = dungeonAscii();
  document.getElementById("status").textContent =
    `❤️ ${dungeon.health} | 🏹 ${dungeon.arrows} | 🪢 ${dungeon.rope}`;
  renderMoveButtons();
  renderShootButtons();
}

function dungeonAscii() {
  const w = dungeon.width;
  const h = Math.ceil(dungeon.size / w);

  const getRoomSymbol = (i) => {
    const room = dungeon.rooms.get(i);
    if (i === dungeon.playerPosition) return "@";
    if (!room.explored) return "░";
    return " ";
  };

  let output = "    ";
  for (let col = 0; col < w; col++) {
    output += ` ${String.fromCharCode(65 + col)}  `;
  }
  output += "\n";

  for (let row = 0; row < h; row++) {
    const lineTop = [];
    const lineMid = [];
    const lineBot = [];

    for (let col = 0; col < w; col++) {
      const id = row * w + col;
      const room = dungeon.rooms.get(id);

      if (!room) {
        lineTop.push("   ");
        lineMid.push("   ");
        lineBot.push("   ");
        continue;
      }

      lineTop.push("┌─┐");
      const sym = getRoomSymbol(id);
      lineMid.push(`│${sym}│`);
      lineBot.push("└─┘");
    }

    output += `${(row + 1).toString().padStart(2, " ")} ${lineTop.join("")}\n`;
    output += `   ${lineMid.join("")}\n`;
    output += `   ${lineBot.join("")}\n`;
  }

  return output;
}
