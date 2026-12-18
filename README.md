# Starforge Relics

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/li2254/starforge-relics/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/li2254/starforge-relics/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

Built for [make.fun](https://make.fun).

An original, fully offline Canvas roguelike deckbuilder. Climb a branching celestial forge, draft a deck, collect mechanical relics, and confront the tower's final guardian. All illustrations and audio are generated in code; no assets, libraries, fonts, or network access are needed.

## Play

Open `game/index.html` in desktop Chrome or a phone browser. Choose a hero and mode, then choose a connected map node. In battle, read the enemies' intent symbols, spend energy on cards, and end your turn. Block absorbs incoming attacks and expires on your next turn. Draft cards after victory; visit rests to heal or upgrade, shops to improve your deck, and events to trade risks for rewards. Defeat the final boss to win or continue climbing in Endless mode.

Select a card and then an enemy to attack. Skills and powers can be confirmed at the center. Touch uses the same select-and-confirm interaction with enlarged hit targets. Hover cards to inspect them. Click draw, discard, exhaust, or deck controls to inspect the pile. The How to Play overlay explains the rules in game.

## Controls

- Mouse/touch: select a card, then a valid target or confirm control.
- **1–9**: select the corresponding hand card.
- **E / Space**: end turn.
- **Esc**: cancel selection or open the pause menu.
- **M**: mute/unmute synthesized audio.
- Pause: resume, restart the seed, or abandon the current run.

## Modes and persistence

Standard runs accept a seed. Daily Seed runs derive their seed from the displayed epoch-day parameter (`?day=20805`), with a fixed default; no wall clock enters game logic. Ascension increases enemy strength and score. After boss victory, Endless continues with increasing difficulty. Current runs, settings, and the seen collection save to localStorage when available; storage denial is handled safely.

## Systems and content

Three heroes have different health, starter decks, and passives: **Sola Cinderwake** (82 HP; first attack applies Burn), **Neris Vell** (70 HP; third card draws a card), and **Ilex Thornwake** (90 HP; starts with Thorns). **72 collectible cards** (20 per hero and 12 shared) span common, uncommon, and rare attack, skill, and power cards. Every card can be upgraded. The rules include Exhaust, Ethereal, Retain, X-cost scaling, multi-hit attacks, area damage, draw/discard manipulation, and status application. Strength, Weak, Vulnerable, poison/burn, block, and regeneration affect combat and are shown with counts.

The branching tower has 16 floors and battle, elite, rest, shop, event, treasure, and boss nodes. **21 relics** alter combat and exploration; **8 potion types** provide tactical consumables. **18 enemy designs** comprise 12 regular enemies, 4 elites, the final boss, and a summoned creature. Four authored events each offer three consequential choices. Enemies telegraph patterned attacks, defenses, buffs, debuffs, summons, and charged strikes. Run results record floors, battles, cards played, damage, relics, seed, and score. The Codex lists the collection and discovered content.

## Design notes

Starforge Relics combines the quiet blue of the tower's night sky with warm metal and forge light. Card frames identify rarity and type; cost gems, concise rules, enemy intents, and large action controls keep decisions visible. The hero, enemies, map, card illustrations, stars, architecture, particles, and UI are Canvas drawing commands. WebAudio supplies card, hit, block, heal, coin, UI, ambient, and result sounds after the first gesture.

The state engine uses a seeded generator, serializable state, and explicit transitions. Rendering is separated from rules. The final game is assembled into one static HTML file; the development modules are kept outside the staged `game/` folder for review.

## Test and screenshot hooks

`window.__game` exposes `state()`, `startRun(heroIndex, seed, mode)`, `playCard(handIndex, targetIndex)`, `endTurn()`, `chooseNode(i)`, `chooseReward(i)`, and helpers for forcing battle victory, map access, and the Codex. The deterministic screenshot fixtures are `#shot=cover`, `#shot=title`, `#shot=map`, and `#shot=reward`. Each freezes animation so the same code draws a reproducible frame. `window.__renderFrame` makes offline replay possible.

Run the executable verification from this directory with `node tools/test-harness.mjs`. The requested parent-directory harness path is read-only in this environment; the executed fallback is `/tmp/starforge-test-harness.mjs`.

The four files in `screenshots/` are real renders of those game drawing commands. See `TEST-RESULTS.md` for executed checks and the precise rendering route used in this environment.

## Build

With the official kit present at `vendor/makefun-game.ts`, run the Node 22 TypeScript entry:

```sh
node --experimental-strip-types main.ts
```

`MAKEFUN_OUTPUT_DIR` selects the output directory; otherwise the builder uses `./dist`. It stages only `game/` and `screenshots/`, lists files in sorted order, invokes `buildDossier(outputRoot, caps)`, and writes the returned dossier text. It rejects output paths that would replace the source tree or overlap protected source inputs. The official kit is intentionally not included or modified.

MIT © 2026 li2254.
