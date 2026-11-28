# Gobble Dash — The Great Turkey Escape

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/anko65126/gobble-dash/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/anko65126/gobble-dash/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](./LICENSE)
[![Node 22](https://img.shields.io/badge/Node-22-brightgreen)](https://nodejs.org)

Dinner is at sundown, and you are the dinner. **Gobble Dash** is a side-scrolling
turkey escape game that plays in a desktop browser from its own static files —
no build step, no network, no assets: every sprite and sound is drawn or
synthesised by the code itself.

Run the length of the farm — **Maple Farmyard**, **The Barnyard**, **Harvest
Kitchen** — while the farmer chases you with forty years of practice and a
freshly sharpened carving knife. Hurdle fences, dodge the knives he throws,
mind the ovens whose doors breathe open with fire, grab corn for score and
stamina, and duck behind hay bales and crates to break his gaze: lose him long
enough and he stops to search, scratching his head, while you make your break
for the **pardon podium** at the end of the run.

## Run it

Play it locally (Node 22):

```sh
node serve.ts            # then open http://localhost:8080
```

Hand it in the way the grader does:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `game/` and `screenshots/` to the output directory and writes
`dossier.json` with `buildDossier` from `vendor/makefun-game.ts`.

## Controls

| Key | Action |
| --- | --- |
| ← → / A D | Run |
| ↑ / W / Space | Jump |
| ↓ / S | Duck — and hide, behind hay or a crate |
| Shift / J | Dash (burns stamina) |
| P | Pause |
| M | Sound on/off |
| Enter / click | Start, restart |

Three feathers are all you get: a knife costs one, an open oven costs one, and
the farmer's hands cost one and leave him stunned while you bolt. Lose them all
and it's dinner. Reach the podium with feathers to spare for a pardon — and a
bonus for every feather still on you.

## Layout

- `game/index.html` — the page; everything it loads lives under `game/`
- `game/src/config.js` — every tuning number, grouped by system
- `game/src/world.js` — the seeded farm: platforms, hiding spots, corn, ovens
- `game/src/turkey.js` — the turkey: run, jump, duck-and-hide, dash
- `game/src/farmer.js` — the farmer: chase, search, stun, and knife-throwing
- `game/src/game.js` — the rules of the run, shared by play and screenshots
- `game/src/render.js` — all drawing: world, critters, HUD and screens
- `game/src/audio.js` — WebAudio-synth sound; no audio files
- `game/src/shots.js` — the screenshot scenes (`?shot=chase` etc.), autopiloted
- `game/src/main.js` — boot and the fixed-step loop
- `screenshots/` — four real renders of the game, listed in `shots.json`

---

Entered in [make.fun's best turkey escape game bounty](https://make.fun/bounty/turkey-run-game-01) — more bounties like it at [make.fun](https://make.fun/?ref=m2a7shmr&campaign=turkey-run-game-01).
