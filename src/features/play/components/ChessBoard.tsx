"use client";

import { Chessboard } from "react-chessboard";

type ChessBoardProps = {
  fen: string;
  onPieceDrop: (source: string, target: string) => boolean;
  boardWidth: number;
};

export function ChessBoard({ fen, onPieceDrop, boardWidth }: ChessBoardProps) {
  return (
    <div className="chess-board-shell" aria-label="Interactive chess board">
      <Chessboard
        id="chessit-practice-board"
        position={fen}
        onPieceDrop={onPieceDrop}
        boardWidth={boardWidth}
        customBoardStyle={{
          borderRadius: "2px",
          boxShadow: "0 18px 40px rgba(20, 16, 12, 0.28)",
        }}
        customDarkSquareStyle={{ backgroundColor: "#5c7a5a" }}
        customLightSquareStyle={{ backgroundColor: "#e8dfc8" }}
        animationDuration={180}
        arePiecesDraggable
      />
    </div>
  );
}
