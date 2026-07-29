import type { LessonAtom } from "../types";

/**
 * Original Chessit Club lesson atoms.
 * Teaching themes inspired by beginner curriculum structure from:
 * - How to Write Chess Moves
 * - Everyone's First Chess Workbook (theme/structure only)
 * - Learn to Read & Write Chess (Jeanne Cairns Sinquefield)
 * Prose below is original short copy — not book text.
 */
export const lessons: LessonAtom[] = [
  {
    id: "board-squares",
    sectionId: "start-here",
    title: "Board & squares",
    summary: "Files, ranks, and how to name any square.",
    body: [
      "The board is an 8×8 grid. Files run a–h left to right from White’s side. Ranks run 1–8 up the board.",
      "Every square has a name like e4 or a1. Light and dark squares alternate — a1 is always dark for White.",
      "Try saying the name of a square before you touch a piece. Naming squares is the start of chess language.",
    ],
    tags: ["board", "squares", "files", "ranks", "coordinates", "a1", "e4"],
    prompts: ["what is a file", "what is a rank", "how do squares work", "name squares"],
    answers: [
      "Files are the a–h columns. Ranks are the 1–8 rows. Together they name every square, like d5.",
    ],
    fen: "8/8/8/8/8/8/8/8 w - - 0 1",
    drillHint: "Point to e4, then a1, then h8. Say each name out loud.",
    inspirationNote: "Board vision / coordinate themes from beginner workbooks.",
  },
  {
    id: "pieces-moves",
    sectionId: "start-here",
    title: "Pieces & how they move",
    summary: "A quick tour of each piece’s movement.",
    body: [
      "King: one square any direction. Queen: any distance on rank, file, or diagonal.",
      "Rook: ranks and files. Bishop: diagonals only (stays on one color). Knight: L-shape and can jump.",
      "Pawn: forward one (two from start), captures diagonally forward. Special rules come next.",
    ],
    tags: ["pieces", "moves", "king", "queen", "rook", "bishop", "knight", "pawn"],
    prompts: ["how does a knight move", "how does a bishop move", "piece moves", "how do pawns move"],
    answers: [
      "Knight moves in an L (2+1) and jumps. Bishop stays on diagonals. Rook uses ranks/files. Queen combines rook + bishop. King steps one square.",
    ],
    fen: "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
    drillHint: "On the board, move each White piece once legally, then reset.",
  },
  {
    id: "special-rules",
    sectionId: "start-here",
    title: "Special rules",
    summary: "Castling, en passant, and promotion in plain words.",
    body: [
      "Castling: move king two toward a rook, and the rook jumps to the other side — only if neither has moved and the path is clear and safe.",
      "En passant: if a pawn jumps two and lands beside your pawn, you may capture it “in passing” on the next move only.",
      "Promotion: a pawn that reaches the far rank becomes a queen, rook, bishop, or knight — usually a queen.",
    ],
    tags: ["castling", "castle", "en passant", "promotion", "special rules"],
    prompts: ["what is castling", "what is en passant", "promotion", "special rules"],
    answers: [
      "Castling tucks the king and activates a rook in one move. En passant is a one-turn reply to a two-step pawn. Promotion upgrades a pawn on the last rank.",
    ],
    fen: "r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R3K2R w KQkq - 0 1",
    drillHint: "Try castling short (O-O) for White on this setup.",
  },
  {
    id: "how-to-win",
    sectionId: "start-here",
    title: "How to win",
    summary: "Check, checkmate, stalemate, and draws.",
    body: [
      "Check means your king is attacked — you must get out of check.",
      "Checkmate means the king is in check and has no legal escape. That ends the game.",
      "Stalemate is a draw: the side to move is not in check but has no legal move. Other draws include agreement and insufficient material.",
    ],
    tags: ["check", "checkmate", "mate", "stalemate", "win", "draw"],
    prompts: ["what is checkmate", "what is check", "how do i win", "stalemate"],
    answers: [
      "You win by checkmate: the opponent’s king is attacked and cannot escape. Check is a warning you must answer. Stalemate is a draw, not a win.",
    ],
    fen: "7k/5Q2/6K1/8/8/8/8/8 w - - 0 1",
    drillHint: "White to move can deliver mate — find the quiet queen move.",
  },
  {
    id: "piece-letters",
    sectionId: "chess-language",
    title: "Piece letters",
    summary: "K, Q, R, B, N — and silent pawns.",
    body: [
      "In algebraic notation: K = king, Q = queen, R = rook, B = bishop, N = knight (K was taken by the king).",
      "Pawns have no letter — you just write the destination square, like e4.",
      "Captures use × (or x). Checks often end with + and mate with #.",
    ],
    tags: ["notation", "letters", "algebraic", "KQRBN", "pawn"],
    prompts: ["what letter is knight", "piece letters", "how do you write a pawn move", "algebraic letters"],
    answers: [
      "Knight is N. King K, Queen Q, Rook R, Bishop B. Pawns omit a letter — write the square they move to.",
    ],
    inspirationNote: "Notation letter themes from “How to Write Chess Moves” / learn-to-read-write chess guides.",
  },
  {
    id: "reading-moves",
    sectionId: "chess-language",
    title: "Reading moves",
    summary: "Decode Nf3, exd5, O-O, and Qh5+.",
    body: [
      "Nf3 means a knight moves to f3. If two knights could go there, add a file or rank: Nbd2 or N1f3.",
      "exd5 means a pawn on the e-file captures on d5. Bxc6 means a bishop captures on c6.",
      "O-O is kingside castling; O-O-O is queenside. A trailing + is check; # is mate.",
    ],
    tags: ["reading", "notation", "Nf3", "castling", "capture", "check"],
    prompts: ["what does Nf3 mean", "how do I read moves", "what is O-O", "what does + mean"],
    answers: [
      "Nf3 = knight to f3. O-O = castle short. x means capture. + means check. Read piece letter (if any), then the target square.",
    ],
    fen: "rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq e3 0 1",
  },
  {
    id: "writing-moves",
    sectionId: "chess-language",
    title: "Writing moves",
    summary: "Build the habit of recording each move.",
    body: [
      "After each move, write it before you look away. White’s first move is often 1.e4 or 1.d4.",
      "Keep pairs: 1.e4 e5 2.Nf3 Nc6. Clarity beats fancy symbols when you are learning.",
      "If you are unsure, write the from-square too for practice: Ng1-f3 — then shorten later.",
    ],
    tags: ["writing", "scoresheet", "record", "notation practice"],
    prompts: ["how do I write moves", "how to record a game", "scoresheet"],
    answers: [
      "Write each move as soon as it is played: piece letter (except pawns) + destination. Number White’s moves: 1.e4 e5 2.Nf3 …",
    ],
    inspirationNote: "Scoresheet practice themes from move-writing guides.",
  },
  {
    id: "practice-write-game",
    sectionId: "chess-language",
    title: "Practice: write this game",
    summary: "A tiny sample to read and rewrite.",
    body: [
      "Try writing these aloud as you play them on the board: 1.e4 e5 2.Nf3 Nc6 3.Bb5 a6.",
      "That opening idea puts pressure on e5 and asks Black a question on the queenside.",
      "Pause after each half-move and check your spelling against the list above.",
    ],
    tags: ["practice", "writing", "opening", "e4", "spanish idea"],
    prompts: ["practice writing moves", "write this game", "sample game notation"],
    answers: [
      "Play and write: 1.e4 e5 2.Nf3 Nc6 3.Bb5 a6. Say each move as you make it on the board.",
    ],
    fen: "r1bqkbnr/1ppp1ppp/p1n5/1B2p3/4P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 0 4",
    drillHint: "Reset to the start and replay while writing each move.",
  },
  {
    id: "take-free",
    sectionId: "first-skills",
    title: "Take free pieces",
    summary: "If it is hanging and safe to take — take it.",
    body: [
      "A free piece is unprotected or can be captured safely. Count attackers and defenders before you grab.",
      "Beginners lose games by leaving pieces en prise. Scan after every move: did something become free?",
      "Not every capture is good — if the piece is protected more times than you attack it, pause.",
    ],
    tags: ["tactics", "hanging", "free piece", "capture", "blunder"],
    prompts: ["take free pieces", "what is hanging", "should I capture", "en prise"],
    answers: [
      "Look for unprotected pieces you can capture safely. Count: your attackers vs their defenders. If you win material cleanly, take it.",
    ],
    fen: "rnbqkbnr/pppp1ppp/8/4p3/3P4/8/PPP1PPPP/RNBQKBNR w KQkq e6 0 2",
    drillHint: "White can consider taking on e5 if it is free — check defenders first.",
  },
  {
    id: "attackers-defenders",
    sectionId: "first-skills",
    title: "Attackers vs defenders",
    summary: "Count before you trade.",
    body: [
      "Before capturing on a square, count how many of your pieces attack it and how many of theirs defend it.",
      "Equal trades can be fine; unequal trades need a reason (like removing a key defender).",
      "Include x-ray and discovered ideas later — for now, simple counting wins most beginner fights.",
    ],
    tags: ["attackers", "defenders", "counting", "trades", "exchanges"],
    prompts: ["attackers vs defenders", "how to count trades", "should I trade"],
    answers: [
      "Count attackers and defenders on the target square. If you have more attackers than they have defenders, the capture often wins material.",
    ],
  },
  {
    id: "simple-defense",
    sectionId: "first-skills",
    title: "Simple defense",
    summary: "Protect, move away, or block.",
    body: [
      "When a piece is attacked, you can capture the attacker, protect your piece, move it, or (for slides) block the line.",
      "Don’t panic-push pawns that weaken your king. Prefer calm, counted replies.",
      "Ask: what is threatened, and what is the cheapest safe answer?",
    ],
    tags: ["defense", "protect", "block", "move away", "safety"],
    prompts: ["how do I defend", "my piece is attacked", "simple defense"],
    answers: [
      "If something is attacked: capture the attacker, protect your piece, move it away, or block the check/line. Choose the option that stays safe.",
    ],
  },
  {
    id: "mate-in-one",
    sectionId: "first-skills",
    title: "Mate in one",
    summary: "Spot the finishing blow.",
    body: [
      "Mate in one means one move ends the game. Look at every check — which ones leave no escape?",
      "Escape ideas for the defender: capture the checker, block, or step the king away.",
      "Train by asking: “If I check here, what squares does the king still have?”",
    ],
    tags: ["mate", "mate in one", "checkmate", "tactics", "finish"],
    prompts: ["mate in one", "how to find checkmate", "finishing move"],
    answers: [
      "Search forcing checks. A mate-in-one leaves the king with no capture, block, or flight square. Try each check and verify escapes.",
    ],
    fen: "6k1/5ppp/8/8/8/8/5PPP/4R1K1 w - - 0 1",
    drillHint: "White to move: a rook lift or back-rank idea may finish — find mate.",
  },
  {
    id: "forks",
    sectionId: "tactics-gym",
    title: "Forks",
    summary: "One piece attacks two targets.",
    body: [
      "A fork hits two valuable units at once — knights love forking king and queen or king and rook.",
      "Pawns can fork too: a protected pawn attacking two pieces is a classic beginner win.",
      "Before you fork, make sure the landing square is safe or the trade is worth it.",
    ],
    tags: ["fork", "tactics", "knight fork", "double attack"],
    prompts: ["what is a fork", "knight fork", "double attack"],
    answers: [
      "A fork is a double attack: one move threatens two targets. Knights are famous for forking king + heavy piece.",
    ],
    fen: "r1bqkb1r/pppp1ppp/2n2n2/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4",
  },
  {
    id: "pins",
    sectionId: "tactics-gym",
    title: "Pins",
    summary: "A piece that cannot (or should not) move.",
    body: [
      "A pin lines up an enemy piece with a more valuable piece behind it — often the king or queen.",
      "Absolute pin: the piece cannot legally move (king behind). Relative pin: it can move but loses material.",
      "Pile up on pinned pieces. They are stuck targets.",
    ],
    tags: ["pin", "tactics", "absolute pin", "relative pin", "skewer"],
    prompts: ["what is a pin", "absolute pin", "how do pins work"],
    answers: [
      "A pin attacks a piece that shields a stronger piece behind it. If the king is behind, that piece cannot legally move off the line.",
    ],
    fen: "r1bqk2r/pppp1ppp/2n2n2/2b1p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 6 5",
  },
  {
    id: "play-with-coach",
    sectionId: "practice",
    title: "Play with coach",
    summary: "Ask questions while you move pieces.",
    body: [
      "Use the board freely. Ask the coach about notation, free pieces, or the lesson you selected.",
      "Good starter questions: “What is castling?”, “Is anything hanging?”, “How do I write Nf3?”",
      "The coach answers from Chessit Club lessons — short, practical, beginner-first.",
    ],
    tags: ["practice", "coach", "play", "help", "faq"],
    prompts: ["help", "what can you do", "practice with coach", "hi", "hello"],
    answers: [
      "I am your Chessit Club coach. Ask about pieces, notation, checkmate, forks, pins, or pick a lesson in the sidebar. Share a position and I will stay beginner-friendly.",
    ],
    fen: "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
  },
];

export const lessonById = Object.fromEntries(lessons.map((l) => [l.id, l])) as Record<
  string,
  LessonAtom
>;
