// Wordchain Fall bootstrap: input, timer, sounds, and screenshot staging.
import { createGame, pick, clearPick, submitWord, tick } from './engine.js';
import { renderAll, showOverlay, hideOverlay, startCard, endCard } from './render.js';
import { stageShot } from './shots.js';

let audio = null;
function beep(freq, ms) {
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.frequency.value = freq;
    osc.type = 'sine';
    gain.gain.setValueAtTime(0.12, audio.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + ms / 1000);
    osc.connect(gain).connect(audio.destination);
    osc.start();
    osc.stop(audio.currentTime + ms / 1000);
  } catch { /* sound is garnish; the game plays silent if audio is blocked */ }
}

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const seed = Number(params.get('seed') || '1');
// Small deterministic RNG so ?shot= scenes (and replays) always look the same.
function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const game = createGame(mulberry32(seed));
let timerId = null;

function onPick(r, c) {
  pick(game, r, c);
  beep(520 + game.selected.length * 60, 60);
  renderAll(game, onPick);
}

function startTimer() {
  if (timerId) return;
  timerId = setInterval(() => {
    tick(game);
    renderAll(game, onPick);
    if (game.over) {
      clearInterval(timerId);
      timerId = null;
      beep(220, 400);
      showOverlay(endCard(game));
      document.getElementById('againBtn').addEventListener('click', () => location.reload());
    }
  }, 1000);
}

function begin() {
  hideOverlay();
  game.started = true;
  beep(660, 120);
  startTimer();
  renderAll(game, onPick);
}

document.getElementById('submitBtn').addEventListener('click', () => {
  const result = submitWord(game);
  beep(result.ok ? 880 : 180, result.ok ? 140 : 220);
  renderAll(game, onPick);
});
document.getElementById('clearBtn').addEventListener('click', () => {
  clearPick(game);
  renderAll(game, onPick);
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && game.started && !game.over) {
    const result = submitWord(game);
    beep(result.ok ? 880 : 180, result.ok ? 140 : 220);
    renderAll(game, onPick);
  } else if (e.key === 'Escape') {
    clearPick(game);
    renderAll(game, onPick);
  }
});

// Screenshot scenes (?shot=start|play|end) stage a real game state, no faking.
if (shot) {
  const screen = stageShot(shot, game);
  renderAll(game, onPick);
  if (screen === 'title') {
    showOverlay(startCard());
  } else if (screen === 'over') {
    showOverlay(endCard(game));
  }
} else {
  renderAll(game, onPick);
  showOverlay(startCard());
  document.getElementById('playBtn').addEventListener('click', begin);
}
