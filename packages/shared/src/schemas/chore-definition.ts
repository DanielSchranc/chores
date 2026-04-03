import { z } from "zod";

import { ChoreRecurrenceSchema } from "./chore-recurrence";

const timeRegex = /^([01]\d|2[0-3]):([0-5]\d)$/;

export const ChoreDefinitionSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  description: z.string().optional(),
  time: z
    .string()
    .regex(timeRegex, "time must be HH:MM in 24-hour format")
    .optional(),
  recurrence: ChoreRecurrenceSchema,
  defaultAssigneeId: z.string().optional(),
});

export type ChoreDefinition = z.infer<typeof ChoreDefinitionSchema>;

export const CreateChoreDefinitionSchema = ChoreDefinitionSchema.omit({
  id: true,
});

export type CreateChoreDefinition = z.infer<typeof CreateChoreDefinitionSchema>;

export const UpdateChoreDefinitionSchema = ChoreDefinitionSchema.omit({
  id: true,
}).partial();

export type UpdateChoreDefinition = z.infer<typeof UpdateChoreDefinitionSchema>;
