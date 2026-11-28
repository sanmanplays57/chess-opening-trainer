/* Checks the chess claims made on the Strategies page (the STRATEGIES list in js/app.js): every
   diagram's moves are legal, and each caption's statement about attackers, defenders, legal
   captures and mates is true in that position.
   Usage: node tools/check-strategies.js */
'use strict';
const path = require('path');
const C = require(path.join(__dirname, '..', 'js', 'engine.js'));
const H = require(path.join(__dirname, '..', 'js', 'search.js'));

const idx = (n) => 'abcdefgh'.indexOf(n[0]) + (+n[1] - 1) * 8;
const name = (i) => 'abcdefgh'[i & 7] + ((i >> 3) + 1);
function play(moves) {
  let s = C.parseFEN(C.START);
  for (const san of moves.split(' ')) {
    const m = C.moveFromSan(s, san);
    if (!m) throw new Error(`illegal move ${san} in "${moves}"`);
    s = C.makeMove(s, m);
  }
  return s;
}
const attackers = (s, sq, color) => H.attackersOf(s.board, idx(sq), color).map(name).sort().join(',');
const legal = (s, san) => !!C.moveFromSan(s, san);
const isMate = (s) => C.inCheck(s) && C.legalMoves(s).length === 0;

let failed = false;
function check(label, ok, detail) {
  if (!ok) failed = true;
  console.log(`${ok ? 'OK  ' : 'FAIL'} ${label}${detail ? ' [' + detail + ']' : ''}`);
}

/* 1. The king can't take a protected piece */
let s = play('e4 e5 Qh5 Nc6 Bc4 Nf6 Qxf7#');
check('Scholar: position is checkmate', isMate(s));
check('Scholar: Kxf7 is illegal', !legal(s, 'Kxf7'));
check('Scholar: bishop on c4 is what guards f7', attackers(s, 'f7', 'w') === 'c4', attackers(s, 'f7', 'w'));
check('Scholar: d5 and e6 are empty', !s.board[idx('d5')] && !s.board[idx('e6')]);

s = play('e4 e5 Nf3 Nc6 Bc4 Nf6 Bxf7+');
check('Bishop alone: Kxf7 is legal', legal(s, 'Kxf7'));
const afterKx = C.makeMove(s, C.moveFromSan(s, 'Kxf7'));
check('Bishop alone: no other White piece looks at f7', attackers(afterKx, 'f7', 'w') === '', attackers(afterKx, 'f7', 'w'));

/* 2. Two attackers beat one defender */
s = play('e4 e5 Qh5 Nc6 Bc4');
check('Two attackers: f7 hit by c4 and h5', attackers(s, 'f7', 'w') === 'c4,h5', attackers(s, 'f7', 'w'));
check('Two attackers: only the king on e8 defends f7', attackers(s, 'f7', 'b') === 'e8', attackers(s, 'f7', 'b'));
check('Two attackers: Qxf7 would be mate now (Black to pass)', (() => {
  const w = Object.assign({}, s, { turn: 'w', ep: -1 });
  const m = C.moveFromSan(w, 'Qxf7#') || C.moveFromSan(w, 'Qxf7');
  return m && isMate(C.makeMove(w, m));
})());
for (const [san, how] of [['g6', 'blocks the queen'], ['Qe7', 'adds a defender'], ['Qf6', 'adds a defender']]) {
  const t = C.makeMove(s, C.moveFromSan(s, san));
  const w = attackers(t, 'f7', 'w'), b = attackers(t, 'f7', 'b');
  const ok = how === 'blocks the queen' ? w === 'c4' : b.split(',').length === 2;
  check(`Two attackers: 3...${san} ${how}`, ok, `white ${w} / black ${b}`);
}
s = play('e4 e5 Qh5 Nc6 Bc4 g6 Qf3');
check('Another path: after 4.Qf3, f7 hit by c4 and f3', attackers(s, 'f7', 'w') === 'c4,f3', attackers(s, 'f7', 'w'));
check('Another path: still only the king defends f7', attackers(s, 'f7', 'b') === 'e8', attackers(s, 'f7', 'b'));
s = play('e4 e5 Nf3 Nc6 Bc4 Bc5 d3 Nf6 Ng5');
check('Knight and bishop: f7 hit by c4 and g5', attackers(s, 'f7', 'w') === 'c4,g5', attackers(s, 'f7', 'w'));
check('Knight and bishop: only the king on e8 defends f7', attackers(s, 'f7', 'b') === 'e8', attackers(s, 'f7', 'b'));
check('Knight and bishop: 5...O-O is legal', legal(s, 'O-O'));
const castled = C.makeMove(s, C.moveFromSan(s, 'O-O'));
check('Knight and bishop: after 5...O-O, f7 defended by f8 and g8', attackers(castled, 'f7', 'b') === 'f8,g8', attackers(castled, 'f7', 'b'));
const knightOnE5 = C.parseFEN('4k3/8/8/4N3/8/8/8/4K3 w - - 0 1');
check('A knight on e5 attacks f7', attackers(knightOnE5, 'f7', 'w') === 'e5', attackers(knightOnE5, 'f7', 'w'));
s = play('e4 e5 Nf3 Nc6 Bc4 Bc5 Ng5');
check('4.Ng5?? after 3...Bc5: Qxg5 is legal', legal(s, 'Qxg5'));
check('4.Ng5?? after 3...Bc5: nothing of White defends g5', attackers(s, 'g5', 'w') === '', attackers(s, 'g5', 'w'));

/* 3. A mate threat beats grabbing material */
s = play('e4 Nc6 Qh5 Nb4 Bc4 Nxc2+ Kd1');
check('Greedy knight: knight on c2 attacks a1', H.attackersOf(s.board, idx('a1'), 'b').map(name).includes('c2'));
check('Greedy knight: f7 attacked twice (c4, h5)', attackers(s, 'f7', 'w') === 'c4,h5', attackers(s, 'f7', 'w'));
check('Greedy knight: king on d1 attacks c2', H.attackersOf(s.board, idx('c2'), 'w').map(name).includes('d1'));
const grab = C.makeMove(s, C.moveFromSan(s, 'Nxa1'));
check('Greedy knight: 4...Nxa1?? 5.Qxf7# is mate', isMate(C.makeMove(grab, C.moveFromSan(grab, 'Qxf7#'))));

/* 4. Punishing the Wayward Queen Attack */
s = play('e4 e5 Qh5 g6 Qxe5+');
check('Wayward: 2...g6?? 3.Qxe5+ is check and hits the h8 rook', C.inCheck(s) && attackers(s, 'h8', 'w').includes('e5'), attackers(s, 'h8', 'w'));
s = play('e4 e5 Qh5 Nc6 Bc4');
check('Wayward: 3...Nf6?? allows 4.Qxf7#', isMate(play('e4 e5 Qh5 Nc6 Bc4 Nf6 Qxf7#')));
s = play('e4 e5 Qh5 Nc6 Bc4 g6');
check('Wayward: after 3...g6 only the c4 bishop hits f7', attackers(s, 'f7', 'w') === 'c4', attackers(s, 'f7', 'w'));
check('Wayward: the g6 pawn attacks the queen on h5', H.attackersOf(s.board, idx('h5'), 'b').map(name).includes('g6'));
check('Wayward: 4...Bg7?? allows 5.Qxf7#', isMate(play('e4 e5 Qh5 Nc6 Bc4 g6 Qf3 Bg7 Qxf7#')));
check('Wayward: 4...Nd4?? allows 5.Qxf7#', isMate(play('e4 e5 Qh5 Nc6 Bc4 g6 Qf3 Nd4 Qxf7#')));
s = play('e4 e5 Qh5 Nc6 Bc4 g6 Qf3 Nf6');
check('Wayward: after 4...Nf6 only the c4 bishop hits f7', attackers(s, 'f7', 'w') === 'c4', attackers(s, 'f7', 'w'));
s = play('e4 e5 Qh5 Nc6 Bc4 g6 Qf3 Nf6 Nc3 Nd4');
const nd4 = ['f3', 'c2'].every((t) => H.attackersOf(s.board, idx(t), 'b').map(name).includes('d4'));
check('Wayward: the knight on d4 hits the queen on f3 and c2', nd4);
s = play('e4 e5 Qh5 c6 Qxe5+ Be7 Qxg7 Bc5 Qxh8 Qg5 Qxh7 Qf4 Qxg8+ Ke7 Qxc8');
check('Greedy queen: f2 hit by the f4 queen and the c5 bishop', attackers(s, 'f2', 'b') === 'c5,f4', attackers(s, 'f2', 'b'));
check('Greedy queen: 8...Qxf2+ 9.Kd1 Qxf1# is mate', isMate(play('e4 e5 Qh5 c6 Qxe5+ Be7 Qxg7 Bc5 Qxh8 Qg5 Qxh7 Qf4 Qxg8+ Ke7 Qxc8 Qxf2+ Kd1 Qxf1#')));

console.log(failed ? 'STATUS: FAILED' : 'STATUS: OK');
process.exit(failed ? 1 : 0);
