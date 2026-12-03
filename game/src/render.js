// Wordchain Fall rendering: draws the grid, HUD, word bar and overlays from state.
import { SIZE, allowedStarts, wordOf } from './engine.js';

const $ = (id) => document.getElementById(id);

export function renderGrid(game, onPick) {
  const grid = $('grid');
  grid.innerHTML = '';
  const starts = allowedStarts(game);
  const selSet = new Set(game.selected.map((p) => p.r + ',' + p.c));
  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      const btn = document.createElement('button');
      btn.className = 'tile';
      btn.textContent = game.grid[r][c];
      if (selSet.has(r + ',' + c)) btn.classList.add('sel');
      if (starts && starts.some((p) => p.r === r && p.c === c)) btn.classList.add('next');
      btn.disabled = game.over || !game.started;
      btn.addEventListener('click', () => onPick(r, c));
      grid.appendChild(btn);
    }
  }
}

export function renderHud(game) {
  $('score').textContent = game.score;
  $('streak').textContent = game.streak;
  $('words').textContent = game.wordsFound.length;
  $('time').textContent = game.timeLeft;
  $('timer').classList.toggle('warn', game.timeLeft <= 15 && game.started && !game.over);
}

export function renderWordBar(game) {
  const word = wordOf(game);
  const need = game.wordsFound.length === 0
    ? null
    : game.wordsFound[game.wordsFound.length - 1].word.slice(-1).toUpperCase();
  $('current').innerHTML = word
    ? word.split('').map((ch) => `<span>${ch}</span>`).join('')
    : '&nbsp;';
  $('hint').textContent = game.selected.length === 0
    ? (need
      ? `Chain rule: your next word must start with “${need}” — glowing tiles are your only starts.`
      : 'Tap letters next to each other to spell a word (3+ letters).')
    : `Building “${word}” — tap a touching letter, Enter to submit, Esc to clear.`;
  const msg = $('msg');
  msg.textContent = game.message;
  msg.className = game.messageKind;
}

export function renderFound(game) {
  const list = $('found');
  list.innerHTML = '';
  for (const entry of [...game.wordsFound].reverse().slice(0, 8)) {
    const li = document.createElement('li');
    li.innerHTML = `<b>${entry.word}</b> — +${entry.points}`;
    list.appendChild(li);
  }
}

export function renderAll(game, onPick) {
  renderGrid(game, onPick);
  renderHud(game);
  renderWordBar(game);
  renderFound(game);
}

export function showOverlay(html) {
  $('overlayCard').innerHTML = html;
  $('overlay').classList.remove('hidden');
}

export function hideOverlay() {
  $('overlay').classList.add('hidden');
}

export function startCard() {
  return `<h2>🔗 WORDCHAIN FALL</h2>
    <p><b>One chain. Ninety seconds. How far can your words run?</b></p>
    <p>Tap touching letters to spell words — but every new word must
    <b>start with the last letter</b> of the word before it. Good words crumble
    their letters and fresh ones fall in. Longer words score more, unbroken
    chains earn streak bonuses, and every 5 words adds +5 seconds.</p>
    <p>⌨️ Mouse or touch to pick letters · <b>Enter</b> submits · <b>Esc</b> clears</p>
    <button id="playBtn">▶ START PLAYING</button>`;
}

export function endCard(game) {
  const best = game.best ? `${game.best.word} (+${game.best.points})` : '—';
  return `<h2>⏱ TIME UP!</h2>
    <p class="big">SCORE ${game.score}</p>
    <p>${game.wordsFound.length} words chained · best word <b>${best}</b> · level ${game.level}</p>
    <p>${game.wordsFound.length >= 10
      ? '🏆 Chain master! Ten words in one run — that chain really fell into place.'
      : game.wordsFound.length >= 5
        ? '👏 A solid chain! Five words linked — can you stretch it further?'
        : 'Every chain starts with one word. Play again and beat this score!'}</p>
    <button id="againBtn">↻ PLAY AGAIN</button>`;
}
