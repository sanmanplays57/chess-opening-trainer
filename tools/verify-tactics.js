/* Checks trap claims with a small alpha-beta search (material + mate, quiescence on captures).
   For each position (White to move after Black's mistake) it prints White's best moves with
   scores in pawns, so a trap is only added to the book if the search confirms it wins.
   Usage: node tools/verify-tactics.js */
'use strict';
const path = require('path');
const C = require(path.join(__dirname, '..', 'js', 'engine.js'));

const VAL = { P: 100, N: 300, B: 310, R: 500, Q: 900, K: 0 };
const MATE = 100000;

function evalMat(s) {
  let v = 0;
  for (const p of s.board) if (p) { const u = p.toUpperCase(); v += p === u ? VAL[u] : -VAL[u]; }
  return s.turn === 'w' ? v : -v;
}
const mvv = (m) => (m.captured ? VAL[m.captured] * 10 - VAL[m.piece] : 0) + (m.promo ? 800 : 0);
const order = (ms) => ms.slice().sort((a, b) => mvv(b) - mvv(a));

function qsearch(s, alpha, beta, qd) {
  const inChk = C.inCheck(s), ms = C.legalMoves(s);
  if (!ms.length) return inChk ? -MATE : 0;
  const stand = evalMat(s);
  if (!inChk) {
    if (stand >= beta) return stand;
    if (stand > alpha) alpha = stand;
    if (qd <= 0) return stand;
  } else if (qd <= -3) return stand;
  for (const m of order(inChk ? ms : ms.filter((x) => x.captured || x.promo))) {
    const v = -qsearch(C.makeMove(s, m), -beta, -alpha, qd - 1);
    if (v >= beta) return v;
    if (v > alpha) alpha = v;
  }
  return alpha;
}

function search(s, depth, alpha, beta, ply) {
  const ms = C.legalMoves(s);
  if (!ms.length) return C.inCheck(s) ? -MATE + ply : 0;
  if (depth === 0) return qsearch(s, alpha, beta, 6);
  for (const m of order(ms)) {
    const v = -search(C.makeMove(s, m), depth - 1, -beta, -alpha, ply + 1);
    if (v >= beta) return v;
    if (v > alpha) alpha = v;
  }
  return alpha;
}

function play(line) {
  let s = C.parseFEN(C.START);
  for (const w of line.split(/\s+/)) {
    const san = w.replace(/^\d+\.(\.\.)?/, '');
    if (!san) continue;
    const m = C.moveFromSan(s, san);
    if (!m) throw new Error(`illegal ${san} in: ${line}`);
    s = C.makeMove(s, m);
  }
  return s;
}

function fmt(v) {
  if (v > MATE - 100) return `mate in ${Math.ceil((MATE - v) / 2)}`;
  if (v < -MATE + 100) return `gets mated in ${Math.ceil((MATE + v) / 2)}`;
  return (v / 100).toFixed(1);
}

function rootReport(label, line, depth) {
  const s = play(line);
  const base = evalMat(s);
  const results = C.legalMoves(s).map((m) => {
    const v = -search(C.makeMove(s, m), depth - 1, -MATE - 1, MATE + 1, 1);
    return { san: C.san(s, m), v };
  }).sort((a, b) => b.v - a.v);
  const top = results.slice(0, 3).map((r) => `${r.san} ${fmt(r.v - (Math.abs(r.v) > MATE - 100 ? 0 : base))}`).join(', ');
  const white = s.turn === 'w' ? results[0].v : -results[0].v;
  console.log(`${label}\n  position: ${line}\n  ${s.turn === 'w' ? 'White' : 'Black'} to move; best (gain vs now): ${top}; material after best play, White's view: ${fmt(white)}\n`);
  return results;
}

/* scan: for a position with Black to move, list Black moves after which White wins >= 2 pawns
   (or mates) within the search depth. */
function scan(label, line, depth, threshold) {
  const s = play(line);
  const base = -evalMat(s);
  const hits = [];
  for (const m of C.legalMoves(s)) {
    const s1 = C.makeMove(s, m);
    let best = -MATE - 1, bestSan = '';
    for (const r of order(C.legalMoves(s1))) {
      const v = -search(C.makeMove(s1, r), depth - 1, -MATE - 1, MATE + 1, 1);
      if (v > best) { best = v; bestSan = C.san(s1, r); }
    }
    const gain = Math.abs(best) > MATE - 100 ? best : best - base;
    if (gain >= threshold) hits.push(`${C.san(s, m)} -> ${bestSan} (${fmt(gain)})`);
  }
  console.log(`SCAN ${label}\n  ${line}\n  ${hits.length ? hits.join('\n  ') : '(nothing)'}\n`);
}

/* audit: after every prepared White move in a book, can Black win material by force?
   Flags positions where best play leaves White at least ~a pawn worse than before the move. */
if (process.argv[2] === 'audit') {
  const Book = require(path.join(__dirname, '..', 'js', 'book.js'));
  const ALL = require(path.join(__dirname, '..', 'js', 'repertoire.js'));
  const d = +(process.argv[3] || 3);
  const only = process.argv[4];
  for (const rep of ALL.repertoires) {
    if (only && rep.id !== only) continue;
    /* the repertoire's own side: White for the White books, Black for the Black ones; every
       prepared move is checked, alternatives included */
    const side = rep.side || 'w', mine = side === 'w' ? 'White' : 'Black', theirs = side === 'w' ? 'Black' : 'White';
    const book = Book.buildBook(C, rep.lines, side);
    let checked = 0, flagged = 0;
    for (const node of book.nodes.values()) {
      if (node.turn !== side || !node.edges.length) continue;
      const s0 = C.parseFEN(node.fen);
      for (const e of node.edges) {
        const s1 = C.makeMove(s0, C.moveFromSan(s0, e.san));
        if (!C.legalMoves(s1).length) continue;
        checked++;
        const before = evalMat(s0);
        let best = -MATE - 1, bestSan = '';
        for (const r of order(C.legalMoves(s1))) {
          const v = -search(C.makeMove(s1, r), d - 1, -MATE - 1, MATE + 1, 1);
          if (v > best) { best = v; bestSan = C.san(s1, r); }
        }
        const afterMine = -best;
        if (afterMine <= before - 90) {
          flagged++;
          const lineTitle = rep.lines[node.lines[0]] ? rep.lines[node.lines[0]].title : '?';
          console.log(`FLAG ${rep.id} [${lineTitle}] ${node.fen}\n     ${mine} plays ${e.san}; ${theirs} answers ${bestSan}; material ${fmt(before)} -> ${fmt(afterMine)}`);
        }
      }
    }
    console.log(`${rep.id}: checked ${checked} prepared moves, flagged ${flagged}`);
  }
  process.exit(0);
}

if (process.argv[2] === 'scan') {
  const d = +(process.argv[3] || 3);
  const positions = [
    ['London after 2.Bf4', '1.d4 d5 2.Bf4'],
    ['London after 3.e3', '1.d4 d5 2.Bf4 Nf6 3.e3'],
    ['London after 4.Nf3', '1.d4 d5 2.Bf4 Nf6 3.e3 e6 4.Nf3'],
    ['London after 5.c3', '1.d4 d5 2.Bf4 Nf6 3.e3 e6 4.Nf3 c5 5.c3'],
    ['London after 6.Nbd2', '1.d4 d5 2.Bf4 Nf6 3.e3 e6 4.Nf3 c5 5.c3 Nc6 6.Nbd2'],
    ['London after 7.Bg3', '1.d4 d5 2.Bf4 Nf6 3.e3 e6 4.Nf3 c5 5.c3 Nc6 6.Nbd2 Bd6 7.Bg3'],
    ['London after 8.Bd3', '1.d4 d5 2.Bf4 Nf6 3.e3 e6 4.Nf3 c5 5.c3 Nc6 6.Nbd2 Bd6 7.Bg3 O-O 8.Bd3'],
    ['London 2...c5 3.e3', '1.d4 d5 2.Bf4 c5 3.e3'],
    ['London 2...Bf5 4.c4', '1.d4 d5 2.Bf4 Bf5 3.e3 e6 4.c4'],
    ['KID after 2.Bf4', '1.d4 Nf6 2.Bf4'],
    ['KID after 3.e3', '1.d4 Nf6 2.Bf4 g6 3.e3'],
    ['KID after 5.Be2', '1.d4 Nf6 2.Bf4 g6 3.e3 Bg7 4.Nf3 O-O 5.Be2'],
    ['2...c5 3.c3 cxd4 4.cxd4 Qb6 5.Qb3', '1.d4 Nf6 2.Bf4 c5 3.c3 cxd4 4.cxd4 Qb6 5.Qb3'],
    ['Dutch after 2.Bf4', '1.d4 f5 2.Bf4'],
    ['Dutch after 3.e3', '1.d4 f5 2.Bf4 Nf6 3.e3'],
    ['Old Benoni after 2.d5', '1.d4 c5 2.d5'],
    ['Horwitz after 2.Bf4', '1.d4 e6 2.Bf4'],
    ['Englund after 4.Nc3', '1.d4 e5 2.dxe5 Nc6 3.Nf3 Qe7 4.Nc3'],
    ['...e5 gambit after 5.e3', '1.d4 Nf6 2.Bf4 e5 3.dxe5 Ng4 4.Nf3 Nc6 5.e3']
  ];
  const e4positions = [
    ['e4 after 1.e4', '1.e4'],
    ['e4 after 2.Nf3', '1.e4 e5 2.Nf3'],
    ['e4 after 3.Bc4', '1.e4 e5 2.Nf3 Nc6 3.Bc4'],
    ['e4 after 4.c3', '1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5 4.c3'],
    ['e4 after 5.d3', '1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5 4.c3 Nf6 5.d3'],
    ['e4 after 4.d3 (Two Knights)', '1.e4 e5 2.Nf3 Nc6 3.Bc4 Nf6 4.d3'],
    ['e4 after 2.Qh5', '1.e4 e5 2.Qh5'],
    ['e4 after 3.Bc4 (Qh5 line)', '1.e4 e5 2.Qh5 Nc6 3.Bc4'],
    ['e4 after 4.Qf3 (Qh5 line)', '1.e4 e5 2.Qh5 Nc6 3.Bc4 g6 4.Qf3'],
    ['Na6 after 2.Qh5', '1.e4 Na6 2.Qh5'],
    ['Na6 after 3.Qe5', '1.e4 Na6 2.Qh5 g6 3.Qe5'],
    ['Na6 after 3.Qf3', '1.e4 Na6 2.Qh5 g6 3.Qf3'],
    ['Na6 after 3.Qf3 Nf6 4.Bc4?', '1.e4 Na6 2.Qh5 g6 3.Qf3 Nf6 4.Bc4'],
    ['Na6 after 3.Qe5 Nf6', '1.e4 Na6 2.Qh5 g6 3.Qe5 Nf6'],
    ['Na6 after 3.Qe5 f6', '1.e4 Na6 2.Qh5 g6 3.Qe5 f6'],
    ['Na6x g5 after 3.Bc4', '1.e4 e5 2.Qh5 g5 3.Bc4'],
    ['Na6x g5 after 3.Nf3', '1.e4 e5 2.Qh5 g5 3.Nf3'],
    ['Na6y Nc6 g6 after 3.Qf3', '1.e4 Nc6 2.Qh5 g6 3.Qf3'],
    ['Na6y Nc6 g6 after 3.Qd1', '1.e4 Nc6 2.Qh5 g6 3.Qd1']
  ];
  const only = process.argv[4];
  const list = only === 'e4' ? e4positions : only && only.startsWith('Na6') ? e4positions.filter(([label]) => label.startsWith(only)) : positions.filter(([label]) => !only || label.startsWith(only));
  const thr = +(process.argv[5] || 200);
  for (const [label, line] of list) scan(label, line, d, thr);
  process.exit(0);
}

const depth = +(process.argv[2] || 4);
const cases = [
  ['A  Dutch 2...g5? 3.Bxg5 h6??', '1.d4 f5 2.Bf4 g5 3.Bxg5 h6'],
  ['A2 Dutch 2...g5? (is Bxg5 just a free pawn?)', '1.d4 f5 2.Bf4 g5'],
  ['B  ...e5 gambit, 5...Ngxe5??', '1.d4 Nf6 2.Bf4 e5 3.dxe5 Ng4 4.Nf3 Nc6 5.e3 Ngxe5'],
  ['B2 ...e5 gambit, position before Black\'s 5th (Black to move)', '1.d4 Nf6 2.Bf4 e5 3.dxe5 Ng4 4.Nf3 Nc6 5.e3'],
  ['C  ...Bg4 trap, 6...e6? (White to move)', '1.d4 d5 2.Bf4 Nf6 3.e3 Bg4 4.f3 Bh5 5.g4 Bg6 6.h4 e6'],
  ['C2 ...Bg4 trap after 7.h5 (Black to move)', '1.d4 d5 2.Bf4 Nf6 3.e3 Bg4 4.f3 Bh5 5.g4 Bg6 6.h4 e6 7.h5'],
  ['C3 ...Bg4 line, 6...h6 7.h5 Bh7 (White to move: is White OK?)', '1.d4 d5 2.Bf4 Nf6 3.e3 Bg4 4.f3 Bh5 5.g4 Bg6 6.h4 h6 7.h5 Bh7'],
  ['C4 ...Bg4 line, 6...h5 7.g5 Nfd7 (White to move)', '1.d4 d5 2.Bf4 Nf6 3.e3 Bg4 4.f3 Bh5 5.g4 Bg6 6.h4 h5 7.g5 Nfd7'],
  ['E  ...Bf5 line, 4...Nc6? 5.Qb3 (Black to move)', '1.d4 d5 2.Bf4 Bf5 3.e3 e6 4.c4 Nc6 5.Qb3'],
  ['F  Englund 4...Qb4 (White to move)', '1.d4 e5 2.dxe5 Nc6 3.Nf3 Qe7 4.Nc3 Qb4'],
  ['G1 book check: 5.Qb3 Qxd4 (White to move)', '1.d4 Nf6 2.Bf4 c5 3.c3 cxd4 4.cxd4 Qb6 5.Qb3 Qxd4'],
  ['G2 7...Qb6? 8.Bxd6 Qxb2 (White to move)', '1.d4 d5 2.Bf4 Nf6 3.e3 e6 4.Nf3 c5 5.c3 Nc6 6.Nbd2 Bd6 7.Bg3 Qb6 8.Bxd6 Qxb2'],
  ['G3 ...e5 gambit, 5...Qe7 (White to move)', '1.d4 Nf6 2.Bf4 e5 3.dxe5 Ng4 4.Nf3 Nc6 5.e3 Qe7'],
  ['G4 7...e5? fork, after 10.Bxe5 (Black to move)', '1.d4 d5 2.Bf4 Nf6 3.e3 e6 4.Nf3 c5 5.c3 Nc6 6.Nbd2 Bd6 7.Bg3 e5 8.dxe5 Nxe5 9.Nxe5 Bxe5 10.Bxe5'],
  ['G5 7...e5? (White to move)', '1.d4 d5 2.Bf4 Nf6 3.e3 e6 4.Nf3 c5 5.c3 Nc6 6.Nbd2 Bd6 7.Bg3 e5'],
  ['G6 8...Qb6? (White to move)', '1.d4 d5 2.Bf4 Nf6 3.e3 e6 4.Nf3 c5 5.c3 Nc6 6.Nbd2 Bd6 7.Bg3 O-O 8.Bd3 Qb6'],
  ['G7 8...Nd7? (White to move)', '1.d4 d5 2.Bf4 Nf6 3.e3 e6 4.Nf3 c5 5.c3 Nc6 6.Nbd2 Bd6 7.Bg3 O-O 8.Bd3 Nd7'],
  ['R1 fix candidate 5.Nc3 (Black to move)', '1.d4 Nf6 2.Bf4 c5 3.c3 cxd4 4.cxd4 Qb6 5.Nc3'],
  ['R2 fix candidate 5.Qd2 (Black to move)', '1.d4 Nf6 2.Bf4 c5 3.c3 cxd4 4.cxd4 Qb6 5.Qd2'],
  ['R3 fix candidate 5.Qc1 (Black to move)', '1.d4 Nf6 2.Bf4 c5 3.c3 cxd4 4.cxd4 Qb6 5.Qc1'],
  ['R4 5.Nc3 Qxd4 (White to move)', '1.d4 Nf6 2.Bf4 c5 3.c3 cxd4 4.cxd4 Qb6 5.Nc3 Qxd4'],
  ['R5 5.Nc3 Qxb2 (White to move)', '1.d4 Nf6 2.Bf4 c5 3.c3 cxd4 4.cxd4 Qb6 5.Nc3 Qxb2'],
  ['R6 alternative 3.e3 (Black to move)', '1.d4 Nf6 2.Bf4 c5 3.e3'],
  ['R7 3.e3 Qb6 4.Qc1 (Black to move)', '1.d4 Nf6 2.Bf4 c5 3.e3 Qb6 4.Qc1'],
  ['R8 3.e3 cxd4 4.exd4 (Black to move)', '1.d4 Nf6 2.Bf4 c5 3.e3 cxd4 4.exd4'],
  ['R9 Damiano after 3...fxe5 (White to move, deeper)', '1.e4 e5 2.Nf3 f6 3.Nxe5 fxe5'],
  ['T1 book trap 3...Nh5??', '1.d4 d5 2.Bf4 Nf6 3.e3 Nh5'],
  ['T2 book trap 5...Qc7??', '1.d4 d5 2.Bf4 Nf6 3.e3 e6 4.Nf3 c5 5.c3 Qc7'],
  ['T3 book trap 7...Qb6?', '1.d4 d5 2.Bf4 Nf6 3.e3 e6 4.Nf3 c5 5.c3 Nc6 6.Nbd2 Bd6 7.Bg3 Qb6'],
  ['T4 book trap 7...Nd7?', '1.d4 d5 2.Bf4 Nf6 3.e3 e6 4.Nf3 c5 5.c3 Nc6 6.Nbd2 Bd6 7.Bg3 Nd7'],
  ['T5 book trap 7...e5?', '1.d4 d5 2.Bf4 Nf6 3.e3 e6 4.Nf3 c5 5.c3 Nc6 6.Nbd2 Bd6 7.Bg3 e5'],
  ['T6 book trap KID 3...Ng4??', '1.d4 Nf6 2.Bf4 g6 3.e3 Ng4'],
  ['T7 book trap Dutch 3...Nh5??', '1.d4 f5 2.Bf4 Nf6 3.e3 Nh5'],
  ['T8 book trap ...e5 gambit 5...Ngxe5??', '1.d4 Nf6 2.Bf4 e5 3.dxe5 Ng4 4.Nf3 Nc6 5.e3 Ngxe5'],
  ['T9 book fix 5.Qd2 (Black to move)', '1.d4 Nf6 2.Bf4 c5 3.c3 cxd4 4.cxd4 Qb6 5.Qd2'],
  ['S1 early 3...Qb6, White to choose', '1.d4 d5 2.Bf4 c5 3.e3 Qb6'],
  ['S1a 4.Nf3? (Black to move)', '1.d4 d5 2.Bf4 c5 3.e3 Qb6 4.Nf3'],
  ['S1b 4.c3? (Black to move)', '1.d4 d5 2.Bf4 c5 3.e3 Qb6 4.c3'],
  ['S1c 4.Nd2? (Black to move)', '1.d4 d5 2.Bf4 c5 3.e3 Qb6 4.Nd2'],
  ['S1d 4.Qc1 (Black to move)', '1.d4 d5 2.Bf4 c5 3.e3 Qb6 4.Qc1'],
  ['S1e 4.Nc3 Qxb2 (White to move)', '1.d4 d5 2.Bf4 c5 3.e3 Qb6 4.Nc3 Qxb2'],
  ['S1f 4.Nc3 Qxb2 5.Nb5 (Black to move)', '1.d4 d5 2.Bf4 c5 3.e3 Qb6 4.Nc3 Qxb2 5.Nb5'],
  ['S1g 4.Nc3 c4 (White to move)', '1.d4 d5 2.Bf4 c5 3.e3 Qb6 4.Nc3 c4'],
  ['S1h 4.Nc3 Nc6 (White to move)', '1.d4 d5 2.Bf4 c5 3.e3 Qb6 4.Nc3 Nc6'],
  ['S1i 4.b3 (Black to move)', '1.d4 d5 2.Bf4 c5 3.e3 Qb6 4.b3'],
  ['S2 after 6.Qc2 Bf5, White to choose', '1.d4 d5 2.Bf4 c5 3.e3 Nc6 4.c3 Qb6 5.Qb3 c4 6.Qc2 Bf5'],
  ['S2a 7.Qc1 (Black to move)', '1.d4 d5 2.Bf4 c5 3.e3 Nc6 4.c3 Qb6 5.Qb3 c4 6.Qc2 Bf5 7.Qc1'],
  ['S2b 6.Qc2 Nf6 7.Bd3?? (Black to move)', '1.d4 d5 2.Bf4 c5 3.e3 Nc6 4.c3 Qb6 5.Qb3 c4 6.Qc2 Nf6 7.Bd3'],
  ['S3 4...Nh5 5.Bg5 (Black to move)', '1.d4 d5 2.Bf4 Nf6 3.e3 e6 4.Nf3 Nh5 5.Bg5'],
  ['S4 2...c5 3.e3 Nc6 4.Nf3 Qb6, White to choose', '1.d4 d5 2.Bf4 c5 3.e3 Nc6 4.Nf3 Qb6'],
  ['S4a ... 5.Bd3? (Black to move)', '1.d4 d5 2.Bf4 c5 3.e3 Nc6 4.Nf3 Qb6 5.Bd3'],
  ['S4b ... 5.Nbd2? (Black to move)', '1.d4 d5 2.Bf4 c5 3.e3 Nc6 4.Nf3 Qb6 5.Nbd2'],
  ['V1 4.Nc3 e6, White to choose', '1.d4 d5 2.Bf4 c5 3.e3 Qb6 4.Nc3 e6'],
  ['V1a 4.Nc3 e6 5.Rb1 (Black to move)', '1.d4 d5 2.Bf4 c5 3.e3 Qb6 4.Nc3 e6 5.Rb1'],
  ['V1b 4.Nc3 e6 5.Nb5 (Black to move)', '1.d4 d5 2.Bf4 c5 3.e3 Qb6 4.Nc3 e6 5.Nb5'],
  ['V1c 4.Nc3 e6 5.Nf3 (Black to move)', '1.d4 d5 2.Bf4 c5 3.e3 Qb6 4.Nc3 e6 5.Nf3'],
  ['V2 6.Qc2 Nf6 7.Nd2 (Black to move)', '1.d4 d5 2.Bf4 c5 3.e3 Nc6 4.c3 Qb6 5.Qb3 c4 6.Qc2 Nf6 7.Nd2'],
  ['V3 6.Qc2 Nf6 7.Be2 (Black to move)', '1.d4 d5 2.Bf4 c5 3.e3 Nc6 4.c3 Qb6 5.Qb3 c4 6.Qc2 Nf6 7.Be2'],
  ['V4 4.Nc3 Qxb2 5.Nxd5 (Black to move)', '1.d4 d5 2.Bf4 c5 3.e3 Qb6 4.Nc3 Qxb2 5.Nxd5'],
  ['V5 Nh5 line after 7.Bd3 (Black to move)', '1.d4 d5 2.Bf4 Nf6 3.e3 e6 4.Nf3 Nh5 5.Bg5 Be7 6.Bxe7 Qxe7 7.Bd3'],
  ['V6 Nh5 line after 7.c3 (Black to move)', '1.d4 d5 2.Bf4 Nf6 3.e3 e6 4.Nf3 Nh5 5.Bg5 Be7 6.Bxe7 Qxe7 7.c3'],
  ['V7 Nh5 line after 7.Nbd2 (Black to move)', '1.d4 d5 2.Bf4 Nf6 3.e3 e6 4.Nf3 Nh5 5.Bg5 Be7 6.Bxe7 Qxe7 7.Nbd2'],
  ['V8 Nh5 line after 5.Bg5 f6 6.Bh4 (Black to move)', '1.d4 d5 2.Bf4 Nf6 3.e3 e6 4.Nf3 Nh5 5.Bg5 f6 6.Bh4'],
  ['Q0 2...Qf6, White to choose', '1.d4 e6 2.Bf4 Qf6'],
  ['Q1 3.e3 (Black to move)', '1.d4 e6 2.Bf4 Qf6 3.e3'],
  ['Q2 3.e3 e5 (White to move)', '1.d4 e6 2.Bf4 Qf6 3.e3 e5'],
  ['Q3 3.Nf3 e5 (White to move)', '1.d4 e6 2.Bf4 Qf6 3.Nf3 e5'],
  ['Q4 3.Nc3 e5 (White to move)', '1.d4 e6 2.Bf4 Qf6 3.Nc3 e5'],
  ['Q5 3.c3 e5 (White to move)', '1.d4 e6 2.Bf4 Qf6 3.c3 e5'],
  ['Q6 3.Nd2 e5 (White to move)', '1.d4 e6 2.Bf4 Qf6 3.Nd2 e5'],
  ['Q7 3.e3 g5 (White to move)', '1.d4 e6 2.Bf4 Qf6 3.e3 g5'],
  ['Q8 3.e3 d5 4.Nf3 (Black to move)', '1.d4 e6 2.Bf4 Qf6 3.e3 d5 4.Nf3'],
  ['Q9 3.e3 Bb4+ 4.c3 (Black to move)', '1.d4 e6 2.Bf4 Qf6 3.e3 Bb4+ 4.c3'],
  ['QA 3.e3 e5 4.Nf3?? (Black to move)', '1.d4 e6 2.Bf4 Qf6 3.e3 e5 4.Nf3'],
  ['QB 3.e3 Bd6 (White to move)', '1.d4 e6 2.Bf4 Qf6 3.e3 Bd6'],
  ['QC 3.Bxc7 (Black to move, deeper)', '1.d4 e6 2.Bf4 Qf6 3.Bxc7'],
  ['QD 3.e3 g5 4.Be5 (Black to move)', '1.d4 e6 2.Bf4 Qf6 3.e3 g5 4.Be5'],
  ['W1 2.Qh5 g6 (White to move)', '1.e4 e5 2.Qh5 g6'],
  ['W2 2.Qh5 Nf6 (White to move)', '1.e4 e5 2.Qh5 Nf6'],
  ['W3 2.Qh5 Bc5 (White to move)', '1.e4 e5 2.Qh5 Bc5'],
  ['W4 2.Qh5 Qe7 (White to move)', '1.e4 e5 2.Qh5 Qe7'],
  ['W5 2.Qh5 Qf6 (White to move)', '1.e4 e5 2.Qh5 Qf6'],
  ['W6 2.Qh5 d6 (White to move)', '1.e4 e5 2.Qh5 d6'],
  ['W7 ...Nc6 3.Bc4 g6 4.Qf3 Nf6 (White to move)', '1.e4 e5 2.Qh5 Nc6 3.Bc4 g6 4.Qf3 Nf6'],
  ['W8 ...4.Qf3 Qe7 (White to move)', '1.e4 e5 2.Qh5 Nc6 3.Bc4 g6 4.Qf3 Qe7'],
  ['W9 ...4.Qf3 Qf6 (White to move)', '1.e4 e5 2.Qh5 Nc6 3.Bc4 g6 4.Qf3 Qf6'],
  ['WA ...Nc6 3.Bc4 Qe7 (White to move)', '1.e4 e5 2.Qh5 Nc6 3.Bc4 Qe7'],
  ['WB ...Nc6 3.Bc4 Qf6 (White to move)', '1.e4 e5 2.Qh5 Nc6 3.Bc4 Qf6'],
  ['WC ...Nc6 3.Bc4 Nh6 (White to move)', '1.e4 e5 2.Qh5 Nc6 3.Bc4 Nh6'],
  ['WD ...Nc6 3.Bc4 d5 (White to move)', '1.e4 e5 2.Qh5 Nc6 3.Bc4 d5'],
  ['WE 2.Qh5 d6 3.Bc4 g6 (White to move)', '1.e4 e5 2.Qh5 d6 3.Bc4 g6'],
  ['WF ...4.Qf3 Nf6 5.Ne2 (Black to move)', '1.e4 e5 2.Qh5 Nc6 3.Bc4 g6 4.Qf3 Nf6 5.Ne2'],
  ['WH ...4.Qf3 f5 (White to move)', '1.e4 e5 2.Qh5 Nc6 3.Bc4 g6 4.Qf3 f5'],
  ['WI ...4.Qf3 Qe7 5.Ne2 (Black to move)', '1.e4 e5 2.Qh5 Nc6 3.Bc4 g6 4.Qf3 Qe7 5.Ne2'],
  ['WJ ...4.Qf3 Qf6 5.Ne2 (Black to move)', '1.e4 e5 2.Qh5 Nc6 3.Bc4 g6 4.Qf3 Qf6 5.Ne2'],
  ['WK ...3.Bc4 Nh6 4.d3 (Black to move)', '1.e4 e5 2.Qh5 Nc6 3.Bc4 Nh6 4.d3'],
  ['WL 2.Qh5 Qe7 3.Nc3 (Black to move)', '1.e4 e5 2.Qh5 Qe7 3.Nc3'],
  ['WM 2.Qh5 Qf6 3.Nc3 (Black to move)', '1.e4 e5 2.Qh5 Qf6 3.Nc3'],
  ['WN ...3.Bc4 Qe7 4.Nc3 (Black to move)', '1.e4 e5 2.Qh5 Nc6 3.Bc4 Qe7 4.Nc3'],
  ['WO ...3.Bc4 Qf6 4.Nc3 (Black to move)', '1.e4 e5 2.Qh5 Nc6 3.Bc4 Qf6 4.Nc3'],
  ['WP 2.Qh5 d6 3.Bc4 g6 4.Qf3 (Black to move)', '1.e4 e5 2.Qh5 d6 3.Bc4 g6 4.Qf3'],
  ['WQ 2.Qh5 d6 3.Bc4 (Black to move)', '1.e4 e5 2.Qh5 d6 3.Bc4'],
  ['Xa 1...f5', '1.e4 f5'],
  ['Xb 1...b5', '1.e4 b5'],
  ['Xc 2...Qh4', '1.e4 e5 2.Nf3 Qh4'],
  ['Xd 2...Bc5', '1.e4 e5 2.Nf3 Bc5'],
  ['Xe 2...h6', '1.e4 e5 2.Nf3 h6'],
  ['Xf 3...b5', '1.e4 e5 2.Nf3 Nc6 3.Bc4 b5'],
  ['Xg 3...d5', '1.e4 e5 2.Nf3 Nc6 3.Bc4 d5'],
  ['Xh 3...f5', '1.e4 e5 2.Nf3 Nc6 3.Bc4 f5'],
  ['Xi 4...Nd4', '1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5 4.c3 Nd4'],
  ['Xj 4...b5', '1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5 4.c3 b5'],
  ['Xk 5...Nxe4', '1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5 4.c3 Nf6 5.d3 Nxe4'],
  ['Xl 4.d3 Nxe4', '1.e4 e5 2.Nf3 Nc6 3.Bc4 Nf6 4.d3 Nxe4'],
  ['Xm 4.d3 b5', '1.e4 e5 2.Nf3 Nc6 3.Bc4 Nf6 4.d3 b5'],
  ['Xn 2.Qh5 Nc6 3.Bc4 d5', '1.e4 e5 2.Qh5 Nc6 3.Bc4 d5'],
  ['Xo 2.Qh5 Nf6', '1.e4 e5 2.Qh5 Nf6'],
  ['Xp 2.Qh5 g6 3.Qxe5+ Qe7 (White to move)', '1.e4 e5 2.Qh5 g6 3.Qxe5+ Qe7'],
  ['Ya 1...a5', '1.e4 a5'], ['Yb 1...f6', '1.e4 f6'], ['Yc 1...g5', '1.e4 g5'], ['Yd 1...h5', '1.e4 h5'],
  ['Ye 1...h6', '1.e4 h6'], ['Yf 1...Na6', '1.e4 Na6'], ['Yg 1...Nh6', '1.e4 Nh6'],
  ['Yh 1...Na6 2.d4 (Black to move)', '1.e4 Na6 2.d4'], ['Yi 1...g5 2.d4 (Black to move)', '1.e4 g5 2.d4'],
  ['Yj 1...f6 2.d4 (Black to move)', '1.e4 f6 2.d4'], ['Yk 1...Na6 2.Qh5 (Black to move)', '1.e4 Na6 2.Qh5'],
  ['Za 1...Na6 2.Qh5 g6 (White to move)', '1.e4 Na6 2.Qh5 g6'],
  ['Zb ... 3.Qe5 Nf6 (White to move)', '1.e4 Na6 2.Qh5 g6 3.Qe5 Nf6'],
  ['Zc ... 3.Qe5 f6 (White to move)', '1.e4 Na6 2.Qh5 g6 3.Qe5 f6'],
  ['Zd ... 3.Qf3 Nf6 (White to move)', '1.e4 Na6 2.Qh5 g6 3.Qf3 Nf6'],
  ['Ze 1...Na6 2.Qh5 Nf6 (White to move)', '1.e4 Na6 2.Qh5 Nf6'],
  ['Zf 1...Na6 2.Qh5 Nb4 (White to move)', '1.e4 Na6 2.Qh5 Nb4'],
  ['Zg 1...Na6 2.Qh5 e6 (White to move)', '1.e4 Na6 2.Qh5 e6'],
  ['Zh 1...Na6 2.Qh5 d5 (White to move)', '1.e4 Na6 2.Qh5 d5'],
  ['Zi ... 3.Qe5 Nf6 4.d4 (Black to move)', '1.e4 Na6 2.Qh5 g6 3.Qe5 Nf6 4.d4'],
  ['G0 2.Qh5 g5 (White to move)', '1.e4 e5 2.Qh5 g5'],
  ['G1 ... 3.Qxg5?? (Black to move)', '1.e4 e5 2.Qh5 g5 3.Qxg5'],
  ['G2 ... 3.Qxe5+ Qe7 (White to move)', '1.e4 e5 2.Qh5 g5 3.Qxe5+ Qe7'],
  ['G3 ... 3.Qxe5+ Be7 (White to move)', '1.e4 e5 2.Qh5 g5 3.Qxe5+ Be7'],
  ['G4 ... 3.Qxe5+ Ne7 (White to move)', '1.e4 e5 2.Qh5 g5 3.Qxe5+ Ne7'],
  ['G5 ... 3.Qxe5+ Qe7 4.Qxh8 (Black to move)', '1.e4 e5 2.Qh5 g5 3.Qxe5+ Qe7 4.Qxh8'],
  ['G6 ... 3.Nf3 (Black to move)', '1.e4 e5 2.Qh5 g5 3.Nf3'],
  ['G7 ... 3.d4 (Black to move)', '1.e4 e5 2.Qh5 g5 3.d4'],
  ['GA 3.Bc4 (Black to move)', '1.e4 e5 2.Qh5 g5 3.Bc4'],
  ['GB 3.Bc4 Qe7 (White to move)', '1.e4 e5 2.Qh5 g5 3.Bc4 Qe7'],
  ['GC 3.Bc4 Qf6 (White to move)', '1.e4 e5 2.Qh5 g5 3.Bc4 Qf6'],
  ['GD 3.Bc4 Nh6 (White to move)', '1.e4 e5 2.Qh5 g5 3.Bc4 Nh6'],
  ['GE 3.Bc4 Qe7 4.Qxg5 (Black to move)', '1.e4 e5 2.Qh5 g5 3.Bc4 Qe7 4.Qxg5'],
  ['H0 1...Nc6 2.Qh5 g6 (White to move)', '1.e4 Nc6 2.Qh5 g6'],
  ['H3 1...Nc6 2.Qh5 Nf6 (White to move)', '1.e4 Nc6 2.Qh5 Nf6'],
  ['H4 1...Nc6 2.Qh5 Nd4 (White to move)', '1.e4 Nc6 2.Qh5 Nd4'],
  ['H5 1...Nc6 2.Qh5 Nb4 (White to move)', '1.e4 Nc6 2.Qh5 Nb4'],
  ['H6 1...Nc6 2.Qh5 g6 3.Qf3 (Black to move)', '1.e4 Nc6 2.Qh5 g6 3.Qf3'],
  ['H7 1...Nc6 2.Qh5 g6 3.Qd1 (Black to move)', '1.e4 Nc6 2.Qh5 g6 3.Qd1'],
  ['H8 1...Nc6 2.Qh5 g6 3.Qe2 (Black to move)', '1.e4 Nc6 2.Qh5 g6 3.Qe2'],
  ['H9 1...Nc6 2.Qh5 g6 3.Qe5?? (Black to move)', '1.e4 Nc6 2.Qh5 g6 3.Qe5'],
  ['HA ...3.Qf3 Nd4 (White to move)', '1.e4 Nc6 2.Qh5 g6 3.Qf3 Nd4'],
  ['HB ...3.Qf3 Ne5 (White to move)', '1.e4 Nc6 2.Qh5 g6 3.Qf3 Ne5'],
  ['HC ...3.Qf3 Nf6 (White to move)', '1.e4 Nc6 2.Qh5 g6 3.Qf3 Nf6'],
  ['HD 1...Nc6 2.Qh5 Nd4 3.Bd3 (Black to move)', '1.e4 Nc6 2.Qh5 Nd4 3.Bd3'],
  ['HE 1...Nc6 2.Qh5 Nf6 3.Qf3 (Black to move)', '1.e4 Nc6 2.Qh5 Nf6 3.Qf3'],
  ['HF 2...g5 3.Nf3 Nc6 4.Nxg5 (Black to move)', '1.e4 e5 2.Qh5 g5 3.Nf3 Nc6 4.Nxg5'],
  ['HG 2...g5 3.Nf3 Qe7 4.Nxg5 (Black to move)', '1.e4 e5 2.Qh5 g5 3.Nf3 Qe7 4.Nxg5'],
  ['HH 2...g5 3.Nf3 Qf6 4.Nxg5 (Black to move)', '1.e4 e5 2.Qh5 g5 3.Nf3 Qf6 4.Nxg5'],
  ['HI 2...g5 3.Nf3 g4 4.Qxe5+ (Black to move)', '1.e4 e5 2.Qh5 g5 3.Nf3 g4 4.Qxe5+'],
  ['HJ 2.Bc4 Nf6 3.Qf3 (Black to move)', '1.e4 e5 2.Bc4 Nf6 3.Qf3'],
  ['K1 ...4.Nf3 g6 (White to move)', '1.e4 e5 2.Qh5 Qf6 3.Nc3 Bc5 4.Nf3 g6'],
  ['K2 ...5.Qxe5+ Qxe5 (White to move)', '1.e4 e5 2.Qh5 Qf6 3.Nc3 Bc5 4.Nf3 g6 5.Qxe5+ Qxe5'],
  ['K3 ...6.Nxe5 (Black to move)', '1.e4 e5 2.Qh5 Qf6 3.Nc3 Bc5 4.Nf3 g6 5.Qxe5+ Qxe5 6.Nxe5'],
  ['K4 ...6.Nxe5 Bd4 (White to move)', '1.e4 e5 2.Qh5 Qf6 3.Nc3 Bc5 4.Nf3 g6 5.Qxe5+ Qxe5 6.Nxe5 Bd4']
];
const only = process.argv[3];
for (const [label, line] of cases) if (!only || label.startsWith(only)) rootReport(label, line, depth);
