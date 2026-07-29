export type LessonAtom = {
  id: string;
  sectionId: string;
  title: string;
  summary: string;
  body: string[];
  tags: string[];
  prompts: string[];
  answers: string[];
  fen?: string;
  drillHint?: string;
  inspirationNote?: string;
};

export type CurriculumSection = {
  id: string;
  title: string;
  blurb: string;
  lessonIds: string[];
};
