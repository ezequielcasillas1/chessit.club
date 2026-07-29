import { NextResponse } from "next/server";
import { lichessFacade } from "@/features/lichess/lib/facade";
import { puzzleQuerySchema } from "@/features/lichess/lib/schema";
import { LichessAdapterError } from "@/features/lichess/types";

/**
 * BFF Facade route — Lichess daily puzzle (public, no API key).
 */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const parsed = puzzleQuerySchema.safeParse({
    kind: searchParams.get("kind") ?? "daily",
  });

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid query.", details: parsed.error.flatten() },
      { status: 400 },
    );
  }

  try {
    const puzzle = await lichessFacade.getDailyPuzzle();
    console.info("[puzzles]", { id: puzzle.id, rating: puzzle.rating });
    return NextResponse.json(puzzle);
  } catch (err) {
    if (err instanceof LichessAdapterError) {
      const status =
        err.code === "not_found" ? 404 : err.code === "timeout" ? 504 : 502;
      console.warn("[puzzles]", { code: err.code, status });
      return NextResponse.json({ error: err.message, code: err.code }, { status });
    }
    console.error("[puzzles]", err);
    return NextResponse.json({ error: "Unexpected puzzle error." }, { status: 500 });
  }
}
