import { ORPCError } from "@orpc/server";
import { z } from "zod";

import {
  findAllChoreDefinitions,
  createChoreDefinition,
  updateChoreDefinition,
  removeChoreDefinition,
} from "@chores/db";
import {
  CreateChoreDefinitionSchema,
  UpdateChoreDefinitionSchema,
} from "@chores/shared";

import { o } from "../builder";

export const choreDefinitionsRouter = {
  list: o.handler(async ({ context }) => {
    return findAllChoreDefinitions(context.db);
  }),

  create: o
    .input(CreateChoreDefinitionSchema)
    .handler(async ({ input, context }) => {
      return createChoreDefinition(context.db, input);
    }),

  update: o
    .input(z.object({ id: z.string() }).merge(UpdateChoreDefinitionSchema))
    .handler(async ({ input, context }) => {
      const { id, ...rest } = input;
      const result = await updateChoreDefinition(context.db, id, rest);
      if (result === undefined) {
        throw new ORPCError("NOT_FOUND", {
          message: `ChoreDefinition with id "${id}" not found`,
        });
      }
      return result;
    }),

  remove: o
    .input(z.object({ id: z.string() }))
    .handler(async ({ input, context }) => {
      await removeChoreDefinition(context.db, input.id);
      return { success: true as const };
    }),
};
