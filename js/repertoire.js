/* White repertoires: 1.e4 and 1.d4 (London System). One prepared White move per position; Black's sensible tries branch.
   kind: main = the family's main line, line = alternative, trap = Black falls for a tactic,
   transpose = reaches a position covered elsewhere. hidden lines are in the book but not listed.

   Comment style: a comment is shown after its move has been played.
   - White moves: past tense, no subject ("Claimed the center.").
   - Black moves: open with a tense-free phrase ("A strike at the center."), because the first
     sentence also labels the move in the list of Black's options before it is played.
   - Plans stay forward-looking ("Plan: h3, Nf1-g3 ..."). */
(function (root) {
  'use strict';

  /* weight = how often Black picks this reply in practice */
  var familiesE4 = [
    { id: 'e5', moves: ['e5'], label: '1...e5', name: 'Open Game', system: 'Italian Game with c3 and d3', weight: 4 },
    { id: 'c5', moves: ['c5'], label: '1...c5', name: 'Sicilian', system: 'Alapin: 2.c3, then d4', weight: 4 },
    { id: 'e6', moves: ['e6'], label: '1...e6', name: 'French', system: 'Advance: 3.e5', weight: 3 },
    { id: 'c6', moves: ['c6'], label: '1...c6', name: 'Caro-Kann', system: 'Advance: 3.e5', weight: 3 },
    { id: 'd5', moves: ['d5'], label: '1...d5', name: 'Scandinavian', system: '2.exd5 and 3.Nc3', weight: 2 },
    { id: 'd6', moves: ['d6'], label: '1...d6', name: 'Pirc', system: '150 Attack: Be3, Qd2, f3, Bh6', weight: 1.5 },
    { id: 'g6', moves: ['g6'], label: '1...g6', name: 'Modern', system: 'The same 150 Attack setup', weight: 1.5 },
    { id: 'Nf6', moves: ['Nf6'], label: '1...Nf6', name: 'Alekhine', system: 'Modern: 3.d4 and 4.Nf3', weight: 1.5 },
    { id: 'other', moves: ['Nc6', 'b6', 'a6'], label: 'Other', name: 'Rare replies', system: '2.d4, then develop', weight: 0.25 }
  ];

  var linesE4 = [
    /* ---------------- 1...e5 ---------------- */
    { title: 'Italian · Giuoco Pianissimo', kind: 'main', pgn: `
      1.e4 {Claimed the center and opened lines for your queen and light-squared bishop.}
      e5 [Open Game] {The classical reply. Black copied you and staked a claim in the center.}
      2.Nf3 {Developed with an attack on e5, so Black had to defend it.}
      Nc6 {The most natural defense. Black developed a piece and guarded e5.}
      3.Bc4 [Italian Game] {Aimed the bishop at f7, the weakest point in Black's camp. At the start only Black's king defends f7, and the king is a poor defender: any capture there lands right beside it, often with check. That is why so many quick attacks and traps strike f7.}
      Bc5 [Italian · Giuoco Piano] {The mirror move. Black's bishop now eyes your f2.}
      4.c3 {Prepared d4 to build a big pawn center.}
      Nf6 {The natural developing move. It hit your e4 pawn.}
      5.d3 [Italian · Giuoco Pianissimo] {Kept e4 solid. You push d4 later, when it is well prepared. This calm setup is your system against almost everything after 3.Bc4.}
      d6 6.O-O O-O
      7.Re1 {Backed up e4 and a future d4 with the rook.}
      a6 {Room for the bishop. Black prepared ...Ba7, away from pawn kicks by b4 or d4.}
      8.Bb3 {Stepped back so ...Na5 or ...b5 cannot hit the bishop with tempo.}
      Ba7
      9.Nbd2 {Sent the knight toward f1 and g3. Plan: h3, Nf1-g3, then d4 or a kingside push.}` },
    { title: 'Giuoco · 5...O-O move order', kind: 'line', hidden: true, pgn: `
      1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5 4.c3 Nf6 5.d3 O-O 6.O-O
      d6 {The same position by a different move order. Continue with 7.Re1, as in the main line.}` },
    { title: 'Giuoco · 4...d6', kind: 'line', pgn: `
      1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5 4.c3
      d6 {A passive choice. It let you take the whole center right away.}
      5.d4 {Pushed d4 with gain of time on the bishop.}
      exd4 6.cxd4 Bb6
      7.Nc3 {Developed the knight. You have the ideal two-pawn center. Plan: O-O, h3, Be3, then push d5 or e5 when it gains space.}` },
    { title: 'Two Knights · 4.d3', kind: 'line', pgn: `
      1.e4 e5 2.Nf3 Nc6 3.Bc4
      Nf6 [Two Knights Defense] {The Two Knights Defense. Black counterattacked e4 instead of copying you.}
      4.d3 {Defended e4 and kept the same calm setup, with no sharp theory needed.}
      Be7 5.O-O O-O 6.Re1 d6
      7.c3 {Prepared d4, as in the Giuoco Pianissimo. Plan: Bb3, Nbd2-f1-g3, h3, and d4 at the right moment.}` },
    { title: 'Two Knights · 4...Bc5 transposes', kind: 'transpose', pgn: `
      1.e4 e5 2.Nf3 Nc6 3.Bc4 Nf6 4.d3 Bc5
      5.c3 {Transposed to the Giuoco Pianissimo: the same position by a different move order.}` },
    { title: 'Italian · 3...d6', kind: 'line', pgn: `
      1.e4 e5 2.Nf3 Nc6 3.Bc4
      d6 {Solid but passive. Black's dark-squared bishop is now stuck behind the d6 pawn.}
      4.Nc3 {Developed the knight to c3, where it protects your e4 pawn and controls d5. Black's most common reply is ...Bg4, a bishop move that pins your f3 knight to your queen. You answer that pin with h3, and if Black keeps it with ...Bh5, Legal's Mate is waiting.}
      Nf6 5.d3 Be7 6.O-O O-O
      7.h3 {Took g4 away from Black's bishop. Plan: Re1, a3, and d4 when ready.}` },
    { title: '3...d6 · the safe 5...Bxf3', kind: 'line', pgn: `
      1.e4 e5 2.Nf3 Nc6 3.Bc4 d6 4.Nc3
      Bg4 {A pin. Black's bishop pinned your knight to the queen.}
      5.h3 {Asked the bishop to trade or retreat.}
      Bxf3 {The safe choice. Black gave up the bishop pair but avoided tricks.}
      6.Qxf3 {Recaptured with a threat of Qxf7+, so Black had to block or defend f7.}
      Nf6 7.d3 {Opened the way for your dark-squared bishop. You have the two bishops and easy development.}` },
    { title: "Legal's Mate", kind: 'trap', pgn: `
      1.e4 e5 2.Nf3 Nc6 3.Bc4 d6 4.Nc3 Bg4 5.h3
      Bh5? {A natural-looking mistake. Keeping the pin allowed a famous trick.}
      6.Nxe5! {Broke the pin by force. If Black takes your queen, you mate.}
      Bxd1?? {The greedy blunder. Black took the queen.}
      7.Bxf7+ {Checked the king, leaving it only one square.}
      Ke7
      8.Nd5# [Legal's Mate] {Checkmated with three minor pieces, using the queen as bait.}` },
    { title: "Legal's · 6...dxe5", kind: 'line', hidden: true, pgn: `
      1.e4 e5 2.Nf3 Nc6 3.Bc4 d6 4.Nc3 Bg4 5.h3 Bh5 6.Nxe5
      dxe5 {The sensible reply. Black avoided mate but lost a pawn.}
      7.Qxh5 {Took the bishop. You are a pawn up and Black's position is loose.}` },
    { title: "Legal's · 6...Nxe5", kind: 'line', hidden: true, pgn: `
      1.e4 e5 2.Nf3 Nc6 3.Bc4 d6 4.Nc3 Bg4 5.h3 Bh5 6.Nxe5
      Nxe5 {A counterattack on your bishop. It still cost Black a pawn.}
      7.Qxh5 Nxc4
      8.Qb5+ {Checked the king and attacked the knight on c4 at the same time.}
      c6 9.Qxc4 {Won the knight back. You are a clean pawn up.}` },
    { title: 'Blackburne Shilling Gambit', kind: 'trap', pgn: `
      1.e4 e5 2.Nf3 Nc6 3.Bc4
      Nd4?! [Blackburne Shilling Gambit] {A trap for greedy players. Black left e5 hanging on purpose.}
      4.Nxd4! {Traded knights instead of taking e5. After 4.Nxe5? Qg5! Black hits your knight and g2, and 5.Nxf7?? Qxg2 6.Rf1 Qxe4+ 7.Be2 Nf3# is a famous mate.}
      exd4 5.O-O {Castled. You are ahead in development. Plan: c3 to open lines in the center.}` },
    { title: 'Philidor · Lion setup', kind: 'line', pgn: `
      1.e4 e5 2.Nf3
      d6 [Philidor Defense] {The Philidor. Solid, but it blocked Black's dark-squared bishop.}
      3.d4 {Challenged the center at once.}
      Nf6 4.Nc3
      Nbd7 [Philidor · Lion setup] {The Lion setup. Black held the e5 point with pieces.}
      5.Bc4 {Aimed the bishop at f7 again.}
      Be7 6.O-O O-O 7.Re1 c6
      8.a4 {Stopped ...b5. You have more space. Plan: h3, Be3 or Ba2, and keep the pressure on e5 and f7.}` },
    { title: 'Philidor · 3...exd4', kind: 'line', pgn: `
      1.e4 e5 2.Nf3 d6 3.d4
      exd4 {A concession. Black gave up the center.}
      4.Nxd4 Nf6 5.Nc3 Be7 6.Be2 O-O
      7.O-O {Castled. You have more space and freer pieces. Plan: f4, Bf3 or Be3, and a kingside pawn push.}` },
    { title: 'Philidor · 3...Nd7 4.Bc4 c6', kind: 'line', pgn: `
      1.e4 e5 2.Nf3 d6 3.d4
      Nd7 {An old move order with a tactical problem in it.}
      4.Bc4 {Aimed at f7 and set a trap.}
      c6 {The right move. It covered d5 and b5.}
      5.O-O Be7 6.a4 {Stopped ...b5. You keep a pleasant space advantage.}` },
    { title: 'Philidor · the Qd5 trap', kind: 'trap', pgn: `
      1.e4 e5 2.Nf3 d6 3.d4 Nd7 4.Bc4
      Be7? {A natural-looking mistake. It walked into a tactic.}
      5.dxe5! {Opened the d-file for your queen.}
      dxe5 {The natural recapture, and the losing one.}
      6.Qd5! {Threatened Qxf7#, and Black cannot castle because the g8 knight is still at home.}
      Nh6 {The only way to defend f7.}
      7.Bxh6 {Won a piece: 7...gxh6 8.Qxf7# is mate.}` },
    { title: 'Philidor trap · 5...Nxe5', kind: 'line', hidden: true, pgn: `
      1.e4 e5 2.Nf3 d6 3.d4 Nd7 4.Bc4 Be7 5.dxe5
      Nxe5 {The better recapture. It still lost a pawn.}
      6.Nxe5 dxe5
      7.Qh5 {Attacked f7 and e5 at the same time.}
      g6 8.Qxe5 {Won a pawn. Your queen now eyes the rook on h8.}` },
    { title: 'Petrov · 5.Nc3', kind: 'line', pgn: `
      1.e4 e5 2.Nf3
      Nf6 [Petrov Defense] {Petrov's Defense. Black counterattacked e4 instead of defending e5.}
      3.Nxe5 {Took the pawn.}
      d6 {The correct order. Black kicked your knight before taking on e4.}
      4.Nf3 Nxe4
      5.Nc3 [Petrov · Nc3 Variation] {Offered a knight trade that leaves Black without a strong central piece.}
      Nxc3 6.dxc3 {Recaptured toward the center. The doubled pawns don't matter: you get open lines and fast development.}
      Be7 7.Be3 O-O 8.Qd2 Nd7
      9.O-O-O {Castled queenside. With kings on opposite sides, you attack with h4, g4 and h5 while Black counters with ...b5.}` },
    { title: 'Petrov · copycat 3...Nxe4?!', kind: 'trap', pgn: `
      1.e4 e5 2.Nf3 Nf6 3.Nxe5
      Nxe4?! {The copycat move, a known mistake.}
      4.Qe2! {Attacked the knight. The e-file is about to open toward Black's king.}
      Qe7 {The only good defense.}
      5.Qxe4 d6 6.d4 dxe5
      7.dxe5 {Recaptured. You are a clean pawn up. 7...Qxe5?? would lose the queen to 8.Qxe5+.}` },
    { title: 'Petrov trap · 4...Nf6??', kind: 'trap', pgn: `
      1.e4 e5 2.Nf3 Nf6 3.Nxe5 Nxe4 4.Qe2
      Nf6?? {The losing retreat.}
      5.Nc6+ {Gave check from your queen by moving the knight out of the way, with the knight also attacking Black's queen. After 5...Be7 6.Nxd8 or 5...Qe7 6.Nxe7, you win the queen.}` },
    { title: 'Damiano · 2...f6?', kind: 'trap', pgn: `
      1.e4 e5 2.Nf3
      f6? [Damiano Defense] {The Damiano. It defended e5 with a pawn but badly weakened Black's king.}
      3.Nxe5! {Sacrificed the knight, and it works.}
      fxe5? {The greedy capture, and the losing one.}
      4.Qh5+ {Checked the king, which has lost its pawn cover.}
      g6 {The natural block.}
      5.Qxe5+ {Forked the king and the rook on h8. You win the rook.}` },
    { title: 'Damiano · 4...Ke7', kind: 'line', hidden: true, pgn: `
      1.e4 e5 2.Nf3 f6 3.Nxe5 fxe5 4.Qh5+
      Ke7 {A king walk that saves the rook for now.}
      5.Qxe5+ Kf7
      6.Bc4+ {Checked again. You have two pawns for the knight and a crushing attack on the exposed king.}` },
    /* ----- one-move-at-a-time replies in the Italian: each verified to lose material ----- */
    { title: 'Greedy · 2...Qh4?? hangs the queen', kind: 'trap', pgn: `
      1.e4 e5 2.Nf3
      Qh4?? {An attack on your e4 pawn, but the queen walks onto a square your knight covers.}
      3.Nxh4 {Took the queen.}` },
    { title: 'Greedy · 2...Bc5?! leaves e5', kind: 'trap', pgn: `
      1.e4 e5 2.Nf3
      Bc5?! {Developed the bishop toward your f2 pawn, but left the e5 pawn undefended.}
      3.Nxe5 {Took the free pawn.}` },
    { title: 'Greedy · 3...b5? attacks the bishop', kind: 'trap', pgn: `
      1.e4 e5 2.Nf3 Nc6 3.Bc4
      b5? {A pawn attack on your bishop, but nothing protects the b5 pawn.}
      4.Bxb5 {Took the free pawn. Your bishop is safe on b5.}` },
    { title: 'Greedy · 3...d5? hits e4 and the bishop', kind: 'trap', pgn: `
      1.e4 e5 2.Nf3 Nc6 3.Bc4
      d5? {A pawn strike at your e4 pawn and your bishop at the same time.}
      4.exd5 {Took the pawn. Black cannot take back on d5, because your bishop on c4 guards it.}` },
    { title: 'Greedy · 4...Nd4? attacks the knight', kind: 'trap', pgn: `
      1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5 4.c3
      Nd4? {A knight jump that attacks your f3 knight. Black forgot that your c3 pawn guards d4.}
      5.cxd4 {Took the knight with the pawn. After 5...exd4 or 5...Bxd4, Black has only a pawn for it.}` },
    { title: 'Greedy · 5...Nxe4? grabs the pawn', kind: 'trap', pgn: `
      1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5 4.c3 Nf6 5.d3
      Nxe4? {A grab of your e4 pawn. Black forgot that your d3 pawn guards it.}
      6.dxe4 {Took the knight. Black has only a pawn for it.}` },
    { title: 'Greedy · Two Knights 4...Nxe4?', kind: 'trap', pgn: `
      1.e4 e5 2.Nf3 Nc6 3.Bc4 Nf6 4.d3
      Nxe4? {A grab of your e4 pawn. Black forgot that your d3 pawn guards it.}
      5.dxe4 {Took the knight. Black has only a pawn for it.}` },

    /* ----- 2.Qh5: the Scholar's Mate attack, an alternative to 2.Nf3 ----- */
    { title: 'Qh5 attack · main line', kind: 'line', alt: true, pgn: `
      1.e4 e5
      2.Qh5 [Wayward Queen Attack] {Brought the queen out at once to attack the e5 pawn and the f7 pawn. This is the Scholar's Mate attack. It is riskier than 2.Nf3 because the queen can be chased, but players who think one move at a time often walk into checkmate against it.}
      Nc6 {The right way to defend the e5 pawn: with a knight, which also develops.}
      3.Bc4 {Added the bishop to the attack on f7. Now Qxf7 is checkmate unless Black defends f7.}
      g6 {A pawn attack on your queen that also blocks its path from h5 to f7.}
      4.Qf3 {Stepped out of the pawn's attack while aiming at f7 again, together with the bishop. Black has to defend f7 a second time.}
      Nf6 {The right defense: the knight blocks the f-file between your queen and f7.}
      5.Ne2 {Developed the knight to e2, where it covers d4, so ...Nd4 cannot attack your queen and c2. Plan: d3, Nbc3 and Bg5, attacking the knight that shields f7.}` },
    { title: "Qh5 attack · 2...g6?? loses the rook", kind: 'trap', alt: true, pgn: `
      1.e4 e5 2.Qh5
      g6?? {A pawn attack on your queen, played without checking what it leaves behind. The e5 pawn has no defender, and the diagonal to the rook on h8 is now open.}
      3.Qxe5+ {Took the e5 pawn with check. From e5 the queen also attacks the rook on h8: a fork.}
      Qe7 {Blocked the check.}
      4.Qxh8 {Took the rook. You are a whole rook up.}` },
    { title: 'Qh5 attack · 2...Ke7?? walks into mate', kind: 'trap', alt: true, pgn: `
      1.e4 e5 2.Qh5
      Ke7?? {Stepped the king up to guard f7, but left the e5 pawn without a defender, on the king's own file.}
      3.Qxe5# {Checkmate. The queen takes the pawn with check up the e-file. Nothing can take it or block, and every square around the king is covered by your queen or filled by Black's own pieces.}` },
    { title: 'Qh5 attack · 2...c6? drops e5', kind: 'trap', alt: true, pgn: `
      1.e4 e5 2.Qh5
      c6? {A pawn move that does nothing for e5.}
      3.Qxe5+ {Took the e5 pawn with check. From e5 your queen also eyes g7 and the rook on h8.}
      Be7 {Blocked the check.}
      4.Qxg7 {Took g7. Now the rook on h8 is attacked.}
      Bf6 {Attacked your queen. If you take the rook, the bishop takes your queen.}
      5.Qg3 {Stepped back to safety. Not 5.Qxh8??, which loses the queen to 5...Bxh8. You are two pawns up.}` },
    { title: 'Stop sign · queen in the corner, watch f2', kind: 'warning', alt: true, pgn: `
      1.e4 e5 2.Qh5 c6 3.Qxe5+ Be7 4.Qxg7
      Bc5 {Aimed the bishop at f2, the square only your king defends.}
      5.Qxh8 {Took the rook. You are a rook and two pawns up.}
      Qg5 {The queen joins in: it threatens ...Qxg2 and, together with the bishop, ...Qxf2+.}
      6.Nf3 {Developed with an attack on the queen. Your queen is far away in the corner, so stop grabbing and bring pieces out to protect your king. In a real game 6.Qxh7 Qf4 7.Qxg8+ Ke7 8.Qxc8?? lost to 8...Qxf2+ 9.Kd1 Qxf1#; 8.Kd1, 8.f3 or 8.Nh3 would still have kept a huge lead.}` },
    { title: 'Qh5 attack · 2...Nf6? drops e5', kind: 'trap', alt: true, pgn: `
      1.e4 e5 2.Qh5
      Nf6? {A developing move that attacks your queen, but it leaves the e5 pawn undefended.}
      3.Qxe5+ {Took the pawn with check. Black has to block with ...Be7 or ...Qe7, and you are a pawn up.}` },
    { title: 'Qh5 attack · 2...Bc5?! drops e5', kind: 'trap', alt: true, pgn: `
      1.e4 e5 2.Qh5
      Bc5?! {Developed the bishop toward your f2 pawn, but left the e5 pawn undefended.}
      3.Qxe5+ {Took the pawn with check. The queen now also attacks the bishop on c5, so Black must block with ...Qe7 or ...Be7; anything else loses the bishop.}` },
    { title: 'Qh5 attack · 2...g5: 3.Nf3!', kind: 'line', alt: true, pgn: `
      1.e4 e5 2.Qh5
      g5 {A pawn move that blocks your queen's path along the fifth rank to e5. The g5 pawn looks free, but it is not: Black's queen on d8 guards it along the diagonal d8-g5, which opened when the e-pawn left e7.}
      3.Nf3 {Developed with a double attack: the knight hits both e5 and g5, and Black cannot hold both. Do not take with the queen: 3.Qxg5?? Qxg5 loses your queen.}
      Nc6 {Defended e5, but now g5 falls.}
      4.Nxg5 {Took the g5 pawn with the knight. Your queen on h5 protects the knight, so Black cannot take it back.}` },
    { title: 'Qh5 attack · 2...g5 3.Nf3 g4?? fork', kind: 'trap', alt: true, pgn: `
      1.e4 e5 2.Qh5 g5 3.Nf3
      g4?? {A pawn attack on your knight. But it moves the pawn off g5, and your queen's path to e5 opens.}
      4.Qxe5+ {Took the e5 pawn with check. From e5 the queen also attacks the rook on h8: a fork. Even after Black takes your knight on f3, you come out well ahead.}` },
    { title: 'Qh5 attack · 2...g5 3.Nf3 Qe7', kind: 'line', alt: true, hidden: true, pgn: `
      1.e4 e5 2.Qh5 g5 3.Nf3
      Qe7 {A queen move that guards e5 and g5.}
      4.Nxg5 {Took the pawn anyway: if Black's queen takes the knight, your queen takes Black's queen.}` },
    { title: 'Qh5 attack · 2...g5 3.Nf3 Qf6', kind: 'line', alt: true, hidden: true, pgn: `
      1.e4 e5 2.Qh5 g5 3.Nf3
      Qf6 {A queen move that guards e5 and g5.}
      4.Nxg5 {Took the pawn anyway: if Black's queen takes the knight, your queen takes Black's queen.}` },
    { title: 'Qh5 attack · 2...Qe7', kind: 'line', alt: true, pgn: `
      1.e4 e5 2.Qh5
      Qe7 {A queen move that defends both e5 and f7.}
      3.Nc3 {Developed the knight. Next comes Nd5, attacking the queen and the c7 pawn at the same time.}` },
    { title: 'Qh5 attack · 2...Qf6', kind: 'line', alt: true, pgn: `
      1.e4 e5 2.Qh5
      Qf6 {A queen move that defends f7.}
      3.Nc3 {Developed the knight. Next comes Nd5, attacking the queen and the c7 pawn at the same time.}` },
    { title: 'Qh5 attack · 2...d6', kind: 'line', alt: true, pgn: `
      1.e4 e5 2.Qh5
      d6 {A pawn move that defends e5 but does nothing for f7.}
      3.Bc4 {Aimed the bishop at f7 as well. Now Qxf7 is checkmate unless Black reacts.}
      g6 {A pawn attack on your queen.}
      4.Qf3 {Kept aiming at f7 from a safe square. Black still has to find a defense, such as ...Nf6 or ...Qe7.}` },
    { title: "Qh5 attack · 2...d6 3.Bc4 Nf6?? mate", kind: 'trap', alt: true, pgn: `
      1.e4 e5 2.Qh5 d6 3.Bc4
      Nf6?? {A knight attack on your queen that ignores the threat on f7.}
      4.Qxf7# [Scholar's Mate] {Checkmate.}` },
    { title: "Qh5 attack · 3...Nf6?? Scholar's Mate", kind: 'trap', alt: true, pgn: `
      1.e4 e5 2.Qh5 Nc6 3.Bc4
      Nf6?? {The most natural developing move, and it attacks your queen. But it does nothing for f7.}
      4.Qxf7# {Checkmate.}` },
    { title: 'Qh5 attack · 3...d6?? mate', kind: 'trap', alt: true, pgn: `
      1.e4 e5 2.Qh5 Nc6 3.Bc4
      d6?? {A second defense of e5 that does nothing for f7.}
      4.Qxf7# {Checkmate.}` },
    { title: 'Qh5 attack · 3...Nd4?? mate', kind: 'trap', alt: true, pgn: `
      1.e4 e5 2.Qh5 Nc6 3.Bc4
      Nd4?? {A knight jump that threatens ...Nxc2+, forking your king and rook. Black is busy with their own attack and forgets f7.}
      4.Qxf7# {Checkmate.}` },
    { title: 'Qh5 attack · 3...Bc5?? mate', kind: 'trap', alt: true, pgn: `
      1.e4 e5 2.Qh5 Nc6 3.Bc4
      Bc5?? {A copy of your idea: the bishop aims at f2. Black forgot to defend f7.}
      4.Qxf7# {Checkmate.}` },
    { title: 'Qh5 attack · 3...Qe7', kind: 'line', alt: true, pgn: `
      1.e4 e5 2.Qh5 Nc6 3.Bc4
      Qe7 {A queen move that defends f7 and e5.}
      4.Nc3 {Developed the knight. Next comes Nd5, attacking the queen and the c7 pawn.}` },
    { title: 'Qh5 attack · 3...Qf6', kind: 'line', alt: true, pgn: `
      1.e4 e5 2.Qh5 Nc6 3.Bc4
      Qf6 {A queen move that defends f7.}
      4.Nc3 {Developed the knight. Next comes Nd5, attacking the queen and the c7 pawn.}` },
    { title: 'Qh5 attack · 3...Nh6', kind: 'line', alt: true, pgn: `
      1.e4 e5 2.Qh5 Nc6 3.Bc4
      Nh6 {A knight move that defends f7 from the edge of the board.}
      4.d3 {Opened the path for your c1 bishop to h6, where it can take the knight and wreck Black's kingside pawns.}` },
    { title: 'Qh5 attack · 3...d5?! loses a pawn', kind: 'trap', alt: true, pgn: `
      1.e4 e5 2.Qh5 Nc6 3.Bc4
      d5?! {A counterattack in the center that simply loses a pawn.}
      4.Bxd5 {Took the pawn with the bishop, which still aims at f7.}` },
    { title: 'Qh5 attack · 4...Nd4?? mate', kind: 'trap', alt: true, pgn: `
      1.e4 e5 2.Qh5 Nc6 3.Bc4 g6 4.Qf3
      Nd4?? {A knight attack on your queen. It looks active, but it removes nothing from f7.}
      5.Qxf7# {Checkmate.}` },
    { title: 'Qh5 attack · 4...Bg7?? mate', kind: 'trap', alt: true, pgn: `
      1.e4 e5 2.Qh5 Nc6 3.Bc4 g6 4.Qf3
      Bg7?? {The natural follow-up to ...g6, but it ignores the threat on f7.}
      5.Qxf7# {Checkmate.}` },
    { title: 'Qh5 attack · 4...d6?? mate', kind: 'trap', alt: true, pgn: `
      1.e4 e5 2.Qh5 Nc6 3.Bc4 g6 4.Qf3
      d6?? {A solid-looking pawn move that ignores the threat on f7.}
      5.Qxf7# {Checkmate.}` },
    { title: 'Qh5 attack · 4...Qe7', kind: 'line', alt: true, pgn: `
      1.e4 e5 2.Qh5 Nc6 3.Bc4 g6 4.Qf3
      Qe7 {A queen move that defends f7.}
      5.Ne2 {Developed the knight to e2, covering d4 so ...Nd4 cannot hit your queen and c2. Plan: d3, Nbc3 and castle.}` },
    { title: 'Qh5 attack · 4...Qf6', kind: 'line', alt: true, pgn: `
      1.e4 e5 2.Qh5 Nc6 3.Bc4 g6 4.Qf3
      Qf6 {A queen move that defends f7 and offers a queen trade.}
      5.Ne2 {Developed the knight to e2, covering d4. If Black trades queens with ...Qxf3, take back with gxf3: the attack on f7 is over, but the game is level.}` },

    { title: 'Damiano · 3...Qe7', kind: 'line', pgn: `
      1.e4 e5 2.Nf3 f6 3.Nxe5
      Qe7 {Black's best. It counterattacked e4.}
      4.Nf3 {Pulled the knight back to safety.}
      Qxe4+
      5.Be2 {Blocked the check. Next come O-O, Re1 and Nc3, each gaining time on Black's queen. Black's kingside is weak and undeveloped.}` },

    /* ---------------- 1...c5 ---------------- */
    { title: 'Alapin · 2...Nf6', kind: 'main', pgn: `
      1.e4
      c5 [Sicilian Defense] {The Sicilian, the most popular reply to 1.e4. Black fought for d4 from the side and avoided a symmetrical game.}
      2.c3 [Sicilian · Alapin Variation] {Prepared d4, so you get a full pawn center and skip the huge theory of the Open Sicilian.}
      Nf6 {An immediate attack on e4.}
      3.e5 {Gained space with tempo on the knight.}
      Nd5 4.d4 cxd4
      5.Nf3 {Developed first. You can recapture on d4 next move.}
      Nc6 6.cxd4 d6
      7.Bc4 {Attacked the knight on d5.}
      Nb6 8.Bb5 {Pinned the c6 knight and kept your center. Plan: O-O, Nc3, and use the extra space.}` },
    { title: 'Alapin · 2...d5', kind: 'line', pgn: `
      1.e4 c5 2.c3
      d5 {A strike at the center before d4 arrives.}
      3.exd5 Qxd5 {A safe recapture. Nc3 is impossible while your pawn sits on c3.}
      4.d4 Nf6 5.Nf3 e6 6.Be2 Nc6 7.O-O cxd4
      8.cxd4 {Recaptured, accepting an isolated d-pawn: more space and active pieces, in exchange for a pawn that needs care.}
      Be7 9.Nc3 {Developed with gain of time on the queen. Plan: Be3, Rc1, and a knight on e5 backed by the d4 pawn.}` },
    { title: 'Alapin · 2...e6 transposes to the French', kind: 'transpose', pgn: `
      1.e4 c5 2.c3
      e6 {A French-style setup.}
      3.d4 d5
      4.e5 [French · Advance Variation] {Gained space. This is now exactly the Advance French: same pawns, same plans. See the 1...e6 section.}` },
    { title: 'Alapin · 2...Nc6', kind: 'line', pgn: `
      1.e4 c5 2.c3
      Nc6 {A flexible developing move.}
      3.d4 cxd4 4.cxd4
      d5 {A strike back in the center.}
      5.exd5 Qxd5 6.Nf3 {Developed. Nc3 comes next with gain of time on the queen.}` },
    { title: 'Alapin · 2...d6', kind: 'line', pgn: `
      1.e4 c5 2.c3
      d6 {A quiet setup.}
      3.d4 cxd4 4.cxd4 Nf6 5.Nc3 g6 6.Nf3 Bg7 7.Be2 O-O
      8.O-O {Castled with the ideal center the Alapin aims for. Plan: h3, Be3, and a later d5 or e5.}` },
    { title: 'Alapin · 2...d6 3.d4 Nf6', kind: 'line', pgn: `
      1.e4 c5 2.c3 d6 3.d4
      Nf6 {A counterattack on e4.}
      4.Bd3 {Protected e4 with the bishop, since Nc3 is impossible while your pawn sits on c3.}
      cxd4 5.cxd4 g6 6.Nc3 Bg7
      7.h3 {Took g4 away from Black's pieces.}
      O-O 8.Nf3 {Developed. You have a big center and a safe position; castle next.}` },
    { title: 'Alapin · 2...g6', kind: 'line', pgn: `
      1.e4 c5 2.c3
      g6 {A fianchetto setup.}
      3.d4 cxd4 4.cxd4 d5
      5.e5 {Gained space and blunted the bishop Black is about to put on g7.}
      Nc6 6.Nc3 Bg7 7.Nf3 {Developed. Your center is protected. Plan: Be2, O-O and Be3.}` },

    /* ---------------- 1...e6 ---------------- */
    { title: 'Advance French · 6...c4', kind: 'main', pgn: `
      1.e4
      e6 [French Defense] {The French. Solid: Black prepares ...d5 but locks in the light-squared bishop.}
      2.d4 d5
      3.e5 [French · Advance Variation] {Grabbed space and cramped Black. The game revolves around your d4-e5 pawn chain.}
      c5 {An attack on the base of your chain.}
      4.c3 {Supported d4.}
      Nc6 5.Nf3
      Qb6 {More pressure on d4.}
      6.a3 {Prepared b4 to gain queenside space.}
      c4 {A lock on the queenside, making b4 less useful.}
      7.Nbd2
      Na5 {A knight heading for b3.}
      8.Rb1 {Prepared b4 to kick the knight. Later: Be2, O-O, and a kingside push with h4 or Ng5.}` },
    { title: 'Advance French · 6...Bd7', kind: 'line', pgn: `
      1.e4 e6 2.d4 d5 3.e5 c5 4.c3 Nc6 5.Nf3 Qb6 6.a3
      Bd7 {Quiet development.}
      7.b4 {Took queenside space.}
      cxd4 8.cxd4 Rc8
      9.Bb2 {Supported d4. Plan: Bd3 or Be2, O-O, Nbd2, and keep the center locked.}` },

    /* ---------------- 1...c6 ---------------- */
    { title: 'Advance Caro-Kann · Short System', kind: 'main', pgn: `
      1.e4
      c6 [Caro-Kann Defense] {The Caro-Kann. Like the French it prepares ...d5, but Black's light-squared bishop can still get out.}
      2.d4 d5
      3.e5 [Caro-Kann · Advance Variation] {Gained space, the same idea as against the French.}
      Bf5 {Bishop out first. Black got it outside the pawn chain before playing ...e6.}
      4.Nf3 e6
      5.Be2 [Caro-Kann · Short System] {Developed quietly: castle first, then expand.}
      c5 6.Be3 {Pressured c5 and protected d4.}
      cxd4 7.Nxd4 Ne7
      8.O-O {Castled. Plan: c4 to hit d5, Nc3, and Qb3 against b7.}` },
    { title: 'Advance Caro-Kann · 5...Nd7', kind: 'line', pgn: `
      1.e4 c6 2.d4 d5 3.e5 Bf5 4.Nf3 e6 5.Be2
      Nd7 {Flexible development.}
      6.O-O Ne7
      7.Nbd2 {Developed. Plan: c3, Nh4 to chase the bishop, then f4-f5 or c4.}` },
    { title: 'Advance Caro-Kann · 3...c5', kind: 'line', pgn: `
      1.e4 c6 2.d4 d5 3.e5
      c5 {A second move with the c-pawn, to hit d4.}
      4.dxc5 {Took the pawn. Black has lost time.}
      e6 5.Nf3 Bxc5 6.Bd3 Ne7
      7.O-O {Castled. You are ahead in development with space on the kingside. Plan: Nbd2-b3 to hit the bishop, Re1, and c3.}` },

    /* ---------------- 1...d5 ---------------- */
    { title: 'Scandinavian · 3...Qa5', kind: 'main', pgn: `
      1.e4
      d5 [Scandinavian Defense] {The Scandinavian. Black hit e4 immediately.}
      2.exd5
      Qxd5 {An early queen move, which gives you a target.}
      3.Nc3 {Developed with gain of time: the queen had to move again.}
      Qa5 {The classic square. Once you play d4, your c3 knight is pinned.}
      4.d4 Nf6 5.Nf3
      c6 {A retreat square for the queen on c7 or d8, plus control of b5 and d5.}
      6.Bc4 Bf5
      7.Bd2 {Broke the pin and prepared Nd5 or Nb5 jumps that hit the queen. Plan: Qe2 or Ne5, then O-O-O.}` },
    { title: 'Scandinavian · 3...Qd6', kind: 'line', pgn: `
      1.e4 d5 2.exd5 Qxd5 3.Nc3
      Qd6 {The modern retreat: solid and flexible.}
      4.d4 Nf6 5.Nf3
      a6 {A move to keep your knight off b5.}
      6.g3 {Prepared Bg2, aiming at Black's queenside.}
      b5 7.Bg2 Bb7
      8.O-O {Castled. Plan: Re1, Bf4 to hit the queen, and a4 to attack b5.}` },
    { title: 'Scandinavian · 2...Nf6', kind: 'line', pgn: `
      1.e4 d5 2.exd5
      Nf6 {A delayed recapture with the knight.}
      3.d4 Nxd5 4.Nf3 g6
      5.c4 {Kicked the knight and took space.}
      Nb6 6.Nc3 Bg7
      7.h3 {Took g4 away from Black's bishop.}
      O-O 8.Be3 {Developed. You have a solid center and more space. Plan: Be2, O-O, Qd2.}` },
    { title: 'Scandinavian · 3...Qe5+?!', kind: 'line', pgn: `
      1.e4 d5 2.exd5 Qxd5 3.Nc3
      Qe5+?! {A check that achieves nothing.}
      4.Be2 {Blocked and developed.}
      Bg4 5.d4 {Attacked the queen again. You are far ahead in development.}` },

    /* ---------------- 1...d6 ---------------- */
    { title: 'Pirc · 150 Attack', kind: 'main', pgn: `
      1.e4
      d6 [Pirc Defense] {The Pirc. Black lets you build a center, then attacks it with ...g6, ...Bg7 and ...c5 or ...e5.}
      2.d4 Nf6 3.Nc3 g6
      4.Be3 [Pirc · 150 Attack] {Started the 150 Attack, one setup for both the Pirc and the Modern: Be3, Qd2, f3, then Bh6 to trade Black's best bishop.}
      Bg7 5.Qd2 c6
      6.f3 {Protected e4 and kept Black's pieces off g4.}
      b5 7.Nge2 Nbd7
      8.Bh6 {Offered to trade the g7 bishop, the main defender of Black's king. Plan: h4-h5 and a kingside attack.}` },
    { title: 'Pirc · 5...O-O', kind: 'line', pgn: `
      1.e4 d6 2.d4 Nf6 3.Nc3 g6 4.Be3 Bg7 5.Qd2
      O-O {Early castling.}
      6.O-O-O {Castled long, so the h-pawn can march.}
      c6 7.f3 b5
      8.Bh6 {Went for the same plan: trade the g7 bishop, then h4-h5.}` },
    { title: 'Pirc · 2...e5 transposes to the Philidor', kind: 'transpose', pgn: `
      1.e4 d6 2.d4
      e5 {A Philidor-style center.}
      3.Nf3 [Philidor Defense] {Transposed to the Philidor. See the 1...e5 section.}` },
    { title: 'Pirc · 3...e5 transposes to the Philidor', kind: 'transpose', pgn: `
      1.e4 d6 2.d4 Nf6 3.Nc3
      e5 {A Philidor-style center.}
      4.Nf3 [Philidor Defense] {Transposed to the Philidor main line.}` },

    /* ---------------- 1...g6 ---------------- */
    { title: 'Modern · 150 setup', kind: 'main', pgn: `
      1.e4
      g6 [Modern Defense] {The Modern. Black delays ...Nf6 to keep every option open.}
      2.d4 Bg7 3.Nc3 d6
      4.Be3 {Started the same setup as against the Pirc.}
      a6 5.Qd2 b5 6.f3 Nd7
      7.Nge2 {Developed. Plan: Bh6, h4-h5, and castle long.}` },
    { title: 'Modern · 4...Nf6 transposes to the Pirc', kind: 'transpose', pgn: `
      1.e4 g6 2.d4 Bg7 3.Nc3 d6 4.Be3
      Nf6 {A Pirc-style move.}
      5.Qd2 [Pirc · 150 Attack] {Transposed to the Pirc 150 Attack.}` },
    { title: 'Modern · 2...d6 transposes to the Pirc', kind: 'transpose', pgn: `
      1.e4 g6 2.d4 d6 3.Nc3
      Nf6 [Pirc Defense] {The same position as the Pirc. Continue with 4.Be3.}` },

    /* ---------------- 1...Nf6 ---------------- */
    { title: 'Alekhine · Modern Variation', kind: 'main', pgn: `
      1.e4
      Nf6 [Alekhine Defense] {Alekhine's Defense. Black invites your pawns forward, planning to attack them later.}
      2.e5 Nd5 3.d4 d6
      4.Nf3 [Alekhine · Modern Variation] {Developed calmly without overextending your pawns.}
      Bg4 5.Be2 e6 6.O-O Be7
      7.c4 {Kicked the knight and took space.}
      Nb6 8.h3 {Asked the bishop to trade or retreat.}
      Bh5 9.Nc3 O-O
      10.Be3 {Developed. Plan: exd6 or d5 at the right moment, keeping your space advantage.}` },
    { title: 'Alekhine · 4...g6', kind: 'line', pgn: `
      1.e4 Nf6 2.e5 Nd5 3.d4 d6 4.Nf3
      g6 {A fianchetto.}
      5.Bc4 {Attacked the knight on d5.}
      Nb6 6.Bb3 Bg7
      7.Qe2 {Added pressure on the e-file. Plan: O-O, h3, and a4-a5 to harass the b6 knight.}` },
    { title: 'Alekhine · 4...dxe5', kind: 'line', pgn: `
      1.e4 Nf6 2.e5 Nd5 3.d4 d6 4.Nf3
      dxe5 {A trade of center pawns.}
      5.Nxe5 {Recaptured with the knight, which is strong on e5.}
      g6 6.Bc4 c6 7.O-O Bg7 8.Re1 O-O
      9.Bb3 {Kept the pressure on f7. Plan: Nd2-f3 or c4, and use your active pieces.}` },
    { title: 'Alekhine · 2...Ne4?!', kind: 'line', pgn: `
      1.e4 Nf6 2.e5
      Ne4?! {A knight with no good squares.}
      3.d3 Nc5 4.d4 Ne6
      5.c3 {Supported d4. Black's knight has moved four times and blocks the e-pawn, while you have a big center and a lead in development.}` },

    /* ---------------- rare ---------------- */
    { title: 'Nimzowitsch · 1...Nc6', kind: 'main', pgn: `
      1.e4
      Nc6 [Nimzowitsch Defense] {The Nimzowitsch: rare and provocative.}
      2.d4 {Took the center.}
      d5 3.e5 {Gained space, as against the French and Caro-Kann.}
      Bf5 4.c3 e6
      5.Nf3 {Developed. Plan: Be2 or Bd3, O-O, and use your space.}` },
    /* 1...Nc6 2.Qh5: the Scholar's Mate try against the knight */
    { title: 'Nimzowitsch · 2.Qh5 g6 3.Qf3', kind: 'line', alt: true, pgn: `
      1.e4 Nc6
      2.Qh5 {Brought the queen out early, aiming for the Scholar's Mate with Bc4 next.}
      g6 {The pawn attack on your queen.}
      3.Qf3 {Stepped out of the attack while still aiming at f7, ready for Bc4. Not 3.Qe5??: Black's knight on c6 guards e5 and would take your queen.}
      Nf6 {A knight move that blocks the f-file between your queen and f7.}
      4.Nc3 {Developed. Next: Bc4 and d3, and wait for the f6 knight to move away from f7's defense.}` },
    { title: 'Nimzowitsch · 2.Qh5 g6 3.Qf3 Nd4', kind: 'line', alt: true, pgn: `
      1.e4 Nc6 2.Qh5 g6 3.Qf3
      Nd4 {A knight attack on your queen that also eyes c2.}
      4.Qd1 {Brought the queen back home, where it guards c2.}` },
    { title: 'Nimzowitsch · 2.Qh5 g6 3.Qf3 Ne5', kind: 'line', alt: true, pgn: `
      1.e4 Nc6 2.Qh5 g6 3.Qf3
      Ne5 {A knight attack on your queen.}
      4.Qg3 {Stepped out of the attack, and the queen now attacks the knight on e5 in return.}` },
    { title: 'Nimzowitsch · 2.Qh5 Nf6', kind: 'line', alt: true, pgn: `
      1.e4 Nc6 2.Qh5
      Nf6 {A knight attack on your queen that also hits e4.}
      3.Qf3 {Stepped out of the attack while still guarding e4.}` },
    { title: 'Nimzowitsch · 2.Qh5 Nd4', kind: 'line', alt: true, pgn: `
      1.e4 Nc6 2.Qh5
      Nd4 {A knight jump that threatens ...Nxc2+, forking your king and rook.}
      3.Bd3 {Developed the bishop to d3, where it guards c2.}` },
    /* 1...Nc6 2.Qh5 Nb4: the gamble 3.Bc4!? (the computer's practical choice against a sub-1000
       player: if Black grabs on c2, f7 usually falls; against the best defense 3...d5 White is only
       slightly worse). The safe 3.Qd1 is the alternative. */
    { title: 'Nimzowitsch · 2.Qh5 Nb4 3.Bc4!?', kind: 'line', alt: true, pgn: `
      1.e4 Nc6 2.Qh5
      Nb4 {A knight jump that threatens ...Nxc2+, forking your king and your rook on a1.}
      3.Bc4!? {Aimed the bishop at f7, threatening Qxf7 checkmate, and left c2 unguarded on purpose. A gamble: many players under 1000 grab on c2 and then have no time to defend f7. If Black defends f7 instead, guard c2 next move. Against the best defense (3...d5) you are only slightly worse. The safe choice is 3.Qd1.}
      Nxc2+ {Took the c2 pawn with check, forking your king and your rook on a1.}
      4.Kd1! {Stepped out of check to d1, where your king attacks the knight on c2. Qxf7 is still mate, so Black has no time to take the rook. If Black defends f7, take the knight with Kxc2. Not 4.Kf1: from f1 the king does not attack the knight, so Black can defend f7 first and then take the rook.}
      g6 {A pawn attack on your queen that also blocks its path to f7.}
      5.Qf3 {Moved the queen to f3, aiming at f7 again along the f-file. Black now has two problems: Qxf7 is mate again, and your king attacks the knight on c2.}` },
    { title: 'Nimzowitsch · 2.Qh5 Nb4: the greedy knight', kind: 'trap', alt: true, pgn: `
      1.e4 Nc6 2.Qh5 Nb4 3.Bc4 Nxc2+ 4.Kd1
      Nxa1?? {Grabbed the rook, but f7 is still under attack.}
      5.Qxf7# {Checkmate. The bishop on c4 protects the queen, so the king cannot take it, and Black's own pieces block every escape square.}` },
    { title: 'Nimzowitsch · 2.Qh5 Nb4: greedy knight, second chance', kind: 'trap', alt: true, pgn: `
      1.e4 Nc6 2.Qh5 Nb4 3.Bc4 Nxc2+ 4.Kd1 g6 5.Qf3
      Nxa1?? {Grabbed the rook, but the queen on f3 aims at f7 again.}
      6.Qxf7# {Checkmate. The bishop on c4 protects the queen, and d7, e7, d8 and f8 are all blocked by Black's own pieces.}` },
    { title: 'Nimzowitsch · 2.Qh5 Nb4 3.Bc4 · 5...Nh6', kind: 'line', alt: true, pgn: `
      1.e4 Nc6 2.Qh5 Nb4 3.Bc4 Nxc2+ 4.Kd1 g6 5.Qf3
      Nh6 {Defended f7 with the knight.}
      6.Kxc2 {Took the knight with your king: you have won a knight for a pawn. Your king can no longer castle, so bring out your pieces quickly.}` },
    { title: 'Nimzowitsch · 2.Qh5 Nb4 3.Bc4 · 5...Nf6', kind: 'line', alt: true, pgn: `
      1.e4 Nc6 2.Qh5 Nb4 3.Bc4 Nxc2+ 4.Kd1 g6 5.Qf3
      Nf6 {Blocked the f-file with the knight, so your queen no longer reaches f7.}
      6.Kxc2 {Took the knight with your king: you have won a knight for a pawn. Your king can no longer castle, so bring out your pieces quickly.}` },
    { title: 'Nimzowitsch · 2.Qh5 Nb4 3.Bc4 · 5...d5', kind: 'line', alt: true, pgn: `
      1.e4 Nc6 2.Qh5 Nb4 3.Bc4 Nxc2+ 4.Kd1 g6 5.Qf3
      d5 {The best defense: the pawn blocks your bishop's path to f7 and attacks it.}
      6.Bb5+ {Moved the bishop out of the pawn's attack with check, so Black has no time to save the knight on c2.}
      c6 {Blocked the check with a pawn that attacks your bishop.}
      7.Bxc6+ {Took the c6 pawn with check instead of retreating.}
      bxc6
      8.Kxc2 {Took the knight with your king. Material is level: a bishop and a pawn for a knight and a pawn.}` },
    { title: 'Nimzowitsch · 2.Qh5 Nb4 3.Bc4 · 6...Bd7', kind: 'line', alt: true, pgn: `
      1.e4 Nc6 2.Qh5 Nb4 3.Bc4 Nxc2+ 4.Kd1 g6 5.Qf3 d5 6.Bb5+
      Bd7 {Blocked the check with the bishop.}
      7.Bxd7+ {Traded bishops with check. After ...Qxd7 or ...Kxd7, take the knight on c2 with your king.}` },
    { title: 'Nimzowitsch · 2.Qh5 Nb4 3.Bc4 Nf6??', kind: 'trap', alt: true, pgn: `
      1.e4 Nc6 2.Qh5 Nb4 3.Bc4
      Nf6?? {Attacked your queen, but did nothing for f7.}
      4.Qxf7# {Checkmate. The bishop on c4 protects the queen.}` },
    { title: 'Nimzowitsch · 2.Qh5 Nb4 3.Bc4 g6 transposes', kind: 'transpose', alt: true, pgn: `
      1.e4 Nc6 2.Qh5 Nb4 3.Bc4
      g6 {A pawn attack on your queen that also blocks its path to f7.}
      4.Qf3 {Moved the queen to f3, aiming at f7 again along the f-file.}
      Nxc2+ {Took the c2 pawn with check, forking your king and rook.}
      5.Kd1 {Stepped out of check to d1, where your king attacks the knight on c2. This is the same position as 3...Nxc2+ 4.Kd1 g6 5.Qf3.}` },
    { title: 'Nimzowitsch · 2.Qh5 Nb4 3.Bc4 g6 4.Qf3 Nf6', kind: 'line', alt: true, pgn: `
      1.e4 Nc6 2.Qh5 Nb4 3.Bc4 g6 4.Qf3
      Nf6 {Blocked the f-file with the knight.}
      5.Qb3 {Moved the queen to b3, where it guards c2 and stands behind your bishop, both aiming at f7. This threatens Bxf7+: the bishop takes f7 with check, and the king cannot take it back because your queen guards f7.}` },
    { title: 'Nimzowitsch · 2.Qh5 Nb4 3.Bc4 e6', kind: 'line', alt: true, pgn: `
      1.e4 Nc6 2.Qh5 Nb4 3.Bc4
      e6 {Blocked your bishop's path to f7 with a pawn.}
      4.Bb3 {Pulled the bishop back to b3, where it guards c2 and still points toward f7.}` },
    { title: 'Nimzowitsch · 2.Qh5 Nb4 3.Bc4 Nh6', kind: 'line', alt: true, pgn: `
      1.e4 Nc6 2.Qh5 Nb4 3.Bc4
      Nh6 {Defended f7 with the knight.}
      4.Bb3 {Pulled the bishop back to b3, where it guards c2 and still aims at f7.}` },
    { title: 'Nimzowitsch · 2.Qh5 Nb4 3.Bc4 d5', kind: 'line', alt: true, pgn: `
      1.e4 Nc6 2.Qh5 Nb4 3.Bc4
      d5 {The best defense: the pawn blocks your bishop's path to f7 and attacks it, and ...Nxc2+ is still threatened.}
      4.Bd3 {Pulled the bishop back to d3, where it guards c2. Black found the right answer, so the trap is over. Material is level; carry on with Nf3, Nc3 and castling.}` },
    { title: 'Nimzowitsch · 2.Qh5 Nb4 3.Bc4 Nd3+', kind: 'line', alt: true, pgn: `
      1.e4 Nc6 2.Qh5 Nb4 3.Bc4
      Nd3+ {A knight check from d3.}
      4.cxd3! {Took the knight with the c-pawn, not the bishop, so the bishop on c4 still aims at f7 and Qxf7 is still mate. You are a knight up.}` },
    { title: 'Nimzowitsch · 2.Qh5 Nb4 3.Qd1 (safe)', kind: 'line', alt: true, pgn: `
      1.e4 Nc6 2.Qh5 Nb4
      3.Qd1 {The safe choice: brought the queen home, where it guards c2. No trap, and no risk.}
      Nf6 {Developed and attacked e4.}
      4.Nc3 {Developed the knight and defended e4.}` },
    { title: 'Nimzowitsch · 2.Qh5 e5 transposes', kind: 'transpose', alt: true, pgn: `
      1.e4 Nc6 2.Qh5
      e5 {The same position as 1...e5 2.Qh5 Nc6. Continue with 3.Bc4, aiming at f7.}` },
    { title: 'Nimzowitsch · 2...e5', kind: 'line', pgn: `
      1.e4 Nc6 2.d4
      e5 {A central counter.}
      3.dxe5 Nxe5
      4.Nf3 {Developed with gain of time on the knight.}` },
    { title: 'Owen · 1...b6', kind: 'line', pgn: `
      1.e4
      b6 [Owen Defense] {Owen's Defense. Black fianchettoes the queen's bishop to hit e4.}
      2.d4 Bb7
      3.Bd3 {Defended e4 with a piece.}
      e6 4.Nf3 c5 5.c3 Nf6
      6.Qe2 {Made e4 rock solid. Plan: O-O, Nbd2, and e5 when it gains space.}` },
    { title: 'St. George · 1...a6', kind: 'line', pgn: `
      1.e4
      a6 [St. George Defense] {A waiting move.}
      2.d4 b5 3.Bd3 Bb7 4.Nf3 e6 5.O-O Nf6
      6.Qe2 {Defended e4 a second time. Plan: a4 to question b5, then c3 and Nbd2. Against any rare move: center, develop, castle.}` },
    /* every other legal first move for Black, so 1.e4 never leaves the book on move 1 */
    { title: 'Rare · 1...Na6', kind: 'line', pgn: `
      1.e4
      Na6 {A knight move to the edge of the board, where it controls few squares.}
      2.d4 {Took the center with a second pawn. Against moves like this: grab the center, develop, castle. 2.Qh5 is playable too, but it leaves your c2 pawn loose: ...Nb4 would threaten ...Nxc2+, forking your king and rook.}` },
    /* 1...Na6 2.Qh5: the Scholar's Mate try, and the ...g6 reply people keep playing */
    { title: 'Rare · 1...Na6 2.Qh5 g6 3.Qe5!', kind: 'line', alt: true, pgn: `
      1.e4 Na6
      2.Qh5 {Brought the queen out early, aiming for the Scholar's Mate with Bc4 next.}
      g6 {The pawn attack on your queen that opponents keep playing. It costs Black something: the long diagonal to the rook on h8 is now open.}
      3.Qe5! {Stepped out of the attack to e5, where the queen attacks the rook on h8. Only ...Nf6 or ...f6 save the rook; any other move, such as ...d6 or ...e6, loses it to Qxh8.}
      Nf6 {The right defense: the knight blocks the diagonal to h8.}
      4.Nc3 {Developed. The rook is safe now, so build your game: Nf3, Bc4 and castle. Watch out for ...Nb4, which hits c2.}` },
    { title: 'Rare · 1...Na6 2.Qh5 g6 3.Qe5 f6', kind: 'line', alt: true, pgn: `
      1.e4 Na6 2.Qh5 g6 3.Qe5
      f6 {A second pawn attack on your queen, which also shields the rook.}
      4.Qf4 {Stepped out of the attack again. Black has pushed two kingside pawns and loosened the king; develop with Bc4 and Nf3.}` },
    { title: 'Rare · 1...Na6 2.Qh5 g6 3.Qe5 d6?', kind: 'trap', alt: true, pgn: `
      1.e4 Na6 2.Qh5 g6 3.Qe5
      d6? {Another pawn attack on your queen, played without noticing the threat to the rook.}
      4.Qxh8 {Took the rook. Capturing also takes your queen out of the pawn's attack.}` },
    { title: 'Rare · 1...Na6 2.Qh5 Nf6', kind: 'line', alt: true, pgn: `
      1.e4 Na6 2.Qh5
      Nf6 {A knight attack on your queen that also hits e4.}
      3.Qf3 {Stepped out of the attack while still guarding e4. Next: Bc4, Nc3 and d3, or push e5 to kick the knight.}` },
    { title: 'Rare · 1...Na6 2.Qh5 Nb4 transposes', kind: 'transpose', alt: true, pgn: `
      1.e4 Na6 2.Qh5
      Nb4 {A knight jump that attacks your c2 pawn. The threat is ...Nxc2+, forking your king and rook. This is the same position as 1...Nc6 2.Qh5 Nb4: play the gamble 3.Bc4!? or the safe 3.Qd1.}` },
    { title: 'Rare · 1...Na6 2.Qh5 e6', kind: 'line', alt: true, pgn: `
      1.e4 Na6 2.Qh5
      e6 {A pawn move that shields f7: the e6 pawn blocks your bishop's path from c4 to f7.}
      3.Nc3 {Developed. The Scholar's Mate idea is over here, so develop normally: d4, Nf3 and Bd3.}` },
    { title: 'Rare · 1...Na6 2.Qh5 e5?', kind: 'trap', alt: true, pgn: `
      1.e4 Na6 2.Qh5
      e5? {A natural center move, but the e5 pawn has no defender.}
      3.Qxe5+ {Took the pawn with check.}` },
    { title: 'Rare · 1...Na6 2.Qh5 d5?', kind: 'trap', alt: true, pgn: `
      1.e4 Na6 2.Qh5
      d5? {A pawn strike at your e4 pawn that simply loses a pawn.}
      3.exd5 {Took the pawn. Black cannot take back with the queen, because your queen on h5 guards d5.}` },
    { title: 'Rare · 1...Na6 2.Qh5 Nc5??', kind: 'trap', alt: true, pgn: `
      1.e4 Na6 2.Qh5
      Nc5?? {A knight attack on your e4 pawn, onto a square your queen covers.}
      3.Qxc5 {Took the knight.}` },
    { title: 'Rare · 1...Nh6', kind: 'line', pgn: `
      1.e4
      Nh6 {A knight move to the edge of the board.}
      2.d4 {Took the center with a second pawn, and opened the path for your c1 bishop to h6, where it can take the knight and double Black's pawns.}` },
    { title: 'Rare · 1...f5?', kind: 'trap', pgn: `
      1.e4
      f5? {A pawn attack on your e4 pawn that also opens Black's king.}
      2.exf5 {Took the pawn. With the f-pawn gone, the diagonal from h5 to e8 is open, so Qh5+ is a real threat.}` },
    { title: 'Rare · 1...b5?', kind: 'trap', pgn: `
      1.e4
      b5? {A pawn move that leaves the b5 pawn hanging to your bishop.}
      2.Bxb5 {Took the free pawn.}` },
    { title: 'Rare · 1...g5', kind: 'line', pgn: `
      1.e4
      g5 {A wing pawn push that loosens Black's kingside. The g5 pawn can become a target.}
      2.d4 {Took the center with a second pawn and opened a path for your c1 bishop, which now attacks g5.}` },
    { title: 'Rare · 1...f6', kind: 'line', pgn: `
      1.e4
      f6 {A weakening move: it loosens Black's king and takes the best square from the g8 knight.}
      2.d4 {Took the center with a second pawn. Develop quickly and aim your pieces at Black's weakened kingside.}` },
    { title: 'Rare · 1...a5', kind: 'line', pgn: `
      1.e4
      a5 {A rare first move that does nothing for the center.}
      2.d4 {Took the center with a second pawn. Against any rare first move: grab the center, develop your knights and bishops, and castle.}` },
    { title: 'Rare · 1...h5', kind: 'line', pgn: `
      1.e4
      h5 {A rare first move that does nothing for the center.}
      2.d4 {Took the center with a second pawn. Against any rare first move: grab the center, develop your knights and bishops, and castle.}` },
    { title: 'Rare · 1...h6', kind: 'line', pgn: `
      1.e4
      h6 {A rare first move that does nothing for the center.}
      2.d4 {Took the center with a second pawn. Against any rare first move: grab the center, develop your knights and bishops, and castle.}` }
  ];

  /* ================= 1.d4: London System ================= */
  var familiesD4 = [
    { id: 'd5', moves: ['d5'], label: '1...d5', name: "Queen's Pawn", system: 'London: Bf4, e3, Nf3, c3, Nbd2, Bd3', weight: 4 },
    { id: 'Nf6', moves: ['Nf6'], label: '1...Nf6', name: 'Indian Defenses', system: 'London: Bf4 first, then e3, Nf3, h3', weight: 4 },
    { id: 'e6', moves: ['e6'], label: '1...e6', name: 'Horwitz', system: 'the London setup, which usually transposes', weight: 2 },
    { id: 'f5', moves: ['f5'], label: '1...f5', name: 'Dutch', system: 'London setup, then c4 or e4', weight: 1.5 },
    { id: 'c5', moves: ['c5'], label: '1...c5', name: 'Old Benoni', system: '2.d5, then e4 and Nc3', weight: 1.5 },
    { id: 'g6', moves: ['g6'], label: '1...g6', name: 'Modern', system: 'Your King’s Indian setup', weight: 1.2 },
    { id: 'd6', moves: ['d6'], label: '1...d6', name: 'Pirc / Old Indian', system: 'Your King’s Indian setup', weight: 1.2 },
    { id: 'e5', moves: ['e5'], label: '1...e5', name: 'Englund Gambit', system: '2.dxe5, then develop', weight: 0.8 },
    { id: 'other', moves: ['c6', 'Nc6', 'b6'], label: 'Other', name: 'Rare replies', system: 'The usual Bf4, e3, Nf3 setup', weight: 0.6 }
  ];

  var linesD4 = [
    /* ---------------- 1...d5 ---------------- */
    { title: 'London · main setup', kind: 'main', pgn: `
      1.d4 {Claimed the center. Your queen already protects d4, so Black can't hit it as easily as e4.}
      d5 [Queen's Pawn Game] {The mirror move.}
      2.Bf4 [London System] {Developed the bishop to f4 first. Once a pawn stands on e3, it blocks the c1 bishop's only way out. This is the London: you build the same setup against almost anything.}
      Nf6
      3.e3 {Supported d4 and opened a path for your other bishop.}
      e6 4.Nf3
      c5 {Black's main try: a hit on the base of your center.}
      5.c3 {Held d4 firmly. Your pawns on c3, d4 and e3 form a solid triangle.}
      Nc6
      6.Nbd2 {Developed the knight to d2, not c3, so it can support e4 or jump to e5 later.}
      Bd6 {A challenge to your f4 bishop. That bishop is usually your best piece in the London: it controls e5, the square your knight wants, and fights Black's pieces. If you leave it on f4, Black plays ...Bxf4 and you must take back with exf4. That doubles your f-pawns on f2 and f4, breaks your c3-d4-e3 pawn triangle, and leaves no pawn guarding e4.}
      7.Bg3 {Stepped back along the same diagonal (h2 to b8), so the bishop still watches e5 and stares at Black's bishop on d6. On g3 two pawns protect it, f2 and h2, and your c3-d4-e3 triangle stays intact. If Black takes anyway with ...Bxg3, take back hxg3: the doubled pawns end up on g2 and g3, where they do little harm, and your rook on h1 gets the open h-file, useful if Black castles kingside. And because the bishops face each other, you can choose to trade on d6 yourself later. Not 7.Bd3, which allows ...Bxf4 exf4 and the doubled f-pawns.}
      O-O
      8.Bd3 {Completed your setup. Plan: Ne5 and Qf3 for a kingside attack, or O-O and Qe2 followed by e4.}` },
    { title: 'London · 2...c5 transposes', kind: 'transpose', pgn: `
      1.d4 d5 2.Bf4
      c5 {An early hit on d4.}
      3.e3 Nc6
      4.c3 {Built the same pawn triangle as always.}
      Nf6 5.Nd2 e6
      6.Ngf3 {Developed the knight, which also protects your d4 pawn. This transposed to the main setup: the same position by a different move order.}` },
    { title: 'London · 4...Qb6', kind: 'line', pgn: `
      1.d4 d5 2.Bf4 c5 3.e3 Nc6 4.c3
      Qb6 {An attack on your b2 pawn.}
      5.Qb3 {Defended b2 and offered a queen trade.}
      c4 {A space grab that kicks your queen.}
      6.Qc2 {Kept b2 protected. Your light-squared bishop now belongs on e2, not d3: the c4 pawn covers d3. Plan: Nd2, Ngf3, then e4 or b3 to break up Black's pawn chain.}` },
    { title: 'London · 4...Qb6 5.Qb3 Qxb3', kind: 'line', hidden: true, pgn: `
      1.d4 d5 2.Bf4 c5 3.e3 Nc6 4.c3 Qb6 5.Qb3
      Qxb3 {The queen trade.}
      6.axb3 {Recaptured toward the center. The pawns are doubled, but the a-file is open for your rook and the b3 pawn controls c4.}` },
    { title: 'London · 5...cxd4 6.exd4', kind: 'line', pgn: `
      1.d4 d5 2.Bf4 Nf6 3.e3 e6 4.Nf3 c5 5.c3
      cxd4 {A pawn trade on d4. It does not stop your London: you take back and keep the same plan.}
      6.exd4 {Took back with the e-pawn. Your c3 pawn still protects d4, and with a pawn on c3 Black has no ...Bb4+ check. The f4 bishop stays outside your pawns, the e-file is open for a rook on e1, and Black's light-squared bishop is still shut in behind the e6 pawn. 6.cxd4 is also fine; this is the simpler choice.}
      Nc6
      7.Bd3 {Developed the bishop to d3, aimed at h7.}
      Bd6 {A challenge to your f4 bishop again.}
      8.Bxd6 {Traded. In the main line your e3 pawn guarded the bishop, so you could keep it with Bg3. Here no pawn guards f4, so the bishop has to move or trade, and the trade is better: after 8.Bg3 Bxg3 9.hxg3 Qb6 Black is slightly better, while after the trade the game is level.}
      Qxd6
      9.O-O {Castled. Plan: Nbd2, Re1 and Ne5. Black's king is still on e8, so the open e-file matters.}` },
    { title: 'London · 2...Bf5', kind: 'line', pgn: `
      1.d4 d5 2.Bf4
      Bf5 {The copycat bishop.}
      3.e3 e6
      4.c4 {Struck at d5. With Black's bishop gone from c8, the b7 pawn is weak, and c4 plus Qb3 go after it.}
      Bb4+ 5.Nc3 Nf6
      6.Qb3 {Attacked the undefended bishop on b4 and added pressure on d5 and b7.}` },
    { title: 'London · 3...Nh5?? drops the knight', kind: 'trap', pgn: `
      1.d4 d5 2.Bf4 Nf6 3.e3
      Nh5?? {A knight jump to chase your bishop. After e3, though, your queen sees h5.}
      4.Qxh5 {Won the knight for free.}` },
    { title: 'London · 5...Qc7?? drops the queen', kind: 'trap', pgn: `
      1.d4 d5 2.Bf4 Nf6 3.e3 e6 4.Nf3 c5 5.c3
      Qc7?? {The usual ...Qc7 idea, played too early. Your f4 bishop sees all the way to c7.}
      6.Bxc7 {Won the queen.}` },
    { title: 'London · 7...Qb6? drops the bishop', kind: 'trap', pgn: `
      1.d4 d5 2.Bf4 Nf6 3.e3 e6 4.Nf3 c5 5.c3 Nc6 6.Nbd2 Bd6 7.Bg3
      Qb6? {A natural attack on b2. The queen was also the only guard of the d6 bishop.}
      8.Bxd6 {Took the bishop for free. If 8...Qxb2, you are still a piece for a pawn up.}` },
    { title: 'London · 7...Nd7? drops the bishop', kind: 'trap', pgn: `
      1.d4 d5 2.Bf4 Nf6 3.e3 e6 4.Nf3 c5 5.c3 Nc6 6.Nbd2 Bd6 7.Bg3
      Nd7? {A knight retreat that blocks the queen's view of d6. The d6 bishop lost its only guard.}
      8.Bxd6 {Won the bishop.}` },
    { title: 'London · 7...e5? pawn fork', kind: 'trap', pgn: `
      1.d4 d5 2.Bf4 Nf6 3.e3 e6 4.Nf3 c5 5.c3 Nc6 6.Nbd2 Bd6 7.Bg3
      e5? {A natural central push, and a mistake. Your d4 pawn can capture with a fork.}
      8.dxe5 {Forked the d6 bishop and the f6 knight with a pawn, so one of them falls.}
      Nxe5 9.Nxe5 Bxe5
      10.Bxe5 {Won a piece.}` },
    { title: 'London · 9...e5? opens the e-file', kind: 'trap', pgn: `
      1.d4 d5 2.Bf4 Nf6 3.e3 e6 4.Nf3 c5 5.c3 cxd4 6.exd4 Nc6 7.Bd3 Bd6 8.Bxd6 Qxd6 9.O-O
      e5? {A central push while Black's king is still on e8. It opens the e-file toward that king.}
      10.dxe5 {Took the pawn, attacking Black's queen and knight.}
      Nxe5 11.Nxe5 {Traded knights. Black has to take back with the queen, or stay a piece down.}
      Qxe5
      12.Re1 {Pinned the queen: your rook attacks it along the e-file, and Black's king stands behind it on e8, so the queen cannot step aside. Black's best is 12...Ne4 to block the file, but 13.f3 attacks that knight and Black still loses material.}` },
    { title: 'Stop sign · early ...Qb6 hits b2', kind: 'warning', pgn: `
      1.d4 d5 2.Bf4 c5 3.e3
      Qb6 {An early attack on b2, before your c3 and Qb3 setup is ready.}
      4.Nc3 {Developed and counterattacked d5. The autopilot moves lose a pawn here: 4.Nf3? and 4.c3? allow ...Qxb2, and even 4.Qc1, which guards b2, drops d4 after ...cxd4.}
      e6 {Solid. Black protects d5.}
      5.Rb1 {Guarded b2 with the rook. Autopilot 5.Nf3? would still drop b2 to ...Qxb2.}` },
    { title: 'Early ...Qb6 · 4...Qxb2? 5.Nxd5', kind: 'trap', pgn: `
      1.d4 d5 2.Bf4 c5 3.e3 Qb6 4.Nc3
      Qxb2? {The greedy grab.}
      5.Nxd5 {Won the pawn back. The knight now threatens Nc7+, forking the king and rook, and Black is already in trouble.}` },
    { title: 'Early ...Qb6 · 4...Nc6? 5.Nxd5', kind: 'trap', hidden: true, pgn: `
      1.d4 d5 2.Bf4 c5 3.e3 Qb6 4.Nc3
      Nc6? {Natural development that leaves d5 undefended.}
      5.Nxd5 {Won the d5 pawn with an attack on the queen.}` },
    { title: 'Early ...Qb6 · 4...c4?! 5.Nxd5', kind: 'trap', hidden: true, pgn: `
      1.d4 d5 2.Bf4 c5 3.e3 Qb6 4.Nc3
      c4?! {A space grab that leaves d5 undefended.}
      5.Nxd5 {Won the d5 pawn with an attack on the queen.}` },
    { title: 'Stop sign · after ...c4, no Bd3', kind: 'warning', pgn: `
      1.d4 d5 2.Bf4 c5 3.e3 Nc6 4.c3 Qb6 5.Qb3 c4 6.Qc2
      Nf6
      7.Nd2 {Developed. Not 7.Bd3??, which loses the bishop to 7...cxd3: the c4 pawn covers d3.}` },
    { title: 'Stop sign · ...Bf5 hits the queen on c2', kind: 'warning', pgn: `
      1.d4 d5 2.Bf4 c5 3.e3 Nc6 4.c3 Qb6 5.Qb3 c4 6.Qc2
      Bf5 {A bishop attack on your queen.}
      7.Qc1 {Stepped away from the bishop while still guarding b2.}` },
    { title: 'Stop sign · ...Nh5 goes after your bishop', kind: 'warning', pgn: `
      1.d4 d5 2.Bf4 Nf6 3.e3 e6 4.Nf3
      Nh5 {A knight jump to win your bishop pair. With your knight on f3, the queen no longer guards h5.}
      5.Bg5 {Moved the bishop with an attack on the queen. Autopilot 5.Bd3 lets ...Nxf4 take your London bishop and double your pawns.}
      Be7 6.Bxe7 Qxe7
      7.c3 {Blocked the ...Qb4+ check that would also hit b2. Not 7.Bd3?, which allows 7...Qb4+ and ...Qxb2.}` },
    { title: '...Nh5 · 5...f6 6.Bh4', kind: 'line', hidden: true, pgn: `
      1.d4 d5 2.Bf4 Nf6 3.e3 e6 4.Nf3 Nh5 5.Bg5
      f6 {A block that weakens Black's kingside.}
      6.Bh4 {Kept the bishop on its diagonal. To chase it again, Black has to weaken the kingside further with ...g5.}` },

    /* ---------------- 1...Nf6 ---------------- */
    { title: "London · vs King's Indian", kind: 'main', pgn: `
      1.d4
      Nf6 [Indian Defense] {An Indian Defense. Black develops and controls e4 instead of copying you.}
      2.Bf4 [London System] {Played the same London move: the bishop goes to f4 before a pawn on e3 can block its way out.}
      g6 [London · vs King's Indian setup] {A King's Indian setup, aiming for ...Bg7, ...O-O and ...d6.}
      3.e3 Bg7 4.Nf3 O-O
      5.Be2 {Developed modestly but solidly. You castle next and keep c3 or c4 in reserve.}
      d6
      6.h3 {Gave your bishop a retreat on h2 in case of ...Nh5 or ...e5.}
      c5 7.c3 Nc6
      8.O-O {Castled: safe king, solid center. Plan: Nbd2, a4, and meet ...e5 with dxe5 or Bh2.}` },
    { title: 'London · 2...d6 transposes', kind: 'transpose', pgn: `
      1.d4 Nf6 2.Bf4
      d6 {An Old Indian-style move.}
      3.e3 g6 4.Nf3 Bg7 [London · vs King's Indian setup] 5.Be2
      O-O {The main King's Indian setup again. Continue with 6.h3.}` },
    { title: 'London · 2...e6 3.e3 b6', kind: 'line', pgn: `
      1.d4 Nf6 2.Bf4
      e6 {A flexible setup move.}
      3.e3
      b6 {A Queen's Indian setup, with the bishop going to b7 to watch e4.}
      4.Nf3 Bb7
      5.h3 {Made a retreat square for the bishop, so ...Nh5 doesn't win it.}
      c5 6.c3 Be7 7.Nbd2 O-O
      8.Bd3 {Developed. Plan: O-O, Qe2, and e4 to blunt Black's bishop on the long diagonal.}` },
    { title: 'London · 2...e6 3.e3 d5 transposes', kind: 'transpose', pgn: `
      1.d4 Nf6 2.Bf4 e6 3.e3
      d5 [London System] {The same position as the London main line. Continue with 4.Nf3.}` },
    { title: 'London · 2...d5 transposes', kind: 'transpose', pgn: `
      1.d4 Nf6 2.Bf4
      d5 {The same position as 1...d5 2.Bf4 Nf6. Continue with 3.e3.}` },
    { title: 'Stop sign · ...Qb6 hits b2 and d4', kind: 'warning', pgn: `
      1.d4 Nf6 2.Bf4
      c5 {An immediate hit on d4.}
      3.c3 {Kept d4 supported, the London way.}
      cxd4 4.cxd4
      Qb6 {A double attack on b2 and d4.}
      5.Qd2 {Defended b2 along the second rank and d4 along the d-file. Avoid 5.Qb3?, which leaves d4 hanging to 5...Qxd4. Plan: Nf3, e3, Nc3 and Bd3.}` },
    { title: '...e5 gambit · count the attackers', kind: 'trap', pgn: `
      1.d4 Nf6 2.Bf4
      e5?! {A pawn sacrifice. Black hopes to win it back with ...Ng4.}
      3.dxe5 {Took the pawn.}
      Ng4 {An attack on e5.}
      4.Nf3 {Defended e5.}
      Nc6 {A second attacker on e5.}
      5.e3 {Opened a path for your light-squared bishop. e5 now has two defenders, your knight and your bishop.}
      Ngxe5?? {A miscount. With two attackers against two defenders, Black's last capturing piece falls.}
      6.Nxe5 Nxe5
      7.Bxe5 {Won a piece.}` },
    { title: '...e5 gambit · 5...Qe7', kind: 'line', pgn: `
      1.d4 Nf6 2.Bf4 e5 3.dxe5 Ng4 4.Nf3 Nc6 5.e3
      Qe7 {The right move: a third attacker on e5, so Black wins the pawn back.}
      6.Nc3 {Developed. Black regains the pawn with ...Ngxe5, and the game is level.}` },
    { title: "King's Indian · 3...Ng4?? drops the knight", kind: 'trap', pgn: `
      1.d4 Nf6 2.Bf4 g6 3.e3
      Ng4?? {A knight jump toward your bishop, onto a square your queen covers.}
      4.Qxg4 {Won the knight for free.}` },

    /* ---------------- 1...e6 ---------------- */
    { title: '1...e6 · 2...d5 transposes', kind: 'transpose', pgn: `
      1.d4
      e6 [Horwitz Defense] {The Horwitz. Flexible: Black keeps ...d5, ...f5 or ...b6 in reserve.}
      2.Bf4 {Developed the bishop to f4 before e3, the London way.}
      d5 {The classical center.}
      3.e3 Nf6
      4.Nf3 [London System] {Developed the knight, which also protects your d4 pawn. This transposed to the London main line: the same position by a different move order.}` },
    { title: '1...e6 · 2...Bd6', kind: 'line', pgn: `
      1.d4 e6 2.Bf4
      Bd6 {A challenge to your bishop.}
      3.Bg3 {Stepped back along the same diagonal (h2 to b8), so the bishop still watches e5 and faces Black's bishop on d6. On f4 nothing protected it yet, because your e-pawn has not reached e3; on g3 the f2 and h2 pawns protect it. If Black trades with ...Bxg3, take back hxg3: your center pawns stay untouched and your rook on h1 gets the open h-file.}
      Nf6 4.e3 O-O
      5.Nf3 {Developed. You are back in your usual setup: c3, Nbd2 and Bd3 come next.}` },
    { title: 'Stop sign · 2...Qf6 eyes the bishop', kind: 'warning', pgn: `
      1.d4 e6 2.Bf4
      Qf6 {An early queen move that attacks your bishop. Black's idea is ...e5, hitting the bishop a second time, now with a pawn.}
      3.e3 {Defended the bishop with a pawn, so ...Qxf4 is no longer possible. 3.Bxc7 also wins a pawn at once, because the queen left c7 unguarded.}
      d5 {Solid. Black builds a normal center.}
      4.Nf3 {Developed and carried on with your setup: c3, Nbd2 and Bd3 come next.}` },
    { title: '1...e6 · 2...Qf6 3.e3 e5? 4.dxe5', kind: 'trap', pgn: `
      1.d4 e6 2.Bf4 Qf6 3.e3
      e5? {The planned push. With your bishop defended, it just loses a pawn.}
      4.dxe5 {Took the pawn with an attack on the queen. Ignoring ...e5 with a move like 4.Nf3?? would have let 4...exf4 win your bishop.}` },
    { title: '1...e6 · 2...Qf6 3.e3 g5? 4.Be5!', kind: 'trap', pgn: `
      1.d4 e6 2.Bf4 Qf6 3.e3
      g5? {A pawn attack on your bishop that opens the long diagonal to Black's rook.}
      4.Be5! {Attacked the queen. Once it moves, Bxh8 takes the rook.}` },

    /* ---------------- 1...f5 ---------------- */
    { title: 'Dutch · 2...Nf6', kind: 'main', pgn: `
      1.d4
      f5 [Dutch Defense] {The Dutch. Black grabs e4 with a pawn, at some cost to king safety.}
      2.Bf4 {Played your usual setup; it works here too.}
      Nf6 {The normal developing move.}
      3.e3 e6 4.Nf3 b6
      5.Bd3 {Aimed the bishop at f5 and h7, where Black's kingside is loosest.}
      Bb7 6.Nbd2 Be7
      7.h3 {Kept your bishop safe from ...Nh5.}
      O-O 8.O-O {Castled. Plan: c4, Qe2 and the e4 break to open lines against Black's king.}` },
    { title: 'Dutch · Leningrad 2...g6', kind: 'line', pgn: `
      1.d4 f5 2.Bf4
      g6 [Dutch · Leningrad setup] {The Leningrad setup, a King's Indian-style fianchetto.}
      3.e3 Bg7 4.Nf3 Nf6 5.Be2 O-O 6.O-O d6
      7.h3 {Gave the bishop a retreat on h2. Plan: c4, Nc3 and Qb3, then e4 when it works.}` },
    { title: 'Dutch · 3...Nh5?? drops the knight', kind: 'trap', pgn: `
      1.d4 f5 2.Bf4 Nf6 3.e3
      Nh5?? {The same knight jump, with the same problem: e3 opened the diagonal from your queen to h5.}
      4.Qxh5+ {Won the knight with check.}` },

    /* ---------------- 1...c5 ---------------- */
    { title: 'Old Benoni · 2...e5', kind: 'main', pgn: `
      1.d4
      c5 [Old Benoni] {The Old Benoni. Black attacks d4 immediately.}
      2.d5 {Took space. Your d-pawn cramps Black's knights.}
      e5 {A lock on the center.}
      3.e4 d6 4.Nc3 Be7 5.Nf3 Nf6 6.Bd3 O-O
      7.O-O {Castled. Plan: h3, then Nd2-c4 and a4, or prepare f4 to open the kingside.}` },
    { title: 'Old Benoni · 2...Nf6', kind: 'line', pgn: `
      1.d4 c5 2.d5
      Nf6 {Normal development.}
      3.Nc3 g6 4.e4 d6 5.Nf3 Bg7 6.Be2 O-O
      7.O-O {Castled with a classical center. Plan: h3, Bf4 and a later e5 break.}` },
    { title: 'Old Benoni · 2...e6', kind: 'line', pgn: `
      1.d4 c5 2.d5
      e6 {A challenge to your d5 pawn.}
      3.e4 {Supported d5 with a second pawn.}
      exd5 4.exd5 d6 5.Nc3 Nf6 6.Nf3 Be7 7.Bd3 O-O
      8.O-O {Castled. Your d5 pawn gives you more space. Plan: h3, Re1 and Bf4.}` },

    /* ---------------- 1...g6 ---------------- */
    { title: "Modern · transposes to the King's Indian setup", kind: 'transpose', pgn: `
      1.d4
      g6 [Modern Defense] {The Modern. Black fianchettoes and waits.}
      2.Bf4 {Developed the bishop to f4 before e3, the London way.}
      Bg7 3.e3 d6 4.Nf3
      Nf6 [London · vs King's Indian setup] {The same position as your King's Indian setup. Continue with 5.Be2.}` },

    /* ---------------- 1...d6 ---------------- */
    { title: "1...d6 · transposes to the King's Indian setup", kind: 'transpose', pgn: `
      1.d4
      d6 {A flexible move. Black may follow with ...Nf6, ...g6 or ...e5.}
      2.Bf4 {Developed the bishop to f4 before e3, the London way.}
      Nf6 3.e3 g6 4.Nf3
      Bg7 [London · vs King's Indian setup] {The same position as your King's Indian setup. Continue with 5.Be2.}` },
    { title: '1...d6 · 2...e5?!', kind: 'trap', pgn: `
      1.d4 d6 2.Bf4
      e5?! {A pawn offer that hopes to gain time on your bishop.}
      3.dxe5 {Took the pawn.}
      dxe5? {The natural recapture, and a mistake.}
      4.Qxd8+ {Traded queens with check first.}
      Kxd8 5.Bxe5 {Won the pawn. You are a clean pawn up, and Black's king can no longer castle.}` },

    /* ---------------- 1...e5 ---------------- */
    { title: 'Englund Gambit', kind: 'main', pgn: `
      1.d4
      e5?! [Englund Gambit] {The Englund Gambit: dubious and full of traps.}
      2.dxe5
      Nc6 {The main gambit move.}
      3.Nf3 {Defended the pawn and developed.}
      Qe7 {More pressure on e5.}
      4.Nc3 {Developed simply. Avoid 4.Bf4? Qb4+ 5.Bd2 Qxb2 6.Bc3?? Bb4! 7.Qd2 Bxc3 8.Qxc3 Qc1#, the famous Englund trap.}
      Nxe5 {Material back to level.}
      5.e4 {Took the center. Material is level, but you lead in development.}` },
    { title: 'Englund · 2...d6', kind: 'line', pgn: `
      1.d4 e5 2.dxe5
      d6 {A quick return of the pawn for development.}
      3.exd6 Bxd6
      4.Nf3 {Developed. Material is level and Black has nothing to show for the gambit; develop and castle.}` },

    /* ---------------- rare ---------------- */
    { title: '1...c6 · Slav setup', kind: 'main', pgn: `
      1.d4
      c6 {Usually a Slav setup, with ...d5 to follow.}
      2.Bf4 {Developed the bishop to f4 before e3, the London way.}
      d5 3.e3 Bf5
      4.Bd3 {Challenged Black's active bishop.}
      Bxd3 5.Qxd3 e6 6.Nf3 Nf6
      7.Nbd2 {Developed. Plan: O-O, then c4 or e4 to open the center.}` },
    { title: '1...Nc6', kind: 'line', pgn: `
      1.d4
      Nc6 {Rare. Black often follows with ...d5 or ...e5.}
      2.Bf4 {Developed the bishop to f4 before e3, the London way.}
      d5 3.e3 Nf6 4.Nf3 Bf5 5.c3 e6
      6.Nbd2 {Completed your usual London setup. Plan: Bd3 or Be2, O-O, and Ne5.}` },
    { title: '1...b6', kind: 'line', pgn: `
      1.d4
      b6 {A queenside fianchetto.}
      2.Bf4 {Developed the bishop to f4 before e3, the London way.}
      Bb7 3.e3 e6 4.Nf3 c5 5.c3 Nf6 6.Nbd2 Be7
      7.Bd3 {Developed. Plan: O-O, Qe2, and e4 to blunt the b7 bishop.}` }
  ];

  var repertoires = [
    { id: 'e4', first: 'e4', title: '1.e4', openingName: "King's Pawn Opening", startCursor: 0, families: familiesE4, lines: linesE4,
      checkFirst: 'look for checks and captures, and make sure e4 is still protected' },
    { id: 'd4', first: 'd4', title: '1.d4', openingName: "Queen's Pawn Opening", startCursor: 0, families: familiesD4, lines: linesD4,
      checkFirst: 'make sure b2 and d4 are still defended' }
  ];

  var principles = [
    'Ask what the last move threatens. Check every capture and check, for both sides, before anything else.',
    'Take the center with pawns (e4, d4) if you still can.',
    'Develop knights and bishops toward the center, one move each.',
    'Castle early, then connect your rooks.',
    "Don't bring the queen out early or grab pawns if it costs development.",
    'If Black wasted a move, punish it: develop with gain of time by attacking Black’s pieces.'
  ];

  /* ================= Easy checkmates =================
     Short games that end in mate after a natural-looking mistake. Not part of either repertoire:
     several start with moves you would never play, and in some White is the one who gets mated.
     Every line must end in checkmate (checked by tools/check-book.js). */
  var checkmates = {
    families: [
      { id: 'scholar', label: "Scholar's Mate family", name: 'One idea, many move orders',
        blurb: 'Every game here is the same idea: your queen and your light-squared bishop both aim at f7, which only Black’s king defends. You do not need an exact sequence. Keep the threat on f7 alive, and wait for a move that ignores it.' },
      { id: 'white', label: 'White wins', name: 'Other mates you can give' },
      { id: 'black', label: 'Black wins', name: 'Mates to avoid as White' }
    ],
    lines: [
      { title: "Scholar's Mate", winner: 'white', group: 'scholar', pgn: `
        1.e4 {Opened lines for the queen and the light-squared bishop.}
        e5 {Mirrored White.}
        2.Qh5 {Brought the queen out early to attack e5 and f7.}
        Nc6 {Defended e5.}
        3.Bc4 {Added a second attacker on f7, the square only Black's king defends.}
        Nf6?? {Attacked the queen but ignored the threat on f7. 3...g6 or 3...Qe7 would have stopped the mate.}
        4.Qxf7# [Scholar's Mate] {Checkmate. The bishop on c4 protects the queen, so the king cannot take it.}` },
      { title: 'Bishop first', winner: 'white', group: 'scholar', pgn: `
        1.e4 e5
        2.Bc4 {Aimed the bishop at f7 first. Same plan, different order.}
        Nc6
        3.Qh5 {Joined the queen to the attack on f7. Now Qxf7 is mate unless Black defends.}
        Nf6?? {Attacked the queen but ignored f7.}
        4.Qxf7# [Scholar's Mate] {Checkmate: the same final position as the classic Scholar's Mate.}` },
      { title: "Napoleon's Attack (queen to f3)", winner: 'white', group: 'scholar', pgn: `
        1.e4 e5
        2.Qf3 {Brought the queen to f3, aiming straight up the f-file at f7.}
        Nc6
        3.Bc4 {Added the bishop: Qxf7 is now mate unless Black defends.}
        Nd4?? {A knight attack on your queen that does nothing for f7.}
        4.Qxf7# {Checkmate.}` },
      { title: 'Second try after ...g6', winner: 'white', group: 'scholar', pgn: `
        1.e4 e5 2.Qh5 Nc6 3.Bc4
        g6 {A pawn attack on your queen that also blocks its path to f7.}
        4.Qf3 {Moved the queen to f3, where it aims at f7 again along the f-file. The threat is back.}
        Nd4?? {Attacked the queen again, forgetting f7.}
        5.Qxf7# {Checkmate.}` },
      { title: 'Second try, ...Bg7??', winner: 'white', group: 'scholar', pgn: `
        1.e4 e5 2.Qh5 Nc6 3.Bc4 g6 4.Qf3
        Bg7?? {The natural follow-up to ...g6, but it ignores f7.}
        5.Qxf7# {Checkmate.}` },
      { title: 'After ...d6', winner: 'white', group: 'scholar', pgn: `
        1.e4 e5 2.Qh5
        d6 {Defended e5 with a pawn, but did nothing for f7.}
        3.Bc4 {Lined the bishop up on f7 too.}
        Nf6?? {Attacked the queen, but f7 falls.}
        4.Qxf7# {Checkmate.}` },
      { title: 'Copycat bishop', winner: 'white', group: 'scholar', pgn: `
        1.e4 e5 2.Bc4
        Bc5 {Copied your bishop move.}
        3.Qh5 {Attacked f7 and e5 at the same time.}
        Nf6?? {Attacked the queen, but forgot f7.}
        4.Qxf7# {Checkmate. With the bishop gone from f8, that square is no escape either: your queen covers it.}` },
      { title: 'When the defender leaves', winner: 'white', group: 'scholar', pgn: `
        1.e4 e5 2.Bc4
        Nf6 {Developed, and blocked the f-file in advance.}
        3.Qf3 {Defended e4 and lined the queen up on the f-file. Only the f6 knight stands between your queen and f7.}
        Ng4?? {A knight jump toward your f2 pawn. It unblocks the f-file.}
        4.Qxf7# {Checkmate. The moment the knight left f6, the attack on f7 was back.}` },
      { title: 'Against the Sicilian', winner: 'white', group: 'scholar', pgn: `
        1.e4 c5
        2.Bc4 {Aimed at f7 even though Black did not play ...e5.}
        Nc6
        3.Qh5 {Lined the queen up on f7 too.}
        Nf6?? {Attacked the queen, but f7 falls.}
        4.Qxf7# {Checkmate. The c5 pawn did nothing to protect f7.}` },
      { title: 'The greedy knight', winner: 'white', group: 'scholar', pgn: `
        1.e4 Nc6
        2.Qh5 {Brought the queen out early, aiming at f7.}
        Nb4 {A knight jump that threatens ...Nxc2+, forking your king and your rook on a1.}
        3.Bc4 {Added the bishop: Qxf7 is now mate. You let Black take on c2, because the mate threat comes first.}
        Nxc2+ {Took the c2 pawn with check, forking your king and rook.}
        4.Kd1 {Stepped out of check. From d1 the king also attacks the knight on c2. (4.Kf1 also wins if Black takes the rook at once, but from f1 the king does not attack the knight.)}
        Nxa1?? {Grabbed the rook and forgot f7.}
        5.Qxf7# {Checkmate. A whole rook was not worth the king.}` },
      { title: 'The king walks into it', winner: 'white', pgn: `
        1.e4 {Opened lines for the queen and the light-squared bishop.}
        e5
        2.Qh5 {Brought the queen out early, attacking the e5 pawn and the f7 pawn.}
        Ke7?? {Stepped the king up to guard f7, but the e5 pawn has no defender, and the king now stands on the same file as it. 2...Nc6 would have defended e5.}
        3.Qxe5# {Checkmate. The queen takes the pawn with check up the e-file. No Black piece can take the queen or block on e6. The queen also covers d6, f6 and e8, and Black's own pieces fill d8, f8, d7 and f7.}` },
      { title: "Fool's Mate, reversed", winner: 'white', pgn: `
        1.e4 {Opened the diagonal from the queen to h5.}
        f6? {Weakened the king: the f-pawn no longer guards the diagonal from h5 to e8.}
        2.d4 {Took the center.}
        g5?? {Opened that diagonal completely.}
        3.Qh5# [Fool's Mate, reversed] {Checkmate. Nothing can block on g6 or f7, and the king has no square.}` },
      { title: "Legal's Mate", winner: 'white', pgn: `
        1.e4 e5 2.Nf3 {Attacked e5.}
        d6 {Defended e5 with a pawn.}
        3.Bc4 {Aimed the bishop at f7.}
        Bg4 {Pinned the knight to the queen.}
        4.Nc3 {Developed and covered d5.}
        g6? {A slow move that leaves the pin vulnerable.}
        5.Nxe5! {Broke the pin and offered the queen.}
        Bxd1?? {Took the queen.}
        6.Bxf7+ {Checked the king, leaving it only one square.}
        Ke7 {The only move.}
        7.Nd5# [Legal's Mate] {Checkmate with three minor pieces: every square around the king is covered.}` },
      { title: 'Caro-Kann smothered mate', winner: 'white', pgn: `
        1.e4 c6 2.d4 d5 3.Nc3 dxe4 4.Nxe4 {Recaptured the pawn.}
        Nd7 {A normal developing move.}
        5.Qe2 {Set a trap on the e-file.}
        Ngf6?? {A natural move that allows a smothered mate.}
        6.Nd6# [Caro-Kann smothered mate] {Checkmate. The e7 pawn cannot take the knight because your queen pins it to the king, and Black's own pieces box the king in.}` },
      { title: "Fool's Mate", winner: 'black', pgn: `
        1.f3? {Weakened the king: the f-pawn no longer guards the diagonal from h4 to e1.}
        e5 {Opened a path for the queen to h4.}
        2.g4?? {Opened that diagonal completely.}
        Qh4# [Fool's Mate] {Checkmate in two moves, the fastest mate possible. Nothing can block on g3 or f2, and the king has no square.}` },
      { title: 'The greedy queen', winner: 'black', pgn: `
        1.e4 e5
        2.Qh5 {Brought the queen out early, attacking e5 and f7.}
        c6
        3.Qxe5+ {Took e5 with check.}
        Be7 4.Qxg7 {Took g7.}
        Bc5 {Aimed the bishop at f2, the square only White's king defends.}
        5.Qxh8 {Took the rook.}
        Qg5 {Brought the queen toward White's king.}
        6.Qxh7 {Took another pawn.}
        Qf4 {Now the queen and the bishop both hit f2: two attackers against one defender.}
        7.Qxg8+ {Took the knight with check. White is 11 points ahead.}
        Ke7
        8.Qxc8?? {One capture too many. 8.Kd1, 8.f3 (blocking the f-file) or 8.Nh3 (guarding f2) would have kept the huge lead.}
        Qxf2+ {Took f2 with check: the bishop on c5 protects the queen, so the king cannot take it.}
        9.Kd1 Qxf1# {Checkmate. The queen covers e1 and e2, White's own pieces fill c1, c2 and d2, and nothing can block on e1.}` },
      { title: 'Blackburne Shilling Mate', winner: 'black', pgn: `
        1.e4 e5 2.Nf3 Nc6 3.Bc4
        Nd4?! {A trap: Black left e5 hanging on purpose.}
        4.Nxe5? {Took the bait.}
        Qg5! {Attacked the knight and the g2 pawn at the same time.}
        5.Nxf7?? {Forked the queen and rook, but ignored the threat to g2.}
        Qxg2 {Took the pawn and attacked the rook on h1.}
        6.Rf1 {Saved the rook.}
        Qxe4+ {Checked the king.}
        7.Be2 {Blocked the check.}
        Nf3# [Blackburne Shilling Mate] {Checkmate. The bishop on e2 is pinned by Black's queen and cannot take the knight.}` },
      { title: 'Englund Gambit Mate', winner: 'black', pgn: `
        1.d4 e5 {The Englund Gambit.}
        2.dxe5 Nc6 3.Nf3 Qe7 {Put pressure on e5.}
        4.Bf4? {Defended e5 again, but walked into a trick.}
        Qb4+ {A check that also attacks b2.}
        5.Bd2 Qxb2 {Took the pawn and attacked the rook on a1.}
        6.Bc3?? {Attacked the queen, but the bishop can be pinned.}
        Bb4! {Pinned the bishop on c3 to White's king.}
        7.Qd2 {Defended the bishop.}
        Bxc3 8.Qxc3 {Recaptured.}
        Qc1# [Englund Gambit Mate] {Checkmate. The knight on b1 blocks the rook, and the c2 pawn blocks the queen.}` },
      { title: 'Stafford Gambit Mate', winner: 'black', pgn: `
        1.e4 e5 2.Nf3 Nf6 3.Nxe5 Nc6 {The Stafford Gambit, full of traps.}
        4.Nxc6 dxc6 5.d3 Bc5 {Aimed the bishop at f2.}
        6.Bg5?? {Pinned the knight to the queen, or so it seemed.}
        Nxe4! {Ignored the pin and offered the queen.}
        7.Bxd8 {Took the queen.}
        Bxf2+ {Checked the king.}
        8.Ke2 {The only move.}
        Bg4# [Stafford Gambit Mate] {Checkmate with two bishops and a knight.}` },
      { title: 'Kieninger Trap', winner: 'black', pgn: `
        1.d4 Nf6 2.c4 e5 {The Budapest Gambit.}
        3.dxe5 Ng4 4.Nf3 Nc6 5.Bf4 Bb4+ 6.Nbd2 Qe7 {Put pressure on e5 and on the e-file.}
        7.a3 {Asked the bishop to leave.}
        Ngxe5! {Ignored the attack on the bishop.}
        8.axb4?? {Took the bishop.}
        Nd3# [Kieninger Trap] {A smothered mate. The e2 pawn cannot take the knight because Black's queen pins it to the king.}` },
      { title: "From's Gambit Mate", winner: 'black', pgn: `
        1.f4 {Bird's Opening.}
        e5 {From's Gambit: a pawn sacrifice aimed at White's weakened king.}
        2.fxe5 d6 3.exd6 Bxd6 {The bishop now aims at g3.}
        4.Nf3 g5 {Threatened ...g4 to kick the knight.}
        5.h3?? {Stopped ...g4, but the h-pawn no longer guards g3.}
        Bg3# [From's Gambit Mate] {Checkmate. With the f-pawn gone, the diagonal to e1 is open and nothing can block it.}` },
      { title: 'Siberian Trap', winner: 'black', pgn: `
        1.e4 c5 2.d4 cxd4 3.c3 {The Smith-Morra Gambit.}
        dxc3 4.Nxc3 Nc6 5.Nf3 e6 6.Bc4 Qc7 7.O-O Nf6 8.Qe2
        Ng4 {Aimed the knight at h2, alongside the queen on c7.}
        9.h3?? {Kicked the knight, but now no pawn stands on h2.}
        Nd4! {Attacked the queen. If the f3 knight takes, nothing guards h2.}
        10.Nxd4 {Took the knight and removed the guard of h2.}
        Qh2# [Siberian Trap] {Checkmate. The knight on g4 protects the queen.}` }
    ]
  };

  /* Black repertoires live in js/repertoire-black.js (loaded first in the page, required here in Node). */
  repertoires.forEach(function (r) { r.side = r.side || 'w'; });
  var black = root.REPERTOIRE_BLACK;
  if (!black && typeof module !== 'undefined' && module.exports) { try { black = require('./repertoire-black.js'); } catch (e) { if (e.code !== 'MODULE_NOT_FOUND') throw e; black = null; } }
  if (black) black.forEach(function (r) { repertoires.push(r); });

  var api = { repertoires: repertoires, principles: principles, checkmates: checkmates };
  root.REPERTOIRE = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof self !== 'undefined' ? self : this);
