/* White Repertoire (1.e4 and 1.d4): board, study mode, practice mode. */
(function () {
  'use strict';

  const C = window.ChessLite, ALL = window.REPERTOIRE, H = window.ChessSearch, PO = window.PLAYOUTS || {};
  const START = C.parseFEN(C.START);

  function famIn(rep, san) {
    const f = rep.families.find((x) => (x.moves || []).indexOf(san) >= 0) || rep.families.find((x) => x.id === 'other') || rep.families[0];
    return f.id;
  }
  /* familyPly = which move of a line decides its family: 1 (Black's first move) by default; 0 for
     the Black repertoire against White's rarer first moves. A line may also name its family (fam). */
  const famPlyOf = (rep) => (rep.familyPly == null ? 1 : rep.familyPly);
  const REPS = {};
  ALL.repertoires.forEach((rep) => {
    rep.side = rep.side || 'w';
    const built = window.Book.buildBook(C, rep.lines, rep.side);
    rep.nodes = built.nodes;
    rep.rootKey = built.rootKey;
    rep.famById = {};
    rep.families.forEach((f) => { rep.famById[f.id] = f; });
    rep.lines.forEach((l) => { l.family = l.fam || famIn(rep, l.sans[famPlyOf(rep)]); });
    REPS[rep.id] = rep;
  });
  let R = REPS.e4, nodes = R.nodes;
  const familyOfSan = (san) => famIn(R, san);

  /* Whose repertoire is shown: the user's colour, the opponent's, and their names. */
  const ME = () => R.side || 'w';
  const OPP = () => (ME() === 'w' ? 'b' : 'w');
  const MEN = () => (ME() === 'w' ? 'White' : 'Black');
  const OPPN = () => (ME() === 'w' ? 'Black' : 'White');
  const colorName = (ply) => (ply % 2 === 0 ? 'White' : 'Black');
  const isMine = (ply) => (ply % 2 === 0) === (ME() === 'w');
  const famPly = () => famPlyOf(R);
  const firstOf = (rep) => [].concat(rep.first || []);
  const repName = (rep) => (rep.side === 'b' ? `Black repertoire ${rep.title}` : `${rep.title} repertoire`);
  /* the family of the current game, from the move that decides it */
  const famNow = () => {
    if (S.sans.length <= famPly()) return null;
    if (S.line != null && R.lines[S.line]) return R.famById[R.lines[S.line].family];
    /* two systems can share a first move (1...d5 for the London mirror and the QGD): go by the
       lines that pass through the latest book position instead */
    for (let i = Math.min(S.cursor, S.sans.length); i > famPly(); i--) {
      const n = nodeOf(S.states[i]);
      if (n && n.lines.length) return R.famById[R.lines[n.lines[0]].family];
    }
    return R.famById[familyOfSan(S.sans[famPly()])];
  };

  /* Every named position, once per repertoire, with the earliest line that reaches it. */
  const NAMED = [];
  ALL.repertoires.forEach((rep) => {
    const best = new Map();
    rep.lines.forEach((line) => {
      line.keys.forEach((key, i) => {
        const node = rep.nodes.get(key);
        if (!node || !node.name) return;
        const cur = best.get(node.name);
        if (!cur || i + 1 < cur.ply) best.set(node.name, { coll: 'openings', rep: rep.id, name: node.name, line: line.index, ply: i + 1, family: line.family, kind: line.kind });
      });
    });
    const famOrder = rep.families.map((f) => f.id);
    [...best.values()]
      .sort((a, b) => famOrder.indexOf(a.family) - famOrder.indexOf(b.family) || a.line - b.line || a.ply - b.ply)
      .forEach((e) => { e.index = NAMED.length; NAMED.push(e); });
  });
  /* notes for the Openings page (js/opening-notes.js), keyed "repertoire id|name" */
  const NOTES = window.OPENING_NOTES || {};
  const noteOf = (e) => (e && e.coll === 'places' ? e.data : (e && e.coll === 'openings' && NOTES[e.rep + '|' + e.name])) || null;
  const wikiUrl = (title) => 'https://en.wikipedia.org/wiki/' + encodeURI(title);

  const $ = (sel) => document.querySelector(sel);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  const keyCache = new WeakMap(), legalCache = new WeakMap();
  const keyOf = (st) => { let k = keyCache.get(st); if (k === undefined) { k = C.positionKey(st); keyCache.set(st, k); } return k; };
  const nodeOf = (st) => nodes.get(keyOf(st)) || null;
  const legalOf = (st) => { let l = legalCache.get(st); if (!l) { l = C.legalMoves(st); legalCache.set(st, l); } return l; };
  const isBad = (e) => /\?/.test(e.nag || '');
  const plyLabel = (i, san) => (i % 2 === 0 ? (i / 2 + 1) + '.' : ((i - 1) / 2 + 1) + '...') + san;
  const firstSentence = (t) => window.Book.firstSentence(t);
  const advice = (t) => window.Book.toAdvice(t);
  const mainEdge = (n) => n.edges.find((e) => !isBad(e)) || n.edges[0];

  function edgeTag(node, edge) {
    if (edge.nag === '??') return { text: 'Blunder', cls: 'bad' };
    if (edge.nag === '?') return { text: 'Mistake', cls: 'bad' };
    if (edge.nag === '?!') return { text: 'Dubious', cls: 'warn' };
    if (node.turn === OPP()) return edge === mainEdge(node) ? { text: 'Main line', cls: 'main' } : { text: 'Alternative', cls: 'alt' };
    if (edge.nag === '!' || edge.nag === '!!') return { text: 'Strong', cls: 'main' };
    return null;
  }
  const tagHtml = (t) => (t ? `<span class="tag ${t.cls}">${t.text}</span>` : '');
  /* Hover links: squares, moves, piece phrases, files and diagonals in a note light up on the board. */
  const isLight = (i) => ((i & 7) + (i >> 3)) % 2 === 1;
  function lineSquares(a, b) {
    const fa = a & 7, ra = a >> 3, fb = b & 7, rb = b >> 3;
    if (!(fa === fb || ra === rb || Math.abs(fb - fa) === Math.abs(rb - ra))) return [a, b];
    const df = Math.sign(fb - fa), dr = Math.sign(rb - ra), out = [];
    for (let f = fa, r = ra; ; f += df, r += dr) { out.push(r * 8 + f); if (f === fb && r === rb) break; }
    return out;
  }
  const REF_RE = new RegExp([
    "diagonal from ([a-h][1-8]) to ([a-h][1-8])",
    "\\b(your|White['\u2019]s|Black['\u2019]s) (?:(light|dark)-squared )?(bishop|knight|rook|queen|king)s?\\b",
    "\\b([a-h])-(file|pawn)\\b",
    "(?:\\b\\d+\\.(?:\\.\\.)?|\\.\\.\\.|\\b)(?:[KQRBN][a-h]?[1-8]?x?|[a-h]x)?([a-h][1-8])(?:=[QRBN])?[+#]?[!?]*(?!\\w)"
  ].join('|'), 'g');
  const PIECE_CODE = { bishop: 'B', knight: 'N', rook: 'R', queen: 'Q', king: 'K' };
  function linkify(text, st) {
    if (!text) return '';
    st = st || S.states[S.cursor];
    let out = '', last = 0, m;
    REF_RE.lastIndex = 0;
    while ((m = REF_RE.exec(text))) {
      let squares = [];
      if (m[1]) squares = lineSquares(C.sqIndex(m[1]), C.sqIndex(m[2]));
      else if (m[5]) {
        const who = /^your/i.test(m[3]) ? ME() : /^white/i.test(m[3]) ? 'w' : 'b';
        const code = who === 'w' ? PIECE_CODE[m[5]] : PIECE_CODE[m[5]].toLowerCase();
        st.board.forEach((p, i) => { if (p === code && (!m[4] || (m[4] === 'light') === isLight(i))) squares.push(i); });
      } else if (m[6]) {
        const f = 'abcdefgh'.indexOf(m[6]);
        for (let r = 0; r < 8; r++) if (m[7] === 'file' || /^[Pp]$/.test(st.board[r * 8 + f] || '')) squares.push(r * 8 + f);
      } else if (m[8]) squares = [C.sqIndex(m[8])];
      if (!squares.length) continue;
      out += esc(text.slice(last, m.index)) + `<span class="sqref" data-sq="${squares.join(',')}">${esc(m[0])}</span>`;
      last = m.index + m[0].length;
    }
    return out + esc(text.slice(last));
  }

  const nagTag = (e) => ({ '??': { text: 'Blunder', cls: 'bad' }, '?': { text: 'Mistake', cls: 'bad' }, '?!': { text: 'Dubious', cls: 'warn' }, '!': { text: 'Strong', cls: 'main' }, '!!': { text: 'Brilliant', cls: 'main' } }[e.nag] || null);

  /* Easy checkmates: a separate collection of short games, played on the same board. */
  const MATES = (() => {
    const src = ALL.checkmates;
    const built = window.Book.buildBook(C, src.lines);
    const m = { id: 'mates', title: 'Checkmates', first: null, openingName: 'Checkmate', families: src.families, lines: src.lines, nodes: built.nodes, rootKey: built.rootKey, famById: {} };
    src.families.forEach((f) => { m.famById[f.id] = f; });
    src.lines.forEach((l) => { l.family = l.group || l.winner; });
    return m;
  })();
  const MATE_LIST = MATES.lines.map((l, idx) => {
    const moves = window.Book.tokenize(l.pgn).filter((t) => t.type === 'move').map((t) => t.text);
    let k = moves.findIndex((t) => /\?\?$/.test(t));
    if (k < 0) k = moves.findIndex((t) => /\?$/.test(t));
    return { coll: 'mates', rep: 'mates', name: l.title, line: idx, ply: l.sans.length, family: l.group || l.winner, winner: l.winner, index: idx, mistake: k >= 0 ? plyLabel(k, moves[k]) : '' };
  });

  /* Openings named after places (js/places.js): a catalog outside your repertoires, played on the same board. */
  const PLACES = (() => {
    const src = window.PLACE_OPENINGS || [];
    const lines = src.map((p) => ({ title: p.name, pgn: p.moves, family: 'places' }));
    const built = window.Book.buildBook(C, lines);
    const fam = { id: 'places', label: 'Places', name: 'Named after places', moves: [], system: '' };
    return { id: 'places', title: 'Named after places', first: null, openingName: 'Opening', families: [fam], famById: { places: fam }, lines, nodes: built.nodes, rootKey: built.rootKey, src };
  })();
  const PLACE_LIST = PLACES.lines.map((l, idx) => ({ coll: 'places', rep: 'places', name: l.title, line: idx, ply: l.sans.length, family: 'places', index: idx, data: PLACES.src[idx] }));

  /* ---------- state ---------- */
  const S = { mode: 'study', states: [START], sans: [], moves: [], cursor: 0, flipped: false, line: null, sel: -1, hover: null, lib: null };
  const AP = { timer: 0, until: 0 };
  const isColl = () => S.mode === 'library' || S.mode === 'mates' || S.mode === 'strategies';
  S.lastRep = 'e4';
  S.lastBySide = { w: 'e4', b: null };
  const STORE = 'white-repertoire-accuracy-v2';
  const P = {
    scope: 'all', status: 'user', firstTry: true, tries: 0, hint: null, lineRight: 0, lineTotal: 0,
    right: 0, total: 0, streak: 0, linesDone: 0, seen: new Map(), msg: null, notes: [], timer: 0, acc: loadAcc()
  };
  function loadAcc() { try { return JSON.parse(localStorage.getItem(STORE)) || {}; } catch (e) { return {}; } }
  function saveAcc() { try { localStorage.setItem(STORE, JSON.stringify(P.acc)); } catch (e) { /* storage unavailable */ } }

  function setPath(sans, cursor) {
    S.states = [START]; S.sans = []; S.moves = []; S.demo = null;
    for (const san of sans) {
      const st = S.states[S.states.length - 1];
      const m = C.moveFromSan(st, san);
      if (!m) break;
      S.sans.push(C.san(st, m, legalOf(st)));
      S.moves.push({ from: m.from, to: m.to });
      S.states.push(C.makeMove(st, m));
    }
    S.cursor = Math.max(0, Math.min(cursor == null ? S.sans.length : cursor, S.sans.length));
  }

  function pushMove(m) {
    const st = S.states[S.cursor];
    const san = C.san(st, m, legalOf(st));
    if (S.cursor < S.sans.length && S.sans[S.cursor] === san) { S.cursor++; return san; }
    S.states.length = S.cursor + 1; S.sans.length = S.cursor; S.moves.length = S.cursor;
    S.sans.push(san); S.moves.push({ from: m.from, to: m.to }); S.states.push(C.makeMove(st, m));
    S.cursor++;
    return san;
  }

  function edgeAt(i) {
    const n = nodeOf(S.states[i]);
    return n ? n.edges.find((e) => e.san === S.sans[i]) || null : null;
  }

  function openingName(upto) {
    if (upto == null) upto = S.cursor;
    for (let i = upto; i >= 1; i--) { const n = nodeOf(S.states[i]); if (n && n.name) return n.name; }
    if (upto < 1) return 'Starting position';
    return firstOf(R).indexOf(S.sans[0]) >= 0 ? R.openingName : 'Not in your repertoires';
  }

  function syncLine() {
    if (S.line == null) return;
    const ls = R.lines[S.line].sans;
    for (let i = 0; i < Math.min(ls.length, S.sans.length); i++) if (ls[i] !== S.sans[i]) { S.line = null; return; }
  }

  /* ---------- board ---------- */
  const boardEl = $('#board'), squaresEl = $('#squares'), piecesEl = $('#pieces'), arrowsEl = $('#arrows');
  const sqEls = new Array(64);
  let pieceList = [];

  const squareAt = (col, row) => (S.flipped ? row * 8 + (7 - col) : (7 - row) * 8 + col);
  const colRow = (sq) => (S.flipped ? [7 - (sq & 7), sq >> 3] : [sq & 7, 7 - (sq >> 3)]);
  const pieceSrc = (p) => 'assets/pieces/' + (p === p.toUpperCase() ? 'w' : 'b') + p.toUpperCase() + '.png';

  function buildSquares() {
    squaresEl.innerHTML = '';
    for (let row = 0; row < 8; row++) {
      for (let col = 0; col < 8; col++) {
        const sq = squareAt(col, row), f = sq & 7, r = sq >> 3;
        const el = document.createElement('div');
        el.className = 'sq ' + ((f + r) % 2 === 0 ? 'd' : 'l');
        if (col === 0) el.insertAdjacentHTML('beforeend', `<span class="coord rank">${r + 1}</span>`);
        if (row === 7) el.insertAdjacentHTML('beforeend', `<span class="coord file">${'abcdefgh'[f]}</span>`);
        sqEls[sq] = el;
        squaresEl.appendChild(el);
      }
    }
  }

  function place(el, sq) {
    const [c, r] = colRow(sq);
    el.style.transform = `translate(${c * 100}%, ${r * 100}%)`;
  }

  function syncPieces(board, animate, mv) {
    piecesEl.classList.toggle('instant', !animate);
    const want = [];
    for (let i = 0; i < 64; i++) if (board[i]) want.push({ sq: i, p: board[i], item: null });
    const pool = pieceList.slice();
    const take = (pred) => { const k = pool.findIndex(pred); return k < 0 ? null : pool.splice(k, 1)[0]; };
    if (mv) {
      const w = want.find((x) => x.sq === mv.to);
      if (w) w.item = take((c) => c.sq === mv.from && c.p === w.p);
    }
    for (const w of want) if (!w.item) w.item = take((c) => c.sq === w.sq && c.p === w.p);
    for (const w of want) {
      if (w.item) continue;
      let best = -1, bd = 1e9;
      pool.forEach((c, k) => {
        if (c.p !== w.p) return;
        const d = Math.abs((c.sq & 7) - (w.sq & 7)) + Math.abs((c.sq >> 3) - (w.sq >> 3));
        if (d < bd) { bd = d; best = k; }
      });
      if (best >= 0) w.item = pool.splice(best, 1)[0];
    }
    const next = [];
    for (const w of want) {
      if (w.item) {
        w.item.sq = w.sq;
        w.item.el.classList.remove('dragging');
        place(w.item.el, w.sq);
        next.push(w.item);
      } else {
        const el = document.createElement('img');
        el.className = 'pc' + (animate ? ' enter' : '');
        el.src = pieceSrc(w.p); el.alt = ''; el.draggable = false;
        place(el, w.sq);
        piecesEl.appendChild(el);
        if (animate) requestAnimationFrame(() => requestAnimationFrame(() => el.classList.remove('enter')));
        next.push({ el, sq: w.sq, p: w.p });
      }
    }
    for (const c of pool) {
      if (animate) { c.el.classList.add('leave'); setTimeout(() => c.el.remove(), 200); } else c.el.remove();
    }
    pieceList = next;
    if (!animate) { void piecesEl.offsetWidth; piecesEl.classList.remove('instant'); }
  }

  const ARROW = { white: '#f0a531', black: '#2f6fd6', bad: '#d4452c' };
  /* cr: optional square-to-(column,row) mapping for the Strategies mini boards. The main board calls
     this through list.map(arrowSvg), which passes the array index as the second argument, so anything
     that is not a function must fall back to the main board's mapping. */
  function arrowSvg(a, cr) {
    cr = typeof cr === 'function' ? cr : colRow;
    const [c1, r1] = cr(a.from), [c2, r2] = cr(a.to);
    const x1 = c1 + 0.5, y1 = r1 + 0.5, x2 = c2 + 0.5, y2 = r2 + 0.5;
    const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy), ux = dx / len, uy = dy / len;
    const head = 0.42, hw = 0.25, w = a.width || 0.16;
    const sx = x1 + ux * 0.2, sy = y1 + uy * 0.2, bx = x2 - ux * head, by = y2 - uy * head;
    const f = (n) => n.toFixed(3);
    return `<g opacity="${a.opacity}"><line x1="${f(sx)}" y1="${f(sy)}" x2="${f(bx)}" y2="${f(by)}" stroke="${a.color}" stroke-width="${w}" stroke-linecap="round"/>` +
      `<polygon points="${f(x2)},${f(y2)} ${f(bx - uy * hw)},${f(by + ux * hw)} ${f(bx + uy * hw)},${f(by - ux * hw)}" fill="${a.color}"/></g>`;
  }

  function renderArrows() {
    const list = [];
    if (S.mode === 'practice') {
      if (P.hint) list.push({ from: P.hint.from, to: P.hint.to, color: ARROW.white, opacity: 0.92, width: 0.17 });
    } else if (isColl() || (S.demo && S.cursor >= S.demo.from)) {
      if (S.cursor < S.sans.length) {
        const m = S.moves[S.cursor];
        list.push({ from: m.from, to: m.to, color: isMine(S.cursor) ? ARROW.white : ARROW.black, opacity: 0.85, width: 0.16 });
      }
    } else {
      const n = nodeOf(S.states[S.cursor]);
      const help = (!n || !n.edges.length) && S.mode === 'study' ? HELP.get(keyOf(S.states[S.cursor])) : null;
      if (help && S.states[S.cursor].turn === ME()) {
        (help.prac && help.prac.length ? help.prac : help.sugg).forEach((c, k) => list.push({ from: c.move.from, to: c.move.to, color: ARROW.white, opacity: k === 0 ? 0.88 : 0.3, width: k === 0 ? 0.17 : 0.12 }));
      }
      const replies = (!n || !n.edges.length) && S.mode === 'study' ? REPLY.get(keyOf(S.states[S.cursor])) : null;
      if (replies) replies.forEach((r) => {
        const focus = S.hover === r.san;
        list.push({ from: r.m.from, to: r.m.to, color: r.kind === 'attack' || r.kind === 'check' ? ARROW.bad : ARROW.black, opacity: focus ? 0.9 : 0.28, width: focus ? 0.17 : 0.12 });
      });
      if (n && n.edges.length) {
        if (n.turn === ME()) {
          n.edges.forEach((e, k) => list.push({ from: e.from, to: e.toSq, color: ARROW.white, opacity: k === 0 ? 0.88 : 0.32, width: k === 0 ? 0.17 : 0.12 }));
        } else {
          const nextSan = S.cursor < S.sans.length ? S.sans[S.cursor] : null;
          n.edges.forEach((e) => {
            const focus = S.hover ? S.hover === e.san : nextSan === e.san;
            list.push({ from: e.from, to: e.toSq, color: isBad(e) ? ARROW.bad : ARROW.black, opacity: focus ? 0.9 : 0.26, width: focus ? 0.17 : 0.12 });
          });
        }
      }
    }
    list.sort((a, b) => a.opacity - b.opacity);
    arrowsEl.innerHTML = list.map(arrowSvg).join('');
  }

  function renderHighlights() {
    const st = S.states[S.cursor];
    for (let i = 0; i < 64; i++) sqEls[i].classList.remove('last', 'sel', 'check', 'target', 'capture');
    if (S.cursor > 0) { const m = S.moves[S.cursor - 1]; sqEls[m.from].classList.add('last'); sqEls[m.to].classList.add('last'); }
    if (C.inCheck(st)) sqEls[st.board.indexOf(st.turn === 'w' ? 'K' : 'k')].classList.add('check');
    if (S.sel >= 0) {
      sqEls[S.sel].classList.add('sel');
      for (const m of legalOf(st)) if (m.from === S.sel) sqEls[m.to].classList.add(st.board[m.to] || m.ep ? 'capture' : 'target');
    }
    renderArrows();
  }

  function flashWrong(from, to) {
    [from, to].forEach((sq) => sqEls[sq].classList.add('wrong'));
    setTimeout(() => [from, to].forEach((sq) => sqEls[sq] && sqEls[sq].classList.remove('wrong')), 450);
  }

  /* ---------- pointer input ---------- */
  let drag = null;
  function sqFromPoint(x, y) {
    const r = boardEl.getBoundingClientRect();
    const col = Math.floor(((x - r.left) / r.width) * 8), row = Math.floor(((y - r.top) / r.height) * 8);
    return col < 0 || col > 7 || row < 0 || row > 7 ? -1 : squareAt(col, row);
  }
  function canPick(p) {
    const st = S.states[S.cursor];
    if (C.colorOf(p) !== st.turn) return false;
    if (S.mode === 'practice') return P.status === 'user' && st.turn === ME();
    return S.mode === 'study';
  }
  const targetsFrom = (sq) => legalOf(S.states[S.cursor]).filter((m) => m.from === sq).map((m) => m.to);

  boardEl.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    const sq = sqFromPoint(e.clientX, e.clientY);
    if (sq < 0) return;
    const st = S.states[S.cursor], p = st.board[sq];
    if (S.sel >= 0 && sq !== S.sel && targetsFrom(S.sel).indexOf(sq) >= 0) {
      const from = S.sel; S.sel = -1; attempt(from, sq); return;
    }
    if (p && canPick(p)) {
      S.sel = sq; renderHighlights();
      const item = pieceList.find((x) => x.sq === sq);
      drag = { from: sq, item, x0: e.clientX, y0: e.clientY, moved: false };
      try { boardEl.setPointerCapture(e.pointerId); } catch (err) { /* pointer already released */ }
      e.preventDefault();
    } else if (S.sel >= 0) { S.sel = -1; renderHighlights(); }
  });
  boardEl.addEventListener('pointermove', (e) => {
    if (!drag || !drag.item) return;
    if (!drag.moved && Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0) < 5) return;
    drag.moved = true;
    const r = boardEl.getBoundingClientRect(), size = r.width / 8;
    drag.item.el.classList.add('dragging');
    drag.item.el.style.transform = `translate(${e.clientX - r.left - size / 2}px, ${e.clientY - r.top - size / 2}px)`;
  });
  function endDrag(e, cancelled) {
    if (!drag) return;
    const d = drag; drag = null;
    if (!d.moved) return;
    const to = cancelled ? -1 : sqFromPoint(e.clientX, e.clientY);
    if (to >= 0 && to !== d.from && targetsFrom(d.from).indexOf(to) >= 0) { S.sel = -1; attempt(d.from, to); return; }
    d.item.el.classList.remove('dragging');
    place(d.item.el, d.from);
  }
  boardEl.addEventListener('pointerup', (e) => endDrag(e, false));
  boardEl.addEventListener('pointercancel', (e) => endDrag(e, true));

  function attempt(from, to) {
    const st = S.states[S.cursor];
    const cands = legalOf(st).filter((m) => m.from === from && m.to === to);
    if (!cands.length) { render(false); return; }
    const m = cands.find((x) => !x.promo || x.promo === 'Q');
    if (S.mode === 'practice') practiceMove(m); else studyMove(m);
  }

  /* ---------- study ---------- */
  function studyMove(m) {
    pushMove(m);
    S.demo = null;
    const switched = autoRep();
    S.sel = -1; S.hover = null;
    syncLine();
    render(true, { from: m.from, to: m.to });
    if (switched) toast(`Switched to your ${repName(R)}`);
  }

  /* If the game's first move belongs to the other repertoire, switch to it. */
  /* the repertoire of the same colour that covers this first move of the game */
  function repForFirst(san) { return ALL.repertoires.find((r) => r.side === ME() && firstOf(r).indexOf(san) >= 0) || null; }
  function autoRep() {
    const first = S.sans[0];
    if (!first || firstOf(R).indexOf(first) >= 0) return false;
    const rep = repForFirst(first);
    if (!rep) return false;
    applyRep(rep.id);
    writeHash(rep.id);
    S.line = null;
    return true;
  }

  let toastTimer = 0;
  function toast(text) {
    const el = $('#toast');
    el.textContent = text;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2400);
  }
  function playSan(san) {
    const m = C.moveFromSan(S.states[S.cursor], san);
    if (m) studyMove(m);
  }
  function goTo(i) {
    i = Math.max(0, Math.min(i, S.sans.length));
    if (i === S.cursor) return;
    let mv = null;
    if (i === S.cursor + 1) mv = S.moves[S.cursor];
    else if (i === S.cursor - 1) { const m = S.moves[i]; mv = { from: m.to, to: m.from }; }
    S.cursor = i; S.sel = -1; S.hover = null;
    render(true, mv);
  }
  function forward() {
    if (S.mode === 'practice') return;
    if (S.cursor < S.sans.length) { goTo(S.cursor + 1); return; }
    if (S.mode !== 'study') return;
    const n = nodeOf(S.states[S.cursor]);
    if (n && n.edges.length) playSan(mainEdge(n).san);
  }
  function back() { if (S.mode !== 'practice' && S.cursor > 0) goTo(S.cursor - 1); }

  /* ---------- autoplay (Openings page) ---------- */
  function updatePlayButton() {
    const b = $('#lib-play');
    if (b) b.textContent = AP.timer ? 'Pause' : (S.cursor >= S.sans.length ? 'Replay' : 'Play');
    const d = $('#demo-play');
    if (d) d.textContent = AP.timer ? 'Pause' : 'Play the rest';
  }
  function stopAutoplay() {
    if (AP.timer) { clearInterval(AP.timer); AP.timer = 0; }
    updatePlayButton();
  }
  function startAutoplay(until, ms) {
    stopAutoplay();
    if (S.cursor >= S.sans.length) goTo(0);
    AP.until = Math.min(until, S.sans.length);
    if (S.cursor >= AP.until) AP.until = S.sans.length;
    AP.timer = setInterval(() => {
      if (!(isColl() || S.demo) || S.cursor >= AP.until) { stopAutoplay(); return; }
      goTo(S.cursor + 1);
      if (S.cursor >= AP.until) stopAutoplay();
    }, ms);
    updatePlayButton();
  }

  function branchPly(line) {
    const famMain = R.lines.find((l) => l.family === line.family);
    if (famMain === line) return 1;
    for (let i = 0; i < line.sans.length; i++) if (famMain.sans[i] !== line.sans[i]) return i;
    return 1;
  }

  function loadLine(li) {
    const line = R.lines[li];
    if (S.mode !== 'study') setMode('study', { keepPath: true });
    setPath(line.sans, branchPly(line));
    S.line = li; S.sel = -1; S.hover = null;
    const det = document.querySelector(`.fam[data-fam="${line.family}"]`);
    if (det) det.open = true;
    render(false);
  }

  function renderMoves() {
    const list = $('#moves');
    if (!S.sans.length) {
      list.innerHTML = `<li><p class="moves-empty">No moves yet. ${ME() === 'w' ? `Play ${esc(R.title)}` : 'Play White’s first move'} on the board or press the forward arrow.</p></li>`;
      return;
    }
    const cell = (i) => {
      if (i >= S.sans.length) return '<span></span>';
      const e = edgeAt(i), demo = S.demo && i >= S.demo.from;
      const cls = ['mv', i === S.cursor - 1 ? 'cur' : '', i >= S.cursor ? 'future' : '', demo ? 'demo' : e ? '' : 'off'].join(' ').trim();
      return `<button type="button" class="${cls}" data-ply="${i}">${esc(S.sans[i])}${e && e.nag ? esc(e.nag) : ''}</button>`;
    };
    let html = '';
    for (let i = 0; i < S.sans.length; i += 2) html += `<li><span class="no">${i / 2 + 1}.</span>${cell(i)}${cell(i + 1)}</li>`;
    list.innerHTML = html;
    const cur = list.querySelector('.cur');
    if (cur) {
      const top = cur.offsetTop - list.offsetTop;
      if (top < list.scrollTop || top > list.scrollTop + list.clientHeight - 30) list.scrollTop = top - list.clientHeight / 2;
    } else list.scrollTop = 0;
  }

  function renderStudy() {
    const st = S.states[S.cursor], n = nodeOf(st), i = S.cursor;
    const lib = isColl(), mate = R === MATES, cat = R === PLACES;
    let fam = 'Starting position';
    if (mate) fam = `Easy checkmates · ${S.lib ? R.famById[S.lib.family].label : ''}`;
    else if (cat) fam = `Named after ${S.lib ? S.lib.data.place : 'a place'}`;
    else if (S.sans[0] && firstOf(R).indexOf(S.sans[0]) < 0) fam = `Not ${R.title}`;
    else if (i > famPly()) { const f = famNow(); if (f) fam = `${isMine(famPly()) ? '' : 'vs '}${f.label} · ${f.name}`; }
    else if (i >= 1) fam = `After ${plyLabel(0, S.sans[0])}`;
    $('#fam-label').textContent = lib && !mate && !cat ? `${R.title} repertoire · ${fam}` : fam;
    $('#opening-name').textContent = (mate || cat) && S.lib ? S.lib.name : openingName();
    $('#lib-back').textContent = mate ? '← All checkmates' : '← All named openings';
    const bs = $('#book-state');
    const inDemo = S.demo && i > S.demo.from;
    bs.hidden = lib && !inDemo;
    bs.textContent = inDemo ? 'Demo game: computer (White) against a sub-1000 opponent' : n ? 'In your book' : 'Out of book';
    bs.classList.toggle('off', !n && !inDemo);
    $('#lib-bar').hidden = !lib;
    updatePlayButton();

    let note;
    if (i === 0 && mate) {
      note = `<div class="eyebrow">${esc(S.lib.name)}</div><p class="note-text">Watch the losing side's mistake and the mate that follows. Press Play, or step through with the arrows. Each move is explained here.</p>`;
    } else if (i === 0 && lib) {
      note = `<div class="eyebrow">${esc(S.lib.name)}</div><p class="note-text">Press Play to watch the line, or step through it with the arrows. The explanation for each move appears here.</p>`;
    } else if (i === 0) {
      const other = ALL.repertoires.find((r) => r.id !== R.id && r.side === ME());
      note = ME() === 'w'
        ? `<div class="eyebrow">How to use this</div><p class="note-text">Every line in this repertoire starts with ${esc(R.title)}. Pick a line on the left, press the forward arrow, or make moves on the board yourself. Orange arrows show your move; blue arrows show Black's options.` +
          (other ? ` Play ${esc(other.title)} instead and the page switches to that repertoire.` : '') + `</p>`
        : `<div class="eyebrow">How to use this</div><p class="note-text">You play Black, so the board is turned around. Make White’s move on the board, pick a line on the left, or press the forward arrow. Blue arrows show White’s options; orange arrows show your answer. If White starts with a move another of your Black repertoires covers, the page switches to it.</p>`;
    } else {
      const e = edgeAt(i - 1), from = nodeOf(S.states[i - 1]);
      const minePly = isMine(i - 1);
      const demoMove = S.demo && i - 1 >= S.demo.from;
      const t = demoMove ? { text: 'Demo', cls: 'alt' } : e ? (mate || cat ? nagTag(e) : edgeTag(from, e)) : { text: 'Not in book', cls: 'bad' };
      const text = demoMove ? (minePly ? whyAtPly(null, i - 1, 'past') : demoOppDesc(i - 1, 'past'))
        : cat && e ? (i === S.sans.length && S.lib ? `This move gives the ${S.lib.name} its name. The notes below the board explain it.` : '')
        : e ? (e.comment || (minePly && !mate ? whyAtPly(e, i - 1, 'past') : ''))
        : (minePly ? whyAtPly(null, i - 1, 'past') + (S.mode === 'study' ? compareYourMove(i) : '')
          : (autoOppDesc(S.states[i - 1], S.sans[i - 1]) || 'A move your book does not cover.'));
      note = `<div class="eyebrow">${mate || cat || demoMove || !minePly ? `${colorName(i - 1)}’s move` : 'Your move'}</div>` +
        `<div class="note-head" style="margin-top:6px"><span class="note-move">${esc(plyLabel(i - 1, S.sans[i - 1]))}${e && e.nag ? esc(e.nag) : ''}</span>${tagHtml(t)}</div>` +
        `<p class="note-text">${linkify(text || '')}</p>`;
    }
    if (i > 0 && C.inCheck(st) && !legalOf(st).length) note += whyMateHtml(st);
    /* your check that is not mate: show the ways out, so "why isn't this checkmate?" answers itself */
    else if (i > 0 && C.inCheck(st) && isMine(i - 1) && R !== MATES && R !== PLACES) note += whyNotMateHtml(st);
    $('#note').innerHTML = note;
    /* the opening's notes sit below the board, re-drawn each move so square links match the position */
    const opn = $('#op-notes'), opHtml = lib && !mate && S.lib ? notesHtml(S.lib) : '';
    opn.innerHTML = opHtml;
    opn.hidden = !opHtml;

    let next;
    if (S.demo && i >= S.demo.from) {
      next = demoNext(i);
    } else if (lib) {
      next = libraryNext(i);
      /* a strategy that explains this opening stays linked for the whole line */
      if (!mate && S.lib) next += relatedStrats(S.lib.name).map((st) => `<p class="small" style="margin:14px 0 0"><button type="button" class="linkish" data-act="strat-open" data-id="${st.id}">Strategy: ${esc(st.title)}</button></p>`).join('');
    } else if (!n) {
      next = legalOf(st).length ? (st.turn === ME() ? helpCard(st, i) : replyCard(st, i))
        : `<div class="callout oob"><b>Out of book</b><p>The game is over.</p>` +
          `<ol class="principles">${ALL.principles.map((p) => `<li>${linkify(p)}</li>`).join('')}</ol>` +
          `<button type="button" class="btn" data-act="back-to-book">Back to the last book position</button></div>`;
    } else if (!n.edges.length) {
      const f = famNow();
      const po = playoutTitleHere();
      next = `<div class="callout end"><b>End of your preparation</b><p>From here, follow the plan in the note above. If ${OPPN()} does something else, use the principles: develop, castle, and look for what ${OPPN()}'s move left undefended.</p>` +
        `<div class="btn-row">` + (po ? `<button type="button" class="btn primary" data-act="demo-start" data-title="${esc(po)}">Play it out to checkmate</button>` : '') +
        (f ? `<button type="button" class="btn" data-act="practice-fam" data-fam="${f.id}">Practice the ${esc(f.label === 'Other' ? 'rare-reply' : f.label)} lines</button>` : '') + `</div></div>`;
      /* the book stops here, but the game does not: show what the computer expects next */
      if (legalOf(st).length) next += `<div style="margin-top:14px">${st.turn === OPP() ? replyCard(st, i, true) : helpCard(st, i, true)}</div>`;
    } else if (n.turn === ME()) {
      const e = n.edges[0], child = nodes.get(e.to);
      const named = child.name && child.name !== openingName() ? `<small>${esc(child.name)}</small>` : '';
      const watch = H.threatsAgainst(st, ME()).slice(0, 2);
      const alts = n.edges.slice(1);
      next = (watch.length ? `<div class="watch"><b>Watch out:</b> ${watch.map((t) => linkify(t.text)).join(' ')}</div>` : '') +
        `<div class="next-title"><span class="eyebrow">Your move</span></div>` +
        `<button type="button" class="big-move" data-san="${esc(e.san)}">${esc(plyLabel(i, e.san))}${esc(e.nag)}${named}</button>` +
        `<p class="why"><b>Why:</b> ${linkify(whyAtPly(e, i, 'adv'))}</p>` +
        (alts.length ? `<div class="alts"><div class="eyebrow">Also in your book</div>` + alts.map((a) => {
          const ch = nodes.get(a.to);
          return `<div class="alt-row"><button type="button" class="alt-move" data-san="${esc(a.san)}">${esc(plyLabel(i, a.san))}</button>` +
            `<span class="small">${ch.name ? `<b>${esc(ch.name)}.</b> ` : ''}${linkify(firstSentence(advice(a.comment)))}</span></div>`;
        }).join('') + `</div>` : '');
    } else {
      const nextSan = S.cursor < S.sans.length ? S.sans[S.cursor] : null;
      const cur = openingName();
      next = `<div class="next-title"><span class="eyebrow">If ${OPPN()} plays…</span><span class="small muted">then you play</span></div><div class="opts">` +
        n.edges.map((e) => {
          const child = nodes.get(e.to);
          const bm = C.moveFromSan(st, e.san), cs = C.makeMove(st, bm);
          const desc = child.name && child.name !== cur ? child.name : (firstSentence(e.comment) || autoOppDesc(st, e.san));
          const w = child.edges[0];
          const why = w ? (w.comment ? advice(w.comment) : autoReason(cs, w.san, bm, !!bm.captured, 'adv')) : '';
          const reply = w
            ? `<span class="opt-reply"><span class="opt-arrow" aria-hidden="true">→</span><b>${esc(plyLabel(i + 1, w.san))}${esc(w.nag)}</b> ${linkify(why, cs)}</span>`
            : `<span class="opt-reply muted">Your preparation ends here; follow the plan in the note.</span>`;
          return `<button type="button" class="opt${e.san === nextSan ? ' is-next' : ''}" data-san="${esc(e.san)}">` +
            `<span class="opt-san">${esc(plyLabel(i, e.san))}${esc(e.nag)}</span>${tagHtml(edgeTag(n, e))}<span></span>` +
            `<span class="opt-desc">${linkify(desc)}</span>${reply}</button>`;
        }).join('') +
        `<div class="opt opt-else"><span class="opt-san">Anything else</span><span></span><span></span>` +
        `<span class="opt-reply"><span class="opt-arrow" aria-hidden="true">→</span>${linkify(fallbackAdvice(i))}</span></div></div>`;
    }
    $('#next').innerHTML = next;
  }

  /* A reason for a White move that has no note, worked out from the position.
     form 'adv' = advice before the move, 'past' = note after it. */
  const PIECE = { P: 'pawn', N: 'knight', B: 'bishop', R: 'rook', Q: 'queen', K: 'king' };
  function autoReason(st, san, prev, prevCaptured, form) {
    const m = C.moveFromSan(st, san);
    if (!m) return '';
    const past = form === 'past';
    const V = (a, p) => (past ? p : a);
    /* everything below is from the mover's point of view, so it works for White and Black moves */
    const me = st.turn, them = me === 'w' ? 'b' : 'w', fwd = me === 'w' ? 1 : -1, home = me === 'w' ? 0 : 7;
    const U = (p) => p.toUpperCase(), own = (p) => !!p && C.colorOf(p) === me, foe = (p) => !!p && C.colorOf(p) === them;
    const myPawn = me === 'w' ? 'P' : 'p', myBishop = me === 'w' ? 'B' : 'b';
    const to = C.sqName(m.to), after = C.makeMove(st, m), check = C.inCheck(after);
    const b = st.board;
    const VAL = { P: 1, N: 3, B: 3, R: 5, Q: 9, K: 0 };
    const balance = (bd) => bd.reduce((s, p) => (p ? s + (C.colorOf(p) === me ? 1 : -1) * VAL[U(p)] : s), 0);
    /* the two squares a pawn of the mover standing on sq attacks */
    const pawnTargets = (sq) => [-1, 1].map((df) => {
      const ff = (sq & 7) + df, rr = (sq >> 3) + fwd;
      return ff >= 0 && ff < 8 && rr >= 0 && rr < 8 ? rr * 8 + ff : -1;
    }).filter((t) => t >= 0);
    const isDev = (mv) => (mv.from >> 3) === home && ((mv.piece === 'N' && [1, 6].indexOf(mv.from & 7) >= 0) || (mv.piece === 'B' && [2, 5].indexOf(mv.from & 7) >= 0));
    if (check && !C.legalMoves(after).length) return V('Give checkmate: the game ends here.', 'Gave checkmate.');
    if (m.castle) return V('Castle, so your king is safe and your rook can join the game.', 'Castled, so your king is safe and your rook can join the game.');
    if (C.inCheck(st) && !m.captured) {
      if (m.piece === 'K') return V('Move the king out of check.', 'Moved the king out of check.');
      const dev = isDev(m);
      return V(`Block the check${dev ? ` and develop your ${PIECE[m.piece]} to ${to}` : ` with the ${PIECE[m.piece]}`}.`,
        `Blocked the check${dev ? ` and developed your ${PIECE[m.piece]} to ${to}` : ` with the ${PIECE[m.piece]}`}.`);
    }
    if (m.captured) {
      if (prev && prev.to === m.to && prevCaptured) return V(`Take back the ${PIECE[m.captured]} on ${to}.`, `Took back the ${PIECE[m.captured]} on ${to}.`);
      if (balance(b) < 0 && balance(after.board) <= 0) return V(`Win back the ${PIECE[m.captured]} on ${to}.`, `Won back the ${PIECE[m.captured]} on ${to}.`);
      const what = PIECE[m.captured];
      if (m.captured === m.piece && m.piece !== 'P') return V(`Trade ${what}s on ${to}.`, `Traded ${what}s on ${to}.`);
      return V(`Take the ${what} on ${to}${check ? ', with check' : ''}.`, `Took the ${what} on ${to}${check ? ', with check' : ''}.`);
    }
    if (check) return V(`Give check with the ${PIECE[m.piece]}.`, `Gave check with the ${PIECE[m.piece]}.`);
    if (m.piece === 'P') {
      for (const t of pawnTargets(m.to)) {
        const p = after.board[t];
        if (foe(p) && U(p) !== 'P') return V(`Attack the ${PIECE[U(p)]} on ${C.sqName(t)} with a pawn.`, `Attacked the ${PIECE[U(p)]} on ${C.sqName(t)} with a pawn.`);
      }
      for (const t of pawnTargets(m.to)) {
        const p = after.board[t];
        if (own(p) && U(p) !== 'P' && U(p) !== 'K' && C.isAttacked(b, t, them)) {
          return V(`Defend your ${PIECE[U(p)]} on ${C.sqName(t)} with a pawn.`, `Defended your ${PIECE[U(p)]} on ${C.sqName(t)} with a pawn.`);
        }
      }
      /* an e- or d-pawn leaving its start square while the bishop behind it is still at home */
      const start = home * 8 + 8 * fwd;
      const opens = (m.from === start + 4 && b[home * 8 + 5] === myBishop) || (m.from === start + 3 && b[home * 8 + 2] === myBishop);
      if ((me === 'w' ? ['d4', 'e4'] : ['d5', 'e5']).indexOf(to) >= 0) {
        const otherFile = to[0] === 'd' ? 4 : 3;
        const second = b[3 * 8 + otherFile] === myPawn || b[4 * 8 + otherFile] === myPawn;
        if (second) return V('Take the center with a second pawn.', 'Took the center with a second pawn.');
        return V(`Take the center${opens ? ' and open a path for your bishop' : ''}.`, `Took the center${opens ? ' and opened a path for your bishop' : ''}.`);
      }
      for (const t of pawnTargets(m.to)) {
        if (after.board[t] === myPawn && /^[de][45]$/.test(C.sqName(t))) {
          const extra = opens ? V(' and open a path for your bishop', ' and opened a path for your bishop') : '';
          return V(`Support your ${C.sqName(t)} pawn${extra}.`, `Supported your ${C.sqName(t)} pawn${extra}.`);
        }
      }
      if (opens) return V('Open a path for your bishop.', 'Opened a path for your bishop.');
    }
    /* does the moved piece now attack something worth noting? */
    let hit = '';
    if (H && m.piece !== 'K') {
      let best = -1;
      for (let t = 0; t < 64; t++) {
        const p = after.board[t];
        if (!foe(p) || U(p) === 'K') continue;
        if (H.attackersOf(after.board, t, me).indexOf(m.to) < 0) continue;
        const loose = !H.attackersOf(after.board, t, them).length;
        if ((H.VAL[U(p)] > H.VAL[m.piece] || loose) && (best < 0 || H.VAL[U(p)] > H.VAL[U(after.board[best])])) best = t;
      }
      if (best >= 0) hit = `, where it attacks the ${PIECE[U(after.board[best])]} on ${C.sqName(best)}`;
    }
    /* does the moved piece now protect one of your pieces that is under attack and had no
       defender? That is often the whole point of the square it goes to (e.g. after a fork). */
    let guard = '';
    if (H && m.piece !== 'K') {
      for (let t = 0; t < 64 && !guard; t++) {
        const p = after.board[t];
        if (!own(p) || U(p) === 'K' || t === m.to) continue;
        if (!C.isAttacked(after.board, t, them)) continue;
        if (H.attackersOf(after.board, t, me).indexOf(m.to) < 0 || H.attackersOf(b, t, me).length) continue;
        guard = V(`, and protect your ${PIECE[U(p)]} on ${C.sqName(t)}, which is under attack`, `, and protected your ${PIECE[U(p)]} on ${C.sqName(t)}, which was under attack`);
      }
    }
    const extra = hit + guard;
    if (isDev(m)) {
      return V(`Develop your ${PIECE[m.piece]} to ${to}${extra}.`, `Developed your ${PIECE[m.piece]} to ${to}${extra}.`);
    }
    if (m.piece !== 'K' && m.piece !== 'P' && C.isAttacked(b, m.from, them)) {
      return V(`Move the ${PIECE[m.piece]} out of attack, to ${to}${extra}.`, `Moved the ${PIECE[m.piece]} out of attack, to ${to}${extra}.`);
    }
    if (guard) return V(`Bring the ${PIECE[m.piece]} to ${to}${extra}.`, `Brought the ${PIECE[m.piece]} to ${to}${extra}.`);
    if (m.piece === 'R') return V(`Bring the rook to the ${to[0]}-file${hit}.`, `Brought the rook to the ${to[0]}-file${hit}.`);
    if (m.piece === 'Q') return V(`Bring the queen to ${to}${hit}.`, `Brought the queen to ${to}${hit}.`);
    return V('Continue with your setup.', 'Continued with your setup.');
  }
  /* Short label for an opponent's move with no note, for the "If Black/White plays" list. */
  function autoOppDesc(st, san) {
    const m = C.moveFromSan(st, san);
    if (!m) return '';
    if (m.castle) return 'Castling.';
    if (m.captured) return `A capture on ${C.sqName(m.to)}.`;
    const home = st.turn === 'w' ? 0 : 7;
    if ((m.from >> 3) === home && ((m.piece === 'N' && [1, 6].indexOf(m.from & 7) >= 0) || (m.piece === 'B' && [2, 5].indexOf(m.from & 7) >= 0))) return `Development of the ${PIECE[m.piece]}.`;
    return '';
  }
  /* Reason for a White move: its note if it has one, otherwise one worked out from the position.
     ply = index of the White move in the current path (its previous move is S.moves[ply - 1]). */
  function whyAtPly(edge, ply, form) {
    if (edge && edge.comment) return form === 'past' ? edge.comment : advice(edge.comment);
    const prev = ply > 0 ? S.moves[ply - 1] : null;
    const prevCaptured = ply > 0 && !!S.states[ply - 1].board[prev.to];
    return autoReason(S.states[ply], edge ? edge.san : S.sans[ply], prev, prevCaptured, form);
  }

  /* ---------- help outside the book ---------- */
  const HELP = new Map();
  let helpPending = null;
  function scheduleHelp(st) {
    const k = keyOf(st);
    if (HELP.has(k) || helpPending === k) return;
    helpPending = k;
    setTimeout(() => {
      const pr = H.practical(st, { timeMs: 3500 });
      const res = { threats: H.threatsAgainst(st, st.turn), chances: H.chancesFor(st), sugg: pr.safe.slice(0, 3), prac: pr.practical.slice(0, 3) };
      HELP.set(k, res);
      helpPending = null;
      if (S.mode === 'study') { renderStudy(); renderArrows(); }
    }, 40);
  }
  /* Where White ends up after the exchanges the computer sees (not just what this one move takes),
     so a recapture in the middle of a trade is not reported as "wins the queen". st = position
     before the move, White to move. */
  function finalBalance(c, st) { return H.evaluate(st, true) / 100 + c.gain; }
  function outcomeText(c, st) {
    if (c.mateIn) return `mate in ${c.mateIn}`;
    if (c.matedIn) return 'gets mated';
    /* in points (pawn 1, knight or bishop 3, rook 5, queen 9): "a queen ahead" read as if a queen
       were won, when the lead was really a rook, a knight and a pawn */
    const f = finalBalance(c, st), n = Math.round(Math.abs(f));
    if (f > -0.8 && f < 0.8) return 'material ends level';
    return `ends ${n} point${n === 1 ? '' : 's'} ${f > 0 ? 'ahead' : 'behind'}`;
  }
  function outcomeTag(c, st) {
    const f = c.mateIn || c.matedIn ? 0 : finalBalance(c, st);
    const cls = c.mateIn || f >= 0.8 ? 'main' : c.matedIn || f <= -0.8 ? 'bad' : 'alt';
    return `<span class="tag ${cls}">${outcomeText(c, st)}</span>`;
  }

  /* ---------- Black to move outside the book: likely replies and your answers ---------- */
  const REPLY = new Map();
  let replyPending = null;
  const sameMove = (a, b) => a.from === b.from && a.to === b.to && (a.promo || '') === (b.promo || '');
  function scheduleReplies(st) {
    const k = keyOf(st);
    if (REPLY.has(k) || replyPending === k) return;
    replyPending = k;
    setTimeout(() => {
      REPLY.set(k, buildReplies(st));
      replyPending = null;
      if (S.mode === 'study') { renderStudy(); renderArrows(); }
    }, 40);
  }
  /* Tempting moves (checks, captures, attacks on your pieces) plus the computer's picks for Black,
     each with the computer's answer for you. */
  function buildReplies(st) {
    const legal = legalOf(st), cands = [], opp = st.turn, mine = opp === 'w' ? 'b' : 'w';
    const add = (m, kind, pri, detail) => { if (!cands.some((c) => sameMove(c.m, m))) cands.push({ m, kind, pri, detail }); };
    legal.forEach((m) => {
      const after = C.makeMove(st, m);
      if (C.inCheck(after)) { add(m, 'check', 1); return; }
      if (m.captured) { add(m, 'capture', 2, { what: m.captured, at: m.to }); return; }
      let target = -1;
      for (let i = 0; i < 64; i++) {
        const p = after.board[i];
        if (!p || C.colorOf(p) !== mine || p.toUpperCase() === 'K') continue;
        if (H.attackersOf(after.board, i, opp).indexOf(m.to) < 0) continue;
        const defended = H.attackersOf(after.board, i, mine).length > 0;
        const v = H.VAL[p.toUpperCase()];
        if ((v > H.VAL[m.piece] || !defended) && (target < 0 || v > H.VAL[after.board[target].toUpperCase()])) target = i;
      }
      if (target >= 0) add(m, 'attack', after.board[target].toUpperCase() === 'Q' ? 1.5 : 2.5, { what: after.board[target], at: target });
    });
    H.suggest(st, { depth: 2, top: 3, timeMs: 600 }).forEach((c, k) => {
      const m = legal.find((x) => sameMove(x, c.move));
      if (m) add(m, 'best', 0.5 + k * 0.1);
    });
    cands.sort((a, b) => a.pri - b.pri);
    return cands.slice(0, 6).map((c) => {
      const after = C.makeMove(st, c.m);
      const reply = H.suggest(after, { depth: 3, top: 1, timeMs: 500 })[0] || null;
      return { san: C.san(st, c.m, legal), m: c.m, kind: c.kind, detail: c.detail, after, reply };
    });
  }
  const REPLY_TAG = { check: ['Check', 'warn'], capture: ['Capture', 'warn'], attack: ['Threat', 'bad'], best: ['Computer’s pick', 'alt'] };
  function replyDesc(r) {
    const nm = (p) => H.NAME[p.toUpperCase()];
    if (r.kind === 'check') return 'A check on your king.';
    if (r.kind === 'capture') return `Takes your ${nm(r.detail.what)} on ${C.sqName(r.detail.at)}.`;
    if (r.kind === 'attack') return `Attacks your ${nm(r.detail.what)} on ${C.sqName(r.detail.at)}${r.m.piece === 'P' ? ' with a pawn' : ''}.`;
    return `One of ${OPPN()}’s best moves, according to the computer.`;
  }
  function replyCard(st, i, atEnd) {
    const list = REPLY.get(keyOf(st));
    let html = `<div class="callout help"><b>${atEnd ? `Your book ends here. What ${OPPN()} might play next, and your answer` : `Not in your book. What ${OPPN()} might play, and your answer`}</b>`;
    if (!list) { scheduleReplies(st); return html + `<p class="muted">Looking at Black’s likely replies…</p></div>`; }
    html += `<p class="small muted" style="margin:6px 0 10px">Tempting moves that attack something, plus the computer’s picks for ${OPPN()}. Click one to play it.</p><div class="opts">` +
      list.map((r) => {
        const t = REPLY_TAG[r.kind];
        const why = r.reply ? autoReason(r.after, r.reply.san, r.m, !!r.m.captured, 'adv') : '';
        const reply = r.reply
          ? `<span class="opt-reply"><span class="opt-arrow" aria-hidden="true">→</span><b>${esc(plyLabel(i + 1, r.reply.san))}</b> ${outcomeTag(r.reply, r.after)} ${linkify(why, r.after)}</span>`
          : `<span class="opt-reply muted">No legal reply: the game is over.</span>`;
        return `<button type="button" class="opt" data-san="${esc(r.san)}"><span class="opt-san">${esc(plyLabel(i, r.san))}</span><span class="tag ${t[1]}">${t[0]}</span><span></span>` +
          `<span class="opt-desc">${linkify(replyDesc(r))}</span>${reply}</button>`;
      }).join('') +
      `<div class="opt opt-else"><span class="opt-san">Anything else</span><span></span><span></span><span class="opt-reply"><span class="opt-arrow" aria-hidden="true">→</span>Enter ${OPPN()}’s move on the board and the page will analyze it for you.</span></div></div>`;
    return html + (atEnd ? '' : `<button type="button" class="btn" data-act="back-to-book" style="margin-top:12px">Back to the last book position</button>`) + `</div>`;
  }
  /* ---------- demo games: the book line played on to checkmate ---------- */
  function playoutTitleHere() {
    const n = nodeOf(S.states[S.cursor]), games = PO[R.id] || {};
    if (!n || n.edges.length || S.cursor !== S.sans.length && S.demo) return null;
    const cands = (S.line != null ? [S.line] : []).concat(n.lines);
    for (const li of cands) {
      const line = R.lines[li];
      if (line && games[line.title] && line.keys[line.keys.length - 1] === n.key) return line.title;
    }
    return null;
  }
  function startDemo(title) {
    const moves = (PO[R.id] || {})[title];
    if (!moves) return;
    stopAutoplay();
    S.states.length = S.cursor + 1; S.sans.length = S.cursor; S.moves.length = S.cursor;
    const from = S.cursor;
    for (const san of moves.split(' ')) {
      const st = S.states[S.states.length - 1], m = C.moveFromSan(st, san);
      if (!m) break;
      S.sans.push(C.san(st, m, legalOf(st)));
      S.moves.push({ from: m.from, to: m.to });
      S.states.push(C.makeMove(st, m));
    }
    S.demo = { from, title };
    render(false);
  }
  /* The opponent's move in a demo: what it did, and whether your side's reply punishes it. */
  function demoOppDesc(ply, form) {
    const past = form === 'past', V = (a, p) => (past ? p : a);
    const st = S.states[ply], m = C.moveFromSan(st, S.sans[ply]);
    if (!m) return '';
    const opp = st.turn, mine = opp === 'w' ? 'b' : 'w', home = opp === 'w' ? 0 : 7;
    const after = C.makeMove(st, m);
    let d = '';
    if (C.inCheck(after)) d = V('A check on your king.', 'Gave check.');
    else if (m.captured) d = V(`Takes your ${PIECE[m.captured.toUpperCase()]} on ${C.sqName(m.to)}.`, `Took your ${PIECE[m.captured.toUpperCase()]} on ${C.sqName(m.to)}.`);
    else {
      for (let t = 0; t < 64 && !d; t++) {
        const p = after.board[t];
        if (!p || C.colorOf(p) !== mine || p.toUpperCase() === 'K' || H.attackersOf(after.board, t, opp).indexOf(m.to) < 0) continue;
        const u = p.toUpperCase();
        if (H.VAL[u] > H.VAL[m.piece] || !H.attackersOf(after.board, t, mine).length) d = V(`Attacks your ${PIECE[u]} on ${C.sqName(t)}.`, `Attacked your ${PIECE[u]} on ${C.sqName(t)}.`);
      }
      if (!d && m.castle) d = V('Castles.', 'Castled.');
      if (!d && (m.piece === 'N' || m.piece === 'B') && (m.from >> 3) === home) d = V(`Develops the ${PIECE[m.piece]}.`, `Developed the ${PIECE[m.piece]}.`);
    }
    if (ply + 1 < S.sans.length) {
      const reply = C.moveFromSan(after, S.sans[ply + 1]);
      const replyAfter = reply && C.makeMove(after, reply);
      if (replyAfter && C.inCheck(replyAfter) && !C.legalMoves(replyAfter).length) d += ' A losing mistake: it allows checkmate.';
      else if (reply && H.materialGain(after, reply, 2) >= 2.5) d += ` A mistake: ${mine === 'w' ? 'White' : 'Black'}’s next move wins material.`;
    }
    return d.trim();
  }
  function demoNext(i) {
    const total = S.sans.length;
    if (i < total) {
      const mine = isMine(i);
      const why = mine ? whyAtPly(null, i, 'adv') : demoOppDesc(i, 'adv');
      return `<div class="next-title"><span class="eyebrow">${colorName(i)}’s next move</span><span class="small muted">demo game</span></div>` +
        `<button type="button" class="big-move${i % 2 === 0 ? '' : ' black'}" data-act="demo-next">${esc(plyLabel(i, S.sans[i]))}</button>` +
        (why ? `<p class="why">${mine ? '<b>Why:</b> ' : ''}${linkify(why)}</p>` : '') +
        (mine ? '' : `<p class="small muted" style="margin:6px 0 0">This is one sample game, so it shows one ${OPPN()} move. Leave the demo to see ${OPPN()}’s other likely moves here, with your answer to each.</p>`) +
        `<div class="btn-row" style="margin-top:10px"><button type="button" class="btn" id="demo-play" data-act="demo-play">${AP.timer ? 'Pause' : 'Play the rest'}</button>` +
        `<button type="button" class="btn" data-act="demo-exit">Leave the demo</button></div>`;
    }
    const st = S.states[total], over = C.inCheck(st) && !legalOf(st).length;
    return `<div class="callout end"><b>${over ? `Checkmate. ${st.turn === 'w' ? 'Black' : 'White'} won.` : 'End of the demo'}</b>` +
      `<p>${MEN()} needed ${Math.ceil((total - S.demo.from) / 2)} more moves after your book ended. ${MEN()} played the computer’s practical choice each time (traps preferred, but only safe ones); ${OPPN()} played like a typical sub-1000 opponent, going for obvious moves and sometimes blundering.</p>` +
      `<div class="btn-row"><button type="button" class="btn primary" data-act="demo-replay">Watch it again</button>` +
      `<button type="button" class="btn" data-act="demo-exit">Leave the demo</button></div></div>`;
  }

  /* For your own move outside the book: how it compares with the computer's choice. */
  function compareYourMove(i) {
    const prevSt = S.states[i - 1], h = HELP.get(keyOf(prevSt));
    if (!h) { scheduleHelp(prevSt); return ''; }
    const pool = (h.prac && h.prac.length ? h.prac : []).concat(h.sugg);
    if (!pool.length) return '';
    const best = pool[0], yours = pool.find((c) => c.san === S.sans[i - 1]);
    if (best.san === S.sans[i - 1]) return '';
    return (yours ? ` With your move, ${outcomeText(yours, prevSt).replace(/^ends/, 'you end')}.` : '') + ` The computer’s first choice was ${plyLabel(i - 1, best.san)} (${outcomeText(best, prevSt)}).`;
  }
  function helpCard(st, i, atEnd) {
    const h = HELP.get(keyOf(st));
    const principles = `<details class="help-more"><summary>General principles</summary><ol class="principles">${ALL.principles.map((p) => `<li>${linkify(p)}</li>`).join('')}</ol></details>` +
      (atEnd ? '' : `<button type="button" class="btn" data-act="back-to-book">Back to the last book position</button>`);
    let html = `<div class="callout help"><b>${atEnd ? 'Your book ends here. What the computer suggests next' : 'Not in your book. Here is what this position needs.'}</b>`;
    if (!h) { scheduleHelp(st); return html + `<p class="muted">Checking threats and looking for the best move…</p>${principles}</div>`; }
    const sec = (title, cls, items) => `<div class="help-sec"><div class="help-h ${cls}">${title}</div><ul>${items.map((x) => `<li>${x}</li>`).join('')}</ul></div>`;
    const mates = h.chances.filter((c) => c.kind === 'mate'), wins = h.chances.filter((c) => c.kind === 'win');
    if (mates.length) html += sec('Checkmate in one move', 'good', [`<b class="mono">${esc(plyLabel(i, mates[0].san))}</b> is checkmate. Play it!`]);
    if (h.threats.length) html += sec('Watch out', 'bad', h.threats.map((t) => linkify(t.text)));
    if (wins.length && !mates.length) {
      html += sec('Material you can win', 'good', wins.map((w) => linkify(`The ${w.what} on ${w.at}: ${plyLabel(i, w.san)} wins it${w.defended ? ', and even after Black recaptures you come out ahead' : ', because nothing defends it'}.`)));
    }
    const prev = i > 0 ? S.moves[i - 1] : null, prevCap = i > 0 && !!S.states[i - 1].board[prev.to];
    const item = (c, withTrap) => {
      let extra = '';
      /* a trap is shown as the concrete line: the natural mistake and the move that punishes it */
      if (withTrap && !c.mateIn && c.trapLine) {
        const tl = c.trapLine, n = Math.round(tl.gain);
        const win = tl.mateIn ? 'gives checkmate' : n >= 1 ? `wins about ${n} point${n === 1 ? '' : 's'}` : '';
        if (win) extra = ` <b>Trap:</b> ${linkify(`if ${OPPN()} answers ${plyLabel(i + 1, tl.reply)}, then ${plyLabel(i + 2, tl.punish)} ${win}.`)}`;
      }
      return `<li><button type="button" class="sugg-move" data-san="${esc(c.san)}">${esc(plyLabel(i, c.san))}</button> ` +
        `${outcomeTag(c, st)} <span class="small">${linkify(autoReason(st, c.san, prev, prevCap, 'adv'))}${extra}</span></li>`;
    };
    const prac = h.prac && h.prac.length ? h.prac : h.sugg;
    html += `<div class="help-sec"><div class="help-h">Best against a sub-1000 opponent <span class="small muted">(it looks about three moves ahead)</span></div>` +
      `<ol class="sugg">${prac.map((c) => item(c, true)).join('')}</ol>` +
      `<p class="small muted" style="margin:6px 0 0">Ranked by winning chances against a typical sub-1000 player, but only among moves that stay safe if ${OPPN()} finds the best reply. The tag shows your material lead after the best reply, in points: pawn 1, knight or bishop 3, rook 5, queen 9. On the board, the strongest orange arrow is the first choice and the faint ones are the other two.</p></div>`;
    const safe0 = h.sugg[0];
    if (safe0 && prac[0] && safe0.san !== prac[0].san) {
      html += `<div class="help-sec"><div class="help-h">Safest move <span class="small muted">(if ${OPPN()} always finds the best reply)</span></div><ol class="sugg">${item(safe0, false)}</ol></div>`;
    }
    return html + principles + `</div>`;
  }
  function whyNotMateHtml(st) {
    const lines = H.whyNotMate(st);
    if (!lines.length) return '';
    return `<div class="why-mate not-mate"><div class="eyebrow">Check, but not checkmate</div>` +
      `<p class="small" style="margin:6px 0 0">Checkmate needs every way out closed: no safe square for the king, no way to take the checking piece, and no way to block. Here:</p><ul>` +
      lines.map((l) => {
        const sq = (l.match(/\b[a-h][1-8]\b/g) || []).map((x) => C.sqIndex(x));
        return `<li class="sqref" data-sq="${[...new Set(sq)].join(',')}">${esc(l)}</li>`;
      }).join('') + `</ul></div>`;
  }
  function whyMateHtml(st) {
    const lines = H.whyMate(st);
    if (!lines.length) return '';
    return `<div class="why-mate"><div class="eyebrow">Why it is checkmate</div><ul>` + lines.map((l) => {
      const sq = (l.match(/\b[a-h][1-8]\b/g) || []).map((s) => C.sqIndex(s));
      return `<li class="sqref" data-sq="${[...new Set(sq)].join(',')}">${esc(l)}</li>`;
    }).join('') + `</ul><p class="small muted">Point at a line to see those squares on the board.</p></div>`;
  }

  /* What to do when the opponent plays a move the book does not cover. */
  function fallbackAdvice(i) {
    const check = `First ask what ${OPPN()}'s move attacks, and ${R.checkFirst}.`;
    const f = i > famPly() ? famNow() : null;
    if (!f) return `Develop toward the center and castle. ${check}`;
    return `Carry on with your setup (${f.system}). ${check} If something is attacked, deal with that first.`;
  }

  /* Openings page: the next move of the single line being shown. */
  function libraryNext(i) {
    if (R === PLACES) {
      if (i < S.sans.length) {
        return `<div class="next-title"><span class="eyebrow">${i % 2 === 0 ? 'White’s next move' : 'Black’s next move'}</span></div>` +
          `<button type="button" class="big-move${i % 2 === 0 ? '' : ' black'}" data-act="lib-next">${esc(plyLabel(i, S.sans[i]))}</button>`;
      }
      const d = S.lib.data;
      return `<div class="callout end"><b>This is the ${esc(S.lib.name)}</b><p>The notes below the board say what it is about and where the name comes from.</p>` +
        `<div class="btn-row"><button type="button" class="btn primary" data-act="lib-play">Replay</button>` +
        (d.book ? noteLink(d.book, 'Open it in your book', 'btn') : '') +
        `<button type="button" class="btn" data-act="lib-back">All named openings</button></div></div>`;
    }
    if (R === MATES) {
      if (i < S.sans.length) {
        const white = i % 2 === 0, e = edgeAt(i);
        return `<div class="next-title"><span class="eyebrow">${white ? 'White’s next move' : 'Black’s next move'}</span></div>` +
          `<button type="button" class="big-move${white ? '' : ' black'}" data-act="lib-next">${esc(plyLabel(i, S.sans[i]))}${e && e.nag ? esc(e.nag) : ''}</button>` +
          `<p class="why">Think about what this move allows before you play it.</p>`;
      }
      return `<div class="callout end"><b>Checkmate</b><p>${S.lib.mistake ? `The losing move was <b class="mono">${esc(S.lib.mistake)}</b>. ` : ''}` +
        `${S.lib.winner === 'white' ? 'Look for this pattern in your own games.' : 'Make sure this never happens to you.'}</p>` +
        `<div class="btn-row"><button type="button" class="btn primary" data-act="lib-play">Replay</button>` +
        `<button type="button" class="btn" data-act="lib-back">All checkmates</button></div></div>`;
    }
    if (i < S.sans.length) {
      const e = edgeAt(i), mine = isMine(i);
      const why = mine ? whyAtPly(e, i, 'adv') : (e && e.comment ? firstSentence(e.comment) : autoOppDesc(S.states[i], S.sans[i]));
      return `<div class="next-title"><span class="eyebrow">${mine ? 'Your next move' : `${OPPN()}’s next move`}</span></div>` +
        `<button type="button" class="big-move${i % 2 === 0 ? '' : ' black'}" data-act="lib-next">${esc(plyLabel(i, S.sans[i]))}${e && e.nag ? esc(e.nag) : ''}</button>` +
        (why ? `<p class="why">${mine ? '<b>Why:</b> ' : ''}${linkify(why)}</p>` : '');
    }
    const libLine = REPS[S.lib.rep] && REPS[S.lib.rep].lines[S.lib.line];
    const po = libLine && (PO[S.lib.rep] || {})[libLine.title] && i === libLine.sans.length ? libLine.title : null;
    return `<div class="callout end"><b>End of this line</b><p>This is as far as your book follows this line. ${po ? `Play it out to see one way ${MEN()} can go on to checkmate, or explore` : `To see ${OPPN()}’s other options and your answers, explore`} it in Study.</p>` +
      `<div class="btn-row">` + (po ? `<button type="button" class="btn primary" data-act="demo-start" data-title="${esc(po)}">Play it out to checkmate</button>` : '') +
      `<button type="button" class="btn${po ? '' : ' primary'}" data-act="lib-study">Explore all branches in Study</button>` +
      `<button type="button" class="btn" data-act="lib-back">All named openings</button></div></div>`;
  }

  /* Opening notes. In the text, [[open:REP:Name|label]] opens a named opening, [[line:REP:Title|label]]
     one line, [[strat:id|label]] a Strategies card, [[mate:Title|label]] a Checkmates game. */
  const NOTE_LINK = /\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g;
  function noteLink(target, label, cls) {
    const c = cls || 'linkish', i = target.indexOf(':'), kind = target.slice(0, i), arg = target.slice(i + 1);
    if (kind === 'open' || kind === 'line') {
      const j = arg.indexOf(':'), rep = arg.slice(0, j), name = arg.slice(j + 1);
      /* data-in, not data-rep: a data-rep button is taken as "switch repertoire" by the click handler */
      return kind === 'open'
        ? `<button type="button" class="${c}" data-act="strat-named" data-in="${esc(rep)}" data-name="${esc(name)}">${esc(label || name)}</button>`
        : `<button type="button" class="${c}" data-act="note-line" data-in="${esc(rep)}" data-title="${esc(name)}">${esc(label || name)}</button>`;
    }
    if (kind === 'wiki') return `<a class="linkish" href="${esc(wikiUrl(arg))}" target="_blank" rel="noopener">${esc(label || arg.replace(/_/g, ' '))} &#8599;</a>`;
    if (kind === 'place') return `<button type="button" class="${c}" data-act="place-open" data-name="${esc(arg)}">${esc(label || arg)}</button>`;
    if (kind === 'strat') return `<button type="button" class="${c}" data-act="strat-open" data-id="${esc(arg)}">${esc(label || arg)}</button>`;
    if (kind === 'mate') return `<button type="button" class="${c}" data-act="strat-mate" data-name="${esc(arg)}">${esc(label || arg)}</button>`;
    return esc(label || arg);
  }
  function noteRich(text) {
    let out = '', last = 0, m;
    NOTE_LINK.lastIndex = 0;
    while ((m = NOTE_LINK.exec(text))) {
      out += linkify(text.slice(last, m.index));
      last = m.index + m[0].length;
      /* punctuation right after a link stays on its line */
      const p = /^[.,;:)]+/.exec(text.slice(last));
      out += p ? `<span class="nowrap">${noteLink(m[1], m[2])}${esc(p[0])}</span>` : noteLink(m[1], m[2]);
      if (p) last += p[0].length;
    }
    return out + linkify(text.slice(last));
  }
  function notesHtml(e) {
    const n = noteOf(e);
    if (!n) return '';
    /* a first item ending in a colon introduces the list instead of being a bullet */
    const list = (items) => {
      const lead = items.length > 1 && /:$/.test(items[0]) ? `<p class="note-text">${noteRich(items[0])}</p>` : '';
      return lead + `<ul class="op-list">${(lead ? items.slice(1) : items).map((t) => `<li>${noteRich(t)}</li>`).join('')}</ul>`;
    };
    let h = `<div class="op-notes"><div class="op-head"><div class="eyebrow">About this opening</div><h3 class="op-title">${esc(e.name)}</h3>` +
      (n.place ? `<p class="small muted op-aka">Named after: ${esc(n.place)}</p>` : '') +
      (n.aka ? `<p class="small muted op-aka">Also known as: ${esc(n.aka.join(', '))}</p>` : '') +
      (n.wiki ? `<p class="small op-aka"><a class="linkish" href="${esc(wikiUrl(n.wiki))}" target="_blank" rel="noopener">Read more on Wikipedia: ${esc(n.wiki.replace(/_/g, ' '))} &#8599;</a></p>` : '') +
      `</div><div class="op-cols">`;
    h += (n.about || []).map((p) => `<p class="note-text">${noteRich(p)}</p>`).join('');
    if (n.whenNot) h += `<div class="op-h">When not to use this</div>${list(n.whenNot)}`;
    if (n.punish) {
      /* kept in one column, so the button stays with its section */
      h += `<div class="op-keep"><div class="op-h">How to punish someone who plays it</div>${list(n.punish)}`;
      if (n.punishGo) { const [to, label] = n.punishGo.split('|'); h += `<div class="btn-row op-go">${noteLink(to, label, 'btn primary')}</div>`; }
      h += `</div>`;
    }
    if (n.see) h += `<div class="op-h">See also</div>${list(n.see)}`;
    return h + `</div></div>`;
  }

  function buildLibrary() {
    const cols = ALL.repertoires.map((rep) => {
      const items = NAMED.filter((e) => e.rep === rep.id);
      const groups = rep.families.map((f) => {
        const its = items.filter((e) => e.family === f.id);
        if (!its.length) return '';
        return `<div class="lib-group"><div class="lib-group-head"><span class="fam-move">${esc(f.label)}</span><span>${esc(f.name)}</span></div><div class="lib-items">` +
          its.map((e) => {
            const sans = rep.lines[e.line].sans.slice(0, e.ply);
            const moves = sans.map((s, k) => (k % 2 === 0 ? `${k / 2 + 1}.${s}` : s)).join(' ');
            const note = noteOf(e);
            const search = `${e.name} ${note && note.aka ? note.aka.join(' ') : ''} ${moves} ${f.label} ${f.name} ${rep.title}`.toLowerCase().replace(/['’.·]/g, '');
            return `<button type="button" class="lib-item" data-named="${e.index}" data-search="${esc(search)}"><span class="lib-name">${esc(e.name)}</span>` +
              `<span class="lib-moves">${esc(moves)}</span>${note ? `<span class="lib-sum">${esc(note.sum)}</span>` : ''}` +
              `${e.kind === 'trap' ? '<span class="tag bad">Trap</span>' : ''}</button>`;
          }).join('') + `</div></div>`;
      }).join('');
      const head = rep.side === 'b' ? `As Black <span class="mono">${esc(rep.title)}</span>` : `Your <span class="mono">${esc(rep.title)}</span> openings`;
      return `<div class="lib-col"><h3>${head} <span class="small muted">${items.length} names</span></h3>${groups}</div>`;
    }).join('');
    /* the catalog of openings named after places, most famous first, across the full width */
    const places = PLACE_LIST.map((e) => {
      const d = e.data, sans = PLACES.lines[e.line].sans;
      const moves = sans.map((s, k) => (k % 2 === 0 ? `${k / 2 + 1}.${s}` : s)).join(' ');
      const search = `${e.name} ${d.place} ${moves} named after places`.toLowerCase().replace(/['’.·]/g, '');
      return `<button type="button" class="lib-item" data-place="${e.index}" data-search="${esc(search)}"><span class="lib-name">${esc(e.name)}</span>` +
        `<span class="lib-moves">${esc(moves)}</span><span class="lib-sum">${esc(d.sum)}</span><span class="tag alt">${esc(d.place)}</span></button>`;
    }).join('');
    const placeCol = places ? `<div class="lib-col lib-col-wide"><h3>Openings named after places <span class="small muted">most famous first · ${PLACE_LIST.length} so far</span></h3>` +
      `<div class="lib-group"><div class="lib-items">${places}</div></div></div>` : '';
    $('#lib-cols').innerHTML = cols + placeCol;
  }

  /* ---------- Strategies page ----------
     Each strategy: a claim, the explanation, small boards built by playing real moves (so the
     diagrams cannot be wrong), and buttons that open the matching game on the Checkmates page.
     In the text, [f7] becomes a square name that lights up on the board when pointed at. */
  const STRATEGIES = [
    {
      id: 'protected',
      title: 'The king can’t take a protected piece',
      body: `<p>The king moves one square in any direction and captures the same way. One more rule: <b>it may never step onto a square where an enemy piece could capture it.</b> That would be walking into check, and it is illegal. On chess.com the king simply snaps back.</p>
        <p>A capture is a move too: after taking, the king stands on that square. So if one of your pieces lands next to the enemy king and another of your pieces also looks at that square, the king cannot take it. That piece is <b>protected</b>.</p>
        <p class="strat-ask">Before you capture next to the enemy king, ask: <b>after my piece lands there, does another one of my pieces also look at that square?</b> Yes: the king cannot take it. No: the king simply takes it.</p>`,
      figs: [
        { title: 'Scholar’s Mate: protected', moves: 'e4 e5 Qh5 Nc6 Bc4 Nf6 Qxf7#', arrows: [['c4', 'f7']], hl: ['f7'], check: 'e8',
          caption: 'Your queen took on [f7] with check. If the king took it, it would stand on [f7], where your bishop on [c4] attacks it through [d5] and [e6]. So it cannot take the queen, every other square next to it is blocked by its own pieces, and it is checkmate.' },
        { title: 'Bishop alone: not protected', moves: 'e4 e5 Nf3 Nc6 Bc4 Nf6 Bxf7+', hl: ['f7'], check: 'e8',
          caption: 'Here your bishop took on [f7] by itself. None of your other pieces looks at [f7], so the king can take it: you gave a bishop (3 points) for a pawn (1).' }
      ],
      links: [{ mate: 'Scholar’s Mate', label: 'Watch Scholar’s Mate' }, { fam: 'scholar', label: 'All Scholar’s Mate variations' }]
    },
    {
      id: 'two-attackers',
      title: 'Two attackers beat one defender',
      body: `<p>You win a square when you attack it more times than your opponent defends it. At the start, Black’s [f7] pawn is defended only by the king, which is why so many quick attacks aim there.</p>
        <p>In the Scholar’s Mate your queen and bishop both aim at [f7]: two attackers against one defender. Black has to answer at once, in one of three ways:</p>
        <ul><li><b>Block the queen</b> with ...g6, which also attacks your queen.</li>
        <li><b>Add a defender</b>, such as ...Qe7 or ...Qf6: the queen now guards [f7] too.</li>
        <li><b>Block the bishop</b> by putting a pawn on [d5] or [e6], as in the ...Nb4 lines.</li></ul>
        <p>If Black does none of these, [f7] falls with checkmate. And if Black blocks one attacker, look for another path to [f7].</p>
        <p><b>The two attackers don’t have to be the queen and bishop.</b> The knight on the right (the one that starts on g1) reaches g5 in two moves, g1 to f3 and then f3 to g5, and from g5 it attacks [f7]. Together with the bishop on c4 that is again two attackers against one defender (third board). A knight on e5 hits [f7] too.</p>
        <p>Before the knight jumps to g5, make sure nothing can take it there. In the Italian after 3...Bc5, 4.Ng5?? simply loses the knight to ...Qxg5.</p>`,
      figs: [
        { title: 'Two arrows, one defender', moves: 'e4 e5 Qh5 Nc6 Bc4', arrows: [['h5', 'f7'], ['c4', 'f7']], hl: ['f7'],
          caption: 'Your queen on [h5] and bishop on [c4] both hit [f7]. Only the king on [e8] defends it.' },
        { title: 'Blocked? Find another path', moves: 'e4 e5 Qh5 Nc6 Bc4 g6 Qf3', arrows: [['f3', 'f7'], ['c4', 'f7']], hl: ['f7'],
          caption: 'After 3...g6 blocked the queen and attacked it, 4.Qf3 aims at [f7] again up the f-file. Two attackers again, so Black has to defend a second time.' },
        { title: 'Knight and bishop', moves: 'e4 e5 Nf3 Nc6 Bc4 Bc5 d3 Nf6 Ng5', arrows: [['g5', 'f7'], ['c4', 'f7']], hl: ['f7'],
          caption: 'The knight went [g1] to [f3] to [g5]. It and the bishop on [c4] both hit [f7], and only the king on [e8] defends it. Black’s usual answer is 5...O-O: after castling, the rook on [f8] defends [f7] as well, two defenders against two attackers. Your Black book meets exactly this position in the Giuoco Pianissimo.' }
      ],
      links: [{ mate: 'Scholar’s Mate', label: 'Watch Scholar’s Mate' }, { mate: 'Second try after ...g6', label: 'Watch the second try after ...g6' }]
    },
    {
      id: 'mate-first',
      title: 'A mate threat beats grabbing material',
      body: `<p>Before you take something, check whether your opponent is threatening mate. And when you are the one threatening mate, a piece you leave hanging, even a rook, may not matter.</p>
        <p>In the greedy knight game, Black’s knight forks your king and your rook on [a1]. But your queen and bishop still aim at [f7]. If Black spends a move taking the rook, Qxf7 is checkmate.</p>`,
      figs: [
        { title: 'Black to move: rook or king?', moves: 'e4 Nc6 Qh5 Nb4 Bc4 Nxc2+ Kd1', arrows: [['h5', 'f7'], ['c4', 'f7'], ['c2', 'a1', 'bad']], hl: ['f7'],
          caption: 'The knight on [c2] attacks your rook on [a1] (red arrow), but [f7] is still attacked twice. 4...Nxa1?? 5.Qxf7# is mate. Your king on [d1] attacks the knight, so if Black defends [f7] instead, you take the knight.' }
      ],
      links: [{ mate: 'The greedy knight', label: 'Watch the greedy knight' }]
    },
    {
      id: 'wayward',
      title: 'Punishing the Wayward Queen Attack (2.Qh5)',
      openings: ['Wayward Queen Attack'],
      body: `<p>Many players under 1000 bring the queen out on move 2. It attacks your e5 pawn and, once the bishop reaches c4, threatens Qxf7 checkmate. If you know the answer, it backfires: the queen gets chased around while you develop with gain of time. As Black:</p>
        <ul><li><b>2...Nc6</b> defends e5. Not 2...g6??: 3.Qxe5+ forks your king and the rook on h8.</li>
        <li>After <b>3.Bc4</b>, play <b>3...g6!</b> The pawn blocks the queen's path to [f7] and attacks the queen. Not 3...Nf6??, which loses to 4.Qxf7#.</li>
        <li>After <b>4.Qf3</b> the queen aims at [f7] again, up the f-file. <b>4...Nf6</b> blocks it. Not 4...Bg7?? or 4...Nd4??: both allow 5.Qxf7#.</li>
        <li>Then attack the queen while you develop: <b>...Nd4</b> hits it and threatens ...Nxc2+, forking king and rook. ...d6 and ...Bg4 come next.</li>
        <li>If White's queen goes grabbing pawns, aim your queen and dark-squared bishop at [f2], White's weak square. Two attackers against one defender works for you too.</li></ul>`,
      figs: [
        { title: '3...g6: block and attack', moves: 'e4 e5 Qh5 Nc6 Bc4 g6', flip: true, arrows: [['g6', 'h5']], hl: ['f7'],
          caption: 'The pawn on [g6] attacks the queen on [h5] and stands between it and [f7].' },
        { title: '5...Nd4: chase the queen', moves: 'e4 e5 Qh5 Nc6 Bc4 g6 Qf3 Nf6 Nc3 Nd4', flip: true, arrows: [['d4', 'f3'], ['d4', 'c2']],
          caption: 'The knight on [d4] attacks the queen on [f3] and threatens ...Nxc2+, forking the king and the rook on [a1].' },
        { title: 'The example: greed punished', moves: 'e4 e5 Qh5 c6 Qxe5+ Be7 Qxg7 Bc5 Qxh8 Qg5 Qxh7 Qf4 Qxg8+ Ke7 Qxc8', flip: true, arrows: [['f4', 'f2'], ['c5', 'f2']], hl: ['f2'],
          caption: 'A real game. White\'s queen ate three pawns, a rook, a knight and a bishop, but it is far away on [c8]. Black\'s queen and bishop both hit [f2]: 8...Qxf2+ 9.Kd1 Qxf1# is checkmate.' }
      ],
      links: [{ named: 'Wayward Queen Attack', rep: 'be4', label: 'Study it in your Black book' }, { mate: 'The greedy queen', label: 'Watch the example game' }]
    }
  ];
  /* strategies that explain a named opening, for the link on its Openings-page entry */
  const relatedStrats = (name) => STRATEGIES.filter((st) => (st.openings || []).indexOf(name) >= 0);
  const sqIdx = (n) => 'abcdefgh'.indexOf(n[0]) + (+n[1] - 1) * 8;
  const mrefs = (html) => html.replace(/\[([a-h][1-8])\]/g, (m, n) => `<span class="mref" data-sq="${sqIdx(n)}">${n}</span>`);
  function miniBoard(fig) {
    let s = START;
    for (const san of fig.moves.split(' ')) s = C.makeMove(s, C.moveFromSan(s, san));
    const hl = new Set((fig.hl || []).map(sqIdx)), chk = fig.check ? sqIdx(fig.check) : -1;
    /* flip: drawn from Black's side, for strategies told from Black's point of view */
    const flip = !!fig.flip;
    let html = '';
    for (let row = 0; row < 8; row++) {
      for (let col = 0; col < 8; col++) {
        const i = flip ? row * 8 + (7 - col) : (7 - row) * 8 + col, r = i >> 3, file = i & 7, p = s.board[i];
        html += `<div class="sq ${(file + r) % 2 === 0 ? 'd' : 'l'}${hl.has(i) ? ' hl' : ''}${i === chk ? ' check' : ''}" data-sq="${i}">` +
          (col === 0 ? `<span class="coord rank">${r + 1}</span>` : '') + (row === 7 ? `<span class="coord file">${'abcdefgh'[file]}</span>` : '') +
          (p ? `<img src="${pieceSrc(p)}" alt="" draggable="false">` : '') + '</div>';
      }
    }
    const cr = flip ? (q) => [7 - (q & 7), q >> 3] : (q) => [q & 7, 7 - (q >> 3)];
    const arrows = (fig.arrows || []).map((a) => arrowSvg({ from: sqIdx(a[0]), to: sqIdx(a[1]), color: ARROW[a[2] || 'white'], opacity: 0.85, width: 0.15 }, cr)).join('');
    return `<div class="mini" role="img" aria-label="${esc(fig.title)}"><div class="squares">${html}</div>` +
      `<svg class="arrows" viewBox="0 0 8 8" preserveAspectRatio="none" aria-hidden="true">${arrows}</svg></div>`;
  }
  function buildStrategies() {
    $('#strat-list').innerHTML = STRATEGIES.map((st) => {
      const links = st.links.map((l, k) => {
        const cls = `btn${k === 0 ? ' primary' : ''}`;
        if (l.mate) return `<button type="button" class="${cls}" data-act="strat-mate" data-name="${esc(l.mate)}">${esc(l.label)}</button>`;
        if (l.named) return `<button type="button" class="${cls}" data-act="strat-named" data-in="${esc(l.rep)}" data-name="${esc(l.named)}">${esc(l.label)}</button>`;
        return `<button type="button" class="${cls}" data-act="strat-fam" data-fam="${esc(l.fam)}">${esc(l.label)}</button>`;
      }).join('');
      const figs = st.figs.map((f) => `<figure class="strat-fig"><div class="eyebrow">${esc(f.title)}</div>${miniBoard(f)}<figcaption>${mrefs(f.caption)}</figcaption></figure>`).join('');
      return `<article class="strat" id="strat-${st.id}"><div class="strat-text"><h3>${esc(st.title)}</h3>${mrefs(st.body)}<div class="btn-row">${links}</div></div>` +
        `<div class="strat-figs">${figs}</div></article>`;
    }).join('');
  }
  /* point at [f7] in the text: light it up on the board in the same figure, else the card's first board */
  let mhl = [];
  document.addEventListener('pointerover', (e) => {
    const r = e.target.closest && e.target.closest('.mref');
    if (!r) return;
    const scope = r.closest('.strat-fig') || r.closest('.strat');
    const sq = scope && scope.querySelector(`.mini .sq[data-sq="${r.dataset.sq}"]`);
    mhl.forEach((el) => el.classList.remove('mhl'));
    mhl = sq ? [sq] : [];
    mhl.forEach((el) => el.classList.add('mhl'));
  });
  document.addEventListener('pointerout', (e) => {
    const r = e.target.closest && e.target.closest('.mref');
    if (r && !(e.relatedTarget && r.contains(e.relatedTarget))) { mhl.forEach((el) => el.classList.remove('mhl')); mhl = []; }
  });

  function buildMates() {
    $('#mates-cols').innerHTML = MATES.families.map((f) => {
      const its = MATE_LIST.filter((e) => e.family === f.id);
      return `<div class="lib-col" id="mates-fam-${f.id}"><h3>${esc(f.label)} <span class="small muted">${esc(f.name)}</span></h3>` +
        (f.blurb ? `<p class="lib-blurb">${esc(f.blurb)}</p>` : '') +
        (f.id === 'scholar' ? `<p class="lib-blurb"><button type="button" class="linkish" data-act="strat-open" data-id="protected">Why can’t the king just take the queen? See Strategies.</button></p>` : '') +
        `<div class="lib-items">` +
        its.map((e) => {
          const sans = MATES.lines[e.line].sans;
          const moves = sans.map((s, k) => (k % 2 === 0 ? `${k / 2 + 1}.${s}` : s)).join(' ');
          return `<button type="button" class="lib-item" data-mate="${e.index}"><span class="lib-name">${esc(e.name)}</span>` +
            `<span class="mate-meta">Checkmate on move ${Math.ceil(sans.length / 2)}${e.mistake ? ` · losing move <b>${esc(e.mistake)}</b>` : ''}</span>` +
            `<span class="lib-moves">${esc(moves)}</span></button>`;
        }).join('') + `</div></div>`;
    }).join('');
  }

  function filterLibrary() {
    const raw = $('#lib-search').value.trim();
    const terms = raw.toLowerCase().replace(/['’.·]/g, '').split(/\s+/).filter(Boolean);
    let shown = 0;
    document.querySelectorAll('#lib-cols .lib-item').forEach((b) => {
      const ok = terms.every((t) => b.dataset.search.indexOf(t) >= 0);
      b.hidden = !ok;
      if (ok) shown++;
    });
    document.querySelectorAll('#lib-cols .lib-group, #lib-cols .lib-col').forEach((g) => { g.hidden = !g.querySelector('.lib-item:not([hidden])'); });
    const empty = $('#lib-empty');
    empty.hidden = shown > 0;
    empty.textContent = `No opening names match “${raw}”. Try part of a name, like “London”, or moves, like “Nf3”.`;
    const total = NAMED.length + PLACE_LIST.length;
    $('#lib-count').textContent = terms.length ? `${shown} of ${total}` : `${total} names`;
  }

  function openEntry(e) {
    if (!e) return;
    stopAutoplay();
    if (e.coll === 'mates') {
      R = MATES; nodes = MATES.nodes;
      /* show each mate from the winner's side */
      const flip = e.winner === 'black';
      if (S.flipped !== flip) { S.flipped = flip; buildSquares(); }
      updateTitle();
    } else if (e.coll === 'places') {
      R = PLACES; nodes = PLACES.nodes;
      if (S.flipped) { S.flipped = false; buildSquares(); }
      updateTitle();
    } else applyRep(e.rep);
    setPath(R.lines[e.line].sans, 0);
    S.lib = e; S.line = e.coll === 'mates' || e.coll === 'places' ? null : e.line; S.sel = -1; S.hover = null;
    updateTitle();
    document.body.classList.remove('lib-index');
    $('#library').hidden = true;
    $('#mates-page').hidden = true;
    $('#strategies-page').hidden = true;
    render(false);
    window.scrollTo(0, 0);
    startAutoplay(e.ply, e.coll === 'mates' ? 1100 : 750);
  }

  function collIndex() {
    stopAutoplay();
    S.lib = null;
    updateTitle();
    document.body.classList.add('lib-index');
    $('#library').hidden = S.mode !== 'library';
    $('#mates-page').hidden = S.mode !== 'mates';
    $('#strategies-page').hidden = S.mode !== 'strategies';
  }

  /* ---------- practice ---------- */
  function startPractice() {
    clearTimeout(P.timer);
    setPath([], 0);
    S.line = null; S.sel = -1; S.hover = null;
    Object.assign(P, { status: 'user', firstTry: true, tries: 0, hint: null, lineRight: 0, lineTotal: 0, notes: [] });
    const f = R.famById[P.scope];
    let scopeText = `${OPPN()} will choose any reply.`;
    if (P.scope !== 'all' && f) {
      scopeText = isMine(famPly()) ? `Drilling your ${f.label} lines (${f.name}).`
        : `${OPPN()} will ${famPly() === 0 ? 'open' : 'answer'} with ${f.id === 'other' ? 'a rare move' : f.label}.`;
    }
    P.msg = { kind: 'info', text: `You have ${MEN()}. ${scopeText}${ME() === 'w' ? ' Play your first move.' : ''}` };
    render(false);
    /* as Black, the computer opens */
    if (ME() !== START.turn) { P.status = 'wait'; P.timer = setTimeout(oppReply, 600); }
  }

  /* In a drill limited to one family, only moves that stay on that family's lines count. */
  function inScope(edges) {
    if (P.scope === 'all') return edges;
    const ok = edges.filter((e) => nodes.get(e.to).lines.some((li) => R.lines[li].family === P.scope));
    return ok.length ? ok : edges;
  }

  function recordAttempt(right) {
    P.total++;
    if (right) { P.right++; P.streak++; P.lineRight++; } else P.streak = 0;
    P.lineTotal++;
    const f = famNow();
    if (f) {
      const id = R.id + ':' + f.id;
      const rec = P.acc[id] || (P.acc[id] = { right: 0, total: 0 });
      rec.total++; if (right) rec.right++;
      saveAcc();
    }
  }

  function practiceMove(m) {
    const st = S.states[S.cursor];
    const san = C.san(st, m, legalOf(st));
    if (S.cursor === 0 && ME() === 'w' && firstOf(R).indexOf(san) < 0 && repForFirst(san)) {
      applyRep(repForFirst(san).id);
      writeHash(R.id);
      toast(`Switched to your ${repName(R)}`);
    }
    const node = nodeOf(st);
    if (!node || !node.edges.length) return;
    /* any of your book moves counts, including alternatives such as 2.Qh5, unless a drill is
       limited to one system */
    const allowed = inScope(node.edges);
    const expected = allowed.find((x) => x.san === san) || allowed[0];
    if (san !== expected.san) {
      P.firstTry = false; P.tries++;
      if (P.tries >= 2) P.hint = { from: expected.from, to: expected.toSq };
      const other = node.edges.some((x) => x.san === san);
      const tail = P.tries >= 2
        ? `The orange arrow shows your book move, ${plyLabel(S.cursor, expected.san)}: ${firstSentence(whyAtPly(expected, S.cursor, 'adv'))}`
        : 'Try again, or press Hint to see your book move.';
      if (other) {
        P.msg = { kind: 'bad', text: `${san} is in your book, but this drill is for your ${R.famById[P.scope].label} lines. ${tail}` };
      } else {
        /* the computer's look at the move takes a moment, so show the board first */
        P.msg = { kind: 'bad', text: `${san} is not the move your book has here. Checking why…` };
        const pos = S.cursor, tries = P.tries;
        setTimeout(() => {
          if (S.mode !== 'practice' || S.cursor !== pos || P.tries !== tries || P.status !== 'user') return;
          P.msg = { kind: 'bad', text: `${explainWrong(st, m, expected)} ${tail}` };
          renderPractice();
        }, 30);
      }
      render(true);
      flashWrong(m.from, m.to);
      return;
    }
    const wasFirst = P.firstTry;
    recordAttempt(wasFirst);
    const ply = S.cursor;
    pushMove(m);
    P.notes = [{ label: plyLabel(ply, san) + (expected.nag || ''), text: expected.comment, tag: null }];
    P.firstTry = true; P.tries = 0; P.hint = null;
    const after = nodeOf(S.states[S.cursor]);
    if (!after || !after.edges.length) { render(true, { from: m.from, to: m.to }); finishLine(); return; }
    P.status = 'wait';
    P.msg = { kind: wasFirst ? 'good' : 'info', text: wasFirst ? 'Correct.' : 'That’s the move. It won’t count as first try.' };
    render(true, { from: m.from, to: m.to });
    P.timer = setTimeout(oppReply, 600);
  }

  /* Why a move that is not in the book is worse than the book move, in plain words: mate, lost
     material, a broken opening principle, or simply "fine too". st = position before the move. */
  function explainWrong(st, m, bookEdge) {
    const san = C.san(st, m, legalOf(st)), opp = st.turn === 'w' ? 'Black' : 'White', ply = S.cursor;
    const after = C.makeMove(st, m);
    if (!legalOf(after).length) return C.inCheck(after) ? `${san} is checkmate, even better than your book move!` : `${san} is stalemate: a draw.`;
    const bookAfter = C.makeMove(st, C.moveFromSan(st, bookEdge.san));
    const look = (pos) => H.suggest(pos, { depth: 3, top: 1, timeMs: 700 })[0] || null;
    const rep = look(after), repB = legalOf(bookAfter).length ? look(bookAfter) : null;
    if (rep && rep.mateIn) {
      return `${san} allows checkmate: ${opp} plays ${plyLabel(ply + 1, rep.san)}${rep.mateIn > 1 ? ` and mates in ${rep.mateIn} moves` : ', and it is mate'}.`;
    }
    /* material where each move ends up after the best replies the computer sees (your point of view) */
    const final = (pos, r) => -H.evaluate(pos, true) / 100 - (r ? r.gain : 0);
    const lost = final(bookAfter, repB) - final(after, rep);
    if (rep && lost >= 0.8) {
      const reply = C.moveFromSan(after, rep.san), afterReply = C.makeMove(after, reply);
      let what;
      if (reply.captured) what = `taking your ${PIECE[reply.captured.toUpperCase()]} on ${C.sqName(reply.to)}`;
      else {
        const t = H.threatsAgainst(afterReply, st.turn)[0];
        what = t ? `and then ${t.text.charAt(0).toLowerCase()}${t.text.slice(1).replace(/\.$/, '')}` : 'with a strong attack';
      }
      const n = Math.round(lost);
      return `${san} loses material: ${opp} answers ${plyLabel(ply + 1, rep.san)}, ${what}. You would end about ${n} point${n === 1 ? '' : 's'} worse off than with your book move.`;
    }
    const diff = rep && repB ? (-repB.score + rep.score) / 100 : 0;
    /* opening principles count even when this short search sees little difference: a king walk on
       move 2 deserves a reason, not "reasonable" */
    const home = st.turn === 'w' ? 0 : 7;
    const undeveloped = [1, 2, 5, 6].some((f) => { const p = st.board[home * 8 + f]; return p && 'NB'.indexOf(p.toUpperCase()) >= 0 && C.colorOf(p) === st.turn; });
    let principle = '';
    if (m.piece === 'Q' && ply < 16) principle = 'Bringing the queen out this early lets your opponent attack it with moves that develop their pieces, so you lose time.';
    else if (m.piece === 'K' && !m.castle && ply < 30) principle = 'A king move gives up castling and leaves your king in the middle.';
    else if ('NB'.indexOf(m.piece) >= 0 && (m.from >> 3) !== home && undeveloped && ply < 20) principle = 'That piece has already moved; bring out a new one first.';
    else if (m.piece === 'P' && 'abgh'.indexOf(C.sqName(m.from)[0]) >= 0 && ply < 16) principle = 'That pawn move does little for the center or for your development.';
    const rating = diff >= 0.2 ? ` The computer rates it about ${diff.toFixed(1)} pawns worse than your book move.` : '';
    if (principle || diff >= 0.5) return `${san} is not a blunder, but it is weaker. ${principle}${rating}`.replace(/\s+/g, ' ').trim();
    if (diff >= 0.2) return `${san} is a little weaker than your book move.${rating}`;
    return `${san} is a reasonable move too: the computer rates it about the same as your book move. Practice only checks whether you remember your book.`;
  }

  /* The computer plays the opponent's side from the book, mixing in its mistakes. */
  function oppReply() {
    if (S.mode !== 'practice') return;
    const st = S.states[S.cursor], node = nodeOf(st);
    const edges = node ? inScope(node.edges.slice()) : [];
    if (!edges.length) { finishLine(); return; }
    const main = mainEdge(node), atFam = S.cursor === famPly();
    const weights = edges.map((e) => {
      const base = atFam ? ((R.famById[familyOfSan(e.san)] || {}).weight || 1) : isBad(e) ? 1 : e === main ? 4 : 2;
      return base / (1 + (P.seen.get(node.key + '|' + e.san) || 0));
    });
    let r = Math.random() * weights.reduce((a, b) => a + b, 0), pick = edges[0];
    for (let k = 0; k < edges.length; k++) { r -= weights[k]; if (r <= 0) { pick = edges[k]; break; } }
    const seenKey = node.key + '|' + pick.san;
    P.seen.set(seenKey, (P.seen.get(seenKey) || 0) + 1);
    const ply = S.cursor;
    const m = C.moveFromSan(st, pick.san);
    pushMove(m);
    const tag = edgeTag(node, pick);
    const lbl = plyLabel(ply, pick.san) + (pick.nag || '');
    P.notes.push({ label: lbl, text: pick.comment, tag });
    const after = nodeOf(S.states[S.cursor]);
    if (!after || !after.edges.length) { render(true, { from: m.from, to: m.to }); finishLine(); return; }
    P.status = 'user';
    P.msg = isBad(pick)
      ? { kind: 'info', text: `${OPPN()} played ${lbl}, ${{ Blunder: 'a blunder', Mistake: 'a mistake', Dubious: 'a dubious move' }[tag.text] || 'an inaccuracy'}. Find the punishment.` }
      : { kind: 'info', text: `${OPPN()} played ${lbl}. Your move.` };
    render(true, { from: m.from, to: m.to });
  }

  function finishLine() {
    P.status = 'done'; P.linesDone++; P.hint = null;
    P.msg = { kind: 'done', text: `Line complete: ${openingName()}. ${P.lineRight} of ${P.lineTotal} moves right on the first try.` };
    renderPractice();
    renderArrows();
  }

  function renderPractice() {
    document.querySelectorAll('#scope .chip').forEach((c) => c.setAttribute('aria-pressed', String(c.dataset.scope === P.scope)));
    const msg = $('#p-msg');
    msg.className = 'msg ' + (P.msg ? P.msg.kind : 'info');
    msg.textContent = P.msg ? P.msg.text : '';
    $('#p-notes').innerHTML = P.notes.slice(-2).map((nt) =>
      `<div class="p-note"><span class="note-move">${esc(nt.label)}</span>${tagHtml(nt.tag)}${nt.text ? ` <span class="muted">${linkify(nt.text)}</span>` : ''}</div>`).join('');
    const userTurn = P.status === 'user';
    $('#p-hint').disabled = !userTurn;
    $('#p-show').disabled = !userTurn;
    $('#p-study').hidden = P.status !== 'done';
    $('#p-new').textContent = P.status === 'done' ? 'Next line' : 'New line';
    $('#s-right').textContent = `${P.right}/${P.total}`;
    $('#s-streak').textContent = String(P.streak);
    $('#s-lines').textContent = String(P.linesDone);
    const rows = R.families.filter((f) => P.acc[R.id + ':' + f.id] && P.acc[R.id + ':' + f.id].total).map((f) => {
      const rec = P.acc[R.id + ':' + f.id], pct = Math.round((rec.right / rec.total) * 100);
      return `<div class="acc-row"><span class="lbl">${esc(f.label)}</span><span class="bar"><i style="width:${pct}%"></i></span><span class="pct">${pct}%</span></div>`;
    });
    $('#p-acc').innerHTML = rows.length ? rows.join('') : `<p class="small muted" style="margin:0">Your accuracy against each reply appears here after your first moves. It is saved in this browser.</p>`;
  }

  /* ---------- nav ---------- */
  function renderNav() {
    const seen = new Set(); let myMoves = 0, oppMoves = 0;
    const stack = [R.rootKey];
    while (stack.length) {
      const k = stack.pop();
      if (seen.has(k)) continue;
      seen.add(k);
      const n = nodes.get(k);
      if (n.turn === ME() && n.edges.length) myMoves++;
      if (n.turn === OPP()) oppMoves += n.edges.length;
      n.edges.forEach((e) => stack.push(e.to));
    }
    $('#stat-white').textContent = String(myMoves);
    $('#stat-black').textContent = String(oppMoves);
    $('#stat-black-label').textContent = `${OPPN()} moves covered, mistakes included`;

    const KIND = { main: ['Main', 'main'], transpose: ['Transposes', 'warn'] };
    /* the opening a line belongs to: the deepest name on its path that an ordinary line also uses,
       so a trap or stop sign is filed under "London System", not under its own trap name */
    const plain = (l) => l.kind !== 'trap' && l.kind !== 'warning';
    const shared = new Set();
    R.lines.forEach((l) => { if (plain(l)) l.keys.forEach((k) => { const n = nodes.get(k); if (n && n.name) shared.add(n.name); }); });
    const openingOf = (l) => { let name = ''; l.keys.forEach((k) => { const n = nodes.get(k); if (n && n.name && shared.has(n.name)) name = n.name; }); return name; };
    const item = (l, text, tag) => `<li><button type="button" class="line-btn" data-line="${l.index}"><span>${esc(text)}</span>${tag || ''}</button></li>`;
    /* each reply group holds its lines, then its traps, then its stop signs */
    $('#fams').innerHTML = R.families.map((f, fi) => {
      const lines = R.lines.filter((l) => l.family === f.id && !l.hidden);
      const main = lines.filter(plain), traps = lines.filter((l) => l.kind === 'trap'), stops = lines.filter((l) => l.kind === 'warning');
      const tagOf = (l) => { const k = KIND[l.kind]; return k ? `<span class="tag ${k[1]}">${k[0]}</span>` : ''; };
      const sub = (cls, head, ls, text) => ls.length ? `<div class="fam-sub ${cls}">${head}</div><ul>${ls.map((l) => item(l, text(l))).join('')}</ul>` : '';
      return `<details class="fam" data-fam="${f.id}"${fi === 0 ? ' open' : ''}><summary><span class="fam-move">${esc(f.label)}</span><span class="fam-name">${esc(f.name)}</span><span class="fam-count">${lines.length} ${lines.length === 1 ? 'line' : 'lines'}</span></summary>` +
        `<p class="fam-system">Your system: <b>${esc(f.system)}</b></p><ul>${main.map((l) => item(l, l.title, tagOf(l))).join('')}</ul>` +
        sub('fam-sub-traps', `Traps: ${OPPN()}’s mistakes to punish`, traps, (l) => l.title) +
        sub('fam-sub-stops', 'Stop signs: when not to autopilot', stops, (l) => `${openingOf(l) || f.name}: ${l.title.replace(/^Stop sign · /, '')}`) +
        `</details>`;
    }).join('');
  }

  function renderNavActive() {
    document.querySelectorAll('.line-btn').forEach((b) => b.classList.toggle('active', S.mode === 'study' && +b.dataset.line === S.line));
  }

  function renderChips() {
    const chips = [{ id: 'all', label: 'All' }].concat(R.families.map((f) => ({ id: f.id, label: f.id === 'other' ? 'Rare' : f.label })));
    $('#scope').innerHTML = chips.map((c) => `<button type="button" class="chip" data-scope="${c.id}" aria-pressed="false">${esc(c.label)}</button>`).join('');
  }

  /* ---------- top-level ---------- */
  function updateControls() {
    const canNav = S.mode !== 'practice';
    const n = nodeOf(S.states[S.cursor]);
    $('#btn-start').disabled = !canNav || S.cursor === 0;
    $('#btn-back').disabled = !canNav || S.cursor === 0;
    $('#btn-fwd').disabled = !canNav || (S.cursor >= S.sans.length && !(S.mode === 'study' && n && n.edges.length));
    $('#btn-end').disabled = !canNav || S.cursor >= S.sans.length;
  }

  function render(animate, mv) {
    if (isColl() && !S.lib) return;
    setHL([]);
    syncPieces(S.states[S.cursor].board, animate, mv);
    renderHighlights();
    renderMoves();
    if (S.mode === 'practice') renderPractice(); else renderStudy();
    renderNavActive();
    updateControls();
  }

  var TAGLINE; /* the page's original tagline, read on the first call */
  function updateTitle() {
    const h = $('#h1'), tag = $('.tagline'), e = isColl() ? S.lib : null;
    if (TAGLINE === undefined) TAGLINE = tag.textContent;
    if (e && e.coll === 'mates') {
      h.innerHTML = `<span class="move">${esc(e.name)}</span>`;
      tag.textContent = `Checkmate on move ${Math.ceil(MATES.lines[e.line].sans.length / 2)}` + (e.mistake ? `, after the losing move ${e.mistake}` : '') + '. The reason for every move is on the right.';
    } else if (e && e.coll === 'places') {
      h.innerHTML = `<span class="move">${esc(e.name)}</span>`;
      tag.textContent = `An opening named after ${e.data.place}. The notes on it are below the board.`;
    } else if (e) {
      h.innerHTML = `<span class="move">${esc(e.name)}</span>`;
      tag.textContent = `A line from your ${REPS[e.rep].title} repertoire. The reason for every move is on the right.`;
    } else if (S.mode === 'strategies') {
      h.innerHTML = 'Basic <span class="move">Strategies</span>';
      tag.textContent = 'The ideas behind the moves, each shown on small boards with a link to a game where it happens. Point at an underlined square to light it up on the board.';
    } else if (S.mode === 'library') {
      h.innerHTML = 'Named <span class="move">Openings</span>';
      tag.textContent = 'Every named opening in your repertoires. Search by name or by moves, and click one to watch it played, with the reason for every move.';
    } else if (S.mode === 'mates') {
      h.innerHTML = 'Easy <span class="move">Checkmates</span>';
      tag.textContent = 'Short games that end in checkmate after a natural-looking mistake. Click one to watch it played.';
    } else {
      h.innerHTML = ME() === 'w' ? `The <span class="move">${esc(R.title)}</span> Repertoire` : `Black <span class="move">${esc(R.title)}</span>`;
      tag.textContent = ME() === 'w' ? TAGLINE
        : 'One prepared answer for every common White move. Study the lines, then practice them against a White that varies its moves, mistakes included.';
    }
    $('#eyebrow-top').textContent = isColl() ? 'Opening trainer' : `Opening repertoire for ${MEN()}`;
    document.title = h.textContent;
  }

  function setMode(mode, opts) {
    opts = opts || {};
    const wasColl = isColl();
    S.mode = mode;
    document.querySelectorAll('[data-mode]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.mode === mode)));
    /* on a phone the tab bar scrolls sideways: keep the selected tab in view */
    const selTab = document.querySelector(`.modes [data-mode="${mode}"]`);
    if (selTab) {
      const bar = selTab.parentElement, br = bar.getBoundingClientRect(), tr = selTab.getBoundingClientRect();
      if (tr.left < br.left || tr.right > br.right) bar.scrollLeft += tr.left - br.left - (br.width - tr.width) / 2;
    }
    $('#study-view').hidden = mode === 'practice';
    $('#practice-view').hidden = mode !== 'practice';
    document.body.classList.toggle('is-practice', mode === 'practice');
    document.body.classList.toggle('is-library', isColl());
    if (!isColl()) {
      stopAutoplay();
      S.lib = null;
      document.body.classList.remove('lib-index');
      $('#library').hidden = true;
      $('#mates-page').hidden = true;
      $('#strategies-page').hidden = true;
      if (R === MATES || R === PLACES) applyRep(S.lastRep);
      if (wasColl) {
        writeHash(R.id);
        if (!opts.keepPath) { setPath(R.lines[0].sans, R.startCursor); S.line = 0; }
      }
    }
    updateTitle();
    if (mode === 'practice') {
      if (opts.scope) P.scope = opts.scope;
      startPractice();
    } else if (isColl()) {
      clearTimeout(P.timer);
      S.sel = -1; P.hint = null;
      collIndex();
      writeHash(mode === 'mates' ? 'mates' : mode === 'strategies' ? 'strategies' : 'openings');
    } else {
      clearTimeout(P.timer);
      S.sel = -1; P.hint = null;
      if (!opts.keepPath) render(false);
    }
  }

  function applyRep(id) {
    R = REPS[id]; nodes = R.nodes; S.lastRep = id; S.lastBySide[R.side] = id;
    /* header: which colour, then that colour's repertoires */
    document.querySelectorAll('[data-side]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.side === R.side)));
    $('#rep-buttons').innerHTML = ALL.repertoires.filter((r) => r.side === R.side)
      .map((r) => `<button type="button" id="rep-${r.id}" data-rep="${r.id}" aria-pressed="${r.id === id}">${esc(r.title)}</button>`).join('');
    /* you sit at the bottom of the board: turn it around for Black */
    const wantFlip = R.side === 'b';
    if (S.flipped !== wantFlip) { S.flipped = wantFlip; if (sqEls[0]) buildSquares(); }
    $('#p-title').textContent = `Play ${MEN()} from memory`;
    $('#p-blurb').textContent = `${OPPN()} picks a different branch each time and sometimes walks into a trap. Find your prepared move: the move your Study lines play in that position.`;
    updateTitle();
    P.scope = 'all'; P.seen = new Map();
    renderNav();
    renderChips();
  }

  function setRep(id) {
    if (!REPS[id] || id === R.id) return;
    applyRep(id);
    writeHash(id);
    if (S.mode === 'practice') startPractice();
    else { setPath(R.lines[0].sans, R.startCursor); S.line = 0; S.sel = -1; S.hover = null; render(false); }
  }

  function writeHash(id) {
    if (location.hash.slice(1) !== id) { try { location.hash = id; } catch (e) { /* hash not writable here */ } }
  }

  function flip() { S.flipped = !S.flipped; buildSquares(); render(false); }

  document.addEventListener('click', (e) => {
    const t = e.target.closest('button');
    if (!t) return;
    if (t.dataset.rep) { setRep(t.dataset.rep); return; }
    if (t.dataset.side) {
      if (t.dataset.side !== R.side) setRep(S.lastBySide[t.dataset.side] || ALL.repertoires.find((r) => r.side === t.dataset.side).id);
      return;
    }
    if (t.dataset.mode) {
      if (t.dataset.mode !== S.mode) setMode(t.dataset.mode);
      else if (isColl()) collIndex();
      return;
    }
    if (t.dataset.named != null) { openEntry(NAMED[+t.dataset.named]); return; }
    if (t.dataset.place != null) { openEntry(PLACE_LIST[+t.dataset.place]); return; }
    if (t.dataset.act === 'place-open') {
      const entry = PLACE_LIST.find((x) => x.name === t.dataset.name);
      if (entry) { if (S.mode !== 'library') setMode('library'); openEntry(entry); }
      return;
    }
    if (t.dataset.mate != null) { openEntry(MATE_LIST[+t.dataset.mate]); return; }
    if (t.dataset.act === 'lib-back') { collIndex(); return; }
    if (t.dataset.act === 'strat-mate') {
      const norm = (x) => x.replace(/[’']/g, "'");
      const entry = MATE_LIST.find((x) => norm(x.name) === norm(t.dataset.name));
      if (entry) { if (S.mode !== 'mates') setMode('mates'); openEntry(entry); }
      return;
    }
    if (t.dataset.act === 'strat-named') {
      /* data-in, not data-rep: a data-rep button is taken as "switch repertoire" by the handler above */
      const entry = NAMED.find((x) => x.rep === t.dataset.in && x.name === t.dataset.name);
      if (entry) { if (S.mode !== 'library') setMode('library'); openEntry(entry); }
      return;
    }
    if (t.dataset.act === 'note-line') {
      /* one book line, such as a stop sign, played like a named opening */
      const rep = REPS[t.dataset.in], li = rep ? rep.lines.findIndex((l) => l.title === t.dataset.title) : -1;
      if (li >= 0) {
        const line = rep.lines[li];
        if (S.mode !== 'library') setMode('library');
        openEntry({ coll: 'openings', rep: rep.id, name: line.title, line: li, ply: line.sans.length, family: line.family, kind: line.kind });
      }
      return;
    }
    if (t.dataset.act === 'strat-fam') {
      if (S.mode !== 'mates') setMode('mates'); else collIndex();
      const el = document.getElementById('mates-fam-' + t.dataset.fam);
      if (el) el.scrollIntoView({ block: 'start' });
      return;
    }
    if (t.dataset.act === 'strat-open') {
      if (S.mode !== 'strategies') setMode('strategies');
      const el = document.getElementById('strat-' + t.dataset.id);
      if (el) el.scrollIntoView({ block: 'start' });
      return;
    }
    if (t.dataset.act === 'lib-play') { if (AP.timer) stopAutoplay(); else startAutoplay(S.sans.length, 1800); return; }
    if (t.dataset.act === 'lib-next') { stopAutoplay(); forward(); return; }
    if (t.dataset.act === 'demo-start') { startDemo(t.dataset.title); return; }
    if (t.dataset.act === 'demo-next') { stopAutoplay(); goTo(S.cursor + 1); return; }
    if (t.dataset.act === 'demo-play') { if (AP.timer) stopAutoplay(); else startAutoplay(S.sans.length, 1500); return; }
    if (t.dataset.act === 'demo-replay') { stopAutoplay(); if (S.demo) goTo(S.demo.from); return; }
    if (t.dataset.act === 'demo-exit') {
      stopAutoplay();
      if (S.demo) {
        const from = S.demo.from;
        S.states.length = from + 1; S.sans.length = from; S.moves.length = from;
        S.demo = null; S.cursor = from;
        render(false);
      }
      return;
    }
    if (t.dataset.act === 'lib-study') { const cur = S.cursor; setMode('study', { keepPath: true }); S.cursor = cur; render(false); return; }
    if (t.dataset.line != null) { loadLine(+t.dataset.line); return; }
    if (t.dataset.scope) { P.scope = t.dataset.scope; startPractice(); return; }
    if (t.dataset.ply != null) { if (S.mode !== 'practice') { stopAutoplay(); goTo(+t.dataset.ply + 1); } return; }
    if (t.dataset.san && S.mode === 'study') { playSan(t.dataset.san); return; }
    if (t.dataset.act === 'back-to-book') {
      for (let i = S.cursor; i >= 0; i--) if (nodeOf(S.states[i])) { goTo(i); break; }
      return;
    }
    if (t.dataset.act === 'practice-fam') { setMode('practice', { scope: t.dataset.fam }); return; }
    if (/^btn-(start|back|fwd|end)$/.test(t.id)) stopAutoplay();
    switch (t.id) {
      case 'btn-start': goTo(0); break;
      case 'btn-back': back(); break;
      case 'btn-fwd': forward(); break;
      case 'btn-end': goTo(S.sans.length); break;
      case 'btn-flip': flip(); break;
      case 'p-hint': {
        const n = nodeOf(S.states[S.cursor]);
        if (P.status === 'user' && n && n.edges.length) { const e0 = inScope(n.edges)[0]; P.firstTry = false; P.hint = { from: e0.from, to: e0.toSq }; P.msg = { kind: 'info', text: 'Follow the arrow. This move won’t count as first try.' }; renderPractice(); renderArrows(); }
        break;
      }
      case 'p-show': {
        const n = nodeOf(S.states[S.cursor]);
        if (P.status === 'user' && n && n.edges.length) { P.firstTry = false; practiceMove(C.moveFromSan(S.states[S.cursor], inScope(n.edges)[0].san)); }
        break;
      }
      case 'p-new': startPractice(); break;
      case 'p-study': { const cur = S.cursor; setMode('study', { keepPath: true }); S.cursor = cur; render(false); break; }
      default: break;
    }
  });

  /* Board highlight while the pointer rests on a square, move or piece named in a note. */
  let hlSquares = [];
  function setHL(list) {
    hlSquares.forEach((i) => sqEls[i] && sqEls[i].classList.remove('hl'));
    hlSquares = list;
    hlSquares.forEach((i) => sqEls[i] && sqEls[i].classList.add('hl'));
  }
  document.addEventListener('pointerover', (e) => {
    const r = e.target.closest && e.target.closest('.sqref');
    if (r) setHL(r.dataset.sq.split(',').map(Number));
  });
  document.addEventListener('pointerout', (e) => {
    const r = e.target.closest && e.target.closest('.sqref');
    if (r && !(e.relatedTarget && r.contains(e.relatedTarget))) setHL([]);
  });

  const hoverOpt = (e) => {
    const o = e.target.closest('.opt');
    const san = o ? o.dataset.san : null;
    if (san !== S.hover) { S.hover = san; renderArrows(); }
  };
  $('#next').addEventListener('pointerover', hoverOpt);
  $('#next').addEventListener('pointerleave', () => { if (S.hover) { S.hover = null; renderArrows(); } });
  $('#next').addEventListener('focusin', hoverOpt);
  $('#next').addEventListener('focusout', () => { if (S.hover) { S.hover = null; renderArrows(); } });

  document.addEventListener('keydown', (e) => {
    const isF = e.key === 'f' || e.key === 'F';
    /* Ctrl+F (Cmd+F on a Mac) on the Openings tab goes to the page's own search box, from the
       list or from an opened opening, instead of the browser's find bar */
    if (isF && (e.ctrlKey || e.metaKey) && !e.altKey) {
      if (S.mode === 'library') {
        e.preventDefault();
        if (S.lib) collIndex();
        const box = $('#lib-search');
        box.focus();
        box.select();
      }
      return;
    }
    if (e.target.closest && e.target.closest('input, textarea, select')) return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (isF) { flip(); return; }
    if (S.mode === 'practice' || (isColl() && !S.lib)) return;
    if (/^(ArrowLeft|ArrowRight|Home|End)$/.test(e.key)) stopAutoplay();
    if (e.key === 'ArrowLeft') { back(); e.preventDefault(); }
    else if (e.key === 'ArrowRight') { forward(); e.preventDefault(); }
    else if (e.key === 'Home') { goTo(0); e.preventDefault(); }
    else if (e.key === 'End') { goTo(S.sans.length); e.preventDefault(); }
  });

  window.addEventListener('hashchange', () => {
    const id = location.hash.slice(1);
    if (id === 'openings') { if (S.mode !== 'library') setMode('library'); return; }
    if (id === 'mates') { if (S.mode !== 'mates') setMode('mates'); return; }
    if (id === 'strategies') { if (S.mode !== 'strategies') setMode('strategies'); return; }
    if (REPS[id]) { if (isColl()) setMode('study'); setRep(id); }
  });
  $('#lib-search').addEventListener('input', filterLibrary);

  function start(data) {
    data = data || {};
    const hashRep = location.hash.slice(1);
    applyRep(REPS[data.rep] ? data.rep : REPS[hashRep] ? hashRep : 'e4');
    buildSquares();
    if (Array.isArray(data.sans) && data.sans.length) {
      S.flipped = !!data.flipped;
      buildSquares();
      if (data.scope && R.famById[data.scope]) P.scope = data.scope;
      setPath(data.sans, data.cursor);
      S.line = data.line == null ? null : data.line;
      syncLine();
    } else {
      setPath(R.lines[0].sans, R.startCursor);
      S.line = 0;
    }
    buildLibrary();
    buildMates();
    buildStrategies();
    filterLibrary();
    render(false);
    if (hashRep === 'openings') setMode('library');
    else if (hashRep === 'mates') setMode('mates');
    else if (hashRep === 'strategies') setMode('strategies');
  }

  const hot = window.claude && window.claude.hot;
  if (hot && typeof hot.snapshot === 'function') {
    hot.snapshot(() => ({ rep: R.id, sans: S.sans.slice(), cursor: S.cursor, flipped: S.flipped, line: S.line, scope: P.scope }));
  }
  if (hot && typeof hot.ready === 'function') hot.ready(start);
  else start((hot && hot.data) || {});
})();
