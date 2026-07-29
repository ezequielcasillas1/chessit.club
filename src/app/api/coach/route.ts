import { NextResponse } from "next/server";
import { coachFacade } from "@/features/coach/lib/coachFacade";
import { coachRequestSchema } from "@/features/coach/lib/schema";
import { lichessFacade } from "@/features/lichess/lib/facade";
import { wantsOpeningEnrichment } from "@/features/lichess/lib/openingIntent";

/**
 * Deterministic coach API — lesson-bank lookup, no LLM.
 * Optional Lichess opening enrichment when the user asks about openings + FEN present.
 * Accountability: structured JSON + strategy id for debugging.
 */
export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = coachRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid request.", details: parsed.error.flatten() },
      { status: 400 },
    );
  }

  const result = coachFacade.answer(parsed.data);
  let enrichment: string | undefined;

  if (parsed.data.fen && wantsOpeningEnrichment(parsed.data.message)) {
    const blurb = await lichessFacade.getOpeningCoachBlurb(parsed.data.fen);
    if (blurb) {
      result.reply = `${result.reply}\n\n${blurb}`;
      enrichment = "lichess-explorer";
    }
  }

  console.info("[coach]", {
    strategy: result.strategy,
    lessonIds: result.matchedLessonIds,
    messageLen: parsed.data.message.length,
    enrichment: enrichment ?? null,
  });

  return NextResponse.json({ ...result, enrichment });
}
