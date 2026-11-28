/* Prints the automatically worked-out reason for every White reply that has no note, as it appears
   in the "If Black plays" table, so the wording can be reviewed. Mirrors autoReason() in js/app.js.
   Usage: node tools/review-auto-reasons.js */
'use strict';
const path = require('path');
const vm = require('vm');
const fs = require('fs');
const C = require(path.join(__dirname, '..', 'js', 'engine.js'));
const Book = require(path.join(__dirname, '..', 'js', 'book.js'));
const ALL = require(path.join(__dirname, '..', 'js', 'repertoire.js'));

/* pull autoReason / PIECE out of app.js so the review uses the exact page code */
const src = fs.readFileSync(path.join(__dirname, '..', 'js', 'app.js'), 'utf8');
const start = src.indexOf('  const PIECE = {');
const end = src.indexOf('  /* Short label for an opponent');
const H = require(path.join(__dirname, '..', 'js', 'search.js'));
const sandbox = { C, H, out: null };
vm.runInNewContext(src.slice(start, end) + '\nout = autoReason;', sandbox);
const autoReason = sandbox.out;

let n = 0;
for (const rep of ALL.repertoires) {
  const book = Book.buildBook(C, rep.lines, rep.side);
  for (const node of book.nodes.values()) {
    if (node.turn === (rep.side || 'w')) continue;
    const st = C.parseFEN(node.fen);
    for (const e of node.edges) {
      const child = book.nodes.get(e.to);
      const w = child.edges[0];
      if (!w || w.comment) continue;
      const bm = C.moveFromSan(st, e.san);
      const cs = C.makeMove(st, bm);
      n++;
      console.log(`${rep.id} ...${e.san.padEnd(6)} -> ${w.san.padEnd(6)} ${autoReason(cs, w.san, bm, !!bm.captured, 'adv')}`);
    }
  }
}
console.log(`\n${n} automatic reasons`);
