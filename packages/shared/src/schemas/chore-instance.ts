import { z } from "zod";

const dateStringRegex = /^\d{4}-\d{2}-\d{2}$/;
const isoTimestampRegex =
  /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:\d{2})$/;

export const ChoreInstanceSchema = z.object({
  id: z.string().min(1),
  definitionId: z.string().min(1),
  dueDate: z.string().regex(dateStringRegex, "dueDate must be YYYY-MM-DD"),
  assigneeId: z.string().optional(),
  completedAt: z
    .string()
    .regex(isoTimestampRegex, "completedAt must be an ISO timestamp")
    .optional(),
});

export type ChoreInstance = z.infer<typeof ChoreInstanceSchema>;

export const CreateChoreInstanceSchema = ChoreInstanceSchema.omit({ id: true });

export type CreateChoreInstance = z.infer<typeof CreateChoreInstanceSchema>;

export const UpdateChoreInstanceSchema = ChoreInstanceSchema.omit({
  id: true,
}).partial();

export type UpdateChoreInstance = z.infer<typeof UpdateChoreInstanceSchema>;
