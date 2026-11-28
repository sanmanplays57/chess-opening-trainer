/* Builds the opening book from annotated lines.
   Line syntax:  1.e4 {comment on 1.e4} e5 [Name of the position after 1...e5] 2.Nf3! ...
   Positions are keyed by ChessLite.positionKey, so transpositions merge automatically. */
(function (root) {
  'use strict';

  function tokenize(pgn) {
    var tokens = [], i = 0, j;
    while (i < pgn.length) {
      var ch = pgn[i];
      if (/\s/.test(ch)) { i++; continue; }
      if (ch === '{') {
        j = pgn.indexOf('}', i);
        tokens.push({ type: 'comment', text: pgn.slice(i + 1, j).trim().replace(/\s+/g, ' ') });
        i = j + 1; continue;
      }
      if (ch === '[') {
        j = pgn.indexOf(']', i);
        tokens.push({ type: 'name', text: pgn.slice(i + 1, j).trim() });
        i = j + 1; continue;
      }
      j = i;
      while (j < pgn.length && !/[\s{\[]/.test(pgn[j])) j++;
      var word = pgn.slice(i, j).replace(/^\d+\.(\.\.)?/, '');
      i = j;
      if (word) tokens.push({ type: 'move', text: word });
    }
    return tokens;
  }

  function nagOf(text) { var m = text.match(/[!?]+$/); return m ? m[0] : ''; }

  /* side = the colour the repertoire is for ('w' or 'b'): exactly one move of that side per position. */
  function buildBook(C, lines, side) {
    side = side || 'w';
    var sideName = side === 'w' ? 'White' : 'Black';
    var nodes = new Map(), errors = [], warnings = [];
    var start = C.parseFEN(C.START);

    function nodeFor(state) {
      var key = C.positionKey(state);
      var n = nodes.get(key);
      if (!n) {
        n = { key: key, fen: C.toFEN(state), turn: state.turn, edges: [], name: null, lines: [] };
        nodes.set(key, n);
      }
      return n;
    }

    var rootNode = nodeFor(start);

    lines.forEach(function (line, li) {
      var s = start, node = rootNode, lastEdge = null, sans = [], keys = [], toks = tokenize(line.pgn);
      line.index = li;
      for (var t = 0; t < toks.length; t++) {
        var tok = toks[t];
        if (tok.type === 'move') {
          var m = C.moveFromSan(s, tok.text);
          if (!m) { errors.push(line.title + ': illegal move "' + tok.text + '" after ' + (sans.join(' ') || 'start')); break; }
          var canon = C.san(s, m);
          var written = tok.text.replace(/[!?]+$/, '');
          if (canon !== written) errors.push(line.title + ': wrote "' + written + '" but correct SAN is "' + canon + '" after ' + sans.join(' '));
          var edge = null;
          for (var e = 0; e < node.edges.length; e++) if (node.edges[e].san === canon) edge = node.edges[e];
          var next = C.makeMove(s, m);
          if (!edge) {
            /* A second move of the repertoire's side from one position is allowed only from a line
               marked alt: true (an alternative weapon such as 2.Qh5). edges[0] stays the main, practised move. */
            var isAlt = node.turn === side && node.edges.length > 0;
            if (isAlt && !line.alt) {
              errors.push(line.title + ': second ' + sideName + ' move ' + canon + ' after ' + sans.join(' ') + ' (book already has ' + node.edges[0].san + ')');
            }
            var child = nodeFor(next);
            edge = { san: canon, nag: nagOf(tok.text), comment: '', to: child.key, from: m.from, toSq: m.to, firstLine: li, alt: isAlt };
            node.edges.push(edge);
          } else if (!edge.nag && nagOf(tok.text)) edge.nag = nagOf(tok.text);
          s = next;
          sans.push(canon);
          keys.push(edge.to);
          lastEdge = edge;
          node = nodes.get(edge.to);
          if (node.lines.indexOf(li) < 0) node.lines.push(li);
        } else if (tok.type === 'comment') {
          if (!lastEdge) continue;
          if (lastEdge.comment && lastEdge.comment !== tok.text) {
            warnings.push(line.title + ': second comment on ' + lastEdge.san + ' ignored');
          } else lastEdge.comment = tok.text;
        } else if (tok.type === 'name') {
          if (node.name && node.name !== tok.text) warnings.push(line.title + ': position already named "' + node.name + '", not "' + tok.text + '"');
          else node.name = tok.text;
        }
      }
      line.sans = sans;
      line.keys = keys;
    });

    return { nodes: nodes, rootKey: rootNode.key, start: start, errors: errors, warnings: warnings };
  }

  /* Split prose into sentences without breaking inside annotated moves such as "4.Nxe5?". */
  var MOVE_NAG = /^(\d+\.(\.\.)?)?([KQRBN]?[a-h]?[1-8]?x?[a-h][1-8](=[QRBN])?[+#]?|O-O(-O)?[+#]?)[!?]+$/;
  function sentences(t) {
    var out = [], cur = [];
    (t || '').split(/\s+/).forEach(function (tok) {
      if (!tok) return;
      cur.push(tok);
      if (/[.!?]$/.test(tok) && !MOVE_NAG.test(tok)) { out.push(cur.join(' ')); cur = []; }
    });
    if (cur.length) out.push(cur.join(' '));
    return out;
  }
  function firstSentence(t) { return sentences(t)[0] || ''; }

  /* White notes are written in the past tense ("Defended the bishop."), because they are shown
     after the move. Before the move, the same reason is shown as advice ("Defend the bishop."):
     the leading verb of each clause is turned into its base form. */
  var PAST = {
    added: 'add', aimed: 'aim', asked: 'ask', attacked: 'attack', backed: 'back', blocked: 'block',
    blunted: 'blunt', broke: 'break', brought: 'bring', built: 'build', lined: 'line', left: 'leave', carried: 'carry', castled: 'castle',
    challenged: 'challenge', checked: 'check', checkmated: 'checkmate', claimed: 'claim',
    completed: 'complete', counterattacked: 'counterattack', cramped: 'cramp', defended: 'defend',
    developed: 'develop', forked: 'fork', gained: 'gain', gave: 'give', grabbed: 'grab',
    guarded: 'guard', held: 'hold', kept: 'keep', kicked: 'kick', made: 'make', moved: 'move',
    offered: 'offer', opened: 'open', pinned: 'pin', played: 'play', prepared: 'prepare',
    pressured: 'pressure', protected: 'protect', pulled: 'pull', pushed: 'push', recaptured: 'recapture',
    sacrificed: 'sacrifice', sent: 'send', started: 'start', stepped: 'step', stopped: 'stop',
    struck: 'strike', supported: 'support', threatened: 'threaten', took: 'take', traded: 'trade',
    transposed: 'transpose', went: 'go', won: 'win'
  };
  function adviceSentence(s) {
    var words = s.split(' ');
    for (var i = 0; i < words.length; i++) {
      var m = words[i].match(/^([A-Za-z]+)(.*)$/);
      if (!m) continue;
      var prev = i > 0 ? words[i - 1] : '';
      var clauseStart = i === 0 || /[,;:]$/.test(prev) || /^(and|then|or)$/i.test(prev);
      var base = PAST[m[1].toLowerCase()];
      if (clauseStart && base) words[i] = (i === 0 ? base.charAt(0).toUpperCase() + base.slice(1) : base) + m[2];
    }
    return words.join(' ').replace(/\b(Black|queen|it) had to\b/g, '$1 has to');
  }
  /* A very short first sentence ("Castled.") carries no reason, so the next sentence comes too. */
  function toAdvice(text) {
    var ss = sentences(text);
    if (!ss.length) return '';
    var out = adviceSentence(ss[0]);
    if (ss[0].length < 40 && ss[1]) out += ' ' + adviceSentence(ss[1]);
    return out;
  }

  var api = { tokenize: tokenize, buildBook: buildBook, firstSentence: firstSentence, toAdvice: toAdvice };
  root.Book = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof self !== 'undefined' ? self : this);
