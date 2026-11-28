/* Verifies the classic beginner traps quoted in chat: every move legal, written in correct SAN,
   and the final position is checkmate where the line ends in '#'.
   Usage: node tools/check-traps.js */
'use strict';
const path = require('path');
const C = require(path.join(__dirname, '..', 'js', 'engine.js'));

const traps = [
  ["Fool's Mate", '1.f3 e5 2.g4 Qh4#'],
  ["Fool's Mate (Black loses)", '1.e4 f6 2.d4 g5 3.Qh5#'],
  ["Scholar's Mate", '1.e4 e5 2.Qh5 Nc6 3.Bc4 Nf6 4.Qxf7#'],
  ["Scholar's Mate defended", '1.e4 e5 2.Qh5 Nc6 3.Bc4 g6 4.Qf3 Nf6'],
  ["Legal's Mate", '1.e4 e5 2.Nf3 d6 3.Bc4 Bg4 4.Nc3 g6 5.Nxe5 Bxd1 6.Bxf7+ Ke7 7.Nd5#'],
  ['Blackburne Shilling', '1.e4 e5 2.Nf3 Nc6 3.Bc4 Nd4 4.Nxe5 Qg5 5.Nxf7 Qxg2 6.Rf1 Qxe4+ 7.Be2 Nf3#'],
  ['Caro-Kann smothered mate', '1.e4 c6 2.d4 d5 3.Nc3 dxe4 4.Nxe4 Nd7 5.Qe2 Ngf6 6.Nd6#'],
  ['Englund Gambit trap', '1.d4 e5 2.dxe5 Nc6 3.Nf3 Qe7 4.Bf4 Qb4+ 5.Bd2 Qxb2 6.Bc3 Bb4 7.Qd2 Bxc3 8.Qxc3 Qc1#'],
  ['Stafford Gambit trap', '1.e4 e5 2.Nf3 Nf6 3.Nxe5 Nc6 4.Nxc6 dxc6 5.d3 Bc5 6.Bg5 Nxe4 7.Bxd8 Bxf2+ 8.Ke2 Bg4#'],
  ['Petrov queen trap', '1.e4 e5 2.Nf3 Nf6 3.Nxe5 Nxe4 4.Qe2 Nf6 5.Nc6+'],
  ['Damiano fork', '1.e4 e5 2.Nf3 f6 3.Nxe5 fxe5 4.Qh5+ g6 5.Qxe5+'],
  ['Fried Liver', '1.e4 e5 2.Nf3 Nc6 3.Bc4 Nf6 4.Ng5 d5 5.exd5 Nxd5 6.Nxf7 Kxf7 7.Qf3+']
];

let failed = false;
for (const [name, line] of traps) {
  let s = C.parseFEN(C.START), ok = true, why = '';
  const sans = line.split(/\s+/).map((w) => w.replace(/^\d+\.(\.\.)?/, '')).filter(Boolean);
  for (const san of sans) {
    const m = C.moveFromSan(s, san);
    if (!m) { ok = false; why = `illegal ${san}`; break; }
    const canon = C.san(s, m);
    if (canon !== san) { ok = false; why = `wrote ${san}, correct is ${canon}`; break; }
    s = C.makeMove(s, m);
  }
  const mate = ok && C.inCheck(s) && C.legalMoves(s).length === 0;
  if (ok && line.endsWith('#') && !mate) { ok = false; why = 'final position is not checkmate'; }
  if (!ok) failed = true;
  console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${mate ? ' (checkmate)' : ''}${why ? ' -- ' + why : ''}`);
}
console.log(failed ? 'STATUS: FAILED' : 'STATUS: OK');
process.exit(failed ? 1 : 0);
