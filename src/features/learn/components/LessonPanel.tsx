"use client";

import type { LessonAtom } from "../types";

type LessonPanelProps = {
  lesson: LessonAtom | null;
};

export function LessonPanel({ lesson }: LessonPanelProps) {
  if (!lesson) {
    return (
      <div className="lesson-panel is-empty">
        <p>Select a lesson from the sidebar to begin.</p>
      </div>
    );
  }

  return (
    <article className="lesson-panel" aria-live="polite">
      <p className="eyebrow">Lesson</p>
      <h2>{lesson.title}</h2>
      <p className="lesson-summary">{lesson.summary}</p>
      <ul className="lesson-body">
        {lesson.body.map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ul>
      {lesson.drillHint ? <p className="drill">Drill: {lesson.drillHint}</p> : null}
      {lesson.inspirationNote ? (
        <p className="inspiration">Theme note: {lesson.inspirationNote}</p>
      ) : null}
    </article>
  );
}
