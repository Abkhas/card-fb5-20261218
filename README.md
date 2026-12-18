# HOLLOW BELL

A two-ended card duel against the Bellkeepers, played in a desktop browser with keyboard and
mouse.

[![bot 12/12 rivals](https://img.shields.io/badge/bot-12%2F12%20rivals-ffd257)](https://github.com/Abkhas/card-fb5-20261218)
[![cards 144](https://img.shields.io/badge/cards-144-ffd257)](https://github.com/Abkhas/card-fb5-20261218)
[![license MIT](https://img.shields.io/badge/license-MIT-ffd257)](https://github.com/Abkhas/card-fb5-20261218)

## What it is

Every card has two ends: one live (gold frame), one asleep (printed inverted below). Flip a
card to swap them. Cards that share a suit chain, +2 strike a link. One bell hangs over the
table for both sides: push it to 0 and it pays the pot to whoever rang it, push it past 0 and it
overburns you. Beat a rival's health to 0 to win the rung, then draft one reward card for the
next rung of the twelve-rival ladder.

- 144 cards (36 designs, 4 copies each), 5 suits (each a colour and a shape)
- 12 rivals, 28 contracts, 24 relics
- Keyboard: 1-5 select, F flip, Space play, E end turn; mouse: click cards, chips and the button

## Layout

- `game/`: the game, static files with no build step (`index.html` and `src/` modules)
- `screenshots/`: four real renders of the game (the first by name is the cover)
- `vendor/makefun-game.ts`: the kit's dossier library, unchanged
- `main.ts`: the entrypoint that copies `game/` and `screenshots/` out and writes `dossier.json`
- `serve.ts`: a local static server: `node serve.ts` then open http://localhost:8080
- `tools/verify.mjs`: the bot against every rival, and the scale counts
- `tools/shoot.mjs`: renders the screenshots in headless Chrome
- `tools/judge-sheet.py`: builds the judge's sheet view and its 384x320 shrink

## Run it

```sh
node serve.ts                      # play at http://localhost:8080
node tools/verify.mjs              # bot proof and the counts
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## License

MIT (see `LICENSE`).
