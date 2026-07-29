import { NextResponse } from "next/server";
import { lichessFacade } from "@/features/lichess/lib/facade";
import { fenQuerySchema } from "@/features/lichess/lib/schema";
import { LichessAdapterError } from "@/features/lichess/types";

/**
 * BFF Facade route — position insight via Lichess.
 * Prefer opening explorer when LICHESS_API_TOKEN is set; else public cloud-eval.
 */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const parsed = fenQuerySchema.safeParse({
    fen: searchParams.get("fen") ?? undefined,
    moves: searchParams.get("moves") ?? undefined,
  });

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid query.", details: parsed.error.flatten() },
      { status: 400 },
    );
  }

  try {
    const insight = await lichessFacade.getPositionInsight(
      parsed.data.fen,
      parsed.data.moves,
    );
    console.info("[openings]", {
      fenLen: parsed.data.fen.length,
      kind: insight.kind,
    });
    return NextResponse.json(insight);
  } catch (err) {
    return mapLichessError(err);
  }
}

function mapLichessError(err: unknown) {
  if (err instanceof LichessAdapterError) {
    const status =
      err.code === "invalid_fen"
        ? 400
        : err.code === "not_found"
          ? 404
          : err.code === "auth_required"
            ? 401
            : err.code === "timeout"
              ? 504
              : 502;
    console.warn("[openings]", { code: err.code, status });
    return NextResponse.json({ error: err.message, code: err.code }, { status });
  }
  console.error("[openings]", err);
  return NextResponse.json({ error: "Unexpected openings error." }, { status: 500 });
}
