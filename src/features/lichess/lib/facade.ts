import { Chess } from "chess.js";
import { lichessAdapter } from "./adapter";
import {
  LichessAdapterError,
  type CloudEvalInsight,
  type DailyPuzzle,
  type OpeningInsight,
  type OpeningMoveStat,
  type PositionInsight,
} from "../types";

/**
 * Facade: clean Lichess data for BFF routes and coach enrichment.
 * Orchestration only — no lesson-bank business logic here.
 */
export function createLichessFacade(adapter = lichessAdapter) {
  return {
    async getOpeningInsight(fen: string, moves = 5): Promise<OpeningInsight> {
      assertFen(fen);
      const raw = await adapter.fetchOpeningExplorer(fen, moves);
      const white = raw.white ?? 0;
      const draws = raw.draws ?? 0;
      const black = raw.black ?? 0;
      const totalGames = white + draws + black;

      const topMoves: OpeningMoveStat[] = (raw.moves ?? []).slice(0, moves).map((m) => {
        const games = m.white + m.draws + m.black;
        return {
          san: m.san,
          uci: m.uci,
          white: m.white,
          draws: m.draws,
          black: m.black,
          games,
          whiteWinPct: pct(m.white, games),
          drawPct: pct(m.draws, games),
          blackWinPct: pct(m.black, games),
        };
      });

      return {
        fen,
        opening: raw.opening
          ? { eco: raw.opening.eco, name: raw.opening.name }
          : null,
        totalGames,
        white,
        draws,
        black,
        topMoves,
        source: "lichess-explorer",
      };
    },

    async getCloudEval(fen: string): Promise<CloudEvalInsight> {
      assertFen(fen);
      const raw = await adapter.fetchCloudEval(fen, 1);
      const pv = raw.pvs?.[0];
      return {
        fen,
        depth: raw.depth ?? null,
        cp: typeof pv?.cp === "number" ? pv.cp : null,
        mate: typeof pv?.mate === "number" ? pv.mate : null,
        pvSan: uciLineToSan(fen, pv?.moves ?? "", 4),
        source: "lichess-cloud-eval",
      };
    },

    /**
     * Prefer explorer when LICHESS_API_TOKEN is set; otherwise public cloud-eval.
     */
    async getPositionInsight(fen: string, moves = 5): Promise<PositionInsight> {
      if (adapter.hasExplorerToken()) {
        try {
          const data = await this.getOpeningInsight(fen, moves);
          return { kind: "explorer", data };
        } catch (err) {
          if (!(err instanceof LichessAdapterError) || err.code === "invalid_fen") throw err;
          // Fall through to public cloud-eval
        }
      }

      const data = await this.getCloudEval(fen);
      return {
        kind: "cloud-eval",
        data,
        note: adapter.hasExplorerToken()
          ? "Explorer unavailable — showing Lichess cloud evaluation."
          : "Set LICHESS_API_TOKEN for opening explorer stats. Showing Lichess cloud evaluation.",
      };
    },

    /** Short blurb for coach replies when user asks about openings. */
    async getOpeningCoachBlurb(fen: string): Promise<string | null> {
      try {
        const insight = await this.getPositionInsight(fen, 3);
        if (insight.kind === "explorer") {
          const d = insight.data;
          if (d.totalGames === 0 && !d.opening) return null;
          const name = d.opening
            ? `${d.opening.eco} ${d.opening.name}`
            : "this position (no named opening yet)";
          const top = d.topMoves[0];
          const moveLine = top
            ? ` Common move in Lichess games: ${top.san} (${formatGames(top.games)} games; White ${top.whiteWinPct}% / draw ${top.drawPct}% / Black ${top.blackWinPct}%).`
            : "";
          return `Opening explorer (${name}): ${formatGames(d.totalGames)} rated games in this position.${moveLine} Stats via Lichess — practice the idea, don’t memorize only.`;
        }

        const d = insight.data;
        const score =
          d.mate != null
            ? `mate in ${Math.abs(d.mate)}`
            : d.cp != null
              ? `${d.cp >= 0 ? "+" : ""}${(d.cp / 100).toFixed(2)}`
              : "unknown";
        const line = d.pvSan.length ? ` Idea line: ${d.pvSan.join(" ")}.` : "";
        return `Lichess cloud eval for this board: ${score}${d.depth ? ` (depth ${d.depth})` : ""}.${line} Use it as a hint, not a crutch.`;
      } catch {
        return null;
      }
    },

    async getDailyPuzzle(): Promise<DailyPuzzle> {
      const raw = await adapter.fetchDailyPuzzle();
      const id = raw.puzzle?.id;
      if (!id) {
        throw new LichessAdapterError("not_found", "Daily puzzle missing id.");
      }

      const fen =
        raw.puzzle.fen ??
        fenFromPgn(raw.game?.pgn, raw.puzzle.initialPly) ??
        new Chess().fen();

      return {
        id,
        fen,
        rating: raw.puzzle.rating ?? null,
        themes: raw.puzzle.themes ?? [],
        url: `https://lichess.org/training/${id}`,
        source: "lichess-puzzle",
      };
    },
  };
}

export const lichessFacade = createLichessFacade();

function pct(part: number, total: number) {
  if (total <= 0) return 0;
  return Math.round((part / total) * 100);
}

function formatGames(n: number) {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}k`;
  return String(n);
}

function assertFen(fen: string) {
  try {
    const board = new Chess(fen);
    void board;
  } catch {
    throw new LichessAdapterError("invalid_fen", "Invalid FEN.");
  }
}

function uciLineToSan(fen: string, uciLine: string, limit: number): string[] {
  if (!uciLine.trim()) return [];
  try {
    const chess = new Chess(fen);
    const out: string[] = [];
    for (const uci of uciLine.trim().split(/\s+/).slice(0, limit)) {
      if (uci.length < 4) break;
      const from = uci.slice(0, 2);
      const to = uci.slice(2, 4);
      const promotion = uci.length > 4 ? uci[4] : undefined;
      const move = chess.move({ from, to, promotion });
      if (!move) break;
      out.push(move.san);
    }
    return out;
  } catch {
    return [];
  }
}

/** Replay PGN to the ply where the puzzle starts (after opponent setup move). */
function fenFromPgn(pgn: string | undefined, initialPly: number | undefined): string | null {
  if (!pgn) return null;
  try {
    const chess = new Chess();
    chess.loadPgn(pgn, { strict: false });
    const history = chess.history({ verbose: true });
    chess.reset();
    const ply = typeof initialPly === "number" ? initialPly : history.length;
    for (let i = 0; i < ply && i < history.length; i++) {
      chess.move(history[i]);
    }
    return chess.fen();
  } catch {
    return null;
  }
}
