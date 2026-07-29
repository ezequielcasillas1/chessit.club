import { LichessAdapterError } from "../types";

const EXPLORER_BASE =
  process.env.LICHESS_EXPLORER_URL ?? "https://explorer.lichess.ovh";
const API_BASE = process.env.LICHESS_API_URL ?? "https://lichess.org";
const USER_AGENT =
  process.env.LICHESS_USER_AGENT ?? "ChessitClub/0.1 (localhost learning app)";
const FETCH_MS = 8_000;

export type RawExplorerMove = {
  uci: string;
  san: string;
  white: number;
  draws: number;
  black: number;
  averageRating?: number;
};

export type RawExplorerResponse = {
  white: number;
  draws: number;
  black: number;
  moves: RawExplorerMove[];
  opening?: { eco: string; name: string } | null;
};

export type RawDailyPuzzle = {
  game?: { pgn?: string };
  puzzle: {
    id: string;
    fen?: string;
    initialPly?: number;
    rating?: number;
    themes?: string[];
    solution?: string[];
  };
};

export type RawCloudEval = {
  fen: string;
  knodes?: number;
  depth?: number;
  pvs?: Array<{ moves: string; cp?: number; mate?: number }>;
};

/**
 * Adapter: translates our calls to Lichess HTTP shapes.
 * Explorer requires LICHESS_API_TOKEN (Bearer) as of 2026 anti-abuse changes.
 * Puzzles + cloud-eval remain public (no key).
 */
export function createLichessAdapter() {
  return {
    hasExplorerToken(): boolean {
      return Boolean(process.env.LICHESS_API_TOKEN?.trim());
    },

    async fetchOpeningExplorer(fen: string, moves = 5): Promise<RawExplorerResponse> {
      const token = process.env.LICHESS_API_TOKEN?.trim();
      if (!token) {
        throw new LichessAdapterError(
          "auth_required",
          "Opening explorer needs LICHESS_API_TOKEN. Create a free token at https://lichess.org/account/oauth/token",
        );
      }

      const url = new URL(`${EXPLORER_BASE}/lichess`);
      url.searchParams.set("fen", fen);
      url.searchParams.set("moves", String(moves));
      url.searchParams.set("variant", "standard");
      url.searchParams.append("ratings", "1600");
      url.searchParams.append("ratings", "1800");
      url.searchParams.append("ratings", "2000");

      return getJson<RawExplorerResponse>(url.toString(), token);
    },

    async fetchCloudEval(fen: string, multiPv = 1): Promise<RawCloudEval> {
      const url = new URL(`${API_BASE}/api/cloud-eval`);
      url.searchParams.set("fen", fen);
      url.searchParams.set("multiPv", String(multiPv));
      return getJson<RawCloudEval>(url.toString());
    },

    async fetchDailyPuzzle(): Promise<RawDailyPuzzle> {
      return getJson<RawDailyPuzzle>(`${API_BASE}/api/puzzle/daily`);
    },
  };
}

export const lichessAdapter = createLichessAdapter();

async function getJson<T>(url: string, bearer?: string): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), FETCH_MS);

  try {
    const headers: Record<string, string> = {
      Accept: "application/json",
      "User-Agent": USER_AGENT,
    };
    if (bearer) headers.Authorization = `Bearer ${bearer}`;

    const res = await fetch(url, {
      signal: controller.signal,
      headers,
      next: { revalidate: 300 },
    });

    if (res.status === 401 || res.status === 403) {
      throw new LichessAdapterError(
        "auth_required",
        "Lichess rejected the request (auth). Check LICHESS_API_TOKEN.",
        res.status,
      );
    }
    if (res.status === 404) {
      throw new LichessAdapterError("not_found", "Lichess resource not found.", 404);
    }
    if (!res.ok) {
      throw new LichessAdapterError(
        "upstream",
        `Lichess returned ${res.status}.`,
        res.status,
      );
    }

    return (await res.json()) as T;
  } catch (err) {
    if (err instanceof LichessAdapterError) throw err;
    if (err instanceof Error && err.name === "AbortError") {
      throw new LichessAdapterError("timeout", "Lichess request timed out.");
    }
    const cause = err instanceof Error ? (err as Error & { cause?: Error }).cause : undefined;
    const detail =
      cause instanceof Error
        ? cause.message
        : err instanceof Error
          ? err.message
          : "Lichess request failed.";
    // Common on some Windows Node installs without system CA trust
    if (/certificate|UNABLE_TO_VERIFY|SSL|TLS/i.test(detail)) {
      throw new LichessAdapterError(
        "upstream",
        "TLS to Lichess failed. Try NODE_OPTIONS=--use-system-ca when running npm run dev.",
      );
    }
    throw new LichessAdapterError("upstream", detail);
  } finally {
    clearTimeout(timer);
  }
}
