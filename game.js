'use strict';

// Armies — a small war-style card game.
// Each side fields an army of 20 units. Every round both sides deploy
// their top card; the stronger unit captures both. Ties trigger a clash:
// each side commits one hidden unit, then fights again for the whole pot.

const HOUSES = [
  { name: 'Ironclad Legion', icon: '🛡️' },
  { name: 'Crimson Riders', icon: '🐎' },
  { name: 'Storm Archers', icon: '🏹' },
  { name: 'Emberborn', icon: '🔥' },
];

const state = {
  playerDeck: [],
  enemyDeck: [],
  playerCaptured: 0,
  enemyCaptured: 0,
  over: false,
};

const el = {
  playerDeck: document.getElementById('player-deck'),
  enemyDeck: document.getElementById('enemy-deck'),
  playerCaptured: document.getElementById('player-captured'),
  enemyCaptured: document.getElementById('enemy-captured'),
  playerCard: document.getElementById('player-card'),
  enemyCard: document.getElementById('enemy-card'),
  log: document.getElementById('battle-log'),
  deploy: document.getElementById('deploy-btn'),
  restart: document.getElementById('restart-btn'),
};

function buildDeck() {
  const deck = [];
  for (const house of HOUSES) {
    for (let strength = 1; strength <= 10; strength++) {
      deck.push({ strength, house });
    }
  }
  return shuffle(deck);
}

function shuffle(cards) {
  for (let i = cards.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [cards[i], cards[j]] = [cards[j], cards[i]];
  }
  return cards;
}

function newGame() {
  const deck = buildDeck();
  state.playerDeck = deck.slice(0, 20);
  state.enemyDeck = deck.slice(20);
  state.playerCaptured = 0;
  state.enemyCaptured = 0;
  state.over = false;
  el.deploy.disabled = false;
  el.restart.hidden = true;
  renderCard(el.playerCard, null);
  renderCard(el.enemyCard, null);
  el.log.innerHTML = 'Press <strong>Deploy</strong> to send your next unit into battle.';
  updateScoreboard();
}

function renderCard(slot, card, outcome) {
  slot.className = 'card' + (card ? '' : ' back') + (outcome ? ' ' + outcome : '');
  slot.innerHTML = card
    ? `<span class="icon">${card.house.icon}</span>
       <span class="strength">${card.strength}</span>
       <span class="house">${card.house.name}</span>`
    : '';
}

function updateScoreboard() {
  el.playerDeck.textContent = state.playerDeck.length;
  el.enemyDeck.textContent = state.enemyDeck.length;
  el.playerCaptured.textContent = state.playerCaptured;
  el.enemyCaptured.textContent = state.enemyCaptured;
}

function deploy() {
  if (state.over) return;

  const potMine = [];
  const potTheirs = [];
  let resolved = false;
  let log = '';

  while (true) {
    if (!state.playerDeck.length || !state.enemyDeck.length) break;

    const mine = state.playerDeck.shift();
    const theirs = state.enemyDeck.shift();
    potMine.push(mine);
    potTheirs.push(theirs);
    const pot = potMine.length + potTheirs.length;

    renderCard(el.playerCard, mine);
    renderCard(el.enemyCard, theirs);

    if (mine.strength > theirs.strength) {
      state.playerCaptured += pot;
      resolved = true;
      renderCard(el.playerCard, mine, 'winner');
      renderCard(el.enemyCard, theirs, 'loser');
      log += `Your ${mine.house.name} (${mine.strength}) routs their ${theirs.house.name} (${theirs.strength}). You capture ${pot} units.`;
      break;
    } else if (theirs.strength > mine.strength) {
      state.enemyCaptured += pot;
      resolved = true;
      renderCard(el.playerCard, mine, 'loser');
      renderCard(el.enemyCard, theirs, 'winner');
      log += `Their ${theirs.house.name} (${theirs.strength}) crushes your ${mine.house.name} (${mine.strength}). They capture ${pot} units.`;
      break;
    }

    // Tie: each side commits one hidden unit to the pot, then fights again.
    log += `Clash! Both sides field strength ${mine.strength} — hidden reinforcements committed… `;
    if (state.playerDeck.length) potMine.push(state.playerDeck.shift());
    if (state.enemyDeck.length) potTheirs.push(state.enemyDeck.shift());
  }

  // A deck ran dry before the fight resolved: each side reclaims the
  // units it committed, so no cards are lost from the final tally.
  if (!resolved && (potMine.length || potTheirs.length)) {
    state.playerCaptured += potMine.length;
    state.enemyCaptured += potTheirs.length;
    log += 'The armies are spent — surviving units return to camp.';
  }

  el.log.textContent = log;
  updateScoreboard();
  checkGameOver();
}

function checkGameOver() {
  if (state.playerDeck.length && state.enemyDeck.length) return;
  state.over = true;
  el.deploy.disabled = true;
  el.restart.hidden = false;

  const verdict =
    state.playerCaptured > state.enemyCaptured ? '🏆 Victory! The field is yours.' :
    state.playerCaptured < state.enemyCaptured ? '💀 Defeat. Your army is broken.' :
    '🤝 Stalemate. Both armies withdraw.';
  el.log.textContent = `The battle is over. ${verdict}`;
}

el.deploy.addEventListener('click', deploy);
el.restart.addEventListener('click', newGame);

newGame();
