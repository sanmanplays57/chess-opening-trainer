/* Verifies js/playouts.js: every demo game continues its book line with legal moves and ends with the
   repertoire side's opponent checkmated. Also reports how many book-ending lines have a demo.
   Usage: node tools/check-playouts.js */
'use strict';
const path = require('path');
const C = require(path.join(__dirname, '..', 'js', 'engine.js'));
const Book = require(path.join(__dirname, '..', 'js', 'book.js'));
const ALL = require(path.join(__dirname, '..', 'js', 'repertoire.js'));
const PO = require(path.join(__dirname, '..', 'js', 'playouts.js'));

let failed = false;
for (const rep of ALL.repertoires) {
  const side = rep.side || 'w', loser = side === 'w' ? 'b' : 'w';
  const book = Book.buildBook(C, rep.lines, side);
  const games = PO[rep.id] || {};
  let leaves = 0, covered = 0, totalMoves = 0;
  const missing = [];
  for (const line of rep.lines) {
    const end = book.nodes.get(line.keys[line.keys.length - 1]);
    let s = C.parseFEN(C.START);
    for (const san of line.sans) s = C.makeMove(s, C.moveFromSan(s, san));
    if (end.edges.length || !C.legalMoves(s).length) continue;
    leaves++;
    const g = games[line.title];
    if (!g) { missing.push(line.title); continue; }
    let ok = true;
    const moves = g.split(' ');
    for (const san of moves) {
      const m = C.moveFromSan(s, san);
      if (!m) { ok = false; console.log(`FAIL ${rep.id} ${line.title}: illegal ${san}`); break; }
      s = C.makeMove(s, m);
    }
    const mate = ok && C.inCheck(s) && !C.legalMoves(s).length && s.turn === loser;
    if (!mate) { failed = true; if (ok) console.log(`FAIL ${rep.id} ${line.title}: does not end with ${loser === 'b' ? 'Black' : 'White'} checkmated`); continue; }
    covered++;
    totalMoves += Math.ceil(moves.length / 2);
  }
  console.log(`${rep.id}: ${covered} of ${leaves} book endings have a verified demo game (average ${covered ? Math.round(totalMoves / covered) : 0} more moves to mate)`);
  if (missing.length) console.log(`  no demo: ${missing.join(' | ')}`);
}
console.log(failed ? 'STATUS: FAILED' : 'STATUS: OK');
process.exit(failed ? 1 : 0);
