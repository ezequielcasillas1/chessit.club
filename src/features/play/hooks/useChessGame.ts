"use client";

import { useCallback, useState } from "react";
import { Chess, type Square } from "chess.js";

const START_FEN = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";

export function useChessGame(initialFen: string = START_FEN) {
  const [game, setGame] = useState(() => safeChess(initialFen));
  const [fen, setFen] = useState(() => safeChess(initialFen).fen());
  const [lastError, setLastError] = useState<string | null>(null);

  const sync = useCallback((next: Chess) => {
    setGame(next);
    setFen(next.fen());
  }, []);

  const loadFen = useCallback(
    (nextFen: string) => {
      try {
        const next = new Chess(nextFen);
        setLastError(null);
        sync(next);
      } catch {
        setLastError("Could not load that position.");
      }
    },
    [sync],
  );

  const reset = useCallback(() => {
    loadFen(START_FEN);
  }, [loadFen]);

  const onPieceDrop = useCallback(
    (sourceSquare: string, targetSquare: string) => {
      try {
        const next = new Chess(game.fen());
        const move = next.move({
          from: sourceSquare as Square,
          to: targetSquare as Square,
          promotion: "q",
        });
        if (!move) {
          setLastError("Illegal move.");
          return false;
        }
        setLastError(null);
        sync(next);
        return true;
      } catch {
        setLastError("Illegal move.");
        return false;
      }
    },
    [game, sync],
  );

  return {
    fen,
    turn: game.turn(),
    inCheck: game.isCheck(),
    isGameOver: game.isGameOver(),
    lastError,
    onPieceDrop,
    loadFen,
    reset,
  };
}

function safeChess(fen: string) {
  try {
    return new Chess(fen);
  } catch {
    return new Chess();
  }
}
