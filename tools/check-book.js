/* Verifies the engine and every repertoire.
   1. perft counts on standard test positions (castling, en passant, promotion, pins)
   2. every move in every line is legal and written in correct SAN (checks, disambiguation)
   3. exactly one White move per position (a repertoire, not a database)
   4. names and comments do not conflict
   5. lines of kind "transpose" end on a position that another line also reaches
   Usage: node tools/check-book.js */
'use strict';
const path = require('path');
const C = require(path.join(__dirname, '..', 'js', 'engine.js'));
const Book = require(path.join(__dirname, '..', 'js', 'book.js'));
const ALL = require(path.join(__dirname, '..', 'js', 'repertoire.js'));

let failed = false;

const perftCases = [
  ['start', C.START, [20, 400, 8902, 197281]],
  ['kiwipete', 'r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq - 0 1', [48, 2039, 97862]],
  ['pos3', '8/2p5/3p4/KP5r/1R3p1k/8/4P1P1/8 w - - 0 1', [14, 191, 2812, 43238]],
  ['pos4', 'r3k2r/Pppp1ppp/1b3nbN/nP6/BBP1P3/q4N2/Pp1P2PP/R2Q1RK1 w kq - 0 1', [6, 264, 9467]],
  ['pos5', 'rnbq1k1r/pp1Pbppp/2p5/8/2B5/8/PPP1NnPP/RNBQK2R w KQ - 1 8', [44, 1486, 62379]]
];
for (const [name, fen, expected] of perftCases) {
  const s = C.parseFEN(fen);
  const got = expected.map((_, d) => C.perft(s, d + 1));
  const ok = got.every((n, i) => n === expected[i]);
  if (!ok) failed = true;
  console.log(`perft ${name}: ${got.join(', ')} ${ok ? 'OK' : 'EXPECTED ' + expected.join(', ')}`);
}

for (const rep of ALL.repertoires) {
  console.log(`\n===== ${rep.title} =====`);
  const side = rep.side || 'w', mine = side === 'w' ? 'White' : 'Black', theirs = side === 'w' ? 'Black' : 'White';
  const book = Book.buildBook(C, rep.lines, side);
  for (const e of book.errors) { console.log('ERROR   ' + e); failed = true; }
  for (const w of book.warnings) console.log('WARNING ' + w);

  const famPly = rep.familyPly == null ? 1 : rep.familyPly;
  const famOf = (line) => {
    if (line.fam) return line.fam;
    const f = rep.families.find((fam) => fam.moves.includes(line.sans[famPly]));
    return f ? f.id : 'other';
  };
  for (const line of rep.lines) if (line.fam && !rep.families.some((f) => f.id === line.fam)) { console.log(`ERROR   ${line.title}: unknown family ${line.fam}`); failed = true; }

  const seen = new Set();
  let myDecisions = 0, theirBranches = 0, maxPly = 0;
  const stack = [[book.rootKey, 0]];
  while (stack.length) {
    const [key, ply] = stack.pop();
    if (seen.has(key)) continue;
    seen.add(key);
    const node = book.nodes.get(key);
    maxPly = Math.max(maxPly, ply);
    if (node.turn === side && node.edges.length) myDecisions++;
    if (node.turn !== side) theirBranches += node.edges.length;
    for (const e of node.edges) stack.push([e.to, ply + 1]);
  }

  const perFamily = {};
  for (const line of rep.lines) {
    const id = famOf(line);
    perFamily[id] = perFamily[id] || { lines: 0, mine: new Set() };
    perFamily[id].lines++;
    let s = C.parseFEN(C.START);
    for (const san of line.sans) {
      if (s.turn === side) perFamily[id].mine.add(C.positionKey(s));
      s = C.makeMove(s, C.moveFromSan(s, san));
    }
  }

  console.log(`lines: ${rep.lines.length}  positions: ${book.nodes.size}  reachable: ${seen.size}`);
  console.log(`${mine} positions with a prepared move: ${myDecisions}`);
  console.log(`${theirs} moves covered: ${theirBranches}`);
  console.log(`longest line: ${Math.ceil(maxPly / 2)} moves (${maxPly} plies)`);
  for (const f of rep.families) {
    const p = perFamily[f.id];
    console.log(`  ${f.label.padEnd(10)} ${String(p ? p.lines : 0).padStart(2)} lines, ${String(p ? p.mine.size : 0).padStart(3)} ${mine} moves to know`);
  }

  /* a White repertoire starts with its one first move; a Black one covers exactly the White first
     moves it lists */
  const rootNode = book.nodes.get(book.rootKey);
  const firsts = [].concat(rep.first), got = rootNode.edges.map((e) => e.san);
  const rootOk = side === 'w' ? got.length === 1 && got[0] === firsts[0] : got.length === firsts.length && firsts.every((f) => got.includes(f));
  if (!rootOk) {
    console.log(`ERROR   root moves are ${got.join(', ') || 'none'}; expected ${firsts.join(', ')}`); failed = true;
  }

  for (const line of rep.lines.filter((l) => l.kind === 'transpose' || l.hidden)) {
    let s = C.parseFEN(C.START);
    for (const san of line.sans) s = C.makeMove(s, C.moveFromSan(s, san));
    const node = book.nodes.get(C.positionKey(s));
    const others = node.lines.filter((li) => li !== line.index);
    const continues = node.edges.length > 0 || others.length > 0;
    if (line.kind === 'transpose' && !others.length) failed = true;
    console.log(`${line.kind === 'transpose' ? 'transposition' : 'hidden line  '} ${line.kind !== 'transpose' || others.length ? 'OK  ' : 'FAIL'} ${line.title}` +
      (others.length ? ` -> shared with: ${others.map((i) => rep.lines[i].title).join('; ')}` : continues ? '' : ' (ends here)'));
  }
}

/* Easy checkmates: separate games, so several White moves from one position are allowed;
   every move must be legal and correctly written, and every line must end in checkmate. */
console.log('\n===== Easy checkmates =====');
const mb = Book.buildBook(C, ALL.checkmates.lines);
for (const e of mb.errors.filter((x) => !/second White move/.test(x))) { console.log('ERROR   ' + e); failed = true; }
for (const line of ALL.checkmates.lines) {
  let s = C.parseFEN(C.START);
  for (const san of line.sans) s = C.makeMove(s, C.moveFromSan(s, san));
  const mate = C.inCheck(s) && C.legalMoves(s).length === 0;
  const winnerOk = (line.winner === 'white') === (s.turn === 'b');
  if (!mate || !winnerOk) failed = true;
  console.log(`${mate && winnerOk ? 'OK  ' : 'FAIL'} ${line.title}: ${Math.ceil(line.sans.length / 2)} moves, ${mate ? 'checkmate' : 'NOT checkmate'}, ${winnerOk ? 'winner correct' : 'WRONG winner'}`);
}

console.log(failed ? '\nSTATUS: FAILED' : '\nSTATUS: OK');
process.exit(failed ? 1 : 0);
