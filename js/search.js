/* Position help for moves outside the book: a small alpha-beta search (material + piece-square
   tables), attack maps, threat detection, and a plain-language "why is this checkmate". */
(function (root) {
  'use strict';
  var C = (typeof module !== 'undefined' && module.exports) ? require('./engine.js') : root.ChessLite;

  var VAL = { P: 100, N: 320, B: 330, R: 500, Q: 900, K: 0 };
  var NAME = { P: 'pawn', N: 'knight', B: 'bishop', R: 'rook', Q: 'queen', K: 'king' };
  var MATE = 1000000;

  /* Piece-square tables, White's view, rows from rank 8 down to rank 1. */
  var PST = {
    P: [0, 0, 0, 0, 0, 0, 0, 0, 50, 50, 50, 50, 50, 50, 50, 50, 10, 10, 20, 30, 30, 20, 10, 10, 5, 5, 10, 25, 25, 10, 5, 5,
      0, 0, 0, 20, 20, 0, 0, 0, 5, -5, -10, 0, 0, -10, -5, 5, 5, 10, 10, -20, -20, 10, 10, 5, 0, 0, 0, 0, 0, 0, 0, 0],
    N: [-50, -40, -30, -30, -30, -30, -40, -50, -40, -20, 0, 0, 0, 0, -20, -40, -30, 0, 10, 15, 15, 10, 0, -30, -30, 5, 15, 20, 20, 15, 5, -30,
      -30, 0, 15, 20, 20, 15, 0, -30, -30, 5, 10, 15, 15, 10, 5, -30, -40, -20, 0, 5, 5, 0, -20, -40, -50, -40, -30, -30, -30, -30, -40, -50],
    B: [-20, -10, -10, -10, -10, -10, -10, -20, -10, 0, 0, 0, 0, 0, 0, -10, -10, 0, 5, 10, 10, 5, 0, -10, -10, 5, 5, 10, 10, 5, 5, -10,
      -10, 0, 10, 10, 10, 10, 0, -10, -10, 10, 10, 10, 10, 10, 10, -10, -10, 5, 0, 0, 0, 0, 5, -10, -20, -10, -10, -10, -10, -10, -10, -20],
    R: [0, 0, 0, 0, 0, 0, 0, 0, 5, 10, 10, 10, 10, 10, 10, 5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5,
      -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, 0, 0, 0, 5, 5, 0, 0, 0],
    Q: [-20, -10, -10, -5, -5, -10, -10, -20, -10, 0, 0, 0, 0, 0, 0, -10, -10, 0, 5, 5, 5, 5, 0, -10, -5, 0, 5, 5, 5, 5, 0, -5,
      0, 0, 5, 5, 5, 5, 0, -5, -10, 5, 5, 5, 5, 5, 0, -10, -10, 0, 5, 0, 0, 0, 0, -10, -20, -10, -10, -5, -5, -10, -10, -20],
    K: [-30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30,
      -20, -30, -30, -40, -40, -30, -30, -20, -10, -20, -20, -20, -20, -20, -20, -10, 20, 20, 0, 0, 0, 0, 20, 20, 20, 30, 10, 0, 0, 10, 30, 20]
  };
  function pstAt(u, sq, white) { var f = sq & 7, r = sq >> 3; return PST[u][white ? (7 - r) * 8 + f : r * 8 + f]; }

  /* Score from the side to move's point of view, in centipawns. */
  function evaluate(s, matOnly) {
    var v = 0, mat = 0, b = s.board, wk = -1, bk = -1;
    for (var i = 0; i < 64; i++) {
      var p = b[i];
      if (!p) continue;
      var u = p.toUpperCase(), w = p === u;
      if (p === 'K') wk = i; else if (p === 'k') bk = i;
      mat += w ? VAL[u] : -VAL[u];
      var x = VAL[u] + (matOnly ? 0 : pstAt(u, i, w));
      v += w ? x : -x;
    }
    /* When one side is clearly ahead, reward driving the other king to the edge and bringing
       the kings together: this is how a material advantage is turned into checkmate. */
    if (!matOnly && Math.abs(mat) >= 400 && wk >= 0 && bk >= 0) {
      var lk = mat > 0 ? bk : wk;
      var cd = Math.max(3 - (lk & 7), (lk & 7) - 4) + Math.max(3 - (lk >> 3), (lk >> 3) - 4);
      var kd = Math.abs((wk & 7) - (bk & 7)) + Math.abs((wk >> 3) - (bk >> 3));
      var bonus = 10 * cd + 4 * (14 - kd);
      v += mat > 0 ? bonus : -bonus;
    }
    return s.turn === 'w' ? v : -v;
  }

  function mvv(m) { return (m.captured ? VAL[m.captured] * 10 - VAL[m.piece] / 10 + 1 : 0) + (m.promo ? 8000 : 0); }
  function ordered(ms) { return ms.slice().sort(function (a, b) { return mvv(b) - mvv(a); }); }

  function Searcher(matOnly, deadline) { this.mat = matOnly; this.deadline = deadline || Infinity; this.nodes = 0; this.aborted = false; }
  Searcher.prototype.q = function (s, alpha, beta, qd) {
    this.nodes++;
    var inChk = C.inCheck(s), ms = C.legalMoves(s);
    if (!ms.length) return inChk ? -MATE : 0;
    var stand = evaluate(s, this.mat);
    if (!inChk) {
      if (stand >= beta) return stand;
      if (stand > alpha) alpha = stand;
      if (qd <= 0) return stand;
    } else if (qd <= -3) return stand;
    var cand = ordered(inChk ? ms : ms.filter(function (m) { return m.captured || m.promo; }));
    for (var k = 0; k < cand.length; k++) {
      var v = -this.q(C.makeMove(s, cand[k]), -beta, -alpha, qd - 1);
      if (v >= beta) return v;
      if (v > alpha) alpha = v;
    }
    return alpha;
  };
  Searcher.prototype.ab = function (s, depth, alpha, beta, ply) {
    this.nodes++;
    if ((this.nodes & 511) === 0 && Date.now() > this.deadline) this.aborted = true;
    if (this.aborted) return 0;
    var ms = C.legalMoves(s);
    if (!ms.length) return C.inCheck(s) ? -MATE + ply : 0;
    if (depth <= 0) return this.q(s, alpha, beta, 6);
    ms = ordered(ms);
    for (var k = 0; k < ms.length; k++) {
      var v = -this.ab(C.makeMove(s, ms[k]), depth - 1, -beta, -alpha, ply + 1);
      if (this.aborted) return 0;
      if (v >= beta) return v;
      if (v > alpha) alpha = v;
    }
    return alpha;
  };

  /* Best moves for the side to move: a quick ranking of every move, then a deeper look at the
     most promising ones. gain = material won (in pawns) with best play; mateIn when forced. */
  function suggest(s, opts) {
    opts = opts || {};
    var depth = opts.depth || 3, top = opts.top || 3, t0 = Date.now();
    var legal = C.legalMoves(s);
    if (!legal.length) return [];
    var quick = new Searcher(false);
    var list = legal.map(function (m) {
      return { move: m, san: C.san(s, m, legal), score: -quick.ab(C.makeMove(s, m), 1, -MATE - 1, MATE + 1, 1) };
    }).sort(function (a, b) { return b.score - a.score; });
    var deep = list.slice(0, Math.min(opts.width || 7, list.length));
    var srch = new Searcher(false, t0 + (opts.timeMs || 1500));
    deep.forEach(function (c) {
      if (srch.aborted) return;
      var v = -srch.ab(C.makeMove(s, c.move), depth - 1, -MATE - 1, MATE + 1, 1);
      if (!srch.aborted) { c.score = v; c.deep = true; }
    });
    var ranked = deep.filter(function (c) { return c.deep; });
    if (!ranked.length) ranked = deep;
    ranked.sort(function (a, b) { return b.score - a.score; });
    var mat = new Searcher(true), base = evaluate(s, true);
    return ranked.slice(0, top).map(function (c) {
      var v = -mat.ab(C.makeMove(s, c.move), Math.max(1, depth - 1), -MATE - 1, MATE + 1, 1);
      if (v > MATE - 100) c.mateIn = Math.ceil((MATE - v) / 2);
      else if (v < -MATE + 100) c.matedIn = Math.ceil((MATE + v) / 2);
      c.gain = Math.round((v - base) / 10) / 10;
      return c;
    });
  }

  /* ---------- a model of a sub-1000 opponent (the side to move) ----------
     About a third of the time it finds a sensible move (the computer's choice two moves deep);
     otherwise it goes for the obvious: captures, checks, attacks on pieces, development. */
  var SENSIBLE = 0.35;
  function opponentModel(s) {
    var legal = C.legalMoves(s), me = s.turn, them = me === 'w' ? 'b' : 'w';
    if (!legal.length) return [];
    var home = me === 'w' ? 0 : 7;
    var w = legal.map(function (m) {
      var after = C.makeMove(s, m), x = 1;
      if (C.inCheck(after)) x = 3;
      if (m.captured) {
        var defended = attackersOf(after.board, m.to, them).length > 0;
        x = Math.max(x, VAL[m.captured] >= VAL[m.piece] || !defended ? 5 : 2.5);
      }
      for (var i = 0; i < 64; i++) {
        var p = after.board[i];
        if (!p || C.colorOf(p) !== them || p.toUpperCase() === 'K') continue;
        if (attackersOf(after.board, i, me).indexOf(m.to) < 0) continue;
        if (VAL[p.toUpperCase()] > VAL[m.piece] || !attackersOf(after.board, i, them).length) x = Math.max(x, 3);
      }
      if ((m.piece === 'N' || m.piece === 'B') && (m.from >> 3) === home) x = Math.max(x, 2);
      if (m.castle) x = Math.max(x, 2.5);
      if (m.piece === 'K' && !m.castle) x = Math.min(x, 0.3);
      return x;
    });
    var total = w.reduce(function (a, b) { return a + b; }, 0);
    var best = suggest(s, { depth: 2, top: 1, timeMs: 400 })[0];
    return legal.map(function (m, k) {
      var sensible = best && best.move.from === m.from && best.move.to === m.to && (best.move.promo || '') === (m.promo || '');
      return { move: m, p: (1 - SENSIBLE) * w[k] / total + (sensible ? SENSIBLE : 0) };
    }).sort(function (a, b) { return b.p - a.p; });
  }

  /* Practical choice for the side to move against that opponent. For each good candidate:
     worst = value against the best defense (minimax), E = expected value over the opponent's likely
     replies, trap = chance the opponent's reply loses at least ~2.5 pawns more than the best
     defense would. Safety rule: a candidate is allowed only if its worst case is within ~1.2 pawns
     of the safest move and does not walk into a mate. */
  function practical(s, opts) {
    opts = opts || {};
    var t0 = Date.now(), budget = opts.timeMs || 4000;
    var safe = suggest(s, { depth: 3, top: opts.cands || 5, timeMs: 1200, width: 8 });
    if (!safe.length) return { safe: [], practical: [] };
    var bestSafe = safe[0].score, out = [];
    for (var c = 0; c < safe.length; c++) {
      var cand = safe[c], after = C.makeMove(s, cand.move);
      var res = { move: cand.move, san: cand.san, worst: cand.score, gain: cand.gain, mateIn: cand.mateIn, matedIn: cand.matedIn, E: cand.score, trap: 0, safeReplies: [] };
      if (C.legalMoves(after).length && !cand.mateIn && Date.now() - t0 < budget) {
        var model = opponentModel(after), cap = opts.replyCap || 12, E = 0, mass = 0, trap = 0, scored = [];
        for (var k = 0; k < model.length && k < cap; k++) {
          var st2 = C.makeMove(after, model[k].move);
          var v = new Searcher(false).ab(st2, opts.evalDepth || 2, -MATE - 1, MATE + 1, 1);
          scored.push({ san: C.san(after, model[k].move), move: model[k].move, p: model[k].p, v: v });
          E += model[k].p * v; mass += model[k].p;
        }
        E += (1 - mass) * cand.score;
        var likelyMistake = null;
        scored.forEach(function (r) {
          if (r.v < cand.score + 250) return;
          trap += r.p;
          if (!likelyMistake || r.p > likelyMistake.p) likelyMistake = r;
        });
        res.E = E;
        res.trap = trap;
        /* the most likely losing reply, with the move that punishes it, so the page can show the
           trap as a concrete line instead of a percentage */
        if (likelyMistake && likelyMistake.p >= 0.05) {
          var punish = suggest(C.makeMove(after, likelyMistake.move), { depth: 2, top: 1, timeMs: 300 })[0];
          if (punish) res.trapLine = { reply: likelyMistake.san, punish: punish.san, gain: punish.gain, mateIn: punish.mateIn };
        }
        res.safeReplies = scored.filter(function (r) { return r.v < cand.score + 100; }).slice(0, 3).map(function (r) { return r.san; });
      }
      out.push(res);
    }
    var ok = out.filter(function (r) { return r.mateIn || (r.worst >= bestSafe - 120 && r.worst > -MATE + 100); });
    ok.sort(function (a, b) { return (b.mateIn ? MATE - b.mateIn : b.E) - (a.mateIn ? MATE - a.mateIn : a.E); });
    return { safe: safe, practical: ok };
  }

  function materialGain(s, m, depth) {
    var mat = new Searcher(true), base = evaluate(s, true);
    var v = -mat.ab(C.makeMove(s, m), depth || 2, -MATE - 1, MATE + 1, 1);
    if (v > MATE - 100) return 99;
    if (v < -MATE + 100) return -99;
    return (v - base) / 100;
  }

  /* ---------- attack maps ---------- */
  function attacks(b, from, to) {
    var p = b[from], u = p.toUpperCase(), white = p === u;
    var ff = from & 7, fr = from >> 3, tf = to & 7, tr = to >> 3, df = tf - ff, dr = tr - fr;
    if (from === to) return false;
    if (u === 'P') return Math.abs(df) === 1 && dr === (white ? 1 : -1);
    if (u === 'N') return (Math.abs(df) === 1 && Math.abs(dr) === 2) || (Math.abs(df) === 2 && Math.abs(dr) === 1);
    if (u === 'K') return Math.max(Math.abs(df), Math.abs(dr)) === 1;
    var diag = Math.abs(df) === Math.abs(dr), line = df === 0 || dr === 0;
    if (u === 'B' && !diag) return false;
    if (u === 'R' && !line) return false;
    if (u === 'Q' && !diag && !line) return false;
    var sf = Math.sign(df), sr = Math.sign(dr), x = ff + sf, y = fr + sr;
    while (x !== tf || y !== tr) { if (b[y * 8 + x]) return false; x += sf; y += sr; }
    return true;
  }
  function attackersOf(b, sq, color) {
    var out = [];
    for (var i = 0; i < 64; i++) if (b[i] && C.colorOf(b[i]) === color && attacks(b, i, sq)) out.push(i);
    return out;
  }
  var nm = function (b, i) { return 'the ' + NAME[b[i].toUpperCase()] + ' on ' + C.sqName(i); };
  function joinList(items, word) {
    if (items.length <= 1) return items.join('');
    return items.slice(0, -1).join(', ') + ' ' + (word || 'and') + ' ' + items[items.length - 1];
  }

  /* What the opponent is threatening against `color`: pieces attacked by something cheaper or
     attacked and undefended, a check, and a checkmate threat if `color` passed. */
  function threatsAgainst(s, color) {
    var b = s.board, enemy = color === 'w' ? 'b' : 'w', out = [];
    var ks = b.indexOf(color === 'w' ? 'K' : 'k');
    var checkers = attackersOf(b, ks, enemy);
    if (checkers.length) out.push({ kind: 'check', squares: checkers.concat([ks]), text: 'You are in check from ' + joinList(checkers.map(function (i) { return nm(b, i); })) + '.' });
    for (var i = 0; i < 64; i++) {
      var p = b[i];
      if (!p || C.colorOf(p) !== color || p.toUpperCase() === 'K') continue;
      var def = attackersOf(b, i, color);
      /* a king can only capture an undefended piece */
      var att = attackersOf(b, i, enemy).filter(function (a) { return b[a].toUpperCase() !== 'K' || !def.length; });
      if (!att.length) continue;
      var cheap = att.reduce(function (m, a) { return VAL[b[a].toUpperCase()] < VAL[b[m].toUpperCase()] ? a : m; }, att[0]);
      var own = NAME[p.toUpperCase()] + ' on ' + C.sqName(i);
      if (VAL[b[cheap].toUpperCase()] < VAL[p.toUpperCase()]) {
        out.push({ kind: 'attacked', squares: [i, cheap], text: nm(b, cheap).replace(/^the/, 'The') + ' attacks your ' + own + '.' });
      } else if (!def.length) {
        out.push({ kind: 'hanging', squares: [i, cheap], text: 'Your ' + own + ' is attacked by ' + nm(b, cheap) + ' and nothing defends it.' });
      }
    }
    if (!checkers.length) {
      var pass = { board: b, turn: enemy, castling: s.castling, ep: -1, half: s.half, full: s.full };
      var legal = C.legalMoves(pass), who = enemy === 'b' ? 'Black' : 'White', dots = enemy === 'b' ? '...' : '';
      var mate1 = false;
      for (var k = 0; k < legal.length; k++) {
        var after = C.makeMove(pass, legal[k]);
        if (C.inCheck(after) && !C.legalMoves(after).length) {
          out.push({ kind: 'mate', squares: [legal[k].from, legal[k].to], text: who + ' threatens checkmate with ' + dots + C.san(pass, legal[k], legal) + '.' });
          mate1 = true;
          break;
        }
      }
      /* a forced mate in two that starts with a check, e.g. ...Qxf2+ and ...Qxf1#: the mate-in-one
         test above cannot see it, and it is exactly what a player busy grabbing material misses */
      if (!mate1) {
        var srch = new Searcher(false, Date.now() + 250);
        for (var j = 0; j < legal.length && !srch.aborted; j++) {
          var a1 = C.makeMove(pass, legal[j]);
          if (!C.inCheck(a1)) continue;
          var v = -srch.ab(a1, 2, -MATE - 1, MATE + 1, 1);
          if (!srch.aborted && v > MATE - 10) {
            out.push({ kind: 'mate', squares: [legal[j].from, legal[j].to], text: who + ' threatens checkmate in two moves, starting with ' + dots + C.san(pass, legal[j], legal) + '.' });
            break;
          }
        }
      }
    }
    return out;
  }

  /* Material the side to move can win right now, confirmed by a short search. */
  function chancesFor(s) {
    var b = s.board, me = s.turn, enemy = me === 'w' ? 'b' : 'w', legal = C.legalMoves(s), out = [];
    var mates = legal.filter(function (m) { var a = C.makeMove(s, m); return C.inCheck(a) && !C.legalMoves(a).length; });
    mates.forEach(function (m) { out.push({ kind: 'mate', san: C.san(s, m, legal), squares: [m.from, m.to] }); });
    var seen = {};
    legal.filter(function (m) { return m.captured; }).sort(function (a, c) { return VAL[a.piece] - VAL[c.piece]; }).forEach(function (m) {
      if (seen[m.to]) return;
      seen[m.to] = true;
      var g = materialGain(s, m, 2);
      if (g >= 0.8) {
        var defended = attackersOf(b, m.to, enemy).length > 0;
        out.push({ kind: 'win', san: C.san(s, m, legal), squares: [m.from, m.to], gain: g, what: NAME[m.captured], at: C.sqName(m.to), defended: defended });
      }
    });
    return out;
  }

  /* For a check that is not mate: the ways out, as short sentences. Checkmate needs all three
     closed: no safe square, no capture of the checking piece, no block. */
  function whyNotMate(s) {
    var b = s.board, side = s.turn, other = side === 'w' ? 'b' : 'w';
    var ks = b.indexOf(side === 'w' ? 'K' : 'k'), legal = C.legalMoves(s), out = [];
    var checkers = attackersOf(b, ks, other);
    if (!checkers.length || !legal.length) return out;
    var who = side === 'w' ? 'White' : 'Black', dots = side === 'b' ? '...' : '';
    var kingSq = [], kingTakes = [], caps = [], blocks = [];
    legal.forEach(function (m) {
      var san = dots + C.san(s, m, legal);
      if (m.from === ks && checkers.indexOf(m.to) >= 0) kingTakes.push(nm(b, m.to));
      else if (m.from === ks) kingSq.push(C.sqName(m.to));
      else if (checkers.indexOf(m.to) >= 0) caps.push(san);
      else blocks.push(san);
    });
    if (kingTakes.length) out.push('The king can take ' + kingTakes[0] + ': nothing protects it.');
    if (kingSq.length) out.push('The king can step to ' + joinList(kingSq, 'or') + (kingSq.length > 1 ? ', squares nothing attacks.' : ', a square nothing attacks.'));
    if (caps.length) out.push(who + ' can take the checking piece: ' + joinList(caps, 'or') + '.');
    if (blocks.length) out.push(who + ' can block the check: ' + joinList(blocks.slice(0, 3), 'or') + (blocks.length > 3 ? ', and more' : '') + '.');
    return out;
  }

  /* Why the side to move is checkmated, as short sentences. */
  function whyMate(s) {
    var b = s.board, loser = s.turn, winner = loser === 'w' ? 'b' : 'w';
    var side = loser === 'w' ? 'White' : 'Black';
    var ks = b.indexOf(loser === 'w' ? 'K' : 'k');
    var checkers = attackersOf(b, ks, winner), out = [];
    if (!checkers.length) return out;
    if (checkers.length > 1) out.push('Double check from ' + joinList(checkers.map(function (i) { return nm(b, i); })) + ': only a king move could escape both.');
    else out.push(nm(b, checkers[0]).replace(/^the/, 'The') + ' gives check.');
    var noKing = b.slice(); noKing[ks] = null;
    var kf = ks & 7, kr = ks >> 3;
    for (var dr = 1; dr >= -1; dr--) {
      for (var df = -1; df <= 1; df++) {
        if (!df && !dr) continue;
        var f = kf + df, r = kr + dr;
        if (f < 0 || f > 7 || r < 0 || r > 7) continue;
        var sq = r * 8 + f, p = b[sq], name = C.sqName(sq);
        if (p && C.colorOf(p) === loser) { out.push(name + ': blocked by ' + side + '’s own ' + NAME[p.toUpperCase()] + '.'); continue; }
        var att = attackersOf(noKing, sq, winner).map(function (i) { return nm(b, i); });
        if (p) out.push(name + ': the king cannot take ' + nm(b, sq) + ', because ' + (att.length ? joinList(att) + (att.length > 1 ? ' protect' : ' protects') + ' it.' : 'it is protected.'));
        else if (att.length) out.push(name + ': covered by ' + joinList(att) + '.');
      }
    }
    if (checkers.length === 1) {
      var c = checkers[0], cu = b[c].toUpperCase();
      var takers = attackersOf(b, c, loser).filter(function (i) { return i !== ks; });
      if (!takers.length) out.push('No ' + side + ' piece can capture ' + nm(b, c) + '.');
      takers.forEach(function (i) {
        var nb = b.slice(); nb[c] = nb[i]; nb[i] = null;
        var pins = attackersOf(nb, ks, winner).filter(function (x) { return x !== c; });
        out.push(nm(b, i).replace(/^the/, 'The') + ' cannot take it: ' + (pins.length ? 'it is pinned to the king by ' + nm(b, pins[0]) + '.' : 'the king would still be in check.'));
      });
      var cf = c & 7, cr = c >> 3, adj = Math.max(Math.abs(cf - kf), Math.abs(cr - kr)) === 1;
      if (cu === 'N') out.push('A knight’s check cannot be blocked.');
      else if (adj) out.push('The checking piece is right next to the king, so nothing can block.');
      else {
        var between = [], sf = Math.sign(kf - cf), sr = Math.sign(kr - cr);
        for (var x = cf + sf, y = cr + sr; x !== kf || y !== kr; x += sf, y += sr) between.push(C.sqName(y * 8 + x));
        out.push('Nothing can block on ' + joinList(between, 'or') + '.');
      }
    }
    return out;
  }

  var api = { evaluate: evaluate, suggest: suggest, practical: practical, opponentModel: opponentModel, materialGain: materialGain, attackersOf: attackersOf, threatsAgainst: threatsAgainst, chancesFor: chancesFor, whyMate: whyMate, whyNotMate: whyNotMate, VAL: VAL, NAME: NAME };
  root.ChessSearch = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof self !== 'undefined' ? self : this);
