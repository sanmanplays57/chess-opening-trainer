/* Minimal chess rules: legal move generation, SAN in/out, position keys for transpositions.
   Board: array of 64, index = rank * 8 + file (a1 = 0, h8 = 63). White pieces uppercase. */
(function (root) {
  'use strict';

  var FILES = 'abcdefgh';
  var START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
  var KN = [[1, 2], [2, 1], [2, -1], [1, -2], [-1, -2], [-2, -1], [-2, 1], [-1, 2]];
  var KG = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];
  var DIAG = [[1, 1], [1, -1], [-1, 1], [-1, -1]];
  var ORTH = [[1, 0], [-1, 0], [0, 1], [0, -1]];

  function sqName(i) { return FILES[i & 7] + ((i >> 3) + 1); }
  function sqIndex(s) { return FILES.indexOf(s[0]) + 8 * (parseInt(s[1], 10) - 1); }
  function colorOf(p) { return p ? (p === p.toUpperCase() ? 'w' : 'b') : null; }
  function at(f, r) { return (f >= 0 && f < 8 && r >= 0 && r < 8) ? r * 8 + f : -1; }
  function other(c) { return c === 'w' ? 'b' : 'w'; }
  function own(c, t) { return c === 'w' ? t : t.toLowerCase(); }

  function parseFEN(fen) {
    var parts = fen.trim().split(/\s+/);
    var board = new Array(64).fill(null);
    var rows = parts[0].split('/');
    for (var r = 0; r < 8; r++) {
      var f = 0;
      for (var k = 0; k < rows[r].length; k++) {
        var ch = rows[r][k];
        if (/\d/.test(ch)) f += +ch;
        else { board[(7 - r) * 8 + f] = ch; f++; }
      }
    }
    return {
      board: board,
      turn: parts[1] || 'w',
      castling: !parts[2] || parts[2] === '-' ? '' : parts[2],
      ep: !parts[3] || parts[3] === '-' ? -1 : sqIndex(parts[3]),
      half: +parts[4] || 0,
      full: +parts[5] || 1
    };
  }

  function placementOf(board) {
    var out = [];
    for (var r = 7; r >= 0; r--) {
      var row = '', empty = 0;
      for (var f = 0; f < 8; f++) {
        var p = board[r * 8 + f];
        if (!p) { empty++; continue; }
        if (empty) { row += empty; empty = 0; }
        row += p;
      }
      if (empty) row += empty;
      out.push(row);
    }
    return out.join('/');
  }

  function toFEN(s) {
    return [placementOf(s.board), s.turn, s.castling || '-', s.ep < 0 ? '-' : sqName(s.ep), s.half, s.full].join(' ');
  }

  function isAttacked(board, sq, by) {
    var f = sq & 7, r = sq >> 3, i, k, ff, rr, p;
    var pawnRank = by === 'w' ? r - 1 : r + 1;
    for (k = -1; k <= 1; k += 2) {
      i = at(f + k, pawnRank);
      if (i >= 0 && board[i] === own(by, 'P')) return true;
    }
    for (k = 0; k < 8; k++) {
      i = at(f + KN[k][0], r + KN[k][1]);
      if (i >= 0 && board[i] === own(by, 'N')) return true;
      i = at(f + KG[k][0], r + KG[k][1]);
      if (i >= 0 && board[i] === own(by, 'K')) return true;
    }
    var B = own(by, 'B'), R = own(by, 'R'), Q = own(by, 'Q');
    for (k = 0; k < 4; k++) {
      ff = f + DIAG[k][0]; rr = r + DIAG[k][1];
      while (ff >= 0 && ff < 8 && rr >= 0 && rr < 8) {
        p = board[rr * 8 + ff];
        if (p) { if (p === B || p === Q) return true; break; }
        ff += DIAG[k][0]; rr += DIAG[k][1];
      }
      ff = f + ORTH[k][0]; rr = r + ORTH[k][1];
      while (ff >= 0 && ff < 8 && rr >= 0 && rr < 8) {
        p = board[rr * 8 + ff];
        if (p) { if (p === R || p === Q) return true; break; }
        ff += ORTH[k][0]; rr += ORTH[k][1];
      }
    }
    return false;
  }

  function pseudoMoves(s) {
    var moves = [], b = s.board, us = s.turn, them = other(us);
    function add(from, to, piece, extra) {
      var m = { from: from, to: to, piece: piece, captured: b[to] ? b[to].toUpperCase() : null };
      if (extra) for (var key in extra) m[key] = extra[key];
      moves.push(m);
    }
    for (var i = 0; i < 64; i++) {
      var p = b[i];
      if (!p || colorOf(p) !== us) continue;
      var f = i & 7, r = i >> 3, t = p.toUpperCase(), k, to;
      if (t === 'P') {
        var d = us === 'w' ? 1 : -1, startR = us === 'w' ? 1 : 6, lastR = us === 'w' ? 7 : 0;
        var pushOrPromote = function (from, dest, extra) {
          if ((dest >> 3) === lastR) {
            ['Q', 'R', 'B', 'N'].forEach(function (pr) {
              var e = { promo: pr };
              if (extra) for (var key in extra) e[key] = extra[key];
              add(from, dest, 'P', e);
            });
          } else add(from, dest, 'P', extra);
        };
        var one = at(f, r + d);
        if (one >= 0 && !b[one]) {
          pushOrPromote(i, one);
          var two = at(f, r + 2 * d);
          if (r === startR && !b[two]) add(i, two, 'P', { double: true });
        }
        for (k = -1; k <= 1; k += 2) {
          to = at(f + k, r + d);
          if (to < 0) continue;
          if (b[to] && colorOf(b[to]) === them) pushOrPromote(i, to);
          else if (to === s.ep) add(i, to, 'P', { ep: true, captured: 'P' });
        }
      } else if (t === 'N' || t === 'K') {
        var steps = t === 'N' ? KN : KG;
        for (k = 0; k < 8; k++) {
          to = at(f + steps[k][0], r + steps[k][1]);
          if (to >= 0 && colorOf(b[to]) !== us) add(i, to, t);
        }
        if (t === 'K') {
          var home = us === 'w' ? 4 : 60;
          if (i === home && !isAttacked(b, home, them)) {
            var rook = own(us, 'R');
            if (s.castling.indexOf(own(us, 'K')) >= 0 && !b[home + 1] && !b[home + 2] && b[home + 3] === rook &&
                !isAttacked(b, home + 1, them) && !isAttacked(b, home + 2, them)) add(i, home + 2, 'K', { castle: 'K' });
            if (s.castling.indexOf(own(us, 'Q')) >= 0 && !b[home - 1] && !b[home - 2] && !b[home - 3] && b[home - 4] === rook &&
                !isAttacked(b, home - 1, them) && !isAttacked(b, home - 2, them)) add(i, home - 2, 'K', { castle: 'Q' });
          }
        }
      } else {
        var dirs = t === 'B' ? DIAG : t === 'R' ? ORTH : DIAG.concat(ORTH);
        for (k = 0; k < dirs.length; k++) {
          var ff = f + dirs[k][0], rr = r + dirs[k][1];
          while (ff >= 0 && ff < 8 && rr >= 0 && rr < 8) {
            to = rr * 8 + ff;
            if (!b[to]) add(i, to, t);
            else { if (colorOf(b[to]) === them) add(i, to, t); break; }
            ff += dirs[k][0]; rr += dirs[k][1];
          }
        }
      }
    }
    return moves;
  }

  var ROOK_HOME = { 0: 'Q', 7: 'K', 56: 'q', 63: 'k' };

  function makeMove(s, m) {
    var b = s.board.slice(), us = s.turn;
    b[m.to] = m.promo ? own(us, m.promo) : b[m.from];
    b[m.from] = null;
    if (m.ep) b[m.to + (us === 'w' ? -8 : 8)] = null;
    if (m.castle === 'K') { b[m.from + 1] = b[m.from + 3]; b[m.from + 3] = null; }
    if (m.castle === 'Q') { b[m.from - 1] = b[m.from - 4]; b[m.from - 4] = null; }
    var c = s.castling;
    function strip(chars) { for (var k = 0; k < chars.length; k++) c = c.replace(chars[k], ''); }
    if (m.piece === 'K') strip(us === 'w' ? 'KQ' : 'kq');
    if (ROOK_HOME[m.from] !== undefined) strip(ROOK_HOME[m.from]);
    if (ROOK_HOME[m.to] !== undefined) strip(ROOK_HOME[m.to]);
    return {
      board: b,
      turn: other(us),
      castling: c,
      ep: m.double ? (m.from + m.to) / 2 : -1,
      half: (m.piece === 'P' || m.captured) ? 0 : s.half + 1,
      full: s.full + (us === 'b' ? 1 : 0)
    };
  }

  function kingSq(board, color) { return board.indexOf(own(color, 'K')); }

  function inCheck(s) { return isAttacked(s.board, kingSq(s.board, s.turn), other(s.turn)); }

  function legalMoves(s) {
    return pseudoMoves(s).filter(function (m) {
      var n = makeMove(s, m);
      return !isAttacked(n.board, kingSq(n.board, s.turn), n.turn);
    });
  }

  function san(s, m, legal) {
    legal = legal || legalMoves(s);
    var str;
    if (m.castle) str = m.castle === 'K' ? 'O-O' : 'O-O-O';
    else if (m.piece === 'P') {
      str = m.captured ? FILES[m.from & 7] + 'x' + sqName(m.to) : sqName(m.to);
      if (m.promo) str += '=' + m.promo;
    } else {
      var rivals = legal.filter(function (o) { return o.piece === m.piece && o.to === m.to && o.from !== m.from; });
      var dis = '';
      if (rivals.length) {
        var sameFile = rivals.some(function (o) { return (o.from & 7) === (m.from & 7); });
        var sameRank = rivals.some(function (o) { return (o.from >> 3) === (m.from >> 3); });
        if (!sameFile) dis = FILES[m.from & 7];
        else if (!sameRank) dis = String((m.from >> 3) + 1);
        else dis = sqName(m.from);
      }
      str = m.piece + dis + (m.captured ? 'x' : '') + sqName(m.to);
    }
    var n = makeMove(s, m);
    if (inCheck(n)) str += legalMoves(n).length ? '+' : '#';
    return str;
  }

  function cleanSan(x) {
    return x.trim()
      .replace(/[+#!?]+$/g, '')
      .replace(/^0-0-0$/, 'O-O-O')
      .replace(/^0-0$/, 'O-O')
      .replace(/([a-h][18])([QRBN])$/, '$1=$2');
  }

  function moveFromSan(s, text) {
    var target = cleanSan(text);
    var legal = legalMoves(s);
    for (var k = 0; k < legal.length; k++) {
      if (cleanSan(san(s, legal[k], legal)) === target) return legal[k];
    }
    return null;
  }

  /* Same key for the same position regardless of move order. The en-passant square only
     counts when an en-passant capture is actually legal. */
  function positionKey(s) {
    var ep = '-';
    if (s.ep >= 0 && legalMoves(s).some(function (m) { return m.ep; })) ep = sqName(s.ep);
    return placementOf(s.board) + ' ' + s.turn + ' ' + (s.castling || '-') + ' ' + ep;
  }

  function perft(s, depth) {
    if (depth === 0) return 1;
    var ms = legalMoves(s);
    if (depth === 1) return ms.length;
    var n = 0;
    for (var k = 0; k < ms.length; k++) n += perft(makeMove(s, ms[k]), depth - 1);
    return n;
  }

  var api = {
    START: START, parseFEN: parseFEN, toFEN: toFEN, legalMoves: legalMoves, makeMove: makeMove,
    san: san, moveFromSan: moveFromSan, cleanSan: cleanSan, inCheck: inCheck, positionKey: positionKey,
    sqName: sqName, sqIndex: sqIndex, colorOf: colorOf, perft: perft, isAttacked: isAttacked
  };
  root.ChessLite = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof self !== 'undefined' ? self : this);
