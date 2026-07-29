"use client";

import { useEffect, useState } from "react";
import type { PositionInsight } from "@/features/lichess/types";

type OpeningInsightPanelProps = {
  fen: string;
};

/**
 * Surfaces Lichess explorer OR cloud-eval under the board — one job: position insight.
 */
export function OpeningInsightPanel({ fen }: OpeningInsightPanelProps) {
  const [insight, setInsight] = useState<PositionInsight | null>(null);
  const [status, setStatus] = useState<"idle" | "loading" | "error" | "ready">("idle");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    const timer = window.setTimeout(async () => {
      setStatus("loading");
      setError(null);
      try {
        const res = await fetch(`/api/openings?fen=${encodeURIComponent(fen)}&moves=4`);
        const data = (await res.json()) as PositionInsight & { error?: string };
        if (!res.ok) throw new Error(data.error ?? "Could not load position data.");
        if (!cancelled) {
          setInsight(data);
          setStatus("ready");
        }
      } catch (err) {
        if (!cancelled) {
          setInsight(null);
          setStatus("error");
          setError(err instanceof Error ? err.message : "Position data unavailable.");
        }
      }
    }, 350);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [fen]);

  const title =
    insight?.kind === "explorer"
      ? insight.data.opening
        ? `${insight.data.opening.eco} · ${insight.data.opening.name}`
        : "Opening explorer"
      : "Cloud evaluation";

  return (
    <section className="opening-insight" aria-label="Lichess insight for this position" aria-live="polite">
      <header className="opening-insight-header">
        <p className="eyebrow">Lichess data</p>
        <h3>{title}</h3>
      </header>

      {status === "loading" ? <p className="opening-muted">Looking up this position…</p> : null}
      {status === "error" ? <p className="opening-error">{error}</p> : null}

      {status === "ready" && insight?.kind === "explorer" ? (
        <ExplorerView data={insight.data} />
      ) : null}

      {status === "ready" && insight?.kind === "cloud-eval" ? (
        <CloudEvalView data={insight.data} note={insight.note} />
      ) : null}
    </section>
  );
}

function ExplorerView({ data }: { data: Extract<PositionInsight, { kind: "explorer" }>["data"] }) {
  return (
    <>
      <p className="opening-muted">
        {formatGames(data.totalGames)} rated games · White {pct(data.white, data.totalGames)}% /
        draw {pct(data.draws, data.totalGames)}% / Black {pct(data.black, data.totalGames)}%
      </p>
      {data.topMoves.length > 0 ? (
        <ul className="opening-moves">
          {data.topMoves.map((m) => (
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
  );
}

function CloudEvalView({
  data,
  note,
}: {
  data: Extract<PositionInsight, { kind: "cloud-eval" }>["data"];
  note: string;
}) {
  const score =
    data.mate != null
      ? `Mate in ${Math.abs(data.mate)}`
      : data.cp != null
        ? `${data.cp >= 0 ? "+" : ""}${(data.cp / 100).toFixed(2)}`
        : "—";

  return (
    <>
      <p className="opening-muted">{note}</p>
      <p className="opening-score">
        <span className="move-san">{score}</span>
        {data.depth != null ? <span className="move-meta"> depth {data.depth}</span> : null}
      </p>
      {data.pvSan.length > 0 ? (
        <p className="opening-muted">Idea: {data.pvSan.join(" ")}</p>
      ) : null}
    </>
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
