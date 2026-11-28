/* Notes for the Openings page, one per named opening, keyed "repertoire id|name".
   sum: one line shown on the list.  about: paragraphs.  whenNot / punish / see: bullet lists.
   punishGo: a button under "How to punish".  aka: other names, also searchable.
   Links: [[open:REP:Name|label]] a named opening, [[line:REP:Line title|label]] one line,
   [[strat:id|label]] a Strategies card, [[mate:Title|label]] a Checkmates game.
   tools/check-notes.js checks that every name has a note and every link resolves. */
(function () {
  var N = {

    /* ================= White: 1.e4 ================= */
    'e4|Open Game': {
      sum: `Black copies 1.e4 with 1...e5. Your answer is the Italian: Nf3, Bc4, c3 and d3.`,
      about: [
        `Black mirrors your first move. With pawns on e4 and e5 the diagonals open quickly for the bishops and queens, so the squares next to the kings, f7 and f2, matter from the very first moves.`,
        `Your book attacks the e5 pawn with 2.Nf3, puts the bishop on c4 aimed at f7, then builds slowly with c3 and d3: the Italian Game. The riskier 2.Qh5, the Wayward Queen Attack, is in your book too.`
      ],
      see: [
        `[[open:e4:Italian Game]]: your main line against 1...e5.`,
        `[[open:e4:Wayward Queen Attack]]: the early queen attack on f7.`,
        `[[open:be4:Open Game|1...e5 in your Black book]]: the same opening from the other side.`
      ]
    },
    'e4|Italian Game': {
      sum: `Your bishop goes to c4 and aims at f7, the square only Black's king defends.`,
      about: [
        `3.Bc4 puts the bishop on its most active square, aimed at f7. At the start only Black's king guards f7, and any capture there lands right beside the king, which is why so many quick attacks and traps strike it.`,
        `Black's two main answers are 3...Bc5 (the Giuoco Piano) and 3...Nf6 (the Two Knights Defense). Against both, your book keeps a calm setup with c3 and d3 and castles before it attacks.`
      ],
      see: [
        `[[open:e4:Italian · Giuoco Piano]] and [[open:e4:Two Knights Defense]]: Black's two main replies.`,
        `[[strat:two-attackers|Strategy: two attackers beat one defender]]: why f7 is the target, including the knight jump to g5.`,
        `[[open:be4:Italian Game|The Italian in your Black book]]: what you do when someone plays it against you.`
      ]
    },
    'e4|Italian · Giuoco Piano': {
      sum: `Black's bishop goes to c5 and aims at your f2, just as yours aims at f7.`,
      about: [
        `Both bishops now point at the weak square beside the enemy king: yours at f7, Black's at f2. Giuoco Piano is Italian for "quiet game".`,
        `Your book plays 4.c3, which prepares d4 to push Black's bishop away. After 4...Nf6 it carries on calmly with 5.d3, the Giuoco Pianissimo. If Black plays the passive 4...d6, you take the whole center at once with 5.d4.`
      ],
      see: [
        `[[open:e4:Italian · Giuoco Pianissimo]]: your setup after 4...Nf6.`,
        `[[line:e4:Greedy · 4...Nd4? attacks the knight|4...Nd4? loses the knight]]: your c3 pawn guards d4.`,
        `[[open:be4:Giuoco Piano|The Giuoco Piano in your Black book]]: you play Black's side of this same line.`
      ]
    },
    'e4|Italian · Giuoco Pianissimo': {
      sum: `The "very quiet" Italian: d3 and c3, castle, Re1, Bb3, then the knight via d2.`,
      about: [
        `Pianissimo means "very quiet". Instead of opening the center at once with d4, you protect e4 with d3, keep d4 in reserve with c3, and finish developing first.`,
        `Your book's plan: castle, Re1 to back up e4, and Bb3 so that ...Na5 or ...b5 cannot hit the bishop with gain of time. Then the b1 knight travels to d2, f1 and g3. Only then do you push d4 or attack on the kingside.`
      ],
      whenNot: [
        `When Black has just left something hanging. A slow plan is for an even position: if Black grabs your e4 pawn with ...Nxe4?, your d3 pawn takes the knight. Look at [[line:e4:Greedy · 5...Nxe4? grabs the pawn|5...Nxe4? grabs the pawn]] before carrying on with the plan.`
      ],
      see: [
        `[[open:e4:Two Knights Defense]]: after 3...Nf6 4.d3 you usually reach this same setup.`,
        `[[open:be4:Giuoco Pianissimo|The Pianissimo in your Black book]]: how you meet it as Black, including White's knight jump to g5.`
      ]
    },
    'e4|Two Knights Defense': {
      sum: `Black attacks your e4 pawn with the second knight. Your book defends it with 4.d3.`,
      about: [
        `With 3...Nf6, Black counterattacks e4 at once instead of developing the bishop. The sharp answer is 4.Ng5, where knight and bishop both hit f7, but it leads into a lot of memorized theory.`,
        `Your book avoids that with 4.d3: e4 is protected, you castle, play Re1 and c3, and reach the same kind of slow position as the Giuoco Pianissimo.`
      ],
      see: [
        `[[open:e4:Italian · Giuoco Pianissimo]]: where 4...Bc5 5.c3 leads.`,
        `[[strat:two-attackers|Strategy: two attackers beat one defender]]: the knight-and-bishop attack on f7 that 4.Ng5 would start.`,
        `[[line:e4:Greedy · Two Knights 4...Nxe4?|4...Nxe4? loses the knight]]: your d3 pawn guards e4.`
      ]
    },
    "e4|Legal's Mate": {
      sum: `A queen offer that ends in mate with three minor pieces if Black takes the queen.`,
      about: [
        `Black pins your f3 knight to your queen with ...Bg4 and keeps the pin with ...Bh5. You break it with Nxe5, offering the queen. If Black takes it with ...Bxd1, Bxf7+ and Nd5# is checkmate, given by a bishop and two knights.`,
        `In this exact position Nxe5 wins at least a pawn whatever Black does, so setting the trap costs you nothing. In other positions, check that your bishop really reaches f7 and your knight really reaches d5 before you give up the queen.`
      ],
      see: [
        `[[open:e4:Italian Game]]: the opening it comes from (3...d6 4.Nc3 Bg4).`,
        `[[line:e4:Legal's · 6...dxe5|If Black takes the knight instead]]: you still win a pawn.`
      ]
    },
    'e4|Blackburne Shilling Gambit': {
      sum: `3...Nd4 leaves e5 hanging as bait. Don't take it: trade knights.`,
      about: [
        `3...Nd4 looks like a blunder, because the e5 pawn is unprotected. It is bait: after 4.Nxe5? Qg5! Black attacks your knight and your g2 pawn at the same time, and 5.Nxf7?? Qxg2 6.Rf1 Qxe4+ 7.Be2 Nf3# is a famous mate.`
      ],
      punish: [
        `Trade knights with 4.Nxd4 exd4 and castle. You are ahead in development, and Black has moved the same knight twice.`,
        `Then play c3 to open lines in the center while Black's king is still in the middle.`
      ],
      see: [
        `[[mate:Blackburne Shilling Mate|Watch the Blackburne Shilling Mate]]: what happens if you grab the pawn.`
      ]
    },
    'e4|Philidor Defense': {
      sum: `Black defends e5 with ...d6. Solid but cramped: the f8 bishop is stuck behind it.`,
      about: [
        `2...d6 holds e5 with a pawn, but it shuts in Black's bishop on f8, so Black gets a cramped, defensive game.`,
        `Your book answers 3.d4 at once to challenge e5, develops with Nc3 and Bc4 aimed at f7, castles, and plays a4 so ...b5 cannot kick your bishop. If Black gives up the center with 3...exd4, you simply have more space.`
      ],
      punish: [
        `Watch for 3...Nd7 4.Bc4 Be7?: 5.dxe5 dxe5 6.Qd5! threatens Qxf7# and wins a piece. [[line:e4:Philidor · the Qd5 trap|See the Qd5 trap]].`
      ],
      see: [
        `[[open:e4:Philidor · Lion setup]]: Black's most common setup.`,
        `[[open:e4:Pirc Defense]]: 1...d6 followed by ...e5 reaches the Philidor too.`
      ]
    },
    'e4|Philidor · Lion setup': {
      sum: `Black holds e5 with knights on f6 and d7. You aim at f7 and take space with a4.`,
      about: [
        `In the Lion setup Black keeps the pawn on e5 and supports it with ...Nf6, ...Nbd7, ...Be7 and ...c6. It is very solid but passive.`,
        `Your book plays Bc4 toward f7, castles, Re1, and a4 so that ...b5 cannot kick your bishop. You have more space: keep the pressure on e5 and f7, and wait for Black to run out of useful moves.`
      ],
      see: [`[[open:e4:Philidor Defense]]: the opening it comes from.`]
    },
    'e4|Petrov Defense': {
      sum: `Black counterattacks e4 instead of defending e5. You take on e5 first.`,
      about: [
        `2...Nf6 ignores your attack on e5 and hits e4 instead. It is one of the most solid defenses at top level, because the position often becomes symmetrical.`,
        `Your book takes the pawn with 3.Nxe5. Black's correct order is 3...d6 first, kicking your knight back, and only then ...Nxe4. Then 5.Nc3 offers a knight trade, and you castle queenside and attack.`
      ],
      punish: [
        `The copycat 3...Nxe4?! is a known mistake: 4.Qe2! attacks the knight on the e-file, which is about to open toward Black's king. After 4...Nf6?? 5.Nc6+ you win Black's queen. [[line:e4:Petrov trap · 4...Nf6??|See the trap]].`
      ],
      see: [`[[open:e4:Petrov · Nc3 Variation]]: your main line.`]
    },
    'e4|Petrov · Nc3 Variation': {
      sum: `5.Nc3 trades off Black's strong e4 knight; then castle queenside and attack.`,
      about: [
        `After 5...Nxc3 6.dxc3 your pawns are doubled, but the d-file opens and your bishops and queen come out fast.`,
        `Your book plays Be3, Qd2 and castles queenside. With the kings on opposite sides you push your h- and g-pawns at Black's king while Black pushes ...b5 at yours. The faster attack usually wins, so don't waste moves.`
      ],
      see: [`[[open:e4:Petrov Defense]]: how the position arises.`]
    },
    'e4|Damiano Defense': {
      sum: `2...f6 defends e5 but opens Black's king. The knight sacrifice 3.Nxe5! works.`,
      about: [
        `Defending e5 with ...f6 takes away the king's best pawn shield and the knight's best square, f6. The diagonal from h5 to e8 is now open, and that is what 3.Nxe5! uses.`
      ],
      punish: [
        `Take with 3.Nxe5!. If Black takes the knight, 4.Qh5+ wins: after 4...g6 5.Qxe5+ forks the king and the rook on h8, and after 4...Ke7 5.Qxe5+ Kf7 6.Bc4+ Black's king is in the open.`,
        `If Black plays the best move, 3...Qe7, pull the knight back with 4.Nf3, block 4...Qxe4+ with 5.Be2, then castle and play Re1 and Nc3, each move gaining time on Black's queen.`
      ],
      see: [`[[line:e4:Damiano · 3...Qe7|Black's best: 3...Qe7]].`]
    },
    'e4|Wayward Queen Attack': {
      sum: `2.Qh5 hits e5 and f7 at once. Risky, but players who think one move at a time walk into mate.`,
      about: [
        `The queen comes out on move 2 to attack the e5 pawn, and after Bc4 it threatens Qxf7#, the Scholar's Mate. It is riskier than 2.Nf3, because Black can chase the queen while developing.`,
        `Your book also knows the best defense: 2...Nc6 3.Bc4 g6 4.Qf3 Nf6. Then the attack is over, and 5.Ne2 starts normal development.`
      ],
      whenNot: [
        `Against an opponent who knows the defense (...Nc6, ...g6, ...Nf6), the early queen just gives Black free developing moves. Against stronger players, play 2.Nf3.`,
        `Once Black has blocked f7 with ...g6 and ...Nf6, stop attacking with the queen alone and develop: Ne2, d3, Nbc3.`,
        `Don't send the queen deep into Black's camp to grab material while your own king is undefended: [[line:e4:Stop sign · queen in the corner, watch f2|Stop sign: queen in the corner, watch f2]].`
      ],
      punish: [
        `As Black: defend e5 with 2...Nc6, and after 3.Bc4 play 3...g6!, which blocks the queen's path to f7 and attacks it. After 4.Qf3, 4...Nf6 blocks the f-file. Then develop while chasing the queen.`
      ],
      punishGo: `open:be4:Wayward Queen Attack|Open your Black book's answer`,
      see: [
        `[[open:e4:Scholar's Mate]]: the mate it aims for.`,
        `[[strat:wayward|Strategy: punishing the Wayward Queen Attack]].`,
        `[[strat:two-attackers|Strategy: two attackers beat one defender]].`
      ]
    },
    "e4|Scholar's Mate": {
      sum: `Qxf7#: queen and bishop both hit f7, and only the king defends it.`,
      about: [
        `Your queen and your bishop on c4 both attack f7. If Black ignores the threat, for example with the natural ...Nf6, Qxf7 is checkmate: the king cannot take the queen, because the bishop protects it.`,
        `It only works against players who don't ask what your last move threatens. Against ...g6, ...Qe7 or ...Nh6 there is no mate, so carry on developing.`
      ],
      see: [
        `[[strat:protected|Strategy: the king can't take a protected piece]].`,
        `[[mate:Scholar's Mate|Watch Scholar's Mate]] on the Checkmates page, with its other move orders.`
      ]
    },
    'e4|Sicilian Defense': {
      sum: `The most popular reply to 1.e4. Black fights for d4 from the side. You skip the theory with 2.c3.`,
      about: [
        `1...c5 attacks d4 with a pawn from the side, so you cannot easily build a pawn center with d4. The main-line Sicilian (2.Nf3 and 3.d4) is the most heavily studied opening in chess.`,
        `Your book plays 2.c3, the Alapin: it prepares d4, so that when Black takes on d4 you take back with the c-pawn and keep two pawns in the center.`
      ],
      see: [
        `[[open:e4:Sicilian · Alapin Variation]]: your system.`,
        `[[mate:Against the Sicilian|A quick mate against the Sicilian]].`
      ]
    },
    'e4|Sicilian · Alapin Variation': {
      sum: `2.c3 prepares d4, so you get a full pawn center and skip the Open Sicilian's theory.`,
      about: [
        `With c3 first, d4 can be answered by ...cxd4 cxd4 and you still have pawns on d4 and e4. The price: your b1 knight cannot use c3 for a while.`,
        `Black's main answers are 2...Nf6, which hits e4 and is met by 3.e5, and 2...d5, where after 3.exd5 Qxd5 Black's queen is safe for now because Nc3 is not possible yet. Your book covers both, plus 2...e6, which turns into the Advance French.`
      ],
      whenNot: [
        `When you want a quiet game against 2...d5. After 3.exd5 Qxd5 your book often ends up with an isolated d-pawn: a pawn on d4 with no pawns beside it. It gives you space and active pieces, but you must play actively (Be3, Rc1, a knight on e5), or the pawn becomes a target.`
      ],
      see: [
        `[[open:e4:French · Advance Variation]]: where 2...e6 leads.`,
        `[[open:e4:Sicilian Defense]]: why not the main line.`
      ]
    },
    'e4|French Defense': {
      sum: `1...e6 prepares ...d5. Solid, but Black's light-squared bishop is shut in behind e6.`,
      about: [
        `After 1...e6 and 2...d5 Black has a strong center, but the bishop on c8 is blocked by its own e6 pawn and often stays passive for a long time.`,
        `Your book plays 3.e5, the Advance Variation: you grab space, and the game turns around your d4-e5 pawn chain. Black attacks its base, d4, with ...c5, ...Nc6 and ...Qb6.`
      ],
      see: [
        `[[open:e4:French · Advance Variation]]: your system.`,
        `[[open:e4:Caro-Kann Defense]]: the same ...d5 idea, with the same 3.e5 answer.`
      ]
    },
    'e4|French · Advance Variation': {
      sum: `3.e5 grabs space. Hold d4 with c3 and Nf3; Black hits it with ...c5, ...Nc6 and ...Qb6.`,
      about: [
        `The pawn on e5 cramps Black's kingside: Black's knight cannot go to f6. In return Black attacks the base of your pawn chain, d4, with ...c5, ...Nc6 and ...Qb6.`,
        `Your book holds d4 with c3 and Nf3, plays a3 and b4 to gain space on the queenside, and later attacks on the kingside with h4 or Ng5.`
      ],
      whenNot: [
        `When d4 has more attackers than defenders. Count them every move: ...c5, ...Nc6, ...Qb6 and later ...Nge7-f5 can all hit d4, and autopilot development can drop it.`
      ],
      see: [
        `[[open:e4:Caro-Kann · Advance Variation]]: the same 3.e5 idea.`,
        `[[open:e4:Sicilian · Alapin Variation]]: 1...c5 2.c3 e6 also leads here.`
      ]
    },
    'e4|Caro-Kann Defense': {
      sum: `1...c6 prepares ...d5 without shutting in the c8 bishop. You answer with 3.e5.`,
      about: [
        `Like the French, the Caro-Kann prepares ...d5, but with the c-pawn, so Black's light-squared bishop can still come out to f5 or g4 before ...e6. It is very solid.`,
        `Your book plays 3.e5 again. After 3...Bf5 you develop quietly with Nf3 and Be2 (the Short System), castle, and later hit d5 with c4.`
      ],
      see: [
        `[[open:e4:Caro-Kann · Advance Variation]]: your system.`,
        `[[open:e4:French Defense]]: the same ...d5 idea with ...e6.`,
        `[[mate:Caro-Kann smothered mate|A smothered mate in the Caro-Kann]].`
      ]
    },
    'e4|Caro-Kann · Advance Variation': {
      sum: `3.e5 takes space. Black gets the bishop out with ...Bf5 before ...e6.`,
      about: [
        `As against the French, your e5 pawn gains space and takes f6 away from Black's knight. The difference: Black's bishop gets out first with 3...Bf5, so it is not shut in.`,
        `If Black plays 3...c5 instead, take the pawn with 4.dxc5. Black has spent two moves on the c-pawn, and you are ahead in development.`
      ],
      see: [
        `[[open:e4:Caro-Kann · Short System]]: your plan after 3...Bf5.`,
        `[[open:e4:French · Advance Variation]]: the same pawn chain.`
      ]
    },
    'e4|Caro-Kann · Short System': {
      sum: `Nf3 and Be2: castle first, then c4 against d5 and Qb3 against b7.`,
      about: [
        `Named after Nigel Short, who made it popular. Instead of chasing Black's bishop with sharp pawn moves, you develop quietly, castle, and only then open the queenside.`,
        `Your book's plan: Be3 to guard d4 and press on c5, castle, then c4 to attack d5, Nc3, and Qb3 against the b7 pawn, which lost its defender when Black's bishop left c8.`
      ],
      see: [`[[open:e4:Caro-Kann · Advance Variation]]: how the position arises.`]
    },
    'e4|Scandinavian Defense': {
      sum: `1...d5 hits e4 at once. After 2.exd5 Qxd5 3.Nc3 the queen must move again.`,
      about: [
        `Black attacks e4 immediately, and after 2.exd5 the queen usually takes back on d5. That brings the queen out early, which gives you a target: 3.Nc3 attacks it and gains a move.`,
        `Your book covers 3...Qa5 (the classic square), 3...Qd6 (the modern one), 3...Qe5+?! and 2...Nf6.`
      ],
      punish: [
        `Develop a piece with an attack on Black's queen whenever you can: Nc3 first, then Bd2 with ideas of Nd5 or Nb5, or Bf4 against a queen on d6. Each one is a free move for you.`
      ],
      see: [`[[line:e4:Scandinavian · 3...Qe5+?!|3...Qe5+?!]]: a check that only helps you develop.`]
    },
    'e4|Pirc Defense': {
      sum: `Black lets you build a big center, then attacks it with ...g6, ...Bg7 and ...c5 or ...e5.`,
      about: [
        `1...d6 and 2...Nf6 invite you to take the center with d4 and Nc3. Black's plan is to put the bishop on g7 and strike at your center later.`,
        `Your book answers with the 150 Attack: Be3, Qd2, f3, and Bh6 to trade off Black's g7 bishop, the main defender of Black's king. Then h4-h5 against the castled king.`
      ],
      see: [
        `[[open:e4:Pirc · 150 Attack]]: your system.`,
        `[[open:e4:Modern Defense]]: the same setup for Black, and the same answer.`,
        `[[open:e4:Philidor Defense]]: where 2...e5 leads.`
      ]
    },
    'e4|Pirc · 150 Attack': {
      sum: `Be3, Qd2, f3, then Bh6 to trade Black's g7 bishop and attack with h4-h5.`,
      about: [
        `The name comes from the old British grading scale: club players graded around 150 liked it because it is simple and dangerous.`,
        `The plan is the same against the Pirc and the Modern. Be3 and Qd2 line up on the c1-h6 diagonal, f3 protects e4 and keeps Black's pieces off g4, and Bh6 trades the g7 bishop. If Black castles kingside, castle queenside and push your h-pawn.`
      ],
      see: [
        `[[open:e4:Pirc Defense]] and [[open:e4:Modern Defense]]: both lead here.`,
        `[[open:d4:London · vs King's Indian setup]]: a calmer way to meet the same ...g6 bishop with 1.d4.`
      ]
    },
    'e4|Modern Defense': {
      sum: `1...g6 delays ...Nf6 to keep options open. Your answer is the same 150 setup.`,
      about: [
        `Black fianchettoes the bishop first (puts it on g7, on the long diagonal) and waits to see your setup before choosing ...Nf6, ...d6, ...c6, or ...a6 and ...b5.`,
        `Your book uses the same plan as against the Pirc: d4, Nc3, Be3, Qd2, f3, then Bh6, h4-h5 and castle queenside. If Black plays ...Nf6, it simply becomes the Pirc.`
      ],
      see: [
        `[[open:e4:Pirc · 150 Attack]]: the plan.`,
        `[[open:d4:Modern Defense|The Modern against 1.d4]].`
      ]
    },
    'e4|Alekhine Defense': {
      sum: `1...Nf6 invites your pawns forward to chase the knight, planning to attack them later.`,
      about: [
        `After 2.e5 Nd5 you could chase the knight with c4 and f4 and build a huge center, but those pawns then need defending. That is exactly what Black wants.`,
        `Your book takes the calm route, the Modern Variation: 3.d4 d6 4.Nf3. You keep a strong pawn on e5 without overextending, develop, castle, and push c4 only when it is useful.`
      ],
      see: [`[[open:e4:Alekhine · Modern Variation]]: your system.`]
    },
    'e4|Alekhine · Modern Variation': {
      sum: `4.Nf3: develop calmly, keep the e5 pawn, and push c4 later to kick the knight.`,
      about: [
        `Black's main try is 4...Bg4, pinning your knight to your queen. Your book answers Be2, castles, then c4 to kick the d5 knight and h3 to question the bishop.`,
        `If Black trades pawns with 4...dxe5, take back with the knight: it stands well on e5 and eyes f7.`
      ],
      see: [`[[open:e4:Alekhine Defense]]: how the position arises.`]
    },
    'e4|Nimzowitsch Defense': {
      sum: `1...Nc6 is rare and provocative. Take the center with 2.d4, or try the 2.Qh5 trick.`,
      about: [
        `Black develops the knight in front of the c-pawn, which blocks the usual ...c5 strike. Your main answer, 2.d4 d5 3.e5, gains space as against the French and Caro-Kann.`,
        `Your book also has 2.Qh5, a trap line: after 2...Nb4 3.Bc4!? greedy players grab ...Nxc2+ and get mated on f7. It is a gamble, so it is marked as an alternative; 3.Qd1 is the safe choice.`
      ],
      see: [
        `[[mate:The greedy knight|Watch the greedy knight game]].`,
        `[[strat:mate-first|Strategy: a mate threat beats grabbing material]].`
      ]
    },
    'e4|Owen Defense': {
      sum: `1...b6 puts the bishop on b7 to hit e4. Protect e4 with Bd3 and Qe2.`,
      about: [
        `Black aims the bishop from b7 at your e4 pawn. It is playable, but it hands you the center for free.`,
        `Your book takes the center with 2.d4, protects e4 with Bd3, Nf3 and Qe2, and later plays e5 when it gains space.`
      ],
      see: [`[[open:e4:St. George Defense]]: another rare first move with the bishop going to b7.`]
    },
    'e4|St. George Defense': {
      sum: `1...a6 waits, then ...b5 and ...Bb7. Take the center and protect e4 twice.`,
      about: [
        `A waiting move that prepares ...b5 and ...Bb7 against e4. Tony Miles famously beat World Champion Anatoly Karpov with it in 1980.`,
        `Your book plays 2.d4, Bd3 and Nf3, castles and adds Qe2, so e4 is defended twice. Then a4 questions the b5 pawn.`
      ],
      see: [`[[open:e4:Owen Defense]]: the same bishop on b7, one move sooner.`]
    },

    /* ================= White: 1.d4 (London) ================= */
    "d4|Queen's Pawn Game": {
      sum: `Black copies 1.d4 with 1...d5. You play the London: Bf4 before e3.`,
      about: [
        `With pawns on d4 and d5 the center is fixed, and games are more about plans than quick tactics. Your queen already protects d4, so Black cannot easily attack it.`,
        `Your book answers 2.Bf4, the London System, and builds the same setup as always: e3, Nf3, c3, Nbd2, Bd3, castle.`
      ],
      see: [
        `[[open:d4:London System]]: your system.`,
        `[[open:bd4:Queen's Pawn Game|1.d4 d5 in your Black book]].`
      ]
    },
    'd4|London System': {
      aka: ['Accelerated London System'],
      sum: `Bf4 first, then e3, Nf3, c3, Nbd2 and Bd3: one solid setup against almost anything.`,
      about: [
        `The London is a system, not a memorized line: you put the same pieces on the same squares against almost anything Black does. The bishop comes out to f4 first, because once a pawn stands on e3 it blocks the bishop's only way out.`,
        `Your book plays Bf4 on move 2, before Nf3. That move order is called the Accelerated London System. The classical order is 1.d4 d5 2.Nf3 Nf6 3.Bf4; both reach the same setup.`,
        `The setup is very hard to break and needs little theory. The price: it is slow, so it rarely wins in a few moves, and an opponent who knows it can reach an equal game.`
      ],
      whenNot: [
        `Against 1...e5, the Englund Gambit: take the pawn with 2.dxe5 instead. Developing the bishop to f4 there later (4.Bf4?) walks into a famous trap: [[mate:Englund Gambit Mate|watch the Englund Gambit Mate]].`,
        `Against 1...c5: your book pushes past with 2.d5, the [[open:d4:Old Benoni]], instead.`,
        `When Black attacks b2 early with ...c5 and ...Qb6. With your bishop gone from c1, b2 is weak, and the usual Nf3 or c3 can drop a pawn. Deal with b2 first: [[line:d4:Stop sign · early ...Qb6 hits b2|Stop sign: early ...Qb6 hits b2]] and [[line:d4:Stop sign · ...Qb6 hits b2 and d4|Stop sign: ...Qb6 hits b2 and d4]].`,
        `When ...Nh5 goes after your bishop: don't play Bd3 on autopilot. [[line:d4:Stop sign · ...Nh5 goes after your bishop|Stop sign: ...Nh5 goes after your bishop]]. Before your knight reaches f3, your queen guards h5, so ...Nh5 there just loses the knight.`,
        `When a black pawn reaches c4, the d3 square is covered by it and your bishop cannot go there: [[line:d4:Stop sign · after ...c4, no Bd3|Stop sign: after ...c4, no Bd3]].`,
        `If Black takes on d4 with ...cxd4 (for example 4...c5 5.c3 cxd4): this does NOT stop the London. Take back with the e-pawn, exd4. Your c3 pawn still protects d4, your f4 bishop stays outside the pawns, and the e-file opens for your rook. One thing changes: no pawn guards f4 any more, so when Black offers the bishop trade with ...Bd6, trade with Bxd6 instead of retreating to g3. [[line:d4:London · 5...cxd4 6.exd4|See the line]], and the trap that follows it: [[line:d4:London · 9...e5? opens the e-file|9...e5? opens the e-file]].`,
        `When you need a quick win. The London is built to be safe, not fast; for sharp games with early traps, 1.e4 and the Italian suit better.`
      ],
      punish: [
        `The London has no losing flaw, but it has soft spots you can aim at when someone plays it against you:`,
        `b2. Once the bishop leaves c1, ...c5 and ...Qb6 hit b2 and d4 together, and London players on autopilot often drop a pawn there. These are the same stop signs your White book warns you about.`,
        `The bishop on f4, usually White's best piece. Trade it off with ...Bd6, or chase it with ...Nh5 once White's knight on f3 blocks the queen's view of h5.`,
        `Copy its best idea: get your own light-squared bishop out to f5 before ...e6, so it is not shut in. That is your Black book's London mirror.`
      ],
      punishGo: `open:bd4:London System|Open your Black book's answer to the London`,
      see: [
        `[[open:d4:London · vs King's Indian setup]]: the same London against 1...Nf6 and ...g6.`,
        `Accelerated London System: the name for this exact move order, Bf4 on move 2 before Nf3.`,
        `[[open:bd4:London System, classical move order|Classical London]]: 1.d4 d5 2.Nf3 Nf6 3.Bf4, with the knight out first. In your Black book.`,
        `[[open:bd4:Jobava London]]: 1.d4 d5 2.Nc3 Nf6 3.Bf4. The knight goes to c3 instead of d2, ready to jump to b5 and hit c7. Sharper. In your Black book.`,
        `[[line:d4:London · 2...Bf5|The London with c4]]: against Black's copycat bishop on f5, your book plays c4 and Qb3 to attack b7, which lost its defender when the bishop left c8.`,
        `[[open:d4:Dutch Defense|The London against the Dutch]]: the same setup against 1...f5.`,
        `Traps your London sets: [[line:d4:London · 3...Nh5?? drops the knight|3...Nh5??]], [[line:d4:London · 5...Qc7?? drops the queen|5...Qc7??]] and [[line:d4:London · 7...e5? pawn fork|7...e5?]].`,
        `The Colle System is not a London: it also plays d4, e3, c3 and Nd2, but leaves the bishop on c1 behind the e3 pawn. Getting that bishop out first is the whole point of the London.`
      ]
    },
    'd4|Indian Defense': {
      sum: `1...Nf6: the hypermodern way. Black controls the center with pieces first. You still play 2.Bf4.`,
      about: [
        `The Indian defenses all start with 1.d4 Nf6. The main members are the [[wiki:King's_Indian_Defence|King's Indian]], [[wiki:Nimzo-Indian_Defence|Nimzo-Indian]], [[wiki:Queen's_Indian_Defense|Queen's Indian]] and [[wiki:Grünfeld_Defence|Grünfeld]], with the [[wiki:Bogo-Indian_Defence|Bogo-Indian]], [[wiki:Old_Indian_Defense|Old Indian]] and [[wiki:Benoni_Defense|Benoni]] as close relatives.`,
        `What makes them special is a different idea about the center. Classical openings put a pawn in the middle at once (1...d5). Indian defenses are [[wiki:Hypermodernism_(chess)|hypermodern]]: Black invites White to build a big pawn center, controls it from a distance with pieces, and challenges it with pawns only later. The knight on f6 watches e4 and d5, and Black often puts a bishop on a long diagonal (...g6 and ...Bg7, or ...b6 and ...Bb7) aimed at the center.`,
        `Why players like them: flexibility, because Black does not commit pawns early and can pick a setup based on what White does; counterattacking chances, especially in the King's Indian, where Black lets White build a big center and then hits it with ...e5 or ...c5, often in sharp games; and solidity, since the Nimzo-Indian and Queen's Indian are among the most reliable defenses at top level.`,
        `The name: the earliest known use of "Indian Defence" is from 1884, after the openings the Indian player [[wiki:Moheschunder_Bannerjee|Moheschunder Bannerjee]] used against John Cochrane. Savielly Tartakower made the term popular in the early 1920s.`,
        `Your book still plays 2.Bf4. Against ...g6 you use your King's Indian setup (e3, Nf3, Be2, h3, castle); against ...e6 and ...b6, h3 and Bd3; against ...d5 it is the normal London.`
      ],
      see: [
        `[[place:Mar del Plata Variation]]: the King's Indian main line.`,
        `[[place:Catalan Opening]] and [[place:Budapest Gambit]]: two more 1.d4 Nf6 openings named after places.`,
        `[[open:d4:London · vs King's Indian setup]]: against ...g6.`,
        `[[line:d4:Stop sign · ...Qb6 hits b2 and d4|Stop sign: 2...c5 and ...Qb6]].`,
        `[[line:d4:...e5 gambit · count the attackers|The ...e5 gambit: count the attackers]].`
      ]
    },
    "d4|London · vs King's Indian setup": {
      sum: `Against ...g6 and ...Bg7: e3, Nf3, Be2, h3 and castle. h3 keeps the bishop safe.`,
      about: [
        `Black puts the bishop on g7, castles, and plans ...d6 and then ...e5 or ...c5. You keep the London bishop but play more modestly: Be2 instead of Bd3, and h3, so the bishop can drop back to h2 if ...Nh5 or ...e5 attacks it.`,
        `After castling: Nbd2, a4 to gain space, and meet ...e5 by taking on e5 or by retreating Bh2.`
      ],
      see: [
        `[[open:d4:Modern Defense]]: 1...g6 reaches this setup too, and so does 1...d6.`,
        `[[open:d4:Dutch · Leningrad setup]]: the same fianchetto with ...f5.`,
        `[[line:d4:King's Indian · 3...Ng4?? drops the knight|3...Ng4??]]: after e3 your queen covers g4.`
      ]
    },
    'd4|Horwitz Defense': {
      sum: `1...e6 stays flexible: ...d5, ...f5 or ...b6 next. Your London setup usually transposes.`,
      about: [
        `Black keeps every option: ...d5 gives a normal London, ...f5 a Dutch, ...b6 a Queen's Indian style. Your book simply plays 2.Bf4 and adapts.`,
        `One early trick to know: 2...Qf6 attacks your bishop and prepares ...e5 to hit it again. Protect the bishop with 3.e3; then ...e5? just loses a pawn, and ...g5? allows Be5!, winning the rook on h8.`
      ],
      see: [
        `[[line:d4:Stop sign · 2...Qf6 eyes the bishop|Stop sign: 2...Qf6 eyes the bishop]].`,
        `[[open:d4:London System]]: where 2...d5 leads.`
      ]
    },
    'd4|Dutch Defense': {
      sum: `1...f5 grabs e4 with a pawn, at some cost to Black's king. The London setup works here too.`,
      about: [
        `The f-pawn controls e4 and prepares a kingside attack, but it loosens the squares around Black's king, especially the diagonal from e8 to h5.`,
        `Your book plays the usual Bf4, e3 and Nf3, then Bd3 aimed at f5 and h7, h3 against ...Nh5, castle, and later c4 and e4 to open lines toward Black's king.`
      ],
      see: [
        `[[open:d4:Dutch · Leningrad setup]]: the Dutch with ...g6.`,
        `[[line:d4:Dutch · 3...Nh5?? drops the knight|3...Nh5??]]: after e3 your queen sees h5, with check.`
      ]
    },
    'd4|Dutch · Leningrad setup': {
      sum: `The Dutch with ...g6 and ...Bg7. Play as against the King's Indian: Be2, h3, then c4.`,
      about: [
        `Black combines ...f5 with a King's Indian-style fianchetto. It is aggressive: Black often prepares ...e5 later.`,
        `Your book plays e3, Nf3, Be2, castles, and h3 to give the bishop a retreat on h2, then c4, Nc3 and Qb3, and e4 when it works.`
      ],
      see: [
        `[[open:d4:Dutch Defense]]: the opening it comes from.`,
        `[[open:d4:London · vs King's Indian setup]]: the same plan without ...f5.`
      ]
    },
    'd4|Old Benoni': {
      sum: `1...c5 hits d4 at once. Push past with 2.d5, then e4 and Nc3. No London here.`,
      about: [
        `Black attacks d4 straight away. Your book takes space with 2.d5: the pawn cramps Black's knights, which can no longer use c6 or e6.`,
        `After 2...e5 the center locks. You play e4, Nc3, Nf3, Bd3 and castle, then aim for f4, or Nd2-c4 with a4. This is the one main reply where you don't play the London.`
      ],
      see: [`[[open:d4:London System]]: what you play against everything else.`]
    },
    'd4|Modern Defense': {
      sum: `1...g6 fianchettoes and waits. It usually reaches your King's Indian setup.`,
      about: [
        `Black puts the bishop on g7 before deciding on the rest. Your book plays 2.Bf4, e3 and Nf3, and after ...d6 and ...Nf6 it is the same position as your setup against the King's Indian.`
      ],
      see: [
        `[[open:d4:London · vs King's Indian setup]]: where it leads.`,
        `[[open:e4:Modern Defense|The Modern against 1.e4]].`
      ]
    },
    'd4|Englund Gambit': {
      sum: `1...e5?! gives a pawn for traps. Take it, develop, and don't play Bf4 early.`,
      about: [
        `Black offers the e5 pawn to open lines quickly. It is unsound, but full of traps for players who develop on autopilot.`,
        `Your book takes with 2.dxe5, defends the pawn with 3.Nf3, and after 3...Qe7 plays 4.Nc3. Black wins the pawn back with ...Nxe5, and you take the center with e4 and lead in development.`
      ],
      punish: [
        `Take the pawn, develop with Nf3 and Nc3, and play e4. Avoid 4.Bf4?: after 4...Qb4+ 5.Bd2 Qxb2 6.Bc3?? Bb4! the game ends in mate on c1.`,
        `If Black gives the pawn back with 2...d6 3.exd6 Bxd6, Black has nothing to show for it: develop and castle.`
      ],
      see: [`[[mate:Englund Gambit Mate|Watch the Englund Gambit Mate]]: the trap to avoid.`]
    },

    /* ================= Black: vs 1.e4 ================= */
    'be4|Open Game': {
      sum: `Your answer to 1.e4: 1...e5, then ...Nc6, ...Bc5, ...Nf6 and castle.`,
      about: [
        `1...e5 claims the center and opens lines for your queen and dark-squared bishop. Your setup is the same against almost everything: knights to c6 and f6, bishop to c5 aiming at f2, castle.`,
        `The danger is early attacks on f7. Against an early queen on h5 or f3, block its path to f7 with ...g6 or ...Nf6 before anything else.`
      ],
      see: [
        `[[open:be4:Wayward Queen Attack]]: the early queen attack.`,
        `[[open:e4:Open Game|1...e5 from White's side]].`,
        `[[strat:two-attackers|Strategy: two attackers beat one defender]].`
      ]
    },
    'be4|Italian Game': {
      sum: `White's bishop aims at f7. You answer with ...Bc5, aiming at f2.`,
      about: [
        `White's bishop on c4 targets f7, the square only your king defends. Your book replies 3...Bc5: your bishop aims at White's f2 the same way.`,
        `If White's knight jumps to g5, first check whether you can simply take it: after 3...Bc5, 4.Ng5?? loses the knight to ...Qxg5. Otherwise castle, so your rook defends f7 too.`
      ],
      see: [
        `[[open:be4:Giuoco Piano]]: your main line.`,
        `[[line:be4:Italian · 4.Ng5?? Qxg5|4.Ng5?? Qxg5]]: the free knight.`,
        `[[strat:two-attackers|Strategy: two attackers beat one defender]].`
      ]
    },
    'be4|Giuoco Piano': {
      sum: `Your bishop on c5 aims at f2. Plan: ...Nf6, ...d6, castle, then ...a6 and ...Ba7.`,
      about: [
        `Both bishops aim at the weak square next to the enemy king. Your plan is quiet: ...Nf6, ...d6, castle, then ...a6 and ...Ba7 so that White's b4 or d4 cannot kick the bishop with gain of time, then ...h6 and ...Re8.`,
        `When White pushes c3 and d4 to drive your bishop back, keep it on the diagonal toward f2, on b6 or a7.`
      ],
      see: [
        `[[open:be4:Giuoco Pianissimo]]: White's quiet d3 version.`,
        `[[open:be4:Evans Gambit]]: White's sharp b4 version.`,
        `[[open:e4:Italian · Giuoco Piano|The same line from White's side]].`
      ]
    },
    'be4|Giuoco Pianissimo': {
      sum: `White's quiet d3 and c3. Same plan for you: ...Nf6, ...d6, castle.`,
      about: [
        `White protects e4 with d3 and prepares d4 slowly. You mirror it: ...Nf6, ...d6, castle, then ...a6, ...Ba7 and ...h6.`,
        `Watch for 5.Ng5: knight and bishop both hit f7. Castle, so your rook defends f7 too, then kick the knight with ...h6. If White takes on f7 with the knight anyway, you get two pieces for a rook and a pawn.`
      ],
      see: [
        `[[strat:two-attackers|Strategy: two attackers beat one defender]]: this exact position is on its third board.`,
        `[[open:e4:Italian · Giuoco Pianissimo|The Pianissimo from White's side]].`
      ]
    },
    'be4|Evans Gambit': {
      sum: `White gives the b4 pawn to gain time for c3 and d4. Take it, then don't get greedy.`,
      about: [
        `4.b4 offers a pawn: if your bishop takes it, White gains time with c3 and d4 for a big center and open lines. It was a favorite attacking weapon in the 1800s and is still dangerous.`,
        `Your book takes with 4...Bxb4, keeps the bishop on the diagonal with 5...Ba5, and takes on d4.`
      ],
      punish: [
        `A gambit only pays off if the attack comes. Develop and castle quickly, and give a pawn back if that gets your king safe, rather than grabbing more.`
      ],
      see: [`[[open:be4:Giuoco Piano]]: the position White gambits from.`]
    },
    'be4|Ruy Lopez': {
      sum: `The Spanish: White's bishop presses the knight that defends e5. Ask it at once with ...a6.`,
      about: [
        `3.Bb5 attacks your c6 knight, the piece that defends e5. It is the most respected opening after 1...e5, with centuries of theory.`,
        `Your book keeps it simple: 3...a6 asks the bishop to decide, then ...Nf6, ...b5 to drive it to b3, and ...Bc5, your favorite square, aimed at f2.`
      ],
      see: [`[[open:be4:Ruy Lopez, Exchange Variation]]: when White takes your knight.`]
    },
    'be4|Ruy Lopez, Exchange Variation': {
      sum: `White takes your c6 knight. Take back toward the center with ...dxc6 and develop fast.`,
      about: [
        `After 4.Bxc6 dxc6 you have the two bishops and open lines for your queen and light-squared bishop. In return your queenside pawns are doubled, which matters mostly in endgames.`,
        `Your book plays ...Bg4 to pin the f3 knight, trades it after h3, then develops with ...Nf6, ...Bd6 or ...Bc5, and castles.`
      ],
      see: [`[[open:be4:Ruy Lopez]]: how the position arises.`]
    },
    'be4|Scotch Game': {
      sum: `White opens the center with 3.d4. Take, then hit the knight with ...Bc5.`,
      about: [
        `3.d4 opens the center before anyone has castled. You take with 3...exd4, and after 4.Nxd4 your bishop attacks the knight from c5.`,
        `If White trades on c6, 5...Qf6! threatens ...Qxf2 checkmate, because your queen and bishop both hit f2. After 6.Qd2 you take back on c6 and develop.`
      ],
      see: [
        `[[open:be4:Scotch Gambit]] and [[open:be4:Göring Gambit]]: White's gambit tries.`,
        `[[strat:two-attackers|Strategy: two attackers beat one defender]]: the same idea, aimed at f2.`
      ]
    },
    'be4|Scotch Gambit': {
      sum: `3.d4 exd4 4.Bc4: White develops instead of taking back. ...Bc5 keeps the d4 pawn.`,
      about: [
        `White leaves the d4 pawn for now and develops the bishop toward f7. Your book plays 4...Bc5, which protects the pawn on d4 and reaches the same kind of position as the Italian.`
      ],
      see: [
        `[[open:be4:Scotch Game]]: the opening it comes from.`,
        `[[open:be4:Italian Game]]: the position it resembles.`
      ]
    },
    'be4|Göring Gambit': {
      sum: `4.c3 offers a second pawn. Don't grab it: strike back with ...d5.`,
      about: [
        `After 3.d4 exd4 4.c3 White offers another pawn for quick development. Taking it with ...dxc3 gives White a big lead in development and open lines.`,
        `Your book plays 4...d5!, striking in the center instead: after 5.exd5 Qxd5 6.cxd4 Bb4+ you develop with check, material is level, and you castle next.`
      ],
      punish: [
        `Decline the second pawn with ...d5 and develop with gain of time: ...Qxd5, ...Bb4+, ...Nf6, castle.`
      ],
      see: [
        `[[open:be4:Danish Gambit]]: the same idea, and the same answer.`,
        `[[open:be4:Scotch Game]]: the opening it comes from.`
      ]
    },
    'be4|Four Knights Game': {
      sum: `Both sides bring out their knights. After 4.Bc4 Bc5 it is the Italian.`,
      about: [
        `3.Nc3 and 3...Nf6 bring out all four knights. It is solid and symmetrical.`,
        `When White puts the bishop on c4, your book plays the usual ...Bc5 and reaches an Italian Game position.`
      ],
      see: [`[[open:be4:Italian Game]]: where it leads.`]
    },
    'be4|Ponziani Opening': {
      sum: `3.c3 prepares d4. Hit e4 at once with ...Nf6.`,
      about: [
        `White plays c3 to support d4, but it takes the c3 square from White's own knight and leaves e4 loose.`,
        `Your book counterattacks with 3...Nf6, and after 4.d4 takes the pawn with 4...Nxe4. If 5.d5, retreat the knight with ...Ne7; if 5.dxe5, develop with ...Bc5.`
      ],
      see: [`[[open:be4:Open Game]]: your usual setup.`]
    },
    'be4|Wayward Queen Attack': {
      sum: `The early 2.Qh5. Defend e5 with ...Nc6, block with ...g6 and ...Nf6, then chase the queen.`,
      about: [
        `The queen attacks e5 and, once the bishop reaches c4, threatens Qxf7#. Many players under 1000 play it.`,
        `Your answer: 2...Nc6 defends e5. After 3.Bc4, 3...g6! blocks the queen and attacks it. After 4.Qf3, 4...Nf6 blocks the f-file. Then develop while kicking the queen: ...d6 and ...Bg4.`
      ],
      punish: [
        `Never play ...Nf6 while White's queen on h5 and bishop on c4 both aim at f7: 3...Nf6?? 4.Qxf7#.`,
        `Not 2...g6?? at once: 3.Qxe5+ forks your king and the rook on h8.`,
        `Once the queen has been chased away, if it goes pawn-grabbing, aim your queen and dark-squared bishop at f2.`
      ],
      see: [
        `[[strat:wayward|Strategy: punishing the Wayward Queen Attack]].`,
        `[[mate:The greedy queen|Watch the greedy queen game]]: greed punished on f2.`,
        `[[open:e4:Wayward Queen Attack|Playing it yourself as White]].`
      ]
    },
    "be4|Bishop's Opening": {
      sum: `2.Bc4 aims at f7 at once. Develop normally: ...Nc6, ...Nf6 and ...Bc5.`,
      about: [
        `White's bishop goes to c4 before the knight comes out. It often turns into an Italian Game.`,
        `If White adds the queen with 3.Qf3, block the f-file with 3...Nf6. Not 3...Nd4??, which allows Qxf7#.`
      ],
      see: [
        `[[open:be4:Napoleon Attack]]: the queen first.`,
        `[[open:be4:Italian Game]].`
      ]
    },
    'be4|Napoleon Attack': {
      sum: `2.Qf3 aims the queen at f7. Block the f-file with ...Nf6 before the bishop arrives.`,
      about: [
        `An early queen move with the same idea as the Wayward Queen: Bc4 next, then Qxf7#. Your book plays 2...Nf6 straight away, blocking the queen's path to f7, then ...Nc6. It becomes the Bishop's Opening line.`
      ],
      see: [
        `[[open:be4:Bishop's Opening]]: where it leads.`,
        `[[open:be4:Wayward Queen Attack]]: the same idea from h5.`
      ]
    },
    'be4|Vienna Game': {
      sum: `2.Nc3 prepares f4. Answer f4 with ...d5, striking the center.`,
      about: [
        `White develops the knight first and often follows with f4, a King's Gambit idea with the knight already out.`,
        `Your book plays 2...Nf6, and against 3.f4 strikes back with 3...d5!: after 4.fxe5 Nxe4 your knight stands strongly on e4. Then ...Be7 and castle.`
      ],
      see: [`[[open:be4:King's Gambit]]: f4 straight away.`]
    },
    "be4|King's Gambit": {
      sum: `2.f4 offers a pawn to open the f-file. Decline it with ...Bc5.`,
      about: [
        `White offers the f-pawn to pull your e5 pawn away and open the f-file toward your king. Taking it leads to sharp, theory-heavy positions.`,
        `Your book declines with 2...Bc5: the bishop aims at g1, so White cannot castle easily. And 3.fxe5?? loses a rook to 3...Qh4+.`
      ],
      see: [
        `[[open:be4:King's Gambit Declined]]: your line.`,
        `[[open:be4:Vienna Game]]: f4 after Nc3.`
      ]
    },
    "be4|King's Gambit Declined": {
      sum: `2...Bc5 aims at g1 and keeps White's king from castling.`,
      about: [
        `Your bishop on c5 controls g1, so White cannot castle kingside until it is dealt with.`,
        `Your book continues ...d6 to support e5 and ...Nf6, and after c3 and d4 takes on d4, checks on b4, and trades bishops before castling.`
      ],
      see: [`[[open:be4:King's Gambit]]: the gambit itself.`]
    },
    'be4|Center Game': {
      sum: `2.d4 exd4 3.Qxd4: White's queen comes out early. Develop with gain of time.`,
      about: [
        `White takes back with the queen, which lets you develop with an attack on it: 3...Nc6 forces it to move again.`,
        `Your book plays ...Nf6, ...Bb4 to pin the c3 knight, and castles, then ...Re8 against e4.`
      ],
      punish: [
        `Every developing move that attacks the queen is a free move. After castling, a rook on e8 presses on White's e4 pawn and the uncastled king behind it.`
      ],
      see: [`[[open:be4:Danish Gambit]]: 2.d4 exd4 3.c3 instead.`]
    },
    'be4|Danish Gambit': {
      sum: `3.c3 offers pawns for fast development. Give one back with ...d5.`,
      about: [
        `After 2.d4 exd4 3.c3 White is ready to give two pawns for two bishops aimed at your king. Taking everything is risky without exact knowledge.`,
        `Your book plays 3...d5: after 4.exd5 Qxd5 5.cxd4 Nc6 your pieces come out with gain of time and material is level. It is the same position as the Göring Gambit line.`
      ],
      see: [
        `[[open:be4:Göring Gambit]]: the same position by another road.`,
        `[[open:be4:Center Game]].`
      ]
    },
    'be4|Bongcloud Attack': {
      sum: `2.Ke2: a joke move that blocks White's own bishop and queen. Develop and open lines.`,
      about: [
        `The king steps forward on move 2, giving up castling and blocking White's f1 bishop and queen. It is played as a joke, sometimes even by top players in fast games.`,
        `Your book develops with ...Nf6 and ...Nc6, then plans ...d5 to open lines toward White's king.`
      ],
      punish: [
        `Open the center: ...d5 and ...Bc5 aim straight at the uncastled king. Don't hunt it with your queen alone; bring out your pieces first.`
      ]
    },

    /* ================= Black: vs 1.d4 ================= */
    "bd4|Queen's Pawn Game": {
      sum: `Your answer to 1.d4: 1...d5, then the London mirror with ...Bf5 and ...e6.`,
      about: [
        `1...d5 claims the center and stops e4. Your plan against almost anything is the London mirror: the light-squared bishop out to f5 before ...e6, then ...e6, ...Nf6, ...c6, ...Nbd7 and castle.`,
        `Against 2.c4, the Queen's Gambit, you support d5 with ...c6 (the Slav) and still bring the bishop to f5.`
      ],
      see: [
        `[[open:bd4:London System]] and [[open:bd4:Slav Defense]]: the two main lines.`,
        `[[open:d4:Queen's Pawn Game|1.d4 d5 from White's side]].`
      ]
    },
    'bd4|London System': {
      aka: ['Accelerated London System'],
      sum: `White's Bf4. Mirror it with ...Bf5, then ...e6, ...Nf6, ...c6 and ...Nbd7.`,
      about: [
        `White plays the London: Bf4, e3, Nf3, c3, Nbd2, Bd3. Your book copies its best idea: 2...Bf5 gets your bishop out before ...e6 shuts it in.`,
        `When White offers a bishop trade with Bd3, take with ...Bxd3, then cover b5 with ...c6, so a queen check on b5 cannot win your b7 pawn.`
      ],
      punish: [
        `The London has no losing flaw, so the aim is a comfortable game rather than a quick win. Its soft spots:`,
        `b2. Once White's bishop leaves c1, b2 has one defender fewer. ...c5 and ...Qb6 hit b2 and d4 together, and London players on autopilot often drop a pawn there.`,
        `The bishop on f4, usually White's best piece. Trade it with ...Bd6 when that is safe, as your book does after 5.Nbd2 or 5.c3. In the main line wait: there, after Bxd6 Qxd6, White plays e4 with gain of time.`,
        `...Nh5 to chase the bishop works only once White's knight is on f3. Before that, White's queen guards h5 and the knight just falls.`
      ],
      see: [
        `[[open:d4:London System|Playing the London yourself]]: your White book, with its stop signs.`,
        `[[open:bd4:London System, classical move order|Classical London]]: 2.Nf3 Nf6 3.Bf4.`,
        `[[open:bd4:Jobava London]]: 2.Nc3 Nf6 3.Bf4.`,
        `Accelerated London System: White's Bf4 on move 2, as here.`,
        `[[line:bd4:Stop sign · after Qxd3, cover b5|Stop sign: after Qxd3, cover b5]].`
      ]
    },
    'bd4|London System, classical move order': {
      sum: `1.d4 d5 2.Nf3 Nf6 3.Bf4: the London with the knight first. Same answer: ...Bf5 and ...e6.`,
      about: [
        `The same setup as the Accelerated London, with the knight out before the bishop. After 3...Bf5 4.e3 e6 you reach your London mirror main line.`
      ],
      see: [
        `[[open:bd4:London System]]: the main line it reaches.`,
        `[[open:bd4:Jobava London]]: the knight on c3 instead.`,
        `[[open:d4:London System|The London from White's side]].`
      ]
    },
    'bd4|Jobava London': {
      aka: ['Rapport-Jobava System'],
      sum: `1.d4 d5 2.Nc3 Nf6 3.Bf4: the London with the knight on c3. Watch c7.`,
      about: [
        `Named after Baadur Jobava, who made it popular. The knight on c3 blocks White's c-pawn, but it can jump to b5, where it hits c7 together with the f4 bishop.`,
        `Your book plays 3...Bf5 and 4...e6, and answers 5.Nb5 with 5...Na6, which defends c7.`
      ],
      see: [
        `[[open:bd4:London System]]: the usual London.`,
        `[[open:d4:London System|The London from White's side]].`
      ]
    },
    "bd4|Queen's Gambit": {
      sum: `2.c4 offers the c-pawn to pull your d5 pawn away. Support d5 with ...c6: the Slav.`,
      about: [
        `It is not a real gambit: if you take on c4, White usually wins the pawn back. The point is to lure your d5 pawn away from the center.`,
        `Your book keeps d5 with 2...c6, the Slav Defense, which leaves your light-squared bishop free to come out to f5, the same idea as against the London.`
      ],
      see: [`[[open:bd4:Slav Defense]]: your answer.`]
    },
    'bd4|Slav Defense': {
      sum: `...c6 holds d5 and keeps the c8 bishop free. Then ...Nf6, ...Bf5 and ...e6.`,
      about: [
        `Compared with ...e6, ...c6 does not block your light-squared bishop. Your book brings it to f5 before ...e6, as in the London mirror.`,
        `Watch b7 once the bishop has left c8: if White's queen comes to b3, defend b7, for example with ...Qc7 as in your book.`
      ],
      see: [
        `[[open:bd4:Queen's Gambit]]: how it arises.`,
        `[[open:bd4:London System]]: the same bishop idea.`
      ]
    },
    'bd4|Blackmar-Diemer Gambit': {
      sum: `2.e4 offers a pawn for fast development. Take it and hold it with ...Nf6 and ...Bf5.`,
      about: [
        `White gives the e-pawn, usually followed by Nc3 and f3 to open the f-file. It is sharp and popular at club level.`,
        `Your book takes with 2...dxe4, develops with ...Nf6, and after f3 defends e4 again with ...Bf5.`
      ],
      see: [`[[open:bd4:Queen's Pawn Game]]: your usual setup.`]
    },

    /* ================= Black: vs other first moves ================= */
    'box|English Opening': {
      sum: `1.c4 controls d5 from the side. Take the center with 1...e5.`,
      about: [
        `White starts with the c-pawn and usually follows with Nc3, g3 and Bg2. Your book answers 1...e5, then ...Nf6, ...Nc6, and ...Bb4 or ...Bc5.`,
        `With 1...e5 you get a Sicilian with the colors reversed: you are playing White's side of a Sicilian, one move behind.`
      ],
      see: [`[[open:e4:Sicilian Defense|The Sicilian]]: the same structure with colors reversed.`]
    },
    'box|Zukertort Opening': {
      sum: `1.Nf3 keeps White's options open. Answer 1...d5 and use your London mirror setup.`,
      about: [
        `White develops a knight and waits: it can still become a 1.d4 opening, an English with c4, or a Réti with g3 and Bg2.`,
        `Your book plays 1...d5, then ...Nf6, ...Bf5, ...e6 and ...c6, the same setup as against the London.`
      ],
      see: [
        `[[open:box:Tennison Gambit]]: the trap after 1...d5 2.e4.`,
        `[[open:bd4:London System]]: the setup you copy.`
      ]
    },
    'box|Tennison Gambit': {
      sum: `1.Nf3 d5 2.e4 offers a pawn. Take it, but never play ...h6 after Bxd3.`,
      about: [
        `White gives the e-pawn and attacks it with Ng5. Your book takes with 2...dxe4, defends with ...Nf6, takes again on d3, then plays ...e5.`,
        `The trap: after 5.Bxd3, 5...h6?? allows 6.Nxf7! Kxf7 7.Bg6+, which uncovers White's queen on d1 against yours on d8, and your queen is lost.`
      ],
      see: [`[[line:box:Stop sign · Tennison: no ...h6|Stop sign: Tennison, no ...h6]].`]
    },
    'box|Bird Opening': {
      sum: `1.f4 grabs e5 from the side. Take the center with 1...d5 and fianchetto.`,
      about: [
        `The Bird is a Dutch Defense with the colors reversed: f4 controls e5 but loosens White's king.`,
        `Your book plays 1...d5 and ...Nf6, then ...g6, ...Bg7, castle and ...c5.`
      ],
      see: [`[[open:d4:Dutch Defense|The Dutch]]: the same pawn move for Black.`]
    },
    'box|Nimzo-Larsen Attack': {
      sum: `1.b3 and Bb2 aim at e5. Take it with 1...e5 and defend it with ...Nc6.`,
      about: [
        `White puts the queen's bishop on b2 to pressure e5 along the long diagonal. Your book occupies e5 anyway: 1...e5 2.Bb2 Nc6, then ...Nf6, ...d5 and ...Bd6.`
      ],
      see: [`[[open:box:Polish Opening]]: the bishop on b2 after b4.`]
    },
    'box|Polish Opening': {
      sum: `1.b4 pushes a pawn your bishop can attack. 1...e5 and ...Bxb4 take it.`,
      about: [
        `Also called the Sokolsky. Your book plays 1...e5, attacking b4 with your f8 bishop, and after 2.Bb2 takes it with 2...Bxb4. White wins back e5 with 3.Bxe5; then you develop with ...Nf6, castle, and gain time against the bishop with ...d5 and ...Nc6.`
      ],
      see: [`[[open:box:Nimzo-Larsen Attack]]: the bishop on b2 after b3.`]
    },
    'box|Grob Opening': {
      sum: `1.g4 weakens White's kingside. Take the center with 1...d5, then the pawn with ...Bxg4.`,
      about: [
        `The g-pawn rush prepares Bg2 against b7, but it weakens White's king for the rest of the game. Your book plays 1...d5, and after 2.Bg2 takes the pawn with 2...Bxg4, then protects b7 with ...c6.`
      ]
    }
  };

  /* Wikipedia article for each note (titles checked against Wikipedia on 2026-11-26; redirects
     replaced by their targets, e.g. the Wayward Queen Attack's article is "Danvers Opening") */
  var WIKI = {
    'e4|Open Game': 'Open_Game', 'e4|Italian Game': 'Italian_Game', 'e4|Italian · Giuoco Piano': 'Giuoco_Piano',
    'e4|Italian · Giuoco Pianissimo': 'Giuoco_Piano', 'e4|Two Knights Defense': 'Two_Knights_Defense', "e4|Legal's Mate": 'Legal_Trap',
    'e4|Blackburne Shilling Gambit': 'Blackburne_Shilling_Gambit', 'e4|Philidor Defense': 'Philidor_Defence', 'e4|Philidor · Lion setup': 'Philidor_Defence',
    'e4|Petrov Defense': "Petrov's_Defence", 'e4|Petrov · Nc3 Variation': "Petrov's_Defence", 'e4|Damiano Defense': 'Damiano_Defence',
    'e4|Wayward Queen Attack': 'Danvers_Opening', "e4|Scholar's Mate": "Scholar's_mate", 'e4|Sicilian Defense': 'Sicilian_Defence',
    'e4|Sicilian · Alapin Variation': 'Sicilian_Defence,_Alapin_Variation', 'e4|French Defense': 'French_Defence', 'e4|French · Advance Variation': 'French_Defence',
    'e4|Caro-Kann Defense': 'Caro–Kann_Defence', 'e4|Caro-Kann · Advance Variation': 'Caro–Kann_Defence', 'e4|Caro-Kann · Short System': 'Caro–Kann_Defence',
    'e4|Scandinavian Defense': 'Scandinavian_Defense', 'e4|Pirc Defense': 'Pirc_Defence', 'e4|Pirc · 150 Attack': 'Pirc_Defence',
    'e4|Modern Defense': 'Modern_Defense', 'e4|Alekhine Defense': "Alekhine's_Defence", 'e4|Alekhine · Modern Variation': "Alekhine's_Defence",
    'e4|Nimzowitsch Defense': 'Nimzowitsch_Defence', 'e4|Owen Defense': "Owen's_Defence", 'e4|St. George Defense': 'St._George_Defence',
    "d4|Queen's Pawn Game": "Queen's_Pawn_Game", 'd4|London System': 'London_System', 'd4|Indian Defense': 'Indian_Defence',
    "d4|London · vs King's Indian setup": "King's_Indian_Defence", 'd4|Horwitz Defense': 'Franco-Indian_Defence', 'd4|Dutch Defense': 'Dutch_Defence',
    'd4|Dutch · Leningrad setup': 'Dutch_Defence', 'd4|Old Benoni': 'Benoni_Defense', 'd4|Modern Defense': 'Modern_Defense', 'd4|Englund Gambit': 'Englund_Gambit',
    'be4|Open Game': 'Open_Game', 'be4|Italian Game': 'Italian_Game', 'be4|Giuoco Piano': 'Giuoco_Piano', 'be4|Giuoco Pianissimo': 'Giuoco_Piano',
    'be4|Evans Gambit': 'Evans_Gambit', 'be4|Ruy Lopez': 'Ruy_Lopez', 'be4|Ruy Lopez, Exchange Variation': 'Ruy_Lopez,_Exchange_Variation',
    'be4|Scotch Game': 'Scotch_Game', 'be4|Scotch Gambit': 'Scotch_Game', 'be4|Göring Gambit': 'Scotch_Game', 'be4|Four Knights Game': 'Four_Knights_Game',
    'be4|Ponziani Opening': 'Ponziani_Opening', 'be4|Wayward Queen Attack': 'Danvers_Opening', "be4|Bishop's Opening": "Bishop's_Opening",
    'be4|Napoleon Attack': 'Napoleon_Opening', 'be4|Vienna Game': 'Vienna_Game', "be4|King's Gambit": "King's_Gambit", "be4|King's Gambit Declined": "King's_Gambit",
    'be4|Center Game': 'Center_Game', 'be4|Danish Gambit': 'Danish_Gambit', 'be4|Bongcloud Attack': 'Bongcloud_Attack',
    "bd4|Queen's Pawn Game": "Queen's_Pawn_Game", 'bd4|London System': 'London_System', 'bd4|London System, classical move order': 'London_System',
    'bd4|Jobava London': 'London_System', "bd4|Queen's Gambit": "Queen's_Gambit", 'bd4|Slav Defense': 'Slav_Defense', 'bd4|Blackmar-Diemer Gambit': 'Blackmar–Diemer_Gambit',
    'box|English Opening': 'English_Opening', 'box|Zukertort Opening': 'Zukertort_Opening', 'box|Tennison Gambit': 'Tennison_Gambit',
    'box|Bird Opening': "Bird's_Opening", 'box|Nimzo-Larsen Attack': 'Nimzowitsch–Larsen_Attack', 'box|Polish Opening': 'Sokolsky_Opening', 'box|Grob Opening': "Grob's_Attack"
  };
  Object.keys(WIKI).forEach(function (k) { if (N[k]) N[k].wiki = WIKI[k]; });

  if (typeof window !== 'undefined') window.OPENING_NOTES = N;
  if (typeof module !== 'undefined' && module.exports) module.exports = N;
})();
