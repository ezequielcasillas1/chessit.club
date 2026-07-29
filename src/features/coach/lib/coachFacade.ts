import { Chess } from "chess.js";
import { lessons, lessonById } from "@/features/learn/data/lessons";
import { defaultStrategies } from "./matchStrategy";
import type { CoachMatchStrategy, CoachReply, CoachRequest } from "./types";

/**
 * Facade over lesson-bank matching strategies.
 * Keeps route handlers thin; swap in an LLM Strategy later without UI changes.
 */
export function createCoachFacade(strategies: CoachMatchStrategy[] = defaultStrategies) {
  return {
    answer(request: CoachRequest): CoachReply {
      const message = request.message.trim();
      if (!message) {
        return {
          reply: "Type a chess question — for example: “What is castling?” or “How do I write Nf3?”",
          matchedLessonIds: [],
          strategy: "empty",
        };
      }

      let best: {
        score: number;
        lessonIds: string[];
        snippets: string[];
        strategy: string;
      } | null = null;

      for (const strategy of strategies) {
        const result = strategy.match({ message, lessonId: request.lessonId });
        if (!result) continue;
        if (!best || result.score > best.score) {
          best = { ...result, strategy: strategy.id };
        }
        // first non-fallback decisive hit can short-circuit when strong
        if (result.score >= 8 && strategy.id !== "fallback") break;
      }

      const picked = best ?? {
        score: 0,
        lessonIds: [],
        snippets: ["Pick a lesson from the sidebar, then ask me about it."],
        strategy: "none",
      };

      const fenNote = describeFen(request.fen);
      const lessonTitles = picked.lessonIds
        .map((id) => lessonById[id]?.title)
        .filter(Boolean)
        .join(", ");

      const replyParts = [...picked.snippets];
      if (lessonTitles && picked.strategy !== "fallback") {
        replyParts.push(`(From: ${lessonTitles})`);
      }
      if (fenNote) replyParts.push(fenNote);

      const active = request.lessonId ? lessonById[request.lessonId] : undefined;
      if (active?.drillHint && picked.lessonIds.includes(active.id)) {
        replyParts.push(`Drill: ${active.drillHint}`);
      }

      return {
        reply: replyParts.filter(Boolean).join("\n\n"),
        matchedLessonIds: picked.lessonIds,
        strategy: picked.strategy,
        fenNote,
      };
    },

    listTopics() {
      return lessons.map((l) => ({ id: l.id, title: l.title, tags: l.tags }));
    },
  };
}

export const coachFacade = createCoachFacade();

function describeFen(fen?: string): string | undefined {
  if (!fen) return undefined;
  try {
    const chess = new Chess(fen);
    const turn = chess.turn() === "w" ? "White" : "Black";
    if (chess.isCheckmate()) return `Board note: ${turn} is checkmated.`;
    if (chess.isCheck()) return `Board note: ${turn} to move is in check.`;
    if (chess.isStalemate()) return `Board note: stalemate — draw.`;
    if (chess.isDraw()) return `Board note: the position is a draw by the rules engine.`;
    return `Board note: ${turn} to move.`;
  } catch {
    return "Board note: I could not read that FEN, but I can still answer from lessons.";
  }
}
