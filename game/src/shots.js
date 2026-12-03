// Screenshot scenes behind ?shot=start|play|end. Each one plays the real game
// forward from a fresh grid with a simple autopilot (find the longest word the
// grid offers, submit it, repeat), so every frame is a genuine game state and
// the same seed always gives the same frame.
import { findPath, pick, submitWord, tick } from './engine.js';

/** Play `count` words with the autopilot; returns how many landed. */
function playWords(game, count) {
  let landed = 0;
  for (let i = 0; i < count; i++) {
    const path = findPath(game);
    if (!path) break;
    for (const p of path) pick(game, p.r, p.c);
    const result = submitWord(game);
    if (result.ok) landed++;
  }
  return landed;
}

/** Stage `game` into the named scene and return which screen to show. */
export function stageShot(name, game) {
  game.started = true;
  if (name !== 'play' && name !== 'end') return 'title';
  if (name === 'play') {
    playWords(game, 4);
    // Leave a word half-built so the play shot shows a selection in progress.
    const path = findPath(game);
    if (path) for (const p of path.slice(0, 3)) pick(game, p.r, p.c);
    game.timeLeft = 47;
    return 'play';
  }
  // End scene: a full run, then the clock runs out.
  playWords(game, 7);
  game.timeLeft = 2;
  tick(game);
  tick(game);
  return 'over';
}
