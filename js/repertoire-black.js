/* Black repertoires: against 1.e4, against 1.d4, and against White's other first moves.
   Same rules as the White book (js/repertoire.js), with the colours swapped: one prepared Black
   move per position, White's sensible tries and mistakes branch.

   Comment style: a comment is shown after its move has been played.
   - Black moves (yours): past tense, no subject ("Claimed the center.").
   - White moves: open with a tense-free phrase ("A knight attack on e5."), because the first
     sentence also labels the move in the list of White's options before it is played.

   A system that shares its first move with another (the London mirror and the Queen's Gambit
   Declined both start 1...d5) names its family with fam, and its lines are alt: true wherever
   they leave the main system. */
(function (root) {
  'use strict';

  /* ---------------- Black against 1.e4 ---------------- */
  var familiesBE4 = [
    { id: 'e5', moves: ['e5'], label: '1...e5', name: 'Open Game', system: '...Nc6, ...Bc5, ...Nf6, castle; meet early queen attacks with ...g6 and ...Nf6' },
    { id: 'c6', moves: ['c6'], label: '1...c6', name: 'Caro-Kann', system: '...d5, then the light-squared bishop out to f5 or g4 before ...e6' },
    { id: 'd5', moves: ['d5'], label: '1...d5', name: 'Scandinavian', system: '...Qxd5, ...Qa5, ...Nf6, ...Bf5 or ...Bg4, ...c6, ...e6' }
  ];
  var linesBE4 = [
    { title: '1...e5 · Giuoco Piano', kind: 'main', pgn: `
      1.e4 {The king's pawn opening.}
      e5 [Open Game] {Claimed the center and opened lines for your queen and dark-squared bishop.}
      2.Nf3 {A knight attack on your e5 pawn.}
      Nc6 {Defended e5 and developed a knight.}
      3.Bc4 [Italian Game] {The bishop aims at f7, the square only your king defends.}
      Bc5 [Giuoco Piano] {Developed the bishop to its best square, aiming at f2, White's weak spot.}
      4.c3 {Prepares d4 to take the center.}
      Nf6 {Developed and attacked the e4 pawn.}
      5.d3 {Defends e4 quietly.}
      d6 {Defended e5 and opened the diagonal for your light-squared bishop.}
      6.O-O {Castling.}
      O-O {Castled. Plan: ...a6 and ...Ba7 to keep the bishop safe, then ...h6 and ...Re8.}` },
    { title: 'Giuoco · 5.d4 exd4 6.cxd4', kind: 'line', pgn: `
      1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5 4.c3 Nf6
      5.d4 {A strike in the center: the d4 pawn attacks your bishop and the e5 pawn.}
      exd4 {Took the pawn that attacked your bishop.}
      6.cxd4 {A big center, attacking your bishop again.}
      Bb4+ {Moved the bishop out of attack with check.}
      7.Bd2 {Blocks the check with the bishop.}
      Bxd2+ {Traded bishops.}
      8.Nbxd2 {Recapture.}
      d5! {Struck at the center at once, so White's e4 and d4 pawns cannot roll forward.}
      9.exd5 Nxd5 {Took back, with your knight in the center.}
      10.Qb3 {An attack on your knight on d5 and the b7 pawn.}
      Nce7 {Defended the d5 knight a second time. Plan: castle, then ...c6.}
      11.O-O O-O {Castled.}` },
    { title: 'Giuoco · 7.Nc3 d5', kind: 'line', pgn: `
      1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5 4.c3 Nf6 5.d4 exd4 6.cxd4 Bb4+
      7.Nc3 {Blocks the check with the knight, inviting sharp play.}
      d5! {Hit back in the center: the safe answer. Grabbing the e4 pawn leads to sharp lines you do not need.}
      8.exd5 Nxd5 {Took back with the knight. Plan: castle and ...Be6.}` },
    { title: 'Giuoco · 6.e5 d5', kind: 'line', pgn: `
      1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5 4.c3 Nf6 5.d4 exd4
      6.e5 {A pawn attack on your knight on f6.}
      d5 {Counterattacked the bishop on c4 instead of retreating.}
      7.Bb5 {The bishop steps aside and pins your knight on c6.}
      Ne4 {Moved the knight to a strong central square.}
      8.cxd4 Bb6 {Kept the bishop safe. Plan: castle, ...Bg4, and ...f6 to break up e5.}` },
    { title: 'Giuoco · 7.exf6 dxc4', kind: 'line', pgn: `
      1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5 4.c3 Nf6 5.d4 exd4 6.e5 d5
      7.exf6 {Takes your knight.}
      dxc4 {Took White's bishop back.}
      8.fxg7 Rg8 {Took over the open g-file. Material is level, and White's king has open lines in front of it.}` },
    { title: 'Giuoco · 6.b4 Bb6', kind: 'line', pgn: `
      1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5 4.c3 Nf6 5.d3 d6
      6.b4 {A pawn attack on your bishop.}
      Bb6 {Stepped back to b6, where the bishop still aims at f2.}` },
    { title: 'Giuoco · 6.Bg5 h6', kind: 'line', pgn: `
      1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5 4.c3 Nf6 5.d3 d6
      6.Bg5 {Pins your knight to the queen.}
      h6 {Asked the bishop to decide: take on f6 or retreat.}` },
    { title: 'Giuoco · 4.d3 transposes', kind: 'transpose', pgn: `
      1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5
      4.d3 [Giuoco Pianissimo] {A quiet move that protects e4.}
      Nf6 {Developed and attacked e4.}
      5.c3 {Prepares d4. The same position as the main line after your next move.}
      d6 6.O-O O-O` },
    { title: 'Pianissimo · 5.Nc3', kind: 'line', pgn: `
      1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5 4.d3 Nf6
      5.Nc3 d6 {Supported e5 and opened your light-squared bishop.}
      6.Bg5 h6 {Asked the bishop to decide.}
      7.Bxf6 Qxf6 {Took back with the queen, which now eyes f2.}
      8.Nd5 Qd8 {Retreated the queen. Plan: ...c6 to drive the knight away, then castle.}` },
    { title: 'Pianissimo · 5.Ng5 O-O', kind: 'line', pgn: `
      1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5 4.d3 Nf6
      5.Ng5 {Two pieces aim at f7.}
      O-O {Castled: the rook now defends f7 too.}
      6.O-O h6 {Kicked the knight.}
      7.Nf3 d6 {Back to your usual setup, and White's knight has wasted two moves.}` },
    { title: 'Pianissimo · 6.Nxf7?! Rxf7', kind: 'line', pgn: `
      1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5 4.d3 Nf6 5.Ng5 O-O
      6.Nxf7?! {A knight capture on f7 that attacks your queen.}
      Rxf7 {Took the knight with the rook.}
      7.Bxf7+ Kxf7 {Took the bishop. You have two pieces for a rook and a pawn, usually the better side of the trade this early.}` },
    { title: 'Italian · 4.O-O transposes', kind: 'transpose', pgn: `
      1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5
      4.O-O {Castling.}
      Nf6 {Developed and attacked e4.}
      5.d3 d6 {Your usual setup.}
      6.c3 {Prepares d4. The same position as the main line.}
      O-O` },
    { title: 'Italian · 4.Nc3', kind: 'line', pgn: `
      1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5
      4.Nc3 {Development.}
      Nf6 5.d3 d6 6.O-O O-O {Castled. Plan: ...h6 to stop Bg5, then ...Be6 to challenge the c4 bishop.}` },
    { title: 'Italian · 4.O-O Nf6 5.Nc3 transposes', kind: 'transpose', pgn: `
      1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5 4.O-O Nf6
      5.Nc3 d6 {Supported e5.}
      6.d3 {Supports e4. The same position as the 4.Nc3 line.}
      O-O` },
    { title: 'Italian · 4.Nc3 Nf6 5.Ng5', kind: 'line', pgn: `
      1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5 4.Nc3 Nf6
      5.Ng5 {Two pieces aim at f7.}
      O-O {Castled, so the rook guards f7.}
      6.d3 h6 7.Nf3 d6 {Kicked the knight back and returned to your setup.}` },
    { title: 'Italian · 5.Nxe5? fork trick', kind: 'trap', pgn: `
      1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5 4.Nc3 Nf6
      5.Nxe5? {A knight capture on e5, planning d4 to fork your bishop and knight.}
      Nxe5 {Took the knight.}
      6.d4 {A pawn fork of your bishop and knight.}
      Nxc4 {Took White's bishop first. After 7.dxc5 you are a piece up.}` },
    { title: 'Italian · 4.Ng5?? Qxg5', kind: 'trap', pgn: `
      1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5
      4.Ng5?? {Two pieces aim at f7, but nothing defends the knight on g5.}
      Qxg5 {Took the knight for free. Your queen reaches g5 along the diagonal d8-e7-f6-g5, open because your e-pawn and bishop have moved.}
      5.d4 {A pawn attack on your bishop that also opens the c1 bishop toward your queen.}
      Qxg2 {Took the g2 pawn, attacking the rook on h1. You are a piece and a pawn up.}` },
    { title: 'Italian · 4.Ng5?? Qxg5 5.Bxf7+', kind: 'trap', pgn: `
      1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5 4.Ng5 Qxg5
      5.Bxf7+ {A desperate check.}
      Kxf7 {Took the bishop with the king. Nothing of White's protects f7, so this is safe, and you are two pieces up.}` },
    { title: 'Italian · 4.Nxe5? Nxe5', kind: 'trap', pgn: `
      1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5
      4.Nxe5? {A knight capture on e5, hoping for d4 to fork your pieces.}
      Nxe5 {Took the knight.}
      5.d4 {A pawn fork of your bishop on c5 and knight on e5.}
      Nxc4 {Took White's bishop. After 6.dxc5 you are a knight for a pawn up; continue with ...d6 or ...Qe7.}` },
    { title: 'Italian · 4.Bxf7+? Kxf7 5.Ng5+?? Qxg5', kind: 'trap', pgn: `
      1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5
      4.Bxf7+? {A bishop sacrifice on f7.}
      Kxf7 {Took the bishop.}
      5.Ng5+?? {A check that leaves the knight undefended.}
      Qxg5 {Took the knight. You are two pieces up.}` },
    { title: 'Italian · 4.d4 exd4 5.Nxd4?? Bxd4', kind: 'trap', pgn: `
      1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5
      4.d4 {A pawn attack on e5 and on your bishop.}
      exd4 {Took the pawn.}
      5.Nxd4?? {Takes back with the knight, but your bishop and knight both hit d4.}
      Bxd4 {Took the knight. If 6.Qxd4, 6...Nxd4 wins the queen.}` },
    { title: 'Italian · 4.d4 exd4 5.c3 transposes', kind: 'transpose', pgn: `
      1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5 4.d4 exd4
      5.c3 {A gambit pawn.}
      Nf6 {Developed and attacked e4. The same position as 4.c3 Nf6 5.d4 exd4.}` },
    { title: 'Italian · 4.d4 exd4 5.O-O', kind: 'line', pgn: `
      1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5 4.d4 exd4
      5.O-O Nf6 {Developed and attacked e4.}
      6.e5 {A pawn attack on your knight.}
      Ng4 {Jumped forward, eyeing e5 and f2. Plan: ...d6 to break up e5.}` },
    { title: 'Evans Gambit · 4.b4 Bxb4', kind: 'line', pgn: `
      1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5
      4.b4 [Evans Gambit] {A pawn offered to gain time for c3 and d4.}
      Bxb4 {Took the pawn.}
      5.c3 {Attacks your bishop with gain of time.}
      Ba5 {Kept the bishop on the diagonal.}
      6.d4 exd4 {Took the second pawn. Plan: ...Nge7 or ...d6, castle, and give a pawn back if needed rather than grab more.}` },
    { title: 'Evans · 6.O-O Nf6', kind: 'line', pgn: `
      1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5 4.b4 Bxb4 5.c3 Ba5
      6.O-O Nf6 {Developed and attacked e4. You are a pawn up.}` },
    { title: 'Ruy Lopez · 3...a6', kind: 'line', pgn: `
      1.e4 e5 2.Nf3 Nc6
      3.Bb5 [Ruy Lopez] {The Spanish: the bishop pressures your knight, the defender of e5.}
      a6 {Asked the bishop at once: take the knight, or retreat.}
      4.Ba4 Nf6 {Developed and attacked e4.}
      5.O-O b5 {Drove the bishop away so it cannot pin your knight.}
      6.Bb3 Bc5 {Developed to your favourite square, aiming at f2.}
      7.c3 d6 {Supported e5.}
      8.d4 Bb6 {Kept the bishop on its diagonal. Plan: castle and ...Bg4.}` },
    { title: 'Ruy · 7.Nxe5 Nxe5 8.d4', kind: 'line', pgn: `
      1.e4 e5 2.Nf3 Nc6 3.Bb5 a6 4.Ba4 Nf6 5.O-O b5 6.Bb3 Bc5
      7.Nxe5 {A knight capture on e5, setting up a fork with d4.}
      Nxe5 {Took the knight.}
      8.d4 {A pawn fork of your bishop and knight.}
      Bxd4 {Took the pawn with the bishop.}
      9.Qxd4 d6 {Defended the knight. Material is level.}` },
    { title: 'Ruy · 5.d3', kind: 'line', pgn: `
      1.e4 e5 2.Nf3 Nc6 3.Bb5 a6 4.Ba4 Nf6
      5.d3 b5 6.Bb3 Bc5 {Developed. Plan: ...d6 and castle.}` },
    { title: 'Ruy Exchange · 4.Bxc6 dxc6', kind: 'line', pgn: `
      1.e4 e5 2.Nf3 Nc6 3.Bb5 a6
      4.Bxc6 [Ruy Lopez, Exchange Variation] {Takes your knight.}
      dxc6 {Took back toward the center, opening lines for your queen and light-squared bishop.}
      5.O-O Bg4 {Pinned the knight.}
      6.h3 Bxf3 {Traded the bishop for the knight.}
      7.Qxf3 Nf6 {Developed. Plan: ...Bd6 or ...Bc5, then castle.}` },
    { title: 'Ruy Exchange · 5.Nxe5? Qd4', kind: 'line', pgn: `
      1.e4 e5 2.Nf3 Nc6 3.Bb5 a6 4.Bxc6 dxc6
      5.Nxe5? {Takes e5, but leaves the knight and the e4 pawn loose.}
      Qd4 {A double attack on the knight on e5 and the pawn on e4.}
      6.Nf3 Qxe4+ {Won the pawn back with check.}
      7.Qe2 Qxe2+ {Traded queens.}
      8.Kxe2 Bf5 {Developed. With two bishops against bishop and knight, your endgame is the pleasant one.}` },
    { title: 'Scotch · 4...Bc5 5.Nxc6 Qf6', kind: 'line', pgn: `
      1.e4 e5 2.Nf3 Nc6
      3.d4 [Scotch Game] {Opens the center at once.}
      exd4 {Took the pawn.}
      4.Nxd4 Bc5 {Attacked the knight on d4.}
      5.Nxc6 {Trades on c6.}
      Qf6 {Threatened ...Qxf2 checkmate: your queen and bishop both hit f2.}
      6.Qd2 dxc6 {Took back the knight.}
      7.Nc3 Be6 {Developed. Plan: ...Ne7 and castle.}` },
    { title: 'Scotch · 6.Qf3 Qxf3', kind: 'line', pgn: `
      1.e4 e5 2.Nf3 Nc6 3.d4 exd4 4.Nxd4 Bc5 5.Nxc6 Qf6
      6.Qf3 Qxf3 {Traded queens.}
      7.gxf3 dxc6 {Took back. White's pawns are broken.}` },
    { title: 'Scotch · 6.Qe2 Qxc6', kind: 'line', pgn: `
      1.e4 e5 2.Nf3 Nc6 3.d4 exd4 4.Nxd4 Bc5 5.Nxc6 Qf6
      6.Qe2 Qxc6 {Took back with the queen, keeping your pawns healthy.}` },
    { title: 'Scotch · 6.Bc4?? Qxf2#', kind: 'trap', pgn: `
      1.e4 e5 2.Nf3 Nc6 3.d4 exd4 4.Nxd4 Bc5 5.Nxc6 Qf6
      6.Bc4?? {Develops, but ignores the threat on f2.}
      Qxf2# {Checkmate. Your bishop on c5 protects the queen, and the king has no free square.}` },
    { title: 'Scotch · 5.Be3 Qf6', kind: 'line', pgn: `
      1.e4 e5 2.Nf3 Nc6 3.d4 exd4 4.Nxd4 Bc5
      5.Be3 {Defends the knight on d4 again.}
      Qf6 {Added pressure on d4 and f2.}
      6.c3 Nge7 {Developed the knight to e7, so it does not block the queen. Plan: castle, then ...d6 or ...d5.}` },
    { title: 'Scotch · 6.Nb5 Bxe3', kind: 'line', pgn: `
      1.e4 e5 2.Nf3 Nc6 3.d4 exd4 4.Nxd4 Bc5 5.Be3 Qf6
      6.Nb5 {A knight jump toward c7.}
      Bxe3 {Traded bishops first, so the knight has to deal with ...Qxf2+ ideas.}` },
    { title: 'Scotch · 5.Nb3 Bb6', kind: 'line', pgn: `
      1.e4 e5 2.Nf3 Nc6 3.d4 exd4 4.Nxd4 Bc5
      5.Nb3 Bb6 {Kept the bishop on the diagonal toward f2.}
      6.Nc3 Nf6 {Developed. Plan: ...d6, castle, ...Re8.}` },
    { title: 'Scotch · 5.Nf5 g6', kind: 'line', pgn: `
      1.e4 e5 2.Nf3 Nc6 3.d4 exd4 4.Nxd4 Bc5
      5.Nf5 {A knight jump that eyes g7.}
      g6 {Kicked the knight.}
      6.Ng3 Nf6 {Developed. Plan: ...d6, castle.}` },
    { title: 'Scotch Gambit · 4.Bc4 transposes', kind: 'transpose', pgn: `
      1.e4 e5 2.Nf3 Nc6 3.d4 exd4
      4.Bc4 [Scotch Gambit] {A gambit: White develops instead of taking back.}
      Bc5 {Developed and kept the d4 pawn defended. The same position as the Italian with 4.d4.}` },
    { title: 'Scotch Gambit · 5.Ng5 Ne5', kind: 'line', pgn: `
      1.e4 e5 2.Nf3 Nc6 3.d4 exd4 4.Bc4 Bc5
      5.Ng5 {Two pieces aim at f7.}
      Ne5 {Attacked the bishop on c4 and covered f7 at the same time.}` },
    { title: 'Göring Gambit · 4.c3 d5', kind: 'line', pgn: `
      1.e4 e5 2.Nf3 Nc6 3.d4 exd4
      4.c3 [Göring Gambit] {A second pawn offered.}
      d5 {Struck back in the center instead of grabbing more.}
      5.exd5 Qxd5 {Took back, centralizing the queen.}
      6.cxd4 Bb4+ {Developed with check. Plan: ...Nf6, castle, ...Bg4.}` },
    { title: 'Four Knights · 4.Bc4 transposes', kind: 'transpose', pgn: `
      1.e4 e5 2.Nf3 Nc6
      3.Nc3 {Development.}
      Nf6 [Four Knights Game] {Developed the last knight.}
      4.Bc4 Bc5 {Developed. The same position as the Italian with 4.Nc3.}` },
    { title: 'Four Knights · 4.Bb5 Bb4', kind: 'line', pgn: `
      1.e4 e5 2.Nf3 Nc6 3.Nc3 Nf6
      4.Bb5 {The Spanish Four Knights.}
      Bb4 {Developed the same way.}
      5.O-O O-O 6.d3 d6 {Supported e5. Plan: ...Bxc3 and ...Bg4.}` },
    { title: 'Four Knights · 6.Nd5 Nxd5', kind: 'line', pgn: `
      1.e4 e5 2.Nf3 Nc6 3.Nc3 Nf6 4.Bb5 Bb4 5.O-O O-O
      6.Nd5 {A knight jump into the center.}
      Nxd5 {Traded knights. After 7.exd5, play ...e4 or ...Nd4.}` },
    { title: 'Four Knights · 4.d4 exd4', kind: 'line', pgn: `
      1.e4 e5 2.Nf3 Nc6 3.Nc3 Nf6
      4.d4 exd4 {Took the pawn.}
      5.Nxd4 Bb4 {Pinned the knight on c3, pressuring e4.}
      6.Nxc6 bxc6 {Took back toward the center.}
      7.Bd3 d5 {Struck at the center. Plan: castle.}` },
    { title: 'Four Knights · 4.Nxe5? Nxe5', kind: 'trap', pgn: `
      1.e4 e5 2.Nf3 Nc6 3.Nc3 Nf6
      4.Nxe5? {A knight capture on e5, but your knight on c6 defends it.}
      Nxe5 {Took the knight.}
      5.d4 Ng6 {Stepped back. You are a piece for a pawn up.}` },
    { title: 'Ponziani · 3.c3', kind: 'line', pgn: `
      1.e4 e5 2.Nf3 Nc6
      3.c3 [Ponziani Opening] {Prepares d4.}
      Nf6 {Developed and attacked e4.}
      4.d4 Nxe4 {Took the pawn. If 5.d5, retreat with ...Ne7; if 5.dxe5, develop with ...Bc5.}` },
    { title: 'Ponziani · 4.d3 d5', kind: 'line', pgn: `
      1.e4 e5 2.Nf3 Nc6 3.c3 Nf6
      4.d3 d5 {Took the center while White plays slowly.}` },
    { title: 'Quiet · 3.Be2', kind: 'line', pgn: `
      1.e4 e5 2.Nf3 Nc6
      3.Be2 Nf6 {Developed and attacked e4.}
      4.d3 d5 {Took the center.}
      5.exd5 Nxd5 {Took back.}
      6.O-O Bc5 {Developed. Plan: castle, ...Re8.}` },
    { title: 'Quiet · 3.d3 transposes', kind: 'transpose', pgn: `
      1.e4 e5 2.Nf3 Nc6
      3.d3 Nf6 {Developed and attacked e4.}
      4.Be2 {Development. The same position as the 3.Be2 line.}
      d5` },
    { title: '3.Nxe5?? Nxe5', kind: 'trap', pgn: `
      1.e4 e5 2.Nf3 Nc6
      3.Nxe5?? {A knight capture on e5, but your knight on c6 defends it.}
      Nxe5 {Took the knight. You are a piece up for a pawn.}` },
    { title: 'Wayward Queen · 2.Qh5', kind: 'line', pgn: `
      1.e4 e5
      2.Qh5 [Wayward Queen Attack] {An early queen attack on e5 and f7.}
      Nc6 {Defended e5.}
      3.Bc4 {A second attacker on f7: Qxf7 is now checkmate.}
      g6! {Blocked the queen's path to f7 and attacked the queen. Not 3...Nf6??, which loses at once to 4.Qxf7#.}
      4.Qf3 {The queen comes back to aim at f7 along the f-file.}
      Nf6 {Blocked the f-file with a knight that also develops. Not 4...Bg7?? or 4...Nd4??: both allow 5.Qxf7#.}
      5.Ne2 d6 {Supported e5 and opened your light-squared bishop.}
      6.Nbc3 Bg4 {Attacked the queen while developing.}
      7.Qg3 Bxe2 {Traded off a defender of White's king. Plan: ...Bg7 and castle.}` },
    { title: 'Stop sign · 3.Bc4 threatens Qxf7#', kind: 'warning', pgn: `
      1.e4 e5 2.Qh5 Nc6 3.Bc4 g6` },
    { title: 'Stop sign · 4.Qf3 threatens Qxf7# again', kind: 'warning', pgn: `
      1.e4 e5 2.Qh5 Nc6 3.Bc4 g6 4.Qf3 Nf6` },
    { title: 'Wayward · 6.d3 Bg4', kind: 'line', pgn: `
      1.e4 e5 2.Qh5 Nc6 3.Bc4 g6 4.Qf3 Nf6 5.Ne2 d6
      6.d3 Bg4 {Attacked the queen while developing.}
      7.Qg3 Bxe2 {Traded off a defender of White's king.}` },
    { title: 'Wayward · 5.g4? Nd4', kind: 'line', pgn: `
      1.e4 e5 2.Qh5 Nc6 3.Bc4 g6 4.Qf3 Nf6
      5.g4? {A pawn charge at your knight.}
      Nd4! {Attacked the queen and threatened ...Nxc2+, forking king and rook.}
      6.Qd1 d5 {Struck at the center while White's king is stuck in the middle. You are clearly better.}` },
    { title: 'Wayward · 5.g4 Nd4 6.Qg3?? Nxc2+', kind: 'trap', pgn: `
      1.e4 e5 2.Qh5 Nc6 3.Bc4 g6 4.Qf3 Nf6 5.g4 Nd4
      6.Qg3?? {The queen steps away, but c2 is left loose.}
      Nxc2+ {Forked the king and the rook on a1. You win the rook.}` },
    { title: 'Wayward · 5.Nc3 Nd4', kind: 'line', pgn: `
      1.e4 e5 2.Qh5 Nc6 3.Bc4 g6 4.Qf3 Nf6
      5.Nc3 Nd4 {Attacked the queen and threatened ...Nxc2+.}
      6.Qd3 d6 {Supported e5 and freed your bishop. Plan: ...Be6, ...Bg7, castle.}` },
    { title: 'Wayward · 5.Nc3 Nd4 6.Qg3?? Nxc2+', kind: 'trap', pgn: `
      1.e4 e5 2.Qh5 Nc6 3.Bc4 g6 4.Qf3 Nf6 5.Nc3 Nd4
      6.Qg3?? {The queen steps away, but c2 is left loose.}
      Nxc2+ {Forked the king and the rook on a1. You win the rook.}` },
    { title: 'Wayward · 5.d3 Nd4', kind: 'line', pgn: `
      1.e4 e5 2.Qh5 Nc6 3.Bc4 g6 4.Qf3 Nf6
      5.d3 Nd4 {Attacked the queen and threatened ...Nxc2+.}
      6.Qd1 d5 {Struck at the center.}
      7.exd5 Nxd5 {Took back, with a strong knight in the center.}` },
    { title: 'Wayward · 5.d3 Nd4 6.Qg3?? Nxc2+', kind: 'trap', pgn: `
      1.e4 e5 2.Qh5 Nc6 3.Bc4 g6 4.Qf3 Nf6 5.d3 Nd4
      6.Qg3?? {The queen steps away, but c2 is left loose.}
      Nxc2+ {Forked the king and the rook on a1. You win the rook.}` },
    { title: 'Wayward · 5.Qb3 Nd4', kind: 'line', pgn: `
      1.e4 e5 2.Qh5 Nc6 3.Bc4 g6 4.Qf3 Nf6
      5.Qb3 {The queen lines up behind the bishop on f7 again.}
      Nd4 {Attacked the queen and threatened ...Nxc2+.}
      6.Bxf7+ Ke7 {Stepped out of check. White's queen is attacked and the bishop on f7 is loose.}
      7.Qc4 b5 {Attacked the queen again. White cannot cover f7, c2 and the queen all at once, so you win material.}` },
    { title: 'Wayward · 6.Qc3 Nxe4', kind: 'line', pgn: `
      1.e4 e5 2.Qh5 Nc6 3.Bc4 g6 4.Qf3 Nf6 5.Qb3 Nd4
      6.Qc3 Nxe4 {Took the e4 pawn with an attack on the queen.}` },
    { title: 'Wayward · 4.Qd1 Nf6', kind: 'line', pgn: `
      1.e4 e5 2.Qh5 Nc6 3.Bc4 g6
      4.Qd1 Nf6 {Developed. White's queen walked out and back. Plan: ...Bc5 or ...Bg7, castle.}` },
    { title: 'Wayward · 4.Qe2 Nf6', kind: 'line', pgn: `
      1.e4 e5 2.Qh5 Nc6 3.Bc4 g6
      4.Qe2 Nf6 {Developed. Plan: ...Bg7 and castle.}` },
    { title: 'Wayward · 3.Nf3 Nf6', kind: 'line', pgn: `
      1.e4 e5 2.Qh5 Nc6
      3.Nf3 Nf6 {Developed with an attack on the queen.}
      4.Qh4 Be7 {Developed. The queen will be kicked again by ...Nd4 or ...d5.}` },
    { title: 'Wayward · 3.Nc3 Nf6', kind: 'line', pgn: `
      1.e4 e5 2.Qh5 Nc6
      3.Nc3 Nf6 {Developed with an attack on the queen.}
      4.Qh4 Be7 {Developed. Plan: ...O-O and ...Nd4 or ...d5.}` },
    { title: 'Wayward · 3.Bb5 Nf6', kind: 'line', pgn: `
      1.e4 e5 2.Qh5 Nc6
      3.Bb5 Nf6 {Attacked the queen. If White takes your knight with 4.Bxc6??, 4...Nxh5 wins the queen.}` },
    { title: 'Wayward · 3.Qxe5+?? Nxe5', kind: 'trap', pgn: `
      1.e4 e5 2.Qh5 Nc6
      3.Qxe5+?? {Takes e5 with check, but your knight defends it.}
      Nxe5 {Took the queen.}` },
    { title: "Bishop's Opening · 2.Bc4", kind: 'line', pgn: `
      1.e4 e5
      2.Bc4 [Bishop's Opening] {The bishop aims at f7 right away.}
      Nc6 {Developed and defended e5. Your usual setup follows: ...Bc5 and ...Nf6.}
      3.Qf3 {A queen move that lines up with the bishop on f7.}
      Nf6 {Blocked the f-file with a knight. Not 3...Nd4??, which allows 4.Qxf7#.}
      4.Ne2 Bc5 {Developed. Plan: ...d6, castle, and ...Na5 or ...Bg4 to chase White's pieces.}` },
    { title: "Bishop's · 4.Nc3 Nd4", kind: 'line', pgn: `
      1.e4 e5 2.Bc4 Nc6 3.Qf3 Nf6
      4.Nc3 Nd4 {Attacked the queen and eyed c2.}
      5.Qd3 Bc5 {Developed. Plan: ...d6, castle.}` },
    { title: "Bishop's · 3.d3 transposes", kind: 'transpose', pgn: `
      1.e4 e5 2.Bc4 Nc6
      3.d3 Nf6 4.Nf3 Bc5 {The same position as the Giuoco Pianissimo.}` },
    { title: "Bishop's · 3.Nf3 transposes", kind: 'transpose', pgn: `
      1.e4 e5 2.Bc4 Nc6
      3.Nf3 {Development. The same position as the Italian Game.}
      Bc5` },
    { title: "Bishop's · 3.Qh5 transposes", kind: 'transpose', pgn: `
      1.e4 e5 2.Bc4 Nc6
      3.Qh5 {An early queen attack. The same position as the Wayward Queen line.}
      g6` },
    { title: 'Napoleon · 2.Qf3 transposes', kind: 'transpose', pgn: `
      1.e4 e5
      2.Qf3 [Napoleon Attack] {The queen comes out to aim at f7.}
      Nf6 {Blocked the f-file before the bishop joins in.}
      3.Bc4 Nc6 {Developed. The same position as the Bishop's Opening line.}` },
    { title: 'Napoleon · 3.Nc3', kind: 'line', pgn: `
      1.e4 e5 2.Qf3 Nf6
      3.Nc3 Nc6 {Developed.}
      4.Bb5 Nd4 {Attacked the queen and the c2 pawn.}` },
    { title: 'Napoleon · 3.d3', kind: 'line', pgn: `
      1.e4 e5 2.Qf3 Nf6
      3.d3 Nc6 {Developed.}
      4.Bg5 Nd4 {Attacked the queen and c2.}` },
    { title: 'Vienna · 3.f4 d5', kind: 'line', pgn: `
      1.e4 e5
      2.Nc3 [Vienna Game] {Development that prepares f4.}
      Nf6 {Developed and attacked e4.}
      3.f4 d5 {Struck back in the center: the best answer to f4.}
      4.fxe5 Nxe4 {Took the pawn, with a strong knight on e4.}
      5.Nf3 Be7 {Developed. Plan: castle, then ...c5 or ...Nc6.}` },
    { title: 'Vienna · 6.d3 Nxc3', kind: 'line', pgn: `
      1.e4 e5 2.Nc3 Nf6 3.f4 d5 4.fxe5 Nxe4 5.Nf3 Be7
      6.d3 Nxc3 {Traded the knight before it is kicked.}` },
    { title: 'Vienna · 6.Nxe4 dxe4', kind: 'line', pgn: `
      1.e4 e5 2.Nc3 Nf6 3.f4 d5 4.fxe5 Nxe4 5.Nf3 Be7
      6.Nxe4 dxe4 {Took back. The e4 pawn now kicks the knight on f3.}` },
    { title: 'Vienna · 4.exd5 exf4', kind: 'line', pgn: `
      1.e4 e5 2.Nc3 Nf6 3.f4 d5
      4.exd5 exf4 {Took the f-pawn.}
      5.Nf3 Nxd5 {Took back the d5 pawn.}
      6.Nxd5 Qxd5 {Took back with the queen.}` },
    { title: 'Vienna · 3.Bc4 transposes', kind: 'transpose', pgn: `
      1.e4 e5 2.Nc3 Nf6
      3.Bc4 Nc6 {Developed.}
      4.d3 Bc5 {Your usual setup.}
      5.Nf3 {Development. The same position as the Italian Four Knights.}
      d6` },
    { title: 'Vienna · 5.f4 d6', kind: 'line', pgn: `
      1.e4 e5 2.Nc3 Nf6 3.Bc4 Nc6 4.d3 Bc5
      5.f4 d6 {Supported e5. Plan: ...Ng4 or ...Bg4, castle.}` },
    { title: 'Vienna · 4.Qf3 transposes', kind: 'transpose', pgn: `
      1.e4 e5 2.Nc3 Nf6 3.Bc4 Nc6
      4.Qf3 {The queen aims at f7. The same position as the Bishop's Opening line.}
      Nd4 5.Qd3 Bc5` },
    { title: 'Vienna · 4.Nf3 transposes', kind: 'transpose', pgn: `
      1.e4 e5 2.Nc3 Nf6 3.Bc4 Nc6
      4.Nf3 {Development. The same position as the Italian with 4.Nc3.}
      Bc5` },
    { title: 'Vienna · 3.g3 d5', kind: 'line', pgn: `
      1.e4 e5 2.Nc3 Nf6
      3.g3 d5 {Took the center while White's bishop is still at home.}` },
    { title: "King's Gambit Declined · 2...Bc5", kind: 'line', pgn: `
      1.e4 e5
      2.f4 [King's Gambit] {A pawn offered for a quick attack on the f-file.}
      Bc5 [King's Gambit Declined] {Declined the gambit and aimed at g1, so White's king cannot castle easily. If 3.fxe5??, 3...Qh4+ wins a rook.}
      3.Nf3 d6 {Supported e5.}
      4.c3 Nf6 {Developed and attacked e4.}
      5.d4 exd4 {Took the pawn.}
      6.cxd4 Bb4+ {Moved the bishop out of attack with check.}
      7.Bd2 Bxd2+ {Traded bishops.}
      8.Nbxd2 O-O {Castled. Plan: ...Re8 against e4 and ...Nc6.}` },
    { title: 'KGD · 3.Qh5 Nc6', kind: 'line', pgn: `
      1.e4 e5 2.f4 Bc5
      3.Qh5 {An early queen attack on e5 and f7.}
      Nc6 {Defended e5. Your knight on g8 can come to f6 next with an attack on the queen.}` },
    { title: 'KGD · 5.Nxe5?? Qh4+', kind: 'trap', pgn: `
      1.e4 e5 2.f4 Bc5 3.Nf3 d6
      4.fxe5 dxe5 {Took back.}
      5.Nxe5?? {Takes e5, but the diagonal to White's king is now open.}
      Qh4+ {Checked the king.}
      6.g3 Qxe4+ {Took e4 with check: the queen now also attacks the knight on e5 and the rook on h1.}` },
    { title: 'KGD · 4.Nc3', kind: 'line', pgn: `
      1.e4 e5 2.f4 Bc5 3.Nf3 d6
      4.Nc3 Nf6 {Developed.}
      5.Bc4 Nc6 {Developed.}
      6.d3 O-O {Castled. Plan: ...Bg4 and ...Nd4, or ...a6 and ...Na5 to trade the c4 bishop.}` },
    { title: 'KGD · 3.fxe5?? Qh4+', kind: 'trap', pgn: `
      1.e4 e5 2.f4 Bc5
      3.fxe5?? {Takes the pawn, but opens the diagonal to White's king.}
      Qh4+ {Checked the king.}
      4.g3 Qxe4+ {Took e4 with check, forking the king and the rook on h1.}
      5.Qe2 Qxh1 {Won the rook.}` },
    { title: 'KGD · 4.Ke2?? Qxe4#', kind: 'trap', pgn: `
      1.e4 e5 2.f4 Bc5 3.fxe5 Qh4+
      4.Ke2?? {The king steps forward.}
      Qxe4# {Checkmate.}` },
    { title: 'KGD · 3.Nc3 transposes', kind: 'transpose', pgn: `
      1.e4 e5 2.f4 Bc5
      3.Nc3 Nc6 4.Nf3 d6 5.Bc4 Nf6 {Developed. The same position as the 4.Nc3 line.}
      6.d3 O-O` },
    { title: 'KGD · 3.Bc4 transposes', kind: 'transpose', pgn: `
      1.e4 e5 2.f4 Bc5
      3.Bc4 Nc6 4.Nf3 d6 5.Nc3 Nf6 {Developed. The same position as the 4.Nc3 line.}
      6.d3 O-O` },
    { title: 'Center Game · 2.d4', kind: 'line', pgn: `
      1.e4 e5
      2.d4 [Center Game] {Opens the center at once.}
      exd4 {Took the pawn.}
      3.Qxd4 Nc6 {Developed with an attack on the queen.}
      4.Qe3 Nf6 {Developed and attacked e4.}
      5.Nc3 Bb4 {Pinned the knight, so e4 is harder to defend.}
      6.Bd2 O-O {Castled. Plan: ...Re8 to pressure e4.}` },
    { title: 'Center Game · 5.e5? Ng4', kind: 'line', pgn: `
      1.e4 e5 2.d4 exd4 3.Qxd4 Nc6 4.Qe3 Nf6
      5.e5? {A pawn attack on your knight.}
      Ng4 {Attacked the queen.}
      6.Qe4 Ncxe5 {Won the e5 pawn.}
      7.f4 d5 {Attacked the queen with a pawn. You are a pawn up and ahead in development.}` },
    { title: 'Center Game · 4.Qd1', kind: 'line', pgn: `
      1.e4 e5 2.d4 exd4 3.Qxd4 Nc6
      4.Qd1 Nf6 {Developed. White's queen went out and back for nothing.}` },
    { title: 'Center Game · 4.Qa4', kind: 'line', pgn: `
      1.e4 e5 2.d4 exd4 3.Qxd4 Nc6
      4.Qa4 Nf6 {Developed and attacked e4.}` },
    { title: 'Danish Gambit · 3.c3 d5', kind: 'transpose', pgn: `
      1.e4 e5 2.d4 exd4
      3.c3 [Danish Gambit] {A pawn sacrifice for quick development.}
      d5 {Gave the pawn back in the center: the simplest answer.}
      4.exd5 Qxd5 {Took back with the queen.}
      5.cxd4 Nc6 {Developed with an attack on d4.}
      6.Nf3 {Development. The same position as the Göring Gambit line.}
      Bb4+` },
    { title: 'Center Game · 3.Nf3 transposes', kind: 'transpose', pgn: `
      1.e4 e5 2.d4 exd4
      3.Nf3 Nc6 {Developed. The same position as the Scotch Game.}` },
    { title: 'Center Game · 3.Bc4 transposes', kind: 'transpose', pgn: `
      1.e4 e5 2.d4 exd4
      3.Bc4 Nc6 {Developed.}
      4.Nf3 {Development. The same position as the Scotch Gambit.}
      Bc5` },
    { title: 'Quiet · 2.d3 transposes', kind: 'transpose', pgn: `
      1.e4 e5
      2.d3 Nf6 {Developed and attacked e4.}
      3.Nf3 Nc6 {Developed. The same position as the 3.d3 line.}
      4.Be2 d5` },
    { title: 'Quiet · 2.c3 Nf6', kind: 'line', pgn: `
      1.e4 e5
      2.c3 Nf6 {Developed and attacked e4.}
      3.d4 Nxe4 {Took the pawn.}
      4.dxe5 Bc5 {Developed and aimed at f2.}` },
    { title: 'Bongcloud · 2.Ke2', kind: 'line', pgn: `
      1.e4 e5
      2.Ke2 [Bongcloud Attack] {The king steps forward and blocks its own bishop and queen.}
      Nf6 {Developed and attacked e4.}
      3.Nc3 Nc6 {Developed. Plan: ...d5 to open lines toward White's king.}` }
  ];

  /* ---------------- Black against 1.d4 ---------------- */
  var familiesBD4 = [
    { id: 'mirror', moves: ['d5'], label: '1...d5', name: 'London mirror', system: '...Bf5, ...e6, ...c6, ...Nf6, ...Bd6, ...Nbd7, castle' },
    { id: 'qgd', moves: [], label: '1...d5 e6', name: "Queen's Gambit Declined", system: '...e6, ...Nf6, ...Be7, castle, ...Nbd7' },
    { id: 'kid', moves: ['Nf6'], label: '1...Nf6 g6', name: "King's Indian", system: '...g6, ...Bg7, ...d6, castle, then ...e5' }
  ];
  var linesBD4 = [
    { title: 'London mirror · 2.Bf4', kind: 'main', pgn: `
      1.d4 {The queen's pawn opening.}
      d5 [Queen's Pawn Game] {Claimed the center and stopped e4.}
      2.Bf4 [London System] {The London: the bishop comes out before e3.}
      Bf5 {Developed your light-squared bishop outside the pawn chain, the same idea as White's London.}
      3.e3 {Supports d4 and opens the light-squared bishop.}
      e6 {Supported d5 and opened your dark-squared bishop.}
      4.Nf3 {Development.}
      Nf6 {Developed toward the center.}
      5.Bd3 {Offers a trade of light-squared bishops.}
      Bxd3 {Traded bishops, so White's bishop cannot become dangerous.}
      6.Qxd3 {Recapture.}
      c6 {Supported d5 and covered b5 and d6.}
      7.O-O {Castling.}
      Nbd7 {Developed. Plan: ...Be7, castle, then ...c5 or ...e5 to free your position. Not ...Bd6 here: after Bxd6 Qxd6 White gets in e4 with gain of time.}` },
    { title: 'London mirror · 5.c4 Bb4+', kind: 'line', pgn: `
      1.d4 d5 2.Bf4 Bf5 3.e3 e6 4.Nf3 Nf6
      5.c4 {A strike at d5 that also prepares Qb3 against b7.}
      Bb4+ {Developed with check, so White has to block.}
      6.Nc3 O-O {Castled.}
      7.Qb3 Nc6 {Developed. Plan: ...a5 and ...Qe7.}` },
    { title: 'London mirror · 5.Nbd2 Bd6', kind: 'line', pgn: `
      1.d4 d5 2.Bf4 Bf5 3.e3 e6 4.Nf3 Nf6
      5.Nbd2 Bd6 {Challenged White's bishop. Plan: castle, ...Nbd7, ...c5.}` },
    { title: 'London mirror · 5.c3 Bd6', kind: 'line', pgn: `
      1.d4 d5 2.Bf4 Bf5 3.e3 e6 4.Nf3 Nf6
      5.c3 Bd6 {Challenged White's bishop. Plan: castle, ...Nbd7, ...c5.}` },
    { title: 'London mirror · 6.cxd3 Nc6', kind: 'line', pgn: `
      1.d4 d5 2.Bf4 Bf5 3.e3 e6 4.Nf3 Nf6 5.Bd3 Bxd3
      6.cxd3 Nc6 {Developed. Plan: ...Bd6, castle.}` },
    { title: 'London mirror · 4.Bd3 transposes', kind: 'transpose', pgn: `
      1.d4 d5 2.Bf4 Bf5 3.e3 e6
      4.Bd3 Bxd3 {Traded bishops.}
      5.Qxd3 c6 {Covered b5 and supported d5. Not 5...Nf6?, which allows 6.Qb5+: a check that also wins your b7 pawn.}
      6.Nf3 {Development. The same position as the main line after your next move.}
      Nf6` },
    { title: 'London mirror · 4.c4 Bb4+', kind: 'line', pgn: `
      1.d4 d5 2.Bf4 Bf5 3.e3 e6
      4.c4 {A strike at d5 that prepares Qb3 against b7.}
      Bb4+ {Developed with check.}
      5.Nc3 Nf6 {Developed.}
      6.Qb3 Nc6 {Developed. Plan: castle and ...a5.}` },
    { title: 'London mirror · 3.c4 dxc4', kind: 'line', pgn: `
      1.d4 d5 2.Bf4 Bf5
      3.c4 {A strike at d5.}
      dxc4 {Took the pawn.}
      4.e3 Nf6 {Developed. White will take back on c4; plan ...e6, ...Bd6, castle.}` },
    { title: 'London mirror · 4.Qa4+ Nc6', kind: 'line', pgn: `
      1.d4 d5 2.Bf4 Bf5 3.c4 dxc4
      4.Qa4+ Nc6 {Blocked the check while developing.}` },
    { title: 'London mirror · 3.Nc3 Nf6', kind: 'line', pgn: `
      1.d4 d5 2.Bf4 Bf5
      3.Nc3 Nf6 {Developed.}
      4.e3 e6 {Supported d5. Plan: ...Bb4 or ...Bd6, castle.}` },
    { title: 'London mirror · 3.Nf3 transposes', kind: 'transpose', pgn: `
      1.d4 d5 2.Bf4 Bf5
      3.Nf3 e6 4.e3 {Supports d4. The same position as the main line after your next move.}
      Nf6` },
    { title: 'Slav · 2.c4 c6', kind: 'line', pgn: `
      1.d4 d5
      2.c4 [Queen's Gambit] {A pawn offered to pull your d5 pawn away from the center.}
      c6 [Slav Defense] {Supported d5 with a pawn and kept your light-squared bishop free to come out: the mirror idea.}
      3.Nf3 Nf6 {Developed.}
      4.e3 Bf5 {The bishop comes out before ...e6, just as in the London.}
      5.Nc3 e6 {Supported d5. Plan: ...Nbd7, ...Bd6, castle.}` },
    { title: 'Slav · 5.cxd5 cxd5', kind: 'line', pgn: `
      1.d4 d5 2.c4 c6 3.Nf3 Nf6 4.e3 Bf5
      5.cxd5 cxd5 {Took back with the pawn.}
      6.Qb3 Qc7 {Defended b7 with the queen. Plan: ...e6, ...Nc6.}` },
    { title: 'Slav · 4.Nc3 dxc4', kind: 'line', pgn: `
      1.d4 d5 2.c4 c6 3.Nf3 Nf6
      4.Nc3 dxc4 {Took the pawn. If White is slow, ...b5 can hold it.}
      5.a4 Bf5 {Developed the bishop outside the pawn chain.}
      6.e3 e6 7.Bxc4 Nbd7 {Developed. Plan: ...Bb4 or ...Be7, castle.}` },
    { title: 'Slav · 5.e3 b5', kind: 'line', pgn: `
      1.d4 d5 2.c4 c6 3.Nf3 Nf6 4.Nc3 dxc4
      5.e3 b5 {Held on to the c4 pawn.}` },
    { title: 'Slav · 3.Nc3 transposes', kind: 'transpose', pgn: `
      1.d4 d5 2.c4 c6
      3.Nc3 Nf6 4.e3 Bf5 5.Nf3 {Development. The same position as the 3.Nf3 line.}
      e6` },
    { title: 'Exchange Slav · 3.cxd5', kind: 'line', pgn: `
      1.d4 d5 2.c4 c6
      3.cxd5 cxd5 {Took back with the pawn: a symmetrical center.}
      4.Nc3 Nf6 5.Bf4 Nc6 6.e3 Bf5 {The mirror: the same setup as White.}` },
    { title: 'Slav · 3.e3 transposes', kind: 'transpose', pgn: `
      1.d4 d5 2.c4 c6
      3.e3 Nf6 4.Nf3 {Development. The same position as the 3.Nf3 line.}
      Bf5` },
    { title: '2.Nf3 · 3.Bf4 transposes', kind: 'transpose', pgn: `
      1.d4 d5
      2.Nf3 Nf6 {Developed.}
      3.Bf4 [London System, classical move order] {The London with the knight out before the bishop.}
      Bf5 4.e3 {Supports d4. The same position as the London main line after your next move.}
      e6` },
    { title: '2.Nf3 · 3.e3 Bf5', kind: 'line', pgn: `
      1.d4 d5 2.Nf3 Nf6
      3.e3 Bf5 {The bishop comes out before ...e6.}
      4.Bd3 Bxd3 {Traded: your bishop on f5 had no defender.}
      5.Qxd3 c6 {Covered b5, so Qb5+ cannot win your b7 pawn. Plan: ...e6, ...Nbd7, ...Bd6, castle.}` },
    { title: '2.Nf3 · 3.g3 Bf5', kind: 'line', pgn: `
      1.d4 d5 2.Nf3 Nf6
      3.g3 Bf5 4.Bg2 e6 5.O-O Be7 {Developed. Plan: castle, ...c6, ...Nbd7.}` },
    { title: '2.Nf3 · 3.Bg5 Bf5', kind: 'line', pgn: `
      1.d4 d5 2.Nf3 Nf6
      3.Bg5 Bf5 {Developed.}
      4.Bxf6 exf6 {Took back toward the center. Your bishops will be strong.}` },
    { title: '2.Nf3 · 3.c4 transposes', kind: 'transpose', pgn: `
      1.d4 d5 2.Nf3 Nf6
      3.c4 c6 {Supported d5. The same position as the Slav.}` },
    { title: '2.e3 Bf5', kind: 'line', pgn: `
      1.d4 d5
      2.e3 Bf5 {The bishop comes out before ...e6.}
      3.Bd3 Bxd3 {Traded bishops.}
      4.Qxd3 c6 {Covered b5, so Qb5+ cannot win your b7 pawn. Plan: ...e6, ...Nf6, ...Nbd7.}` },
    { title: 'Stop sign · after Qxd3, cover b5', kind: 'warning', pgn: `
      1.d4 d5 2.Bf4 Bf5 3.e3 e6 4.Bd3 Bxd3 5.Qxd3 c6` },
    { title: '2.e3 · 3.c4 e6', kind: 'line', pgn: `
      1.d4 d5 2.e3 Bf5
      3.c4 e6 {Supported d5 and opened your dark-squared bishop.}
      4.Nc3 c6 {Supported d5. Plan: ...Nf6, ...Bd6, castle.}` },
    { title: '2.Nc3 · 3.Bf4 Bf5', kind: 'line', pgn: `
      1.d4 d5
      2.Nc3 Nf6 {Developed.}
      3.Bf4 [Jobava London] {The Jobava London: the London bishop with the knight on c3 instead of d2, ready to jump to b5 and hit c7.}
      Bf5 {Developed. The same position as the London mirror with 3.Nc3.}
      4.e3 e6
      5.Nb5 Na6 {Defended c7.}` },
    { title: '2.Nc3 · 3.Bg5 Bf5', kind: 'line', pgn: `
      1.d4 d5 2.Nc3 Nf6
      3.Bg5 Bf5 {Developed.}
      4.e3 e6 {Supported d5. Plan: ...Be7, castle, ...c6.}` },
    { title: 'Blackmar-Diemer · 2.e4 dxe4', kind: 'line', pgn: `
      1.d4 d5
      2.e4 [Blackmar-Diemer Gambit] {A pawn offered for quick development.}
      dxe4 {Took the pawn.}
      3.Nc3 Nf6 {Developed and held e4.}
      4.f3 Bf5 {Developed and defended e4 again.}` },
    { title: '2.Bg5 h6', kind: 'line', pgn: `
      1.d4 d5
      2.Bg5 h6 {Asked the bishop where it wants to go.}
      3.Bh4 Bf5 {Developed.}
      4.e3 Nf6 {Developed. Plan: ...e6, ...c6, ...Nbd7.}` },
    { title: '2.g3 Bf5', kind: 'line', pgn: `
      1.d4 d5
      2.g3 Bf5 {Developed. Plan: ...e6, ...Nf6, ...c6.}` },
    { title: '2.c3 Bf5', kind: 'line', pgn: `
      1.d4 d5
      2.c3 Bf5 {Developed. Plan: ...e6, ...Nf6, ...c6.}` },
    { title: '2.f4 Nf6', kind: 'line', pgn: `
      1.d4 d5
      2.f4 Nf6 {Developed. Plan: ...Bf5 or ...g6, then ...e6 and castle.}` }
  ];

  /* ---------------- Black against White's other first moves ---------------- */
  var familiesBOX = [
    { id: 'c4', moves: ['c4'], label: '1.c4', name: 'English', system: '1...e5, ...Nf6, ...Nc6, ...Bb4 or ...Bc5', weight: 3 },
    { id: 'Nf3', moves: ['Nf3'], label: '1.Nf3', name: 'Réti', system: 'the London mirror: ...d5, ...Nf6, ...Bf5, ...e6, ...c6', weight: 3 },
    { id: 'other', moves: ['g3', 'b3', 'Nc3', 'e3', 'd3', 'c3', 'a3', 'h3', 'a4', 'h4', 'Na3', 'Nh3', 'f4', 'b4', 'g4', 'f3'], label: 'Other', name: 'Rare first moves', system: 'take the center with ...e5 or ...d5, develop, castle', weight: 1 }
  ];
  var linesBOX = [
    { title: 'English · 1...e5', kind: 'main', pgn: `
      1.c4 [English Opening] {The English: a flank pawn that controls d5.}
      e5 {Took the center, like a Sicilian with colours reversed.}
      2.Nc3 {Development, also aiming at d5.}
      Nf6 {Developed.}
      3.Nf3 {Development, attacking e5.}
      Nc6 {Defended e5.}
      4.g3 Bb4 {Developed and pinned the knight that guards d5 and e4. Plan: castle, ...e4.}` },
    { title: 'English · 4.e3 Bb4', kind: 'line', pgn: `
      1.c4 e5 2.Nc3 Nf6 3.Nf3 Nc6
      4.e3 Bb4 {Developed. Plan: castle, ...d6 or ...e4.}` },
    { title: 'English · 4.d3 Bb4', kind: 'line', pgn: `
      1.c4 e5 2.Nc3 Nf6 3.Nf3 Nc6
      4.d3 Bb4 {Developed. Plan: castle, ...d5.}` },
    { title: 'English · 4.e4 Bc5', kind: 'line', pgn: `
      1.c4 e5 2.Nc3 Nf6 3.Nf3 Nc6
      4.e4 Bc5 {Developed to your favourite square, aiming at f2.}` },
    { title: 'English · 3.g3 Bb4', kind: 'line', pgn: `
      1.c4 e5 2.Nc3 Nf6
      3.g3 Bb4 {Developed.}
      4.Bg2 O-O {Castled. Plan: ...Re8, ...Bxc3 and ...e4.}` },
    { title: 'English · 2.g3 Nf6', kind: 'line', pgn: `
      1.c4 e5
      2.g3 Nf6 {Developed. Plan: ...d5 or ...c6 and ...d5 to take the center.}` },
    { title: 'English · 2.Nf3 transposes', kind: 'transpose', pgn: `
      1.c4 e5
      2.Nf3 Nc6 {Defended e5.}
      3.Nc3 {Development. The same position as the English main line after your next move.}
      Nf6` },
    { title: 'English · 2.e3 Nf6', kind: 'line', pgn: `
      1.c4 e5
      2.e3 Nf6 {Developed. Plan: ...d5, ...Nc6, ...Bd6.}` },
    { title: 'Réti · 1...d5', kind: 'main', pgn: `
      1.Nf3 [Zukertort Opening] {A knight first: White keeps options open.}
      d5 {Took the center. Your plan is the London mirror: ...Nf6, ...Bf5, ...e6, ...c6.}
      2.g3 Nf6 {Developed.}
      3.Bg2 Bf5 {Developed outside the pawn chain.}
      4.O-O e6 5.d3 Be7 {Developed. Plan: castle, ...h6, ...c6.}` },
    { title: 'Réti · 2.d4 Nf6', kind: 'line', pgn: `
      1.Nf3 d5
      2.d4 Nf6 {Developed. This is your 1.d4 setup: ...Bf5, ...e6, ...c6.}` },
    { title: 'Réti · 2.c4 c6', kind: 'line', pgn: `
      1.Nf3 d5
      2.c4 c6 {Supported d5 with a pawn, as in the Slav. Plan: ...Nf6, ...Bf5, ...e6.}` },
    { title: 'Réti · 2.e3 Nf6', kind: 'line', pgn: `
      1.Nf3 d5
      2.e3 Nf6 {Developed. Plan: ...Bf5, ...e6, ...c6.}` },
    { title: 'Réti · 2.b3 Nf6', kind: 'line', pgn: `
      1.Nf3 d5
      2.b3 Nf6 {Developed. Plan: ...Bf5, ...e6, ...c6.}` },
    { title: 'Tennison Gambit · 2.e4 dxe4', kind: 'line', pgn: `
      1.Nf3 d5
      2.e4 [Tennison Gambit] {A pawn offered.}
      dxe4 {Took the pawn.}
      3.Ng5 Nf6 {Developed and defended e4.}
      4.d3 exd3 {Took again.}
      5.Bxd3 e5 {Took the center. Do not play 5...h6?? here: 6.Nxf7! Kxf7 7.Bg6+ uncovers the queen on d1 against yours on d8, and you lose the queen.}` },
    { title: 'Stop sign · Tennison: no ...h6', kind: 'warning', pgn: `
      1.Nf3 d5 2.e4 dxe4 3.Ng5 Nf6 4.d3 exd3 5.Bxd3 e5` },
    { title: 'Bird · 1.f4 d5', kind: 'line', pgn: `
      1.f4 [Bird Opening] {A flank pawn that controls e5.}
      d5 {Took the center.}
      2.Nf3 Nf6 {Developed. Plan: ...g6, ...Bg7, castle, then ...c5.}` },
    { title: 'Bird · 2.e3 Nf6', kind: 'line', pgn: `
      1.f4 d5
      2.e3 Nf6 {Developed. Plan: ...g6, ...Bg7, castle.}` },
    { title: 'Larsen · 1.b3 e5', kind: 'line', pgn: `
      1.b3 [Nimzo-Larsen Attack] {The bishop will come to b2 to hit e5.}
      e5 {Took the center.}
      2.Bb2 Nc6 {Defended e5. Plan: ...Nf6, ...d5, ...Bd6.}` },
    { title: '1.g3 d5', kind: 'line', pgn: `
      1.g3 {A fianchetto.}
      d5 {Took the center.}
      2.Bg2 Nf6 {Developed. Plan: ...e5 or ...c6, then ...Bf5 or ...Bg4.}` },
    { title: '1.Nc3 d5', kind: 'line', pgn: `
      1.Nc3 {A knight first.}
      d5 {Took the center.}
      2.e4 dxe4 {Took the pawn.}
      3.Nxe4 Nf6 {Developed with an attack on the knight.}` },
    { title: '1.Nc3 d5 2.Nf3', kind: 'line', pgn: `
      1.Nc3 d5
      2.Nf3 Nf6 {Developed. Plan: ...Bf5, ...e6, ...c6.}` },
    { title: '1.e3 e5', kind: 'line', pgn: `
      1.e3 {A modest pawn move.}
      e5 {Took the center.}
      2.d4 exd4 {Took the pawn.}
      3.exd4 d5 {Took your share of the center. Plan: ...Nf6, ...Bd6, castle.}` },
    { title: '1.d3 e5', kind: 'line', pgn: `
      1.d3 {A modest pawn move.}
      e5 {Took the center.}
      2.e4 Nf6 {Developed. Plan: ...Bc5, ...Nc6, castle.}` },
    { title: '1.c3 e5', kind: 'line', pgn: `
      1.c3 {A modest pawn move.}
      e5 {Took the center.}
      2.d4 exd4 {Took the pawn.}
      3.cxd4 d5 {Took your share of the center.}` },
    { title: 'Polish · 1.b4 e5', kind: 'line', pgn: `
      1.b4 [Polish Opening] {A flank pawn that can be attacked.}
      e5 {Took the center and attacked b4 with your bishop.}
      2.Bb2 Bxb4 {Took the pawn.}
      3.Bxe5 Nf6 {Developed. Plan: castle, ...d5, ...Nc6 with gain of time on the bishop.}` },
    { title: 'Grob · 1.g4 d5', kind: 'line', pgn: `
      1.g4 [Grob Opening] {A pawn rush that weakens White's kingside.}
      d5 {Took the center.}
      2.Bg2 Bxg4 {Took the pawn. Plan: ...c6 to protect b7, ...Nf6, ...e6.}` },
    { title: 'Barnes · 1.f3 e5', kind: 'line', pgn: `
      1.f3 {A pawn move that weakens the diagonal to White's king.}
      e5 {Took the center and opened the diagonal for your queen to h4.}
      2.e4 Nf6 {Developed. Plan: ...Bc5, ...d5.}` },
    { title: "Fool's Mate · 1.f3 e5 2.g4?? Qh4#", kind: 'trap', pgn: `
      1.f3 e5
      2.g4?? {Opens the diagonal from h4 to White's king completely.}
      Qh4# {Checkmate: Fool's Mate. Nothing can block on g3, and the king has no square.}` },
    { title: '1.a3 e5', kind: 'line', pgn: `
      1.a3 {A waiting move.}
      e5 {Took the center.}
      2.e4 Nf6 {Developed and attacked e4.}` },
    { title: '1.h3 e5', kind: 'line', pgn: `
      1.h3 {A waiting move.}
      e5 {Took the center.}
      2.e4 Nf6 {Developed and attacked e4.}` },
    { title: '1.a4 e5', kind: 'line', pgn: `
      1.a4 {A waiting move.}
      e5 {Took the center. Plan: ...d5, ...Nf6, ...Nc6, castle.}` },
    { title: '1.h4 d5', kind: 'line', pgn: `
      1.h4 {A waiting move.}
      d5 {Took the center. Plan: ...Nf6, ...e5 or ...Bf5.}` },
    { title: '1.Na3 e5', kind: 'line', pgn: `
      1.Na3 {A knight to the edge.}
      e5 {Took the center.}
      2.Nc4 Nc6 {Developed. Plan: ...d5 to kick the knight.}` },
    { title: '1.Nh3 d5', kind: 'line', pgn: `
      1.Nh3 {A knight to the edge.}
      d5 {Took the center.}
      2.g3 Nf6 {Developed. Plan: ...e5, ...Nc6.}` }
  ];

  var reps = [
    { id: 'be4', side: 'b', first: ['e4'], title: 'vs 1.e4', openingName: "King's Pawn Opening", startCursor: 0, familyPly: 1,
      families: familiesBE4, lines: linesBE4, checkFirst: 'look for checks and captures, and keep f7 defended' },
    { id: 'bd4', side: 'b', first: ['d4'], title: 'vs 1.d4', openingName: "Queen's Pawn Opening", startCursor: 0, familyPly: 1,
      families: familiesBD4, lines: linesBD4, checkFirst: 'make sure b7 and d5 are still defended' },
    { id: 'box', side: 'b', first: ['c4', 'Nf3', 'g3', 'b3', 'Nc3', 'e3', 'd3', 'c3', 'a3', 'h3', 'a4', 'h4', 'Na3', 'Nh3', 'f4', 'b4', 'g4', 'f3'],
      title: 'vs others', openingName: 'Flank Opening', startCursor: 0, familyPly: 0,
      families: familiesBOX, lines: linesBOX, checkFirst: 'look for checks and captures before anything else' }
  ];

  root.REPERTOIRE_BLACK = reps;
  if (typeof module !== 'undefined' && module.exports) module.exports = reps;
})(typeof self !== 'undefined' ? self : this);
