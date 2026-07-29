"use client";

import { curriculum } from "../data/curriculum";
import { lessonById } from "../data/lessons";
import type { LessonAtom } from "../types";

type LearnSidebarProps = {
  activeLessonId: string | null;
  onSelectLesson: (lesson: LessonAtom) => void;
  open: boolean;
  onClose: () => void;
};

export function LearnSidebar({
  activeLessonId,
  onSelectLesson,
  open,
  onClose,
}: LearnSidebarProps) {
  return (
    <>
      <div
        className={`drawer-backdrop ${open ? "is-open" : ""}`}
        onClick={onClose}
        aria-hidden={!open}
      />
      <aside
        id="learn-drawer"
        className={`learn-sidebar ${open ? "is-open" : ""}`}
        aria-label="Learn curriculum"
      >
        <div className="sidebar-brand">
          <p className="eyebrow">Curriculum</p>
          <h2>Learn path</h2>
          <p className="sidebar-lede">
            Short original lessons. Pick one to load a practice position and coach context.
          </p>
        </div>

        <nav className="curriculum-nav">
          {curriculum.map((section) => (
            <section key={section.id} className="curriculum-section">
              <h3>{section.title}</h3>
              <p className="section-blurb">{section.blurb}</p>
              <ul>
                {section.lessonIds.map((id) => {
                  const lesson = lessonById[id];
                  if (!lesson) return null;
                  const active = activeLessonId === lesson.id;
                  return (
                    <li key={lesson.id}>
                      <button
                        type="button"
                        className={`lesson-link ${active ? "is-active" : ""}`}
                        onClick={() => {
                          onSelectLesson(lesson);
                          onClose();
                        }}
                        aria-current={active ? "true" : undefined}
                      >
                        <span>{lesson.title}</span>
                        <small>{lesson.summary}</small>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </nav>
      </aside>
    </>
  );
}
