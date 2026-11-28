/* Openings named after places, for the Openings page, most famous first.
   Source list: refs/openings-named-after-places.tsv (Wikipedia, 261 rows); added in batches.
   History sentences are checked against the Wikipedia article text saved in refs/wiki-articles/.
   Fields: name, place, moves (SAN), wiki (article title), book (a [[link]] target into your books,
   optional), sum (one line for the list), about (paragraphs), see (bullets with [[links]]).
   tools/check-notes.js checks the moves, the links and the wiki titles. */
(function () {
  var P = [
    /* ---------------- batch 1 ---------------- */
    {
      name: 'Sicilian Defense', place: 'Sicily', moves: '1.e4 c5', wiki: 'Sicilian_Defence', book: 'open:e4:Sicilian Defense',
      sum: `1...c5: the most popular answer to 1.e4. Black fights for d4 from the side and plays for a win.`,
      about: [
        `Black answers 1.e4 with the c-pawn, so the position is unbalanced from move one: White usually gets more space and chances on the kingside, Black counterplay on the queenside and down the half-open c-file.`,
        `It is the most studied opening in chess, with famous branches such as the Najdorf, the Dragon and the Scheveningen. Giulio Polerio analysed it in a manuscript of 1594, though he did not call it the Sicilian.`
      ],
      see: [`[[place:Scheveningen Variation]], [[place:Yugoslav Attack]] and [[place:English Attack]]: famous Sicilian lines named after places.`]
    },
    {
      name: 'French Defense', place: 'France', moves: '1.e4 e6', wiki: 'French_Defence', book: 'open:e4:French Defense',
      sum: `1...e6 and 2...d5: a solid wall in the center, at the cost of a shut-in light-squared bishop.`,
      about: [
        `Black prepares ...d5 with the e-pawn. The center becomes a fixed pawn chain, and Black attacks its base with ...c5 and sometimes ...f6. The usual worry is the bishop on c8, stuck behind the e6 pawn.`,
        `It is named after a correspondence match between London and Paris in 1834, in which Paris played it.`
      ]
    },
    {
      name: 'Spanish Game (Ruy Lopez)', place: 'Spain', moves: '1.e4 e5 2.Nf3 Nc6 3.Bb5', wiki: 'Ruy_Lopez', book: 'open:be4:Ruy Lopez',
      sum: `3.Bb5: the most respected way to meet 1...e5. White presses the knight that guards e5.`,
      about: [
        `The bishop attacks the c6 knight, the defender of e5. White does not win the pawn at once, but the pressure lasts for many moves, which is why the Spanish is a favorite at the very top.`,
        `Its other name comes from Ruy López de Segura, a 16th-century Spanish priest who studied it in his chess book of 1561. He did not invent it, but it was later named after him.`
      ],
      see: [`[[place:Berlin Defense]]: Black's most solid answer to it.`]
    },
    {
      name: 'Italian Game', place: 'Italy', moves: '1.e4 e5 2.Nf3 Nc6 3.Bc4', wiki: 'Italian_Game', book: 'open:e4:Italian Game',
      sum: `3.Bc4: the bishop aims at f7. One of the oldest openings, and the one in your White book.`,
      about: [
        `The bishop goes to its most active square, aimed at f7, the point only Black's king defends. Play can be slow (c3 and d3) or very sharp (an early d4).`,
        `One of the oldest recorded openings: players such as Pedro Damiano and Giulio Polerio developed it in the 16th century, and it is all over Gioachino Greco's games from the 1620s.`
      ]
    },
    {
      name: 'English Opening', place: 'England', moves: '1.c4', wiki: 'English_Opening', book: 'open:box:English Opening',
      sum: `1.c4: White controls d5 from the side and keeps the center flexible.`,
      about: [
        `White starts with the c-pawn instead of a center pawn. Games are often slower and more positional; after 1...e5 it is like a Sicilian with the colors reversed.`,
        `It is named after the English master Howard Staunton, who played it in his 1843 match against Saint-Amant. It only caught on in the 20th century.`
      ]
    },
    {
      name: 'Slav Defense', place: 'the Slavic countries', moves: '1.d4 d5 2.c4 c6', wiki: 'Slav_Defense', book: 'open:bd4:Slav Defense',
      sum: `2...c6: Black holds d5 with a pawn and keeps the c8 bishop free. In your Black book.`,
      about: [
        `Against the Queen's Gambit, ...c6 supports d5 without blocking the light-squared bishop, which can still come out to f5 or g4. It is one of the main defenses to 1.d4.`,
        `Many masters of Slavic descent helped develop it, including Semyon Alapin, Alexander Alekhine, Efim Bogoljubov and Milan Vidmar.`
      ],
      see: [`[[place:Meran Variation]]: the Semi-Slav, where Black adds ...e6.`]
    },
    {
      name: 'Catalan Opening', place: 'Catalonia', moves: '1.d4 Nf6 2.c4 e6 3.g3 d5 4.Bg2', wiki: 'Catalan_Opening',
      sum: `d4, c4 and a bishop on g2 aimed at the queenside: quiet, long-lasting pressure.`,
      about: [
        `White combines the Queen's Gambit with a fianchetto: the bishop on g2 looks down the long diagonal at d5 and b7. Black often takes on c4 and then has to work to hold or return the pawn.`,
        `The name honors Catalonia: the organizers of the 1929 Barcelona tournament asked Savielly Tartakower to create a new variation in homage to Catalonia's chess history.`
      ]
    },
    {
      name: 'Berlin Defense', place: 'Berlin', moves: '1.e4 e5 2.Nf3 Nc6 3.Bb5 Nf6', wiki: 'Berlin_Defence',
      sum: `3...Nf6 against the Spanish: so solid it is called the Berlin Wall.`,
      about: [
        `Instead of 3...a6, Black counterattacks e4 with the knight. In the main line the queens come off early (the Berlin endgame), and Black's position is very hard to break.`,
        `It was first analysed in depth in the 19th century and got its name from the Berliners who examined it. It became famous in 2000, when Vladimir Kramnik used it as a drawing weapon against Garry Kasparov in their World Championship match; it has also been called the Berlin Wall.`
      ],
      see: [
        `[[place:Spanish Game (Ruy Lopez)]]: the opening it answers.`,
        `[[open:be4:Ruy Lopez|Your Black book]] answers the Spanish with 3...a6 instead.`
      ]
    },
    {
      name: "Russian Game (Petrov's Defense)", place: 'Russia', moves: '1.e4 e5 2.Nf3 Nf6', wiki: "Petrov's_Defence", book: 'open:e4:Petrov Defense',
      sum: `2...Nf6: Black counterattacks e4 instead of defending e5. Very solid.`,
      about: [
        `Black ignores the attack on e5 and hits e4. The position often becomes symmetrical, which makes it one of the most reliable drawing weapons at top level.`,
        `Alexander Petrov, a Russian player, popularized it in the mid-19th century. Because of the early work of the Russian masters Petrov and Carl Jaenisch, it is also called the Russian Game.`
      ]
    },
    {
      name: 'Scandinavian Defense', place: 'Scandinavia', moves: '1.e4 d5', wiki: 'Scandinavian_Defense', book: 'open:e4:Scandinavian Defense',
      sum: `1...d5: Black hits e4 at once. Arguably the oldest recorded opening.`,
      about: [
        `Black challenges e4 immediately. After 2.exd5 the queen usually takes back, so White gains time by attacking it with Nc3.`,
        `It is arguably the oldest recorded opening: it appears in a game in a 15th-century Catalan poem. Analysis by Scandinavian masters in the late 19th century showed it is playable for Black.`
      ]
    },
    {
      name: 'Dutch Defense', place: 'the Netherlands', moves: '1.d4 f5', wiki: 'Dutch_Defence', book: 'open:d4:Dutch Defense',
      sum: `1...f5: Black grabs e4 with a pawn and aims for a kingside attack.`,
      about: [
        `The f-pawn controls e4 and gives Black attacking chances on the kingside, at the price of a slightly looser king. The main setups are the Stonewall, the Classical and the Leningrad.`,
        `Elias Stein, an Alsatian who settled in The Hague, recommended it as the best reply to 1.d4 in his book of 1789.`
      ],
      see: [`[[place:Leningrad Dutch]]: the Dutch with ...g6.`]
    },
    {
      name: 'London System', place: 'London', moves: '1.d4 d5 2.Nf3 Nf6 3.Bf4', wiki: 'London_System', book: 'open:d4:London System',
      sum: `1.d4 with an early Bf4: one setup against almost anything. Your White book plays it.`,
      about: [
        `A set of openings with 1.d4 and an early Bf4: White builds a solid c3-d4-e3 pawn triangle with the dark-squared bishop already outside it. The move order shown is the classical one; your book plays Bf4 on move 2.`,
        `The name comes from the strong London tournament of 1922, where it appeared seven times, in games by Capablanca, Alekhine and Rubinstein among others.`
      ],
      see: [`[[open:bd4:London System, classical move order|This exact position in your Black book]].`]
    },
    {
      name: 'Scotch Game', place: 'Scotland', moves: '1.e4 e5 2.Nf3 Nc6 3.d4', wiki: 'Scotch_Game', book: 'open:be4:Scotch Game',
      sum: `3.d4: White opens the center at once instead of building up.`,
      about: [
        `White strikes in the center on move 3. After 3...exd4 4.Nxd4 the position is open and both sides develop quickly.`,
        `It got its name from a correspondence match between Edinburgh and London in 1824.`
      ]
    },
    {
      name: 'Vienna Game', place: 'Vienna', moves: '1.e4 e5 2.Nc3', wiki: 'Vienna_Game', book: 'open:be4:Vienna Game',
      sum: `2.Nc3: the knight first, often followed by f4.`,
      about: [
        `White develops the queen's knight and keeps the f-pawn free. The original idea was a delayed King's Gambit with f4; modern players often choose the quieter 3.Bc4 or 3.g3.`
      ]
    },
    {
      name: 'Scheveningen Variation', place: 'Scheveningen, the Netherlands', moves: '1.e4 c5 2.Nf3 d6 3.d4 cxd4 4.Nxd4 Nf6 5.Nc3 e6', wiki: 'Sicilian_Defence,_Scheveningen_Variation',
      sum: `A Sicilian with a small pawn center on d6 and e6: flexible and solid.`,
      about: [
        `Black's pawns on d6 and e6 form a compact little center that covers d5 and e5. Black usually develops with ...Be7, ...a6 and ...Qc7, and waits for the right moment to strike.`,
        `It first came to international attention at a 1923 tournament in Scheveningen, a village on the North Sea coast near The Hague.`
      ],
      see: [`[[place:Sicilian Defense]].`]
    },
    {
      name: 'Yugoslav Attack', place: 'Yugoslavia', moves: '1.e4 c5 2.Nf3 d6 3.d4 cxd4 4.Nxd4 Nf6 5.Nc3 g6 6.Be3 Bg7 7.f3', wiki: 'Sicilian_Defence,_Dragon_Variation',
      sum: `Against the Dragon: Be3, f3, Qd2, castle queenside and storm the kingside.`,
      about: [
        `In the Dragon Variation, Black puts the bishop on g7. In the Yugoslav Attack, White plays Be3, f3 and Qd2, often trades that bishop with Bh6, castles queenside, and storms Black's king with h4-h5 and g4. Both sides attack at once, so every tempo counts.`
      ],
      see: [`[[place:Sicilian Defense]], [[place:English Attack]].`]
    },
    {
      name: 'English Attack', place: 'England', moves: '1.e4 c5 2.Nf3 d6 3.d4 cxd4 4.Nxd4 Nf6 5.Nc3 a6 6.Be3 e5 7.f3', wiki: 'Sicilian_Defence,_Najdorf_Variation',
      sum: `Against the Najdorf: Be3 and f3, then g4 and a kingside pawn storm.`,
      about: [
        `The Najdorf (5...a6) is the most famous Sicilian. In the English Attack White plays Be3, f3, Qd2 and g4, and often castles queenside, so both sides storm the opposite kings. Black's sixth move varies; 6...e5 is shown.`,
        `It is called the English Attack because English grandmasters Murray Chandler, John Nunn and Nigel Short popularized it in the 1980s.`
      ],
      see: [`[[place:Sicilian Defense]], [[place:Yugoslav Attack]].`]
    },
    {
      name: 'Budapest Gambit', place: 'Budapest', moves: '1.d4 Nf6 2.c4 e5', wiki: 'Budapest_Gambit',
      sum: `2...e5: Black gives a pawn for fast development against 1.d4.`,
      about: [
        `Black offers the e-pawn on move 2. After 3.dxe5 Ng4 Black usually wins it back, and the game gets lively early. It has a famous trap for White, the Kieninger Trap.`
      ],
      see: [`[[mate:Kieninger Trap|Watch the Kieninger Trap]].`]
    },
    {
      name: 'Danish Gambit', place: 'Denmark', moves: '1.e4 e5 2.d4 exd4 3.c3', wiki: 'Danish_Gambit', book: 'open:be4:Danish Gambit',
      sum: `3.c3: White offers pawns for two bishops aimed at Black's king.`,
      about: [
        `If Black takes everything, White has given two pawns for a big lead in development, with both bishops aimed at Black's king. Giving a pawn back with ...d5 is the safe answer, and it is what your Black book plays.`,
        `The Danish player Martin Severin From played it at the Paris tournament of 1867 and usually gets the credit for it. In Denmark itself it is called the Nordic Gambit.`
      ]
    },
    {
      name: 'Meran Variation', place: 'Merano, Italy', moves: '1.d4 d5 2.c4 c6 3.Nf3 Nf6 4.Nc3 e6 5.e3 Nbd7 6.Bd3 dxc4 7.Bxc4', wiki: 'Semi-Slav_Defense',
      sum: `A Semi-Slav line: Black takes on c4 and expands on the queenside with ...b5.`,
      about: [
        `In the Semi-Slav, Black plays both ...c6 and ...e6. In the Meran, Black takes on c4 and then gains space with ...b5, leading to rich, sharp play.`,
        `It takes its name from the town of Meran (Merano) in northern Italy, where it was used successfully at a 1924 tournament in the game Grünfeld against Rubinstein.`
      ],
      see: [`[[place:Slav Defense]].`]
    },
    {
      name: 'Mar del Plata Variation', place: 'Mar del Plata, Argentina', moves: '1.d4 Nf6 2.c4 g6 3.Nc3 Bg7 4.e4 d6 5.Nf3 O-O 6.Be2 e5 7.O-O Nc6 8.d5 Ne7', wiki: "King's_Indian_Defence",
      sum: `The King's Indian main line: White attacks on the queenside, Black on the kingside.`,
      about: [
        `After 8.d5 the center is locked. White expands on the queenside, while Black pushes ...f5, ...f4 and ...g5 toward White's king. It is one of the sharpest main lines in chess.`
      ],
      see: [`[[open:d4:Indian Defense|The Indian defenses]], where the King's Indian belongs.`]
    },
    {
      name: 'Leningrad Dutch', place: 'Leningrad (now St. Petersburg)', moves: '1.d4 f5 2.g3 g6', wiki: 'Dutch_Defence',
      sum: `The Dutch with ...g6 and ...Bg7: a King's Indian-style setup with ...f5.`,
      about: [
        `Black combines ...f5 with a bishop on g7, often preparing ...e5 later. It is the most dynamic form of the Dutch.`
      ],
      see: [
        `[[place:Dutch Defense]].`,
        `[[open:d4:Dutch · Leningrad setup|Your answer to the Leningrad setup]] with the London.`
      ]
    },
    {
      name: 'Latvian Gambit', place: 'Latvia', moves: '1.e4 e5 2.Nf3 f5', wiki: 'Latvian_Gambit',
      sum: `2...f5?!: a very risky counter-gambit. Sharp, and objectively doubtful.`,
      about: [
        `Black gives the f-pawn on move 2 to seize the initiative. It is full of traps, but with careful play White keeps a clear advantage, so it is rare at a high level.`,
        `It is one of the oldest openings: Polerio analysed it in the 16th century and Greco in the 17th, and it is sometimes named after Greco.`
      ]
    },
    {
      name: 'Cambridge Springs Defense', place: 'Cambridge Springs, Pennsylvania', moves: '1.d4 d5 2.c4 e6 3.Nc3 Nf6 4.Bg5 Nbd7 5.Nf3 c6 6.e3 Qa5', wiki: "Queen's_Gambit_Declined",
      sum: `A Queen's Gambit Declined line where ...Qa5 pins White's knight.`,
      about: [
        `Black's queen comes to a5, pinning the c3 knight and adding pressure on the g5 bishop, often with ...Bb4 and ...Ne4 to follow. It is an active way to play the Queen's Gambit Declined.`,
        `The name comes from a 1904 tournament in Cambridge Springs, Pennsylvania, where it was played several times.`
      ]
    }
  ];

  if (typeof window !== 'undefined') window.PLACE_OPENINGS = P;
  if (typeof module !== 'undefined' && module.exports) module.exports = P;
})();
