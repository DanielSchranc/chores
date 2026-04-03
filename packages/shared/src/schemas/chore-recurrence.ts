import { z } from "zod";

export const ChoreRecurrenceTypeSchema = z.enum([
  "once",
  "daily",
  "weekly",
  "monthly",
  "custom",
]);

export type ChoreRecurrenceType = z.infer<typeof ChoreRecurrenceTypeSchema>;

const dateStringRegex = /^\d{4}-\d{2}-\d{2}$/;

export const ChoreRecurrenceSchema = z.object({
  type: ChoreRecurrenceTypeSchema,
  interval: z.number().int().min(1).optional(),
  intervalUnit: z.enum(["days", "weeks"]).optional(),
  daysOfWeek: z.array(z.number().int().min(0).max(6)).optional(),
  dayOfMonth: z.number().int().min(1).max(31).optional(),
  startDate: z.string().regex(dateStringRegex, "startDate must be YYYY-MM-DD"),
  endDate: z
    .string()
    .regex(dateStringRegex, "endDate must be YYYY-MM-DD")
    .optional(),
});

export type ChoreRecurrence = z.infer<typeof ChoreRecurrenceSchema>;
