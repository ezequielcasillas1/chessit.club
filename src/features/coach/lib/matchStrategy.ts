import { lessons } from "@/features/learn/data/lessons";
import type { CoachMatchStrategy } from "./types";

function normalize(text: string) {
  return text.toLowerCase().replace(/[^a-z0-9+\s#]/g, " ").replace(/\s+/g, " ").trim();
}

function tokenize(text: string) {
  return normalize(text).split(" ").filter((t) => t.length > 1);
}

/** Prefer the active lesson when the user is clearly asking about it. */
export const activeLessonStrategy: CoachMatchStrategy = {
  id: "active-lesson",
  match({ message, lessonId }) {
    if (!lessonId) return null;
    const lesson = lessons.find((l) => l.id === lessonId);
    if (!lesson) return null;
    const tokens = tokenize(message);
    const hay = normalize([lesson.title, lesson.summary, ...lesson.tags, ...lesson.prompts].join(" "));
    const hits = tokens.filter((t) => hay.includes(t)).length;
    if (hits === 0 && !/this lesson|explain|help|what|how|why|tell me/.test(normalize(message))) {
      return null;
    }
    return {
      score: 10 + hits,
      lessonIds: [lesson.id],
      snippets: [lesson.answers[0] ?? lesson.summary, ...lesson.body.slice(0, 1)],
    };
  },
};

/** Keyword / tag / prompt lookup across the lesson bank. */
export const keywordBankStrategy: CoachMatchStrategy = {
  id: "keyword-bank",
  match({ message }) {
    const tokens = new Set(tokenize(message));
    if (tokens.size === 0) return null;

    const scored = lessons
      .map((lesson) => {
        const bag = new Set(
          tokenize([lesson.title, ...lesson.tags, ...lesson.prompts, lesson.summary].join(" ")),
        );
        let score = 0;
        for (const t of tokens) {
          if (bag.has(t)) score += 2;
          else if ([...bag].some((b) => b.includes(t) || t.includes(b))) score += 1;
        }
        for (const prompt of lesson.prompts) {
          if (normalize(message).includes(normalize(prompt))) score += 4;
        }
        return { lesson, score };
      })
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score);

    if (scored.length === 0) return null;
    const top = scored.slice(0, 2);
    return {
      score: top[0].score,
      lessonIds: top.map((t) => t.lesson.id),
      snippets: top.flatMap((t) => [t.lesson.answers[0] ?? t.lesson.summary]),
    };
  },
};

/** Friendly fallback when nothing matches. */
export const fallbackStrategy: CoachMatchStrategy = {
  id: "fallback",
  match() {
    const practice = lessons.find((l) => l.id === "play-with-coach");
    return {
      score: 0,
      lessonIds: practice ? [practice.id] : [],
      snippets: [
        practice?.answers[0] ??
          "Ask me about pieces, notation, checkmate, forks, or pins — or pick a lesson in the sidebar.",
      ],
    };
  },
};

export const defaultStrategies: CoachMatchStrategy[] = [
  activeLessonStrategy,
  keywordBankStrategy,
  fallbackStrategy,
];
