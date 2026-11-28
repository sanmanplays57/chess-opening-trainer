/* Prints the "advice" form of every White note (shown before the move) so the conversion from
   past tense can be reviewed. Lines that still contain a past-tense word are marked with '!'.
   Usage: node tools/review-advice.js [--all] */
'use strict';
const path = require('path');
const C = require(path.join(__dirname, '..', 'js', 'engine.js'));
const Book = require(path.join(__dirname, '..', 'js', 'book.js'));
const ALL = require(path.join(__dirname, '..', 'js', 'repertoire.js'));

const showAll = process.argv.includes('--all');
const pastLeft = /\b(took|kept|won|gave|made|went|had|was|wasn't|did|broke|struck|held|built|sent|\w+ed)\b/gi;
const okWords = new Set(['undefended', 'isolated', 'squared', 'light-squared', 'dark-squared', 'needed', 'doubled', 'exposed', 'protected', 'prepared', 'undeveloped', 'opened', 'locked', 'named', 'stranded', 'pinned', 'supported', 'loosest', 'related', 'advanced', 'unprotected', 'defended', 'centered']);
let flagged = 0, total = 0;
for (const rep of ALL.repertoires) {
  const book = Book.buildBook(C, rep.lines);
  const seen = new Set();
  for (const node of book.nodes.values()) {
    if (node.turn !== 'w') continue;
    for (const e of node.edges) {
      if (!e.comment || seen.has(e.comment)) continue;
      seen.add(e.comment);
      total++;
      const advice = Book.toAdvice(e.comment);
      const hits = (advice.match(pastLeft) || []).filter((w) => !okWords.has(w.toLowerCase()));
      if (hits.length) flagged++;
      if (showAll || hits.length) console.log(`${hits.length ? '!' : ' '} ${rep.id} ${e.san.padEnd(7)} ${advice}${hits.length ? '   <- ' + hits.join(', ') : ''}`);
    }
  }
}
console.log(`\n${total} notes, ${flagged} flagged`);
