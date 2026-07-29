import { z } from "zod";

/** FEN: board + turn + castling + ep + halfmove + fullmove (loose but safe). */
const fenRegex =
  /^([rnbqkpRNBQKP1-8]+\/){7}[rnbqkpRNBQKP1-8]+\s+[wb]\s+[KQkq\-]+\s+[a-h1-8\-]+\s+\d+\s+\d+$/;

export const fenQuerySchema = z.object({
  fen: z
    .string()
    .trim()
    .min(10)
    .max(120)
    .regex(fenRegex, "Invalid FEN format."),
  moves: z.coerce.number().int().min(1).max(12).optional().default(5),
});

export type FenQueryInput = z.infer<typeof fenQuerySchema>;

export const puzzleQuerySchema = z.object({
  kind: z.enum(["daily"]).optional().default("daily"),
});
