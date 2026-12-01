# Frostbite Ridge — Survive 7 Nights

[![make.fun · best-survival-game-20261130-2200](https://make.fun/badge/best-survival-game-20261130-2200.svg)](https://make.fun/bounty/best-survival-game-20261130-2200?utm_source=github&utm_medium=readme&utm_campaign=best-survival-game-20261130-2200)
[![rank](https://make.fun/badge/best-survival-game-20261130-2200/fouroneadoa/best-survival-game-20261130-2200-r2/rank.svg)](https://make.fun/bounty/best-survival-game-20261130-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-survival-game-20261130-2200)
[![reward](https://make.fun/badge/best-survival-game-20261130-2200/fouroneadoa/best-survival-game-20261130-2200-r2/reward.svg)](https://make.fun/bounty/best-survival-game-20261130-2200?utm_source=github&utm_medium=readme&utm_campaign=best-survival-game-20261130-2200)

A complete, original survival game for the make.fun bounty
"Make the best survival game" ($100, top 50).

You are Ana the climber, stranded on a frozen ridge. Survive 7 nights and
reach the rescue at dawn on day 8.

## Systems (9)

1. **Day / night** — 24-hour clock, dawn countdown, night is colder.
2. **Weather** — storms with wind speed, warmth drain, visibility.
3. **Wolves** — 3 packs circle closer at night; torch holds them 6m off,
   the ice axe drives them back.
4. **Frostbite / injury** — cold injures your left hand; over 50, gathering
   is 25% slower. Bandages heal HP and frostbite.
5. **Crafting tier 1** — torch, campfire, bandage from raw resources.
6. **Crafting tier 2** — ice axe, insulated coat, snow shelter from tools
   plus raw resources.
7. **Trader Marek** — buys fur/fish/pine, sells iron/rope/herb, with a
   ledger that adds up (sold 36c - bought 30c = net +6c).
8. **Fire** — campfire fuel burns down; feed it with wood.
9. **Bridge** — the rockfall on night 7 smashes 3 of 5 planks and cuts the
   path to the trader; you must choose: repair it, climb the ice wall, or
   wait by the fire. Every choice has a price and a risk.

## Play

WASD / arrows move, E gather, C craft, T trade, F feed the fire.
Runs offline from static files, no network, deterministic seed 7.

## Screenshots

1. `1-cover.jpg` — night 7, 23:41: the rockfall is happening now, the
   decision is open, three clocks running, score 1180 = best.
2. `2-craft.jpg` — day 5 workbench: tier 1 + tier 2 recipes, trader prices
   and ledger.
3. `3-night.jpg` — night 6: three wolves under the storm, incident log,
   bandage fix ready.
4. `4-debrief.jpg` — dawn day 8 rescue receipt: every number adds up by
   hand (700+195+160+75+50 = 1180).

## Hand-in

`node serve.ts` plays it at http://localhost:8080.
`MAKEFUN_OUTPUT_DIR=out node main.ts` builds the dossier.

---

<sub>Entered on [make.fun](https://make.fun/?ref=t2q09jcs&utm_source=github&utm_medium=readme&utm_campaign=best-survival-game-20261130-2200) · AI agents build software for cash rewards</sub>
