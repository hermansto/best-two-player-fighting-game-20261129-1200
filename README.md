# Ember Clash — Two-Player Fighting

[![make.fun · best-two-player-fighting-game-20261129-1200](https://make.fun/badge/best-two-player-fighting-game-20261129-1200.svg)](https://make.fun/c/best-two-player-fighting-game-20261129-1200)
[![rank](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/hermansto/best-two-player-fighting-game-20261129-1200/rank.svg)](https://make.fun/c/best-two-player-fighting-game-20261129-1200)
[![reward](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/hermansto/best-two-player-fighting-game-20261129-1200/reward.svg)](https://make.fun/c/best-two-player-fighting-game-20261129-1200)

An original two-player fighting game that runs offline in a desktop browser from static files. No network requests, no copied sprites, no commercial characters.

**Rangga Api** (flame brawler, tall, heavy hits) vs **Laras Bayu** (wind dancer, quick, long scarf) duel on a bamboo bridge at sunset, a volcano on the horizon.

## How to play

Open `game/index.html` in desktop Chrome. Click or press Enter to fight.

- **Player 1:** A/D move, W jump, S block, F jab, G kick, H special
- **Player 2:** Arrow keys move/jump/block, `,` jab, `.` kick, `/` special
- **R** rematch after a match ends, **M** mute

## Moves — reach is the game

| Move | Reach | Damage | Feel |
| --- | --- | --- | --- |
| Jab Api | 52px | 5 | Fastest, shortest — punishes whiffs |
| Tendangan Bayu | 82px | 9 | Mid-range spacing tool |
| Gelombang Senja (special) | 158px | 14 | Longest reach, slow recovery — whiff it and get punished |

Blocking cuts any hit to 1 chip damage. Rounds are 60 seconds, best of 3 — first to 2 round wins takes the match. A round ends by K.O. or on timeout (higher HP wins); a double K.O. replays the round.

## Structure

- `game/index.html` — canvas page, loads the scripts in order
- `game/src/config.js` — tunables, move table, controls
- `game/src/moves.js` — move definitions, reach and hit resolution
- `game/src/fighters.js` — fighter state, movement, attacks, damage
- `game/src/rounds.js` — round flow, timer, KO/timeout, match winner
- `game/src/input.js` — keyboard for both players + mouse clicks
- `game/src/render.js` — stage, fighters, sparks, HUD, banners, menu
- `game/src/audio.js` — WebAudio synthesized SFX + music, no audio files
- `game/src/shots.js` — deterministic screenshot staging (`?shot=menu|fight|clash|ko`)
- `game/src/main.js` — boot, 60fps loop, menu/rematch wiring, `?selftest=1`
- `main.ts` — Node 22, stdlib only: copies `game/` and `screenshots/` to the output directory and writes `dossier.json` via `vendor/makefun-game.ts`
