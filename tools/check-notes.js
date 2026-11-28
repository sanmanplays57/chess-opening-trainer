/* Checks js/opening-notes.js against the books:
   1. every named opening on the Openings page has a note (sum + about), and every note belongs to one
   2. every [[link]] and punishGo opens something that exists (named opening, line, strategy, checkmate)
   3. the chess claims the notes make beyond the book's own move notes are true on the board
   Usage: node tools/check-notes.js */
'use strict';
const fs = require('fs');
const path = require('path');
const JS = path.join(__dirname, '..', 'js');
const C = require(path.join(JS, 'engine.js'));
const H = require(path.join(JS, 'search.js'));
const Book = require(path.join(JS, 'book.js'));
const ALL = require(path.join(JS, 'repertoire.js'));
const NOTES = require(path.join(JS, 'opening-notes.js'));
const PLACES = require(path.join(JS, 'places.js'));

/* Wikipedia titles confirmed to exist (canonical titles, checked online on 2026-11-26 with the
   REST summary API). A new title must be checked the same way and added here. */
const WIKI_OK = new Set(['Open_Game', 'Italian_Game', 'Giuoco_Piano', 'Two_Knights_Defense', 'Legal_Trap', 'Blackburne_Shilling_Gambit',
  'Philidor_Defence', "Petrov's_Defence", 'Damiano_Defence', 'Danvers_Opening', "Scholar's_mate", 'Sicilian_Defence', 'Sicilian_Defence,_Alapin_Variation',
  'French_Defence', 'Caro–Kann_Defence', 'Scandinavian_Defense', 'Pirc_Defence', 'Modern_Defense', "Alekhine's_Defence", 'Nimzowitsch_Defence',
  "Owen's_Defence", 'St._George_Defence', "Queen's_Pawn_Game", 'London_System', 'Indian_Defence', "King's_Indian_Defence", 'Franco-Indian_Defence',
  'Dutch_Defence', 'Benoni_Defense', 'Englund_Gambit', 'Evans_Gambit', 'Ruy_Lopez', 'Ruy_Lopez,_Exchange_Variation', 'Scotch_Game', 'Four_Knights_Game',
  'Ponziani_Opening', "Bishop's_Opening", 'Napoleon_Opening', 'Vienna_Game', "King's_Gambit", 'Center_Game', 'Danish_Gambit', 'Bongcloud_Attack',
  "Queen's_Gambit", 'Slav_Defense', 'Blackmar–Diemer_Gambit', 'English_Opening', 'Zukertort_Opening', 'Tennison_Gambit', "Bird's_Opening",
  'Nimzowitsch–Larsen_Attack', 'Sokolsky_Opening', "Grob's_Attack", 'Catalan_Opening', 'Berlin_Defence', 'Budapest_Gambit', 'Semi-Slav_Defense',
  'Latvian_Gambit', 'Nimzo-Indian_Defence', "Queen's_Indian_Defense", 'Grünfeld_Defence', 'Hypermodernism_(chess)', 'Sicilian_Defence,_Scheveningen_Variation',
  'Sicilian_Defence,_Dragon_Variation', 'Sicilian_Defence,_Najdorf_Variation', "Queen's_Gambit_Declined", 'Stafford_Gambit', 'Fool\'s_mate',
  'Sicilian_Defence,_Smith–Morra_Gambit,_Siberian_Trap', 'Colle_System', 'Bogo-Indian_Defence', 'Old_Indian_Defense', 'Moheschunder_Bannerjee']);
const placeNames = new Set(PLACES.map((p) => p.name));

let failed = false;
function check(label, ok, detail) {
  if (!ok) failed = true;
  if (!ok || process.argv.includes('-v')) console.log(`${ok ? 'OK  ' : 'FAIL'} ${label}${detail ? ' [' + detail + ']' : ''}`);
}

/* the named openings, built the way js/app.js builds NAMED */
const named = new Set();
const lineTitles = {};
for (const rep of ALL.repertoires) {
  const book = Book.buildBook(C, rep.lines, rep.side || 'w');
  lineTitles[rep.id] = new Set(rep.lines.map((l) => l.title));
  for (const line of rep.lines) for (const key of line.keys) {
    const node = book.nodes.get(key);
    if (node && node.name) named.add(`${rep.id}|${node.name}`);
  }
}
const appJs = fs.readFileSync(path.join(JS, 'app.js'), 'utf8');
const stratBlock = appJs.slice(appJs.indexOf('const STRATEGIES = ['), appJs.indexOf('const relatedStrats'));
const stratIds = new Set([...stratBlock.matchAll(/^\s{6}id: '([^']+)'/gm)].map((m) => m[1]));
const norm = (s) => s.replace(/[’']/g, "'");
const mateTitles = new Set(ALL.checkmates.lines.map((l) => norm(l.title)));

/* 1. coverage */
let missing = 0;
for (const key of named) if (!NOTES[key]) { missing++; check(`note for ${key}`, false); }
for (const key of Object.keys(NOTES)) check(`note ${key} belongs to a named opening`, named.has(key));
check(`all ${named.size} named openings have a note`, missing === 0);
for (const [key, n] of Object.entries(NOTES)) {
  check(`${key}: has sum and about`, typeof n.sum === 'string' && Array.isArray(n.about) && n.about.length > 0);
  check(`${key}: sum fits on the list (<= 120 chars)`, n.sum.length <= 120, `${n.sum.length}`);
}

/* 2. links */
function resolves(target) {
  const i = target.indexOf(':'), kind = target.slice(0, i), arg = target.slice(i + 1);
  if (kind === 'open' || kind === 'line') {
    const j = arg.indexOf(':'), rep = arg.slice(0, j), name = arg.slice(j + 1);
    return kind === 'open' ? named.has(`${rep}|${name}`) : !!(lineTitles[rep] && lineTitles[rep].has(name));
  }
  if (kind === 'strat') return stratIds.has(arg);
  if (kind === 'wiki') return WIKI_OK.has(arg);
  if (kind === 'place') return placeNames.has(arg);
  if (kind === 'mate') return mateTitles.has(norm(arg));
  return false;
}
let links = 0;
for (const [key, n] of Object.entries(NOTES)) {
  const texts = [n.sum, ...(n.about || []), ...(n.whenNot || []), ...(n.punish || []), ...(n.see || [])];
  for (const t of texts) {
    check(`${key}: no backtick or stray brackets`, !/`/.test(t) && (t.match(/\[\[/g) || []).length === (t.match(/\]\]/g) || []).length);
    for (const m of t.matchAll(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g)) { links++; check(`${key}: link ${m[1]}`, resolves(m[1])); }
  }
  if (n.punishGo) { links++; check(`${key}: punishGo ${n.punishGo}`, resolves(n.punishGo.split('|')[0])); }
}
for (const [key, n] of Object.entries(NOTES)) check(`${key}: has a checked Wikipedia article`, !!n.wiki && WIKI_OK.has(n.wiki), n.wiki);

/* the catalog of openings named after places */
const placeBook = Book.buildBook(C, PLACES.map((p) => ({ title: p.name, pgn: p.moves })));
const badMoves = placeBook.errors.filter((e) => /illegal|correct SAN/.test(e));
check(`places: every line is legal and written in correct SAN`, badMoves.length === 0, badMoves.join(' | '));
check(`places: names are unique`, placeNames.size === PLACES.length);
for (const p of PLACES) {
  check(`place ${p.name}: has place, sum, about`, !!p.place && typeof p.sum === 'string' && p.sum.length <= 120 && Array.isArray(p.about) && p.about.length > 0, `${p.sum.length}`);
  check(`place ${p.name}: has a checked Wikipedia article`, WIKI_OK.has(p.wiki), p.wiki);
  if (p.book) { links++; check(`place ${p.name}: book link ${p.book}`, resolves(p.book)); }
  for (const t of [p.sum, ...p.about, ...(p.see || [])]) {
    check(`place ${p.name}: no backtick`, !/`/.test(t));
    for (const m of t.matchAll(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g)) { links++; check(`place ${p.name}: link ${m[1]}`, resolves(m[1])); }
  }
}
check(`${links} links resolve, ${PLACES.length} places`, true);

/* 3. claims on the board */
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
const att = (s, sq, color) => H.attackersOf(s.board, idx(sq), color).map(name).sort().join(',');

const LONDON = 'd4 d5 Bf4 Nf6 e3 e6 Nf3 c5 c3 Nc6 Nbd2 Bd6';
let s = play(LONDON + ' Bd3 Bxf4');
check('London ...Bd6: after Bd3 Bxf4 only the e3 pawn can take back', att(s, 'f4', 'w') === 'e3', att(s, 'f4', 'w'));
s = play(LONDON + ' Bg3');
check('London Bg3: the f2 and h2 pawns protect g3', ['f2', 'h2'].every((p) => att(s, 'g3', 'w').split(',').includes(p)), att(s, 'g3', 'w'));
check('London Bg3: the bishops attack each other (g3 and d6)', att(s, 'd6', 'w').includes('g3') && att(s, 'g3', 'b').includes('d6'));
check('London Bg3: the g3 bishop still covers e5', att(s, 'e5', 'w').includes('g3'), att(s, 'e5', 'w'));
s = play('d4 e6 Bf4 Bd6');
check('1...e6 2...Bd6: nothing protects the f4 bishop yet', att(s, 'f4', 'w') === '', att(s, 'f4', 'w'));
s = play('d4 d5 Bf4 Nf6 e3');
check('London: before Nf3 the queen guards h5', att(s, 'h5', 'w').includes('d1'), att(s, 'h5', 'w'));
s = play('d4 d5 Bf4 Nf6 e3 e6 Nf3');
check('London: after Nf3 the queen no longer guards h5', !att(s, 'h5', 'w').includes('d1'), att(s, 'h5', 'w'));
check('London: Nf3 protects d4', att(s, 'd4', 'w').includes('f3'), att(s, 'd4', 'w'));
s = play('d4 d5 Nc3 Nf6 Bf4 Bf5 e3 e6 Nb5');
check('Jobava: after Nb5, c7 is hit by the b5 knight and the f4 bishop', ['b5', 'f4'].every((p) => att(s, 'c7', 'w').split(',').includes(p)), att(s, 'c7', 'w'));
s = C.makeMove(s, C.moveFromSan(s, 'Na6'));
check('Jobava: ...Na6 adds a defender of c7', att(s, 'c7', 'b').includes('a6'), att(s, 'c7', 'b'));
s = play('e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d3');
check('Pianissimo: the d3 pawn guards e4', att(s, 'e4', 'w').includes('d3'));
s = play('e4 c6 d4 d5 e5 Bf5');
check('Caro-Kann: once the bishop leaves c8, nothing else defends b7', att(s, 'b7', 'b') === '', att(s, 'b7', 'b'));
s = play('d4 d5 Bf4 Nf6 e3 e6 Nf3 c5 c3 cxd4 exd4');
check('London ...cxd4 exd4: the c3 pawn protects d4', att(s, 'd4', 'w').includes('c3'), att(s, 'd4', 'w'));
check('London ...cxd4 exd4: nothing guards the f4 bishop', att(s, 'f4', 'w') === '', att(s, 'f4', 'w'));
const bb4 = C.moveFromSan(s, 'Bb4');
check('London ...cxd4 exd4: ...Bb4 is not check (the c3 pawn blocks)', !!bb4 && !C.inCheck(C.makeMove(s, bb4)));

/* a threat: give Black the move again in the same position and play it */
s = play('e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Bc5 Nxc6 Qf6');
const blackAgain = Object.assign({}, s, { turn: 'b', ep: -1 });
const qxf2 = C.moveFromSan(blackAgain, 'Qxf2#') || C.moveFromSan(blackAgain, 'Qxf2+');
const afterQ = qxf2 && C.makeMove(blackAgain, qxf2);
check('Scotch: 5...Qf6 threatens ...Qxf2 mate', !!afterQ && C.inCheck(afterQ) && C.legalMoves(afterQ).length === 0);

console.log(failed ? 'STATUS: FAILED' : 'STATUS: OK');
process.exit(failed ? 1 : 0);
