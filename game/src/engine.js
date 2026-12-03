// Wordchain Fall engine: grid, chain rule, scoring, timer. Pure logic, no DOM.
import { WORDS } from './words.js';

export const SIZE = 5;
export const START_TIME = 90;
export const MIN_LEN = 3;
// Common letters fall more often; rare letters are worth the hunt.
const BAG = 'EEEEEEEEAAAAAAIIIIOOOONNNNRRRRTTTTLLLLSSSSUUUUDDDDGGGBBCCMMPPFFHHVVWWYYKJXQZ';

export function randomLetter(rng) {
  return BAG[Math.floor(rng() * BAG.length)];
}

export function newGrid(rng) {
  const grid = [];
  for (let r = 0; r < SIZE; r++) {
    const row = [];
    for (let c = 0; c < SIZE; c++) row.push(randomLetter(rng));
    grid.push(row);
  }
  return grid;
}

export function adjacent(a, b) {
  return Math.abs(a.r - b.r) <= 1 && Math.abs(a.c - b.c) <= 1 && !(a.r === b.r && a.c === b.c);
}

export function createGame(rng) {
  return {
    rng,
    grid: newGrid(rng),
    selected: [],          // [{r,c}] in pick order
    score: 0,
    streak: 0,
    wordsFound: [],        // {word, points}
    best: null,            // {word, points}
    timeLeft: START_TIME,
    level: 1,
    over: false,
    started: false,
    message: '',
    messageKind: '',
  };
}

export function wordOf(game) {
  return game.selected.map((p) => game.grid[p.r][p.c]).join('');
}

/** Tiles the player may tap right now: neighbours of the last pick, or chain starters. */
export function allowedStarts(game) {
  if (game.selected.length > 0) return null;
  if (game.wordsFound.length === 0) return null;
  const need = game.wordsFound[game.wordsFound.length - 1].word.slice(-1);
  const spots = [];
  for (let r = 0; r < SIZE; r++)
    for (let c = 0; c < SIZE; c++)
      if (game.grid[r][c] === need) spots.push({ r, c });
  return spots;
}

export function canPick(game, r, c) {
  if (game.over || !game.started) return false;
  if (game.selected.some((p) => p.r === r && p.c === c)) return false;
  if (game.selected.length === 0) {
    const starts = allowedStarts(game);
    if (starts) return starts.some((p) => p.r === r && p.c === c);
    return true;
  }
  return adjacent(game.selected[game.selected.length - 1], { r, c });
}

export function pick(game, r, c) {
  if (canPick(game, r, c)) game.selected.push({ r, c });
}

export function clearPick(game) {
  game.selected = [];
}

/** Drop fresh letters into the used cells, column by column, like falling tiles.
    `forceLetter` (the next chain's needed start) is planted among the fresh letters. */
export function refill(game, used, forceLetter) {
  const usedSet = new Set(used.map((p) => p.r + ',' + p.c));
  let forced = forceLetter ? false : true;
  for (let c = 0; c < SIZE; c++) {
    const keep = [];
    for (let r = SIZE - 1; r >= 0; r--)
      if (!usedSet.has(r + ',' + c)) keep.push(game.grid[r][c]);
    for (let r = SIZE - 1; r >= 0; r--) {
      if (keep.length > 0) {
        game.grid[r][c] = keep.shift();
      } else if (!forced) {
        game.grid[r][c] = forceLetter;
        forced = true;
      } else {
        game.grid[r][c] = randomLetter(game.rng);
      }
    }
  }
}

/** Longest word the grid offers from a legal start, as a path of cells (or null). */
export function findPath(game) {
  const need = game.wordsFound.length === 0
    ? null
    : game.wordsFound[game.wordsFound.length - 1].word.slice(-1);
  let best = null;
  const path = [];
  const used = new Set();
  function dfs(r, c) {
    path.push({ r, c });
    used.add(r + ',' + c);
    const word = path.map((p) => game.grid[p.r][p.c]).join('').toLowerCase();
    if (path.length >= MIN_LEN && WORDS.has(word) && (!best || path.length > best.length)) {
      best = path.slice();
    }
    if (path.length < 6) {
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          if (dr === 0 && dc === 0) continue;
          const nr = r + dr, nc = c + dc;
          if (nr < 0 || nc < 0 || nr >= SIZE || nc >= SIZE) continue;
          if (used.has(nr + ',' + nc)) continue;
          dfs(nr, nc);
        }
      }
    }
    path.pop();
    used.delete(r + ',' + c);
  }
  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      if (need && game.grid[r][c] !== need) continue;
      dfs(r, c);
    }
  }
  return best;
}

export function submitWord(game) {
  const word = wordOf(game);
  const need = game.wordsFound.length === 0
    ? null
    : game.wordsFound[game.wordsFound.length - 1].word.slice(-1);
  const fail = (text) => {
    game.message = text;
    game.messageKind = 'bad';
    game.streak = 0;
    game.selected = [];
    return { ok: false, word };
  };
  if (word.length < MIN_LEN) return fail(`"${word || '…'}" is too short — words need ${MIN_LEN}+ letters.`);
  if (need && word[0].toLowerCase() !== need.toLowerCase())
    return fail(`Chain broken! "${word}" must start with "${need.toUpperCase()}" — the last letter of your last word.`);
  if (!WORDS.has(word.toLowerCase()))
    return fail(`"${word}" is not in the word list — try another chain link.`);
  if (game.wordsFound.some((w) => w.word === word))
    return fail(`"${word}" already found — chains never repeat a word.`);
  // Score: length squared x10, plus a streak bonus for unbroken chains.
  const points = word.length * word.length * 10 + game.streak * 25;
  game.score += points;
  game.streak += 1;
  const entry = { word, points };
  game.wordsFound.push(entry);
  if (!game.best || points > game.best.points) game.best = entry;
  const used = game.selected.slice();
  refill(game, used, word.slice(-1));
  // A dead chain is no fun: re-roll the fresh letters until a next word exists.
  for (let tries = 0; tries < 25 && !findPath(game); tries++) refill(game, used, word.slice(-1));
  game.selected = [];
  const newLevel = 1 + Math.floor(game.wordsFound.length / 5);
  let bonus = '';
  if (newLevel > game.level) {
    game.level = newLevel;
    game.timeLeft += 5;
    bonus = ` Level ${newLevel} — +5s!`;
  }
  game.message = `✓ ${word} — +${points} points!${bonus}`;
  game.messageKind = 'good';
  return { ok: true, word, points };
}

export function tick(game) {
  if (!game.started || game.over) return;
  game.timeLeft -= 1;
  if (game.timeLeft <= 0) {
    game.timeLeft = 0;
    game.over = true;
    game.selected = [];
  }
}
