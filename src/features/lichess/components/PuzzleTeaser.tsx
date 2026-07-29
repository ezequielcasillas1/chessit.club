"use client";

import { useCallback, useEffect, useState } from "react";
import type { DailyPuzzle } from "@/features/lichess/types";

type PuzzleTeaserProps = {
  onLoadFen: (fen: string) => void;
};

/**
 * One CTA: load today's Lichess puzzle onto the practice board.
 */
export function PuzzleTeaser({ onLoadFen }: PuzzleTeaserProps) {
  const [puzzle, setPuzzle] = useState<DailyPuzzle | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/puzzles?kind=daily");
      const data = (await res.json()) as DailyPuzzle & { error?: string };
      if (!res.ok) throw new Error(data.error ?? "Puzzle unavailable.");
      setPuzzle(data);
    } catch (err) {
      setPuzzle(null);
      setError(err instanceof Error ? err.message : "Puzzle unavailable.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <section className="puzzle-teaser" aria-label="Daily puzzle from Lichess">
      <header>
        <p className="eyebrow">Try a puzzle</p>
        <h3>Lichess daily</h3>
      </header>

      {loading ? <p className="opening-muted">Fetching today’s puzzle…</p> : null}
      {error ? (
        <p className="opening-error">
          {error}{" "}
          <button type="button" className="text-btn" onClick={() => void load()}>
            Retry
          </button>
        </p>
      ) : null}

      {puzzle && !loading ? (
        <div className="puzzle-teaser-body">
          <p className="opening-muted">
            {puzzle.rating ? `Rated ~${puzzle.rating}` : "Daily puzzle"}
            {puzzle.themes.length > 0 ? ` · ${puzzle.themes.slice(0, 3).join(", ")}` : ""}
          </p>
          <div className="puzzle-actions">
            <button
              type="button"
              className="ghost-btn"
              onClick={() => onLoadFen(puzzle.fen)}
            >
              Load on board
            </button>
            <a
              className="ghost-link"
              href={puzzle.url}
              target="_blank"
              rel="noopener noreferrer"
            >
              Open on Lichess
            </a>
          </div>
        </div>
      ) : null}
    </section>
  );
}
