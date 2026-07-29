/** Clean domain types — never leak raw Lichess payloads to UI. */

export type OpeningMoveStat = {
  san: string;
  uci: string;
  white: number;
  draws: number;
  black: number;
  games: number;
  whiteWinPct: number;
  drawPct: number;
  blackWinPct: number;
};

export type OpeningInsight = {
  fen: string;
  opening: { eco: string; name: string } | null;
  totalGames: number;
  white: number;
  draws: number;
  black: number;
  topMoves: OpeningMoveStat[];
  source: "lichess-explorer";
};

export type CloudEvalInsight = {
  fen: string;
  depth: number | null;
  /** Centipawns from side-to-move perspective when present */
  cp: number | null;
  mate: number | null;
  /** First few principal-variation moves in SAN */
  pvSan: string[];
  source: "lichess-cloud-eval";
};

/** Position panel payload: explorer when tokened, else cloud-eval. */
export type PositionInsight =
  | { kind: "explorer"; data: OpeningInsight }
  | { kind: "cloud-eval"; data: CloudEvalInsight; note: string };

export type DailyPuzzle = {
  id: string;
  fen: string;
  rating: number | null;
  themes: string[];
  /** Lichess training URL for attribution / deepen practice */
  url: string;
  source: "lichess-puzzle";
};

export type LichessErrorCode =
  | "invalid_fen"
  | "upstream"
  | "timeout"
  | "not_found"
  | "auth_required";

export class LichessAdapterError extends Error {
  constructor(
    public readonly code: LichessErrorCode,
    message: string,
    public readonly status?: number,
  ) {
    super(message);
    this.name = "LichessAdapterError";
  }
}
