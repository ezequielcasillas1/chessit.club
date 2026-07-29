import { z } from "zod";

/** Input validation for coach API (CRUD-style reliability + security). */
export const coachRequestSchema = z.object({
  message: z.string().trim().min(1).max(500),
  fen: z.string().trim().max(120).optional(),
  lessonId: z.string().trim().max(80).optional(),
});

export type CoachRequestInput = z.infer<typeof coachRequestSchema>;
