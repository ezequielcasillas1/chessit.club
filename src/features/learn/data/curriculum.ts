import type { CurriculumSection } from "../types";
import { lessons } from "./lessons";

export const curriculum: CurriculumSection[] = [
  {
    id: "start-here",
    title: "Start here",
    blurb: "Board, pieces, special rules, and how games end.",
    lessonIds: ["board-squares", "pieces-moves", "special-rules", "how-to-win"],
  },
  {
    id: "chess-language",
    title: "Chess language",
    blurb: "Letters, reading moves, writing moves, and a short practice.",
    lessonIds: ["piece-letters", "reading-moves", "writing-moves", "practice-write-game"],
  },
  {
    id: "first-skills",
    title: "First skills",
    blurb: "Free pieces, counting, defense, and mate in one.",
    lessonIds: ["take-free", "attackers-defenders", "simple-defense", "mate-in-one"],
  },
  {
    id: "tactics-gym",
    title: "Tactics gym",
    blurb: "Starter patterns: forks and pins.",
    lessonIds: ["forks", "pins"],
  },
  {
    id: "practice",
    title: "Practice",
    blurb: "Play on the board and ask the coach.",
    lessonIds: ["play-with-coach"],
  },
];

export function getLessonsForSection(sectionId: string) {
  return lessons.filter((l) => l.sectionId === sectionId);
}
