export type CoachRequest = {
  message: string;
  fen?: string;
  lessonId?: string;
};

export type CoachReply = {
  reply: string;
  matchedLessonIds: string[];
  strategy: string;
  fenNote?: string;
};

export type CoachMatchStrategy = {
  id: string;
  match: (input: {
    message: string;
    lessonId?: string;
  }) => { score: number; lessonIds: string[]; snippets: string[] } | null;
};
