import { lessons, lessonById } from "./lessons";
import type { LessonAtom } from "../types";

/**
 * Read repository for lesson atoms (CRUD practice: single access seam).
 * Writes deferred — seed data is versioned in source for MVP.
 */
export const lessonRepository = {
  list(): LessonAtom[] {
    return lessons;
  },
  getById(id: string): LessonAtom | undefined {
    return lessonById[id];
  },
  searchByTag(tag: string): LessonAtom[] {
    const needle = tag.toLowerCase();
    return lessons.filter((l) => l.tags.some((t) => t.toLowerCase().includes(needle)));
  },
};
