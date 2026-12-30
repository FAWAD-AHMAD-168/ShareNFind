import { z } from "zod";

export const rejectSchema = z.object({
  reason: z
    .string()
    .trim()
    .min(5, "Reason must be at least 5 characters")
    .max(500, "Reason must be 500 characters or fewer"),
});

export type RejectValues = z.infer<typeof rejectSchema>;
