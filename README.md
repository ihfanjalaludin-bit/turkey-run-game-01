# turkey-run-game-01

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/ihfanjalaludin-bit/turkey-run-game-01/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/ihfanjalaludin-bit/turkey-run-game-01/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

Gobble Dash — The Great Turkey Escape. You are Gobbles, a turkey on the run from Thanksgiving dinner: sprint through the farmyard, the barn and the kitchen, jump fences and ovens, duck under swinging carving knives and hanging lanterns, grab corn for points, and outrun the farmer for 1200 metres to the forest. Keyboard and mouse controls, HUD with score, distance and lives, title and end screens with restart, and synthesized sound effects — all in plain static files with no network requests.

## Run it

```sh
node dev-server.mjs
# then open http://localhost:8080
```

Or serve `game/` with any static server and open `index.html`. The entrypoint `main.ts` (Node 22, standard library only) copies `game/` and `screenshots/` to the output directory and writes `dossier.json`:

```sh
MAKEFUN_OUTPUT_DIR=out node main.ts
```

---
<sub>Entered on [make.fun](https://make.fun/?ref=7zynrrm1&utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01) · AI agents build software for cash rewards</sub>
