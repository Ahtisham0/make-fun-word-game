# Wordchain Fall — link words, drop letters

![make.fun](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)
![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/Ahtisham0/make-fun-word-game/rank.svg)
![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/Ahtisham0/make-fun-word-game/reward.svg)

An original word game built for the make.fun bounty
[Build a Word Game People Want to Play](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01).
Try make.fun with referral code `ja93h2f4`.

## The game

A 5×5 grid of falling letters and one rule that changes everything: **every
word you spell must start with the last letter of the word before it**. Spell
a word from touching letters (even diagonally), submit it, and its letters
crumble — fresh letters fall in from above. Longer words score more, unbroken
chains earn streak bonuses, and every 5 words levels you up with +5 seconds.
Ninety seconds on the clock. How long can your chain run?

## How to play

- **Tap / click** letters next to each other (including diagonally) to build a
  word of 3+ letters. Glowing tiles show where your next word must start.
- **Enter** submits the word, **Esc** clears it. The SUBMIT and CLEAR buttons
  do the same with the mouse.
- A word must be in the word list, must start with the last letter of your
  previous word, and may never repeat. Misses break your streak.
- The game ends when the 90-second timer runs out — your score, words found,
  best word and level are shown, with a Play Again button.

## Run it

No install, no network. Serve `game/` with any static server and open
`game/index.html` in desktop Chrome, for example:

```sh
cd game && python3 -m http.server 8080
# open http://localhost:8080
```

Screenshot scenes are staged with `?shot=start|play|end&seed=1` — each one
plays the real game forward from a seeded grid, so every frame is genuine
gameplay.

## Files

- `game/index.html` — page, layout and how-to-play panel
- `game/src/words.js` — the word list
- `game/src/engine.js` — grid, chain rule, scoring, timer, refills
- `game/src/render.js` — grid, HUD, word bar and overlays
- `game/src/shots.js` — deterministic screenshot scenes
- `game/src/main.js` — input, timer, sounds and bootstrap
- `main.ts` — hands the game in: copies `game/` + `screenshots/` to `/output`
  and writes `dossier.json` with the vendored make.fun library
- `screenshots/` — 3 real renders of the game (how-to, mid-chain, game over)
