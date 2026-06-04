const BASE_LIMIT = 21;
const STARTING_HOUSES = 7;
const STARTING_DEBT = 1;
const CARD_MIN = 1;
const CARD_MAX = 11;
const DRAW_TRUMP_CHANCE = 0.2;

const TRUMPS = [
  "ONE-UP",
  "TWO-UP",
  "SHIELD",
  "SHIELD+",
  "BLOODSHED",
  "DESTROY",
  "REINCARNATE",
  "REMOVE",
  "RETURN",
  "REFRESH",
  "DEATH",
  "BLESS",
  "CARD TWO",
  "CARD THREE",
  "CARD FOUR",
  "CARD FIVE",
  "CARD SIX",
  "GO TO 17",
  "GO TO 24",
  "GO TO 27"
];

const CARD_TRUMP_VALUES = {
  "CARD TWO": 2,
  "CARD THREE": 3,
  "CARD FOUR": 4,
  "CARD FIVE": 5,
  "CARD SIX": 6
};

const GOTO_LIMITS = {
  "GO TO 17": 17,
  "GO TO 24": 24,
  "GO TO 27": 27
};

const TRUMP_DESCRIPTIONS = {
  "ONE-UP": "Increases round debt by 1.",
  "TWO-UP": "Increases round debt by 2.",
  "SHIELD": "Reduces debt by 1 globally.",
  "SHIELD+": "Reduces debt by 2 globally.",
  "BLOODSHED": "Permanently increases debt by 1 until removed.",
  "DESTROY": "Removes the last Trump card played.",
  "REINCARNATE": "Removes the last Trump card played and gives it to you.",
  "REMOVE": "Removes the last card drawn by your opponent.",
  "RETURN": "Removes the last card you drew.",
  "REFRESH": "Discard all normal cards and receive a fresh starting hand.",
  "DEATH": "Force your opponent to draw a card immediately.",
  "BLESS": "Prevents any house changes at the end of the round.",
  "CARD TWO": "Adds a 2 card to your hand if you do not already have one.",
  "CARD THREE": "Adds a 3 card to your hand if you do not already have one.",
  "CARD FOUR": "Adds a 4 card to your hand if you do not already have one.",
  "CARD FIVE": "Adds a 5 card to your hand if you do not already have one.",
  "CARD SIX": "Adds a 6 card to your hand if you do not already have one.",
  "GO TO 17": "Changes the round limit to 17.",
  "GO TO 24": "Changes the round limit to 24.",
  "GO TO 27": "Changes the round limit to 27."
};

const RULE_PAGES = [
  {
    title: "Welcome to Twenty-One",
    lines: [
      "Your goal is to eliminate your opponent.",
      "Players begin with Houses.",
      "When a player's Houses reach 0 or below, they lose the match.",
      "The game is played across multiple rounds until someone is eliminated."
    ]
  },
  {
    title: "Cards and Limits",
    lines: [
      "Each round has a limit.",
      "Normally the limit is 21.",
      "Players receive number cards with values from 1 to 11.",
      "The player closest to the limit wins the round.",
      "Examples:",
      "21 limit",
      "18 beats 15",
      "20 beats 18",
      "21 beats 20",
      "Some Trump cards can change the limit."
    ]
  },
  {
    title: "Hidden Cards",
    lines: [
      "The first card of every hand is hidden.",
      "You can see your own hidden card.",
      "Your opponent cannot.",
      "Because of this, players must make decisions using incomplete information.",
      "Pay attention to visible cards and active Trumps."
    ]
  },
  {
    title: "Overkill",
    lines: [
      "If your total exceeds the round limit, you enter Overkill.",
      "Example:",
      "Limit = 21",
      "Your total = 24",
      "You are now in Overkill.",
      "While in Overkill:",
      "* You cannot draw more cards.",
      "* You may still play Trumps.",
      "* You may still end your turn.",
      "Be careful not to exceed the limit too early."
    ]
  },
  {
    title: "Debt and Houses",
    lines: [
      "Each round has a Debt value.",
      "The winner gains Houses.",
      "The loser loses Houses.",
      "The amount transferred depends on the current Debt.",
      "Higher Debt means bigger swings.",
      "Some Trumps increase Debt.",
      "Some Trumps reduce Debt.",
      "Managing Debt is just as important as winning rounds."
    ]
  },
  {
    title: "Trump Cards",
    lines: [
      "Trump Cards are special abilities.",
      "They can:",
      "* Change the limit",
      "* Increase Debt",
      "* Reduce Debt",
      "* Remove cards",
      "* Force draws",
      "* Protect players",
      "* Alter the flow of the round",
      "You receive:",
      "* 2 Trump cards at the start of each round",
      "* Additional Trump cards can be earned while drawing",
      "Hover your mouse over a Trump card to read its description.",
      "Experiment and discover combinations."
    ]
  }
];

const state = {
  mode: null,
  round: 0,
  currentPlayer: 0,
  baseDebt: STARTING_DEBT,
  roundDebtBonus: 0,
  permanentDebtBonus: 0,
  globalShield: 0,
  limit: BASE_LIMIT,
  goToTrump: null,
  blessActive: false,
  passStreak: 0,
  roundResolving: false,
  roundResultTimer: null,
  botTimer: null,
  botThinking: false,
  rulesPage: 0,
  matchOver: false,
  players: [],
  effectHistory: [],
  log: []
};

const modeScreen = document.getElementById("modeScreen");
const gameApp = document.getElementById("gameApp");
const modePanel = document.getElementById("mainMenuPanel");
const rulesPanel = document.getElementById("rulesPanel");
const rulesPageLabel = document.getElementById("rulesPageLabel");
const rulesTitle = document.getElementById("rulesTitle");
const rulesContent = document.getElementById("rulesContent");
const rulesBtn = document.getElementById("rulesBtn");
const rulesPrevBtn = document.getElementById("rulesPrevBtn");
const rulesNextBtn = document.getElementById("rulesNextBtn");
const rulesBackBtn = document.getElementById("rulesBackBtn");
const board = document.getElementById("board");
const roundStatus = document.getElementById("roundStatus");
const turnLabel = document.getElementById("turnLabel");
const debtLabel = document.getElementById("debtLabel");
const limitLabel = document.getElementById("limitLabel");
const activeEffectsLabel = document.getElementById("activeEffectsLabel");
const drawBtn = document.getElementById("drawBtn");
const passBtn = document.getElementById("passBtn");
const endRoundBtn = document.getElementById("endRoundBtn");
const newMatchBtn = document.getElementById("newMatchBtn");
const localModeBtn = document.getElementById("localModeBtn");
const botModeBtn = document.getElementById("botModeBtn");
const logEl = document.getElementById("log");
const roundOverlay = document.getElementById("roundOverlay");
const roundOverlayTitle = document.getElementById("roundOverlayTitle");
const roundOverlayDetails = document.getElementById("roundOverlayDetails");

function createPlayer(name) {
  return {
    name,
    houses: STARTING_HOUSES,
    cards: [],
    trumps: [],
    lastDrawnCardId: null
  };
}

function startMatch(mode = state.mode || "local") {
  clearRoundResult();
  clearBotTimer();
  state.mode = mode;
  state.round = 0;
  state.currentPlayer = 0;
  state.baseDebt = STARTING_DEBT;
  state.permanentDebtBonus = 0;
  state.roundResolving = false;
  state.botThinking = false;
  state.matchOver = false;
  state.players = [createPlayer("Player 1"), createPlayer("Player 2")];
  state.effectHistory = [];
  state.log = [];
  modeScreen.classList.add("hidden");
  gameApp.classList.remove("hidden");
  window.scrollTo(0, 0);
  addLog("New match started.");
  addLog(state.mode === "bot" ? "Mode: Play vs Bot." : "Mode: Local Test Mode.");
  startRound();
}

function showModeSelect() {
  clearRoundResult();
  clearBotTimer();
  state.players = [];
  state.effectHistory = [];
  state.log = [];
  state.matchOver = true;
  state.botThinking = false;
  gameApp.classList.add("hidden");
  modeScreen.classList.remove("hidden");
  showMainMenuPanel();
  window.scrollTo(0, 0);
}

function showRulesPanel() {
  state.rulesPage = 0;
  modePanel.classList.add("hidden");
  rulesPanel.classList.remove("hidden");
  renderRulesPage();
}

function showMainMenuPanel() {
  rulesPanel.classList.add("hidden");
  modePanel.classList.remove("hidden");
}

function renderRulesPage() {
  const page = RULE_PAGES[state.rulesPage];
  rulesPageLabel.textContent = `Page ${state.rulesPage + 1} / ${RULE_PAGES.length}`;
  rulesTitle.textContent = page.title;
  rulesContent.innerHTML = "";

  let currentList = null;
  page.lines.forEach(line => {
    if (line.startsWith("* ")) {
      if (!currentList) {
        currentList = document.createElement("ul");
        rulesContent.appendChild(currentList);
      }

      const item = document.createElement("li");
      item.textContent = line.slice(2);
      currentList.appendChild(item);
      return;
    }

    currentList = null;
    const paragraph = document.createElement("p");
    paragraph.textContent = line;
    rulesContent.appendChild(paragraph);
  });

  rulesPrevBtn.disabled = state.rulesPage === 0;
  rulesNextBtn.disabled = state.rulesPage === RULE_PAGES.length - 1;
}

function changeRulesPage(direction) {
  state.rulesPage = Math.min(
    RULE_PAGES.length - 1,
    Math.max(0, state.rulesPage + direction)
  );
  renderRulesPage();
}

function startRound() {
  state.round += 1;
  state.currentPlayer = state.round % 2 === 1 ? 0 : 1;
  state.roundDebtBonus = 0;
  state.globalShield = 0;
  state.limit = BASE_LIMIT;
  state.goToTrump = null;
  state.blessActive = false;
  state.passStreak = 0;
  state.effectHistory = state.effectHistory.filter(effect => effect.permanent);

  state.players.forEach(player => {
    player.cards = [];
    player.lastDrawnCardId = null;
    drawUniqueCard(player, true);
    drawUniqueCard(player, true);
    addRandomTrump(player);
    addRandomTrump(player);
  });

  addLog(`Round ${state.round} started. ${currentPlayer().name} acts first.`);
  render();
  maybeScheduleBotTurn();
}

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomTrump() {
  return TRUMPS[randomInt(0, TRUMPS.length - 1)];
}

function addRandomTrump(player) {
  player.trumps.push(randomTrump());
}

function drawUniqueCard(player, initialDeal = false) {
  const existing = new Set(player.cards.map(card => card.value));
  const possible = [];

  for (let value = CARD_MIN; value <= CARD_MAX; value += 1) {
    if (!existing.has(value)) possible.push(value);
  }

  if (possible.length === 0) {
    addLog(`${player.name} cannot draw: all card values are already in hand.`);
    return null;
  }

  const value = possible[randomInt(0, possible.length - 1)];
  const card = {
    id: makeId(),
    value,
    hidden: initialDeal && player.cards.length === 0,
    drawnThisRound: !initialDeal
  };

  player.cards.push(card);
  if (!initialDeal) {
    player.lastDrawnCardId = card.id;
  }
  return card;
}

function makeId() {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }

  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function currentPlayer() {
  return state.players[state.currentPlayer];
}

function otherPlayer(index = state.currentPlayer) {
  return state.players[index === 0 ? 1 : 0];
}

function total(player) {
  return player.cards.reduce((sum, card) => sum + card.value, 0);
}

function isOverkill(player) {
  return total(player) > state.limit;
}

function visibleTotalFor(viewerIndex, ownerIndex) {
  return state.players[ownerIndex].cards.reduce((sum, card) => {
    if (card.hidden && viewerIndex !== ownerIndex) return sum;
    return sum + card.value;
  }, 0);
}

function hasHiddenFrom(viewerIndex, ownerIndex) {
  return state.players[ownerIndex].cards.some(card => card.hidden && viewerIndex !== ownerIndex);
}

function currentDebtBeforeShield() {
  return Math.max(0, state.baseDebt + state.roundDebtBonus + state.permanentDebtBonus);
}

function effectiveDebtForLoser(loserIndex) {
  return Math.max(0, currentDebtBeforeShield() - state.globalShield);
}

function addLog(message) {
  state.log.unshift(message);
  state.log = state.log.slice(0, 80);
}

function drawAction() {
  if (state.matchOver || state.roundResolving || isBotTurn()) return;
  drawForCurrentPlayer();
}

function drawForCurrentPlayer() {
  if (state.matchOver || state.roundResolving) return;

  const player = currentPlayer();
  if (isOverkill(player)) {
    addLog(`${player.name} is in OVERKILL and cannot draw.`);
    render();
    return;
  }

  const card = drawUniqueCard(player);

  if (card) {
    state.passStreak = 0;
    addLog(`${player.name} drew a card.`);
    if (Math.random() < DRAW_TRUMP_CHANCE) {
      addRandomTrump(player);
      addLog(`${player.name} gained a random Trump from drawing.`);
    }
  }

  switchTurn();
}

function passAction() {
  if (state.matchOver || state.roundResolving || isBotTurn()) return;
  passForCurrentPlayer();
}

function passForCurrentPlayer() {
  if (state.matchOver || state.roundResolving) return;
  addLog(`${currentPlayer().name} passed.`);
  state.passStreak += 1;

  if (state.passStreak >= 2) {
    addLog("Both players passed. Resolving round.");
    endRound(true);
    return;
  }

  switchTurn();
}

function switchTurn() {
  state.currentPlayer = state.currentPlayer === 0 ? 1 : 0;
  render();
  maybeScheduleBotTurn();
}

function isBotTurn() {
  return state.mode === "bot" && state.currentPlayer === 1 && !state.matchOver && !state.roundResolving;
}

function clearBotTimer() {
  if (state.botTimer) {
    clearTimeout(state.botTimer);
    state.botTimer = null;
  }
}

function maybeScheduleBotTurn() {
  if (!isBotTurn() || state.botThinking) return;

  state.botThinking = true;
  render();
  state.botTimer = setTimeout(runBotTurn, randomInt(1000, 3000));
}

function runBotTurn() {
  state.botTimer = null;
  state.botThinking = false;

  if (!isBotTurn()) {
    render();
    return;
  }

  const bot = currentPlayer();
  const trumpIndex = chooseBotTrumpIndex(bot);

  if (trumpIndex !== -1 && Math.random() < botTrumpChance(bot)) {
    playTrump(1, trumpIndex);
    return;
  }

  if (isOverkill(bot)) {
    passForCurrentPlayer();
    return;
  }

  if (botShouldDraw(bot)) {
    drawForCurrentPlayer();
    return;
  }

  passForCurrentPlayer();
}

function botTrumpChance(bot) {
  if (isOverkill(bot)) return 0.62;
  if (bot.trumps.length >= 5) return 0.48;
  return 0.34;
}

function chooseBotTrumpIndex(bot) {
  if (bot.trumps.length === 0) return -1;

  const botTotal = total(bot);
  const visibleOpponentTotal = visibleTotalFor(1, 0);
  const preferred = [];

  bot.trumps.forEach((trump, index) => {
    if (isOverkill(bot) && ["RETURN", "REFRESH", "GO TO 24", "GO TO 27"].includes(trump)) {
      preferred.push(index);
    }

    if (botTotal < state.limit - 4 && trump.startsWith("CARD ")) {
      preferred.push(index);
    }

    if (visibleOpponentTotal >= state.limit - 4 && ["DEATH", "GO TO 17", "ONE-UP", "TWO-UP", "BLOODSHED"].includes(trump)) {
      preferred.push(index);
    }

    if (["SHIELD", "SHIELD+", "DESTROY", "REINCARNATE", "GO TO 17", "GO TO 24", "GO TO 27"].includes(trump)) {
      preferred.push(index);
    }
  });

  if (preferred.length && Math.random() < 0.7) {
    return preferred[randomInt(0, preferred.length - 1)];
  }

  return randomInt(0, bot.trumps.length - 1);
}

function botShouldDraw(bot) {
  const botTotal = total(bot);
  const visibleOpponentTotal = visibleTotalFor(1, 0);
  const room = state.limit - botTotal;
  let drawChance = 0.5;

  if (room >= 7) drawChance = 0.78;
  if (room >= 4 && room < 7) drawChance = 0.58;
  if (room >= 1 && room < 4) drawChance = 0.22;
  if (visibleOpponentTotal > botTotal && room >= 3) drawChance += 0.12;

  if (Math.random() < 0.12) {
    drawChance = 1 - drawChance;
  }

  return Math.random() < drawChance;
}

function playTrump(playerIndex, trumpIndex) {
  if (state.matchOver || state.roundResolving || playerIndex !== state.currentPlayer) return;
  if (isBotTurn() && playerIndex !== 1) return;
  if (!isBotTurn() && state.mode === "bot" && playerIndex === 1) return;

  const player = state.players[playerIndex];
  const trump = player.trumps[trumpIndex];
  if (!trump) return;

  player.trumps.splice(trumpIndex, 1);
  state.passStreak = 0;
  applyTrump(trump, playerIndex);
  render();
  maybeScheduleBotTurn();
}

function trackEffect(effect) {
  state.effectHistory.push(effect);
}

function applyTrump(trump, playerIndex) {
  const player = state.players[playerIndex];
  const opponentIndex = playerIndex === 0 ? 1 : 0;
  const opponent = state.players[opponentIndex];

  addLog(`${player.name} played ${trump}.`);

  if (trump === "ONE-UP") {
    state.roundDebtBonus += 1;
    trackEffect({ trump, playerIndex, type: "roundDebt", amount: 1, permanent: false });
    return;
  }

  if (trump === "TWO-UP") {
    state.roundDebtBonus += 2;
    trackEffect({ trump, playerIndex, type: "roundDebt", amount: 2, permanent: false });
    return;
  }

  if (trump === "SHIELD" || trump === "SHIELD+") {
    const amount = trump === "SHIELD" ? 1 : 2;
    state.globalShield += amount;
    trackEffect({ trump, type: "shield", amount, permanent: false });
    return;
  }

  if (trump === "BLOODSHED") {
    state.permanentDebtBonus += 1;
    trackEffect({ trump, playerIndex, type: "permanentDebt", amount: 1, permanent: true });
    return;
  }

  if (trump === "DESTROY") {
    destroyLastEffect(false, player);
    return;
  }

  if (trump === "REINCARNATE") {
    destroyLastEffect(true, player);
    return;
  }

  if (trump === "REMOVE") {
    removeLastDrawnCard(opponent, `${opponent.name}'s last drawn card was removed.`);
    return;
  }

  if (trump === "RETURN") {
    removeLastDrawnCard(player, `${player.name} returned their last drawn card.`);
    return;
  }

  if (trump === "REFRESH") {
    player.cards = [];
    player.lastDrawnCardId = null;
    drawUniqueCard(player, true);
    drawUniqueCard(player, true);
    addLog(`${player.name} refreshed their hand.`);
    return;
  }

  if (trump === "DEATH") {
    const card = drawUniqueCard(opponent);
    addLog(card ? `${opponent.name} was forced to draw.` : `${opponent.name} could not draw.`);
    return;
  }

  if (trump === "BLESS") {
    state.blessActive = true;
    trackEffect({ trump, playerIndex, type: "bless", permanent: false });
    return;
  }

  if (CARD_TRUMP_VALUES[trump]) {
    addSpecificCard(player, CARD_TRUMP_VALUES[trump]);
    return;
  }

  if (GOTO_LIMITS[trump]) {
    if (state.goToTrump) removeTrackedEffect(state.goToTrump);
    state.limit = GOTO_LIMITS[trump];
    const effect = { trump, playerIndex, type: "goTo", limit: state.limit, permanent: false };
    state.goToTrump = effect;
    trackEffect(effect);
  }
}

function addSpecificCard(player, value) {
  if (player.cards.some(card => card.value === value)) {
    addLog(`${player.name} already has ${value}; no card added.`);
    return;
  }

  const card = {
    id: crypto.randomUUID(),
    value,
    hidden: false,
    drawnThisRound: true
  };

  player.cards.push(card);
  player.lastDrawnCardId = card.id;
  addLog(`${player.name} gained card ${value}.`);
}

function removeTrackedEffect(effect) {
  removeEffect(effect);
  state.effectHistory = state.effectHistory.filter(item => item !== effect);
}

function removeLastDrawnCard(player, message) {
  if (!player.lastDrawnCardId) {
    addLog(`${player.name} has no drawn card to remove.`);
    return;
  }

  const index = player.cards.findIndex(card => card.id === player.lastDrawnCardId);
  if (index === -1) {
    addLog(`${player.name}'s last drawn card is no longer in hand.`);
    player.lastDrawnCardId = null;
    return;
  }

  player.cards.splice(index, 1);
  player.lastDrawnCardId = null;
  addLog(message);
}

function destroyLastEffect(reincarnate, player) {
  const effect = state.effectHistory.pop();

  if (!effect) {
    addLog("There is no Trump effect to remove.");
    return;
  }

  removeEffect(effect);

  if (reincarnate) {
    player.trumps.push(effect.trump);
    addLog(`${player.name} reincarnated ${effect.trump}.`);
  } else {
    addLog(`${effect.trump} was destroyed.`);
  }
}

function removeEffect(effect) {
  if (effect.type === "roundDebt") {
    state.roundDebtBonus -= effect.amount;
  }

  if (effect.type === "permanentDebt") {
    state.permanentDebtBonus -= effect.amount;
  }

  if (effect.type === "shield") {
    state.globalShield = Math.max(0, state.globalShield - effect.amount);
  }

  if (effect.type === "goTo") {
    state.limit = BASE_LIMIT;
    state.goToTrump = null;
  }

  if (effect.type === "bless") {
    state.blessActive = false;
  }
}

function comparePlayers() {
  const scores = state.players.map(player => total(player));
  const under = scores.map(score => score <= state.limit);

  if (under[0] && !under[1]) return 0;
  if (!under[0] && under[1]) return 1;

  const distance = scores.map(score => Math.abs(state.limit - score));
  if (distance[0] < distance[1]) return 0;
  if (distance[1] < distance[0]) return 1;

  return null;
}

function endRound(fromTurnFlow = false) {
  if (state.matchOver || state.roundResolving || (isBotTurn() && !fromTurnFlow)) return;

  const winnerIndex = comparePlayers();
  let result = null;

  if (winnerIndex === null) {
    addLog(`Round ${state.round} tied. No houses changed.`);
  } else if (state.blessActive) {
    result = createRoundResult(winnerIndex, 0, state.players.map(player => player.houses), true);
    addLog(`BLESS canceled the round outcome. No houses changed.`);
  } else {
    const loserIndex = winnerIndex === 0 ? 1 : 0;
    const debt = effectiveDebtForLoser(loserIndex);
    const beforeHouses = state.players.map(player => player.houses);
    state.players[winnerIndex].houses += debt;
    state.players[loserIndex].houses -= debt;
    result = createRoundResult(winnerIndex, debt, beforeHouses, false);
    addLog(`${state.players[winnerIndex].name} won round ${state.round} and transferred ${debt} houses.`);
  }

  state.baseDebt += 1;

  const loser = state.players.find(player => player.houses <= 0);
  if (loser) {
    const winner = state.players.find(player => player.houses > 0);
    state.matchOver = true;
    addLog(`${loser.name} has no houses left. ${winner.name} wins the match.`);
    if (result) {
      showRoundResult(result, render);
    } else {
      render();
    }
    return;
  }

  if (result) {
    showRoundResult(result, startRound);
    return;
  }

  startRound();
}

function createRoundResult(winnerIndex, debt, beforeHouses, blessCanceled) {
  return {
    title: `${state.players[winnerIndex].name.toUpperCase()} WINS THE ROUND`,
    details: [
      `${state.players[winnerIndex].name} wins!`,
      blessCanceled ? "BLESS canceled house transfer" : `Debt: ${debt}`,
      `${state.players[0].name}: ${beforeHouses[0]} -> ${state.players[0].houses} Houses`,
      `${state.players[1].name}: ${beforeHouses[1]} -> ${state.players[1].houses} Houses`
    ]
  };
}

function showRoundResult(result, afterDisplay) {
  state.roundResolving = true;
  roundOverlayTitle.textContent = result.title;
  roundOverlayDetails.innerHTML = "";

  result.details.forEach(line => {
    const paragraph = document.createElement("p");
    paragraph.textContent = line;
    roundOverlayDetails.appendChild(paragraph);
  });

  roundOverlay.classList.add("visible");
  roundOverlay.setAttribute("aria-hidden", "false");
  render();

  state.roundResultTimer = setTimeout(() => {
    clearRoundResult();
    state.roundResolving = false;
    afterDisplay();
    maybeScheduleBotTurn();
  }, 2000);
}

function clearRoundResult() {
  if (state.roundResultTimer) {
    clearTimeout(state.roundResultTimer);
    state.roundResultTimer = null;
  }

  if (!roundOverlay) return;
  roundOverlay.classList.remove("visible");
  roundOverlay.setAttribute("aria-hidden", "true");
}

function render() {
  renderTop();
  renderBoard();
  renderLog();
}

function renderTop() {
  const activePlayer = currentPlayer();
  roundStatus.textContent = state.matchOver ? "Match over" : `Round ${state.round}`;
  turnLabel.textContent = state.matchOver ? "None" : `${activePlayer.name}${state.botThinking ? " thinking..." : ""}`;
  debtLabel.textContent = `${currentDebtBeforeShield()} (global shield ${state.globalShield})`;
  limitLabel.textContent = String(state.limit);

  const effects = activeTrumpLabels();
  activeEffectsLabel.textContent = effects.length ? effects.join(", ") : "None";

  drawBtn.disabled = state.matchOver || state.roundResolving || isBotTurn() || isOverkill(activePlayer);
  passBtn.disabled = state.matchOver || state.roundResolving || isBotTurn();
  endRoundBtn.disabled = state.matchOver || state.roundResolving || isBotTurn();
}

function activeTrumpLabels() {
  const counts = new Map();

  state.effectHistory
    .filter(effect => effect && effect.trump && isVisibleActiveEffect(effect))
    .forEach(effect => {
      counts.set(effect.trump, (counts.get(effect.trump) || 0) + 1);
    });

  return Array.from(counts, ([trump, count]) => (
    count > 1 ? `${trump} x${count}` : trump
  ));
}

function isVisibleActiveEffect(effect) {
  if (effect.type === "roundDebt") return effect.amount > 0;
  if (effect.type === "permanentDebt") return effect.amount > 0;
  if (effect.type === "shield") return state.globalShield > 0;
  if (effect.type === "goTo") return state.goToTrump === effect;
  if (effect.type === "bless") return state.blessActive;
  return false;
}

function renderBoard() {
  board.innerHTML = "";

  state.players.forEach((player, ownerIndex) => {
    const viewerIndex = state.mode === "bot" ? 0 : state.currentPlayer;
    const visibleTotal = visibleTotalFor(viewerIndex, ownerIndex);
    const hiddenFromViewer = hasHiddenFrom(viewerIndex, ownerIndex);
    const showOverkill = canViewerSeeOverkill(player, viewerIndex, ownerIndex, visibleTotal);
    const panel = document.createElement("article");
    panel.className = [
      "player-panel",
      ownerIndex === state.currentPlayer && !state.matchOver ? "active" : "",
      showOverkill ? "overkill" : ""
    ].filter(Boolean).join(" ");

    const baseHudText = hiddenFromViewer
      ? `${state.limit} / ${visibleTotal} + ?`
      : `${state.limit} / ${total(player)}`;
    const hudText = showOverkill ? `${baseHudText} (OVERKILL)` : baseHudText;

    panel.innerHTML = `
      <div class="player-header">
        <div class="player-title">
          <h2>${player.name}</h2>
          <span class="label">${ownerIndex === viewerIndex ? "Your side" : "Opponent side"}</span>
          ${showOverkill ? '<span class="status-tag">OVERKILL</span>' : ""}
        </div>
        <div class="hud">${hudText}</div>
      </div>
      <div class="stats">
        <div class="stat">
          <span class="label">Houses</span>
          <strong>${player.houses}</strong>
        </div>
        <div class="stat">
          <span class="label">Cards</span>
          <strong>${player.cards.length}</strong>
        </div>
      </div>
      <div class="section-title">Hand</div>
    `;

    const cardRow = document.createElement("div");
    cardRow.className = "card-row";
    player.cards.forEach(card => {
      const cardHiddenFromViewer = card.hidden && viewerIndex !== ownerIndex;
      const cardEl = document.createElement("div");
      cardEl.className = `card${cardHiddenFromViewer ? " hidden" : ""}`;
      cardEl.textContent = cardHiddenFromViewer ? "?" : card.value;
      cardRow.appendChild(cardEl);
    });
    panel.appendChild(cardRow);

    const trumpTitle = document.createElement("div");
    trumpTitle.className = "section-title";
    trumpTitle.textContent = ownerIndex === viewerIndex ? "Trumps" : "Opponent Trumps";
    panel.appendChild(trumpTitle);

    const trumpRow = document.createElement("div");
    trumpRow.className = "trump-row";
    player.trumps.forEach((trump, trumpIndex) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "trump";
      button.textContent = ownerIndex === viewerIndex ? trump : "?";
      if (ownerIndex === viewerIndex) {
        button.dataset.tooltipTitle = trump;
        button.dataset.tooltipDescription = TRUMP_DESCRIPTIONS[trump] || "";
      }
      button.disabled = ownerIndex !== viewerIndex || state.matchOver || state.roundResolving;
      button.addEventListener("click", () => playTrump(ownerIndex, trumpIndex));
      trumpRow.appendChild(button);
    });

    if (player.trumps.length === 0) {
      const empty = document.createElement("p");
      empty.textContent = "No Trumps";
      trumpRow.appendChild(empty);
    }

    panel.appendChild(trumpRow);
    board.appendChild(panel);
  });
}

function canViewerSeeOverkill(player, viewerIndex, ownerIndex, visibleTotal) {
  if (viewerIndex === ownerIndex) {
    return isOverkill(player);
  }

  if (!hasHiddenFrom(viewerIndex, ownerIndex)) {
    return isOverkill(player);
  }

  return visibleTotal >= state.limit;
}

function renderLog() {
  logEl.innerHTML = "";
  state.log.forEach(item => {
    const li = document.createElement("li");
    li.textContent = item;
    logEl.appendChild(li);
  });
}

drawBtn.addEventListener("click", drawAction);
passBtn.addEventListener("click", passAction);
endRoundBtn.addEventListener("click", () => endRound());
newMatchBtn.addEventListener("click", showModeSelect);
localModeBtn.addEventListener("click", () => startMatch("local"));
botModeBtn.addEventListener("click", () => startMatch("bot"));
rulesBtn.addEventListener("click", showRulesPanel);
rulesPrevBtn.addEventListener("click", () => changeRulesPage(-1));
rulesNextBtn.addEventListener("click", () => changeRulesPage(1));
rulesBackBtn.addEventListener("click", showMainMenuPanel);
