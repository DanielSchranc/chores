import { z } from "zod";

import {
  findAllChoreInstances,
  findChoreInstancesByDateRange,
  upsertChoreInstance,
  removeChoreInstancesByDefinitionId,
} from "@chores/db";
import { CreateChoreInstanceSchema } from "@chores/shared";

import { o } from "../builder";

export const choreInstancesRouter = {
  list: o
    .input(
      z.object({
        startDate: z.string().optional(),
        endDate: z.string().optional(),
      }),
    )
    .handler(async ({ input, context }) => {
      if (input.startDate !== undefined && input.endDate !== undefined) {
        return findChoreInstancesByDateRange(
          context.db,
          input.startDate,
          input.endDate,
        );
      }
      return findAllChoreInstances(context.db);
    }),

  upsert: o
    .input(CreateChoreInstanceSchema)
    .handler(async ({ input, context }) => {
      return upsertChoreInstance(context.db, input);
    }),

  markComplete: o
    .input(
      z.object({
        definitionId: z.string(),
        dueDate: z.string(),
        assigneeId: z.string().optional(),
      }),
    )
    .handler(async ({ input, context }) => {
      return upsertChoreInstance(context.db, {
        ...input,
        completedAt: new Date().toISOString(),
      });
    }),

  markIncomplete: o
    .input(
      z.object({
        definitionId: z.string(),
        dueDate: z.string(),
      }),
    )
    .handler(async ({ input, context }) => {
      return upsertChoreInstance(context.db, {
        ...input,
        completedAt: undefined,
      });
    }),

  reassign: o
    .input(
      z.object({
        definitionId: z.string(),
        dueDate: z.string(),
        assigneeId: z.string().optional(),
      }),
    )
    .handler(async ({ input, context }) => {
      return upsertChoreInstance(context.db, {
        definitionId: input.definitionId,
        dueDate: input.dueDate,
        assigneeId: input.assigneeId,
      });
    }),

  removeForDefinition: o
    .input(z.object({ definitionId: z.string() }))
    .handler(async ({ input, context }) => {
      await removeChoreInstancesByDefinitionId(context.db, input.definitionId);
      return { success: true as const };
    }),
};
