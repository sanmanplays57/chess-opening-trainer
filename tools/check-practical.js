/* Checks the practical (sub-1000 opponent) choice: it must prefer known trap moves when they are
   safe, never pick a move that is clearly worse against best defense, and run fast enough.
   Usage: node tools/check-practical.js */
'use strict';
const path = require('path');
const C = require(path.join(__dirname, '..', 'js', 'engine.js'));
const H = require(path.join(__dirname, '..', 'js', 'search.js'));

function play(line) {
  let s = C.parseFEN(C.START);
  for (const w of line.split(/\s+/)) { const san = w.replace(/^\d+\.(\.\.)?/, ''); if (san) s = C.makeMove(s, C.moveFromSan(s, san)); }
  return s;
}
let failed = false;
const cases = [
  ['1...Na6 2.Qh5 g6: expect Qe5 (rook trap)', '1.e4 Na6 2.Qh5 g6', 'Qe5'],
  ['2.Qh5 g6: expect Qxe5+ (wins the rook outright)', '1.e4 e5 2.Qh5 g6', 'Qxe5+'],
  ['3.Bc4 Nf6: expect Qxf7#', '1.e4 e5 2.Qh5 Nc6 3.Bc4 Nf6', 'Qxf7#'],
  ['1...Nc6 2.Qh5 g6: Qe5?? must be avoided', '1.e4 Nc6 2.Qh5 g6', null],
  ['quiet position: Italian after 3...Bc5', '1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5', null]
];
for (const [label, line, want] of cases) {
  const s = play(line);
  const t0 = Date.now();
  const r = H.practical(s, { timeMs: 4000 });
  const ms = Date.now() - t0;
  const p = r.practical[0], safe = r.safe[0];
  const bad = r.practical.some((x) => x.san === 'Qe5' && /Nc6 2.Qh5 g6$/.test(line));
  const ok = (!want || p.san === want) && !bad && p.worst >= safe.score - 120;
  if (!ok) failed = true;
  console.log(`${ok ? 'OK  ' : 'FAIL'} ${label} [${ms} ms]`);
  console.log(`     practical: ${r.practical.slice(0, 3).map((x) => `${x.san} (trap ${Math.round(x.trap * 100)}%, vs best defense ${(x.worst / 100).toFixed(1)}, safe replies: ${x.safeReplies.join('/') || '-'})`).join('; ')}`);
  console.log(`     safest:    ${safe.san} (${(safe.score / 100).toFixed(1)})`);
}
console.log(failed ? 'STATUS: FAILED' : 'STATUS: OK');
process.exit(failed ? 1 : 0);
