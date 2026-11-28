/* Checks the out-of-book helper (js/search.js) on known positions: the suggestion must find the
   known best move, threats must be reported, and whyMate must explain every checkmate.
   Usage: node tools/check-help.js */
'use strict';
const path = require('path');
const C = require(path.join(__dirname, '..', 'js', 'engine.js'));
const H = require(path.join(__dirname, '..', 'js', 'search.js'));
const ALL = require(path.join(__dirname, '..', 'js', 'repertoire.js'));

function play(line) {
  let s = C.parseFEN(C.START);
  for (const w of line.split(/\s+/)) { const san = w.replace(/^\d+\.(\.\.)?/, ''); if (san) s = C.makeMove(s, C.moveFromSan(s, san)); }
  return s;
}
let failed = false;
const expectBest = [
  ['2.Qh5 g6: fork on e5', '1.e4 e5 2.Qh5 g6', 'Qxe5+'],
  ['3.Bc4 Nf6: Scholar\'s mate', '1.e4 e5 2.Qh5 Nc6 3.Bc4 Nf6', 'Qxf7#'],
  ['2.Nf3 Qh4: take the queen', '1.e4 e5 2.Nf3 Qh4', 'Nxh4'],
  ['London 2...Qf6 3.e3 e5: take e5', '1.d4 e6 2.Bf4 Qf6 3.e3 e5', null]
];
for (const [label, line, want] of expectBest) {
  const s = play(line);
  const t0 = Date.now();
  const sug = H.suggest(s, { depth: 3, top: 3, timeMs: 3000 });
  const ms = Date.now() - t0;
  const best = sug[0];
  const ok = !want || best.san === want;
  if (!ok) failed = true;
  console.log(`${ok ? 'OK  ' : 'FAIL'} ${label}: ${sug.map((c) => `${c.san}${c.mateIn ? ` (mate in ${c.mateIn})` : ` (${c.gain >= 0 ? '+' : ''}${c.gain})`}`).join(', ')}  [${ms} ms]`);
}
const th = H.threatsAgainst(play('1.e4 e5 2.Qh5 Nc6 3.Bc4 g6'), 'w');
console.log('threats after ...g6: ' + th.map((t) => t.text).join(' | '));
if (!th.some((t) => /pawn on g6 attacks your queen on h5/.test(t.text))) { failed = true; console.log('FAIL threat text'); }
const th2 = H.threatsAgainst(play('1.e4 e5 2.Nf3 Nc6 3.Bc4 Nd4 4.Nxe5 Qg5 5.Nxf7'), 'w');
console.log('threats in Blackburne line: ' + th2.map((t) => t.text).join(' | '));
const ch = H.chancesFor(play('1.e4 e5 2.Qh5 g6'));
console.log('chances after 2...g6: ' + ch.map((c) => c.kind + ' ' + c.san + (c.gain ? ' +' + c.gain : '')).join(' | '));

for (const line of ALL.checkmates.lines) {
  const s = play(line.pgn.replace(/\{[^}]*\}/g, ' ').replace(/\[[^\]]*\]/g, ' ').replace(/[!?]+/g, ''));
  const why = H.whyMate(s);
  if (why.length < 3) failed = true;
  console.log(`\n${line.title}:\n  - ${why.join('\n  - ')}`);
}
console.log(failed ? '\nSTATUS: FAILED' : '\nSTATUS: OK');
process.exit(failed ? 1 : 0);
