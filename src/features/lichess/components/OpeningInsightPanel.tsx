"use client";

import { useEffect, useState } from "react";
import type { OpeningInsight } from "@/features/lichess/types";

type OpeningInsightPanelProps = {
  fen: string;
};

/**
 * Surfaces Lichess explorer stats under the board — one job: name + top moves.
 */
export function OpeningInsightPanel({ fen }: OpeningInsightPanelProps) {
  const [insight, setInsight] = useState<OpeningInsight | null>(null);
  const [status, setStatus] = useState<"idle" | "loading" | "error" | "ready">("idle");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    const timer = window.setTimeout(async () => {
      setStatus("loading");
      setError(null);
      try {
        const res = await fetch(`/api/openings?fen=${encodeURIComponent(fen)}&moves=4`);
        const data = (await res.json()) as OpeningInsight & { error?: string };
        if (!res.ok) throw new Error(data.error ?? "Could not load openings.");
        if (!cancelled) {
          setInsight(data);
          setStatus("ready");
        }
      } catch (err) {
        if (!cancelled) {
          setInsight(null);
          setStatus("error");
          setError(err instanceof Error ? err.message : "Openings unavailable.");
        }
      }
    }, 350);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [fen]);

  const title = insight?.opening
    ? `${insight.opening.eco} · ${insight.opening.name}`
    : "Opening explorer";

  return (
    <section className="opening-insight" aria-label="Opening explorer for this position" aria-live="polite">
      <header className="opening-insight-header">
        <p className="eyebrow">Lichess data</p>
        <h3>{title}</h3>
      </header>

      {status === "loading" ? <p className="opening-muted">Looking up this position…</p> : null}
      {status === "error" ? <p className="opening-error">{error}</p> : null}

      {status === "ready" && insight ? (
        <>
          <p className="opening-muted">
            {formatGames(insight.totalGames)} rated games · White {pct(insight.white, insight.totalGames)}% /
            draw {pct(insight.draws, insight.totalGames)}% / Black {pct(insight.black, insight.totalGames)}%
          </p>
          {insight.topMoves.length > 0 ? (
            <ul className="opening-moves">
              {insight.topMoves.map((m) => (
                <li key={m.uci}>
                  <span className="move-san">{m.san}</span>
                  <span className="move-meta">
                    {formatGames(m.games)} · W {m.whiteWinPct}% D {m.drawPct}% B {m.blackWinPct}%
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="opening-muted">No popular moves in this sample — try a more common position.</p>
          )}
        </>
      ) : null}
    </section>
  );
}

function pct(part: number, total: number) {
  if (total <= 0) return 0;
  return Math.round((part / total) * 100);
}

function formatGames(n: number) {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}k`;
  return String(n);
}
