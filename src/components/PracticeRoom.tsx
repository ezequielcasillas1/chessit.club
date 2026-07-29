"use client";

import { useEffect, useState } from "react";
import { CoachChat } from "@/features/coach/components/CoachChat";
import { LearnSidebar } from "@/features/learn/components/LearnSidebar";
import { LessonPanel } from "@/features/learn/components/LessonPanel";
import { lessonById } from "@/features/learn/data/lessons";
import type { LessonAtom } from "@/features/learn/types";
import { OpeningInsightPanel } from "@/features/lichess/components/OpeningInsightPanel";
import { PuzzleTeaser } from "@/features/lichess/components/PuzzleTeaser";
import { ChessBoard } from "@/features/play/components/ChessBoard";
import { useChessGame } from "@/features/play/hooks/useChessGame";

export function PracticeRoom() {
  const [activeLesson, setActiveLesson] = useState<LessonAtom | null>(
    () => lessonById["play-with-coach"] ?? null,
  );
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [boardWidth, setBoardWidth] = useState(360);
  const game = useChessGame(activeLesson?.fen);

  useEffect(() => {
    function measure() {
      const w = Math.min(520, Math.max(280, window.innerWidth - (window.innerWidth < 900 ? 48 : 420)));
      setBoardWidth(w);
    }
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

  function selectLesson(lesson: LessonAtom) {
    setActiveLesson(lesson);
    if (lesson.fen) game.loadFen(lesson.fen);
  }

  const status =
    game.isGameOver
      ? "Game over"
      : game.inCheck
        ? `${game.turn === "w" ? "White" : "Black"} in check`
        : `${game.turn === "w" ? "White" : "Black"} to move`;

  return (
    <div className="practice-room">
      <LearnSidebar
        activeLessonId={activeLesson?.id ?? null}
        onSelectLesson={selectLesson}
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
      />

      <div className="practice-main">
        <header className="topbar">
          <button
            type="button"
            className="menu-btn"
            onClick={() => setDrawerOpen(true)}
            aria-expanded={drawerOpen}
            aria-controls="learn-drawer"
          >
            Lessons
          </button>
          <div className="brand-block">
            <p className="brand">Chessit Club</p>
            <p className="tagline">Practice room</p>
          </div>
          <div className="top-actions">
            <button type="button" className="ghost-btn" onClick={game.reset}>
              Reset board
            </button>
          </div>
        </header>

        <div className="stage">
          <div className="board-column">
            <div className="board-meta">
              <p className="status">{status}</p>
              {game.lastError ? <p className="board-error">{game.lastError}</p> : null}
            </div>
            <ChessBoard fen={game.fen} onPieceDrop={game.onPieceDrop} boardWidth={boardWidth} />
            <OpeningInsightPanel fen={game.fen} />
            <PuzzleTeaser onLoadFen={game.loadFen} />
            <LessonPanel lesson={activeLesson} />
          </div>

          <div className="coach-column">
            <CoachChat fen={game.fen} lessonId={activeLesson?.id ?? null} />
          </div>
        </div>
      </div>
    </div>
  );
}
