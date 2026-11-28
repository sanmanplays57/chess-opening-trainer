# Chess Opening Trainer

A single-page opening trainer for a beginner: White repertoires for 1.e4 and 1.d4 (London System), Black repertoires against 1.e4, 1.d4 and other first moves, with practice, named openings, easy checkmates and basic strategies. No build step and no server: open `index.html` in a browser, or use it online at **https://sanmanplays57.github.io/chess-opening-trainer/**.

## What is in it

- **Study**: every line of the repertoire, with the reason for every move and an "If Black plays X, you play Y" table after each of your moves. The left column groups lines by the opponent's reply, with that reply's traps and stop signs ("when not to autopilot") as sublists.
- **Practice**: play your side from memory against an opponent that varies its moves and sometimes walks into traps.
- **Openings**: every named opening in the repertoires, each with notes (what it is, when not to use it, how to punish it, see also, a Wikipedia link), plus a catalog of openings named after places, most famous first.
- **Checkmates** and **Strategies**: short mating games, and the ideas behind the moves on small boards.

## Layout

| Path | What |
|---|---|
| `index.html` | the page, styles included |
| `js/engine.js` | move generation, SAN, FEN |
| `js/book.js` | builds the repertoire tree from PGN-like lines |
| `js/repertoire.js`, `js/repertoire-black.js` | the White and Black repertoires |
| `js/opening-notes.js`, `js/places.js` | notes for the Openings page |
| `js/search.js` | the out-of-book helper (threats, a small search, a sub-1000 opponent model) |
| `js/playouts.js` | "play it out to checkmate" demo games |
| `js/app.js` | the page logic |
| `tools/` | checks: run them with Node before changing the books |
| `refs/` | source material (Wikipedia list of place-named openings and article extracts used for the notes) |

## Checks

```
node tools/check-book.js         every move legal, one answer per position, names and comments consistent
node tools/check-notes.js        every named opening has a note, every link resolves, note claims hold on the board
node tools/check-strategies.js   the Strategies captions' chess claims
powershell -File tools\smoke-ui.ps1   plays through the real page in headless Edge (Windows)
```

Each prints `STATUS: OK` when everything passes.

Text in `refs/wiki-articles/` and the facts quoted from it come from Wikipedia (CC BY-SA 4.0); each file names its source article.
