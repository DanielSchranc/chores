import { ORPCError } from "@orpc/server";
import { z } from "zod";

import {
  findAllTeamMembers,
  createTeamMember,
  updateTeamMember,
  removeTeamMember,
} from "@chores/db";
import { CreateTeamMemberSchema, UpdateTeamMemberSchema } from "@chores/shared";

import { o } from "@/server/rpc/builder";

export const teamMembersRouter = {
  list: o.handler(async ({ context }) => {
    return findAllTeamMembers(context.db);
  }),

  create: o
    .input(CreateTeamMemberSchema)
    .handler(async ({ input, context }) => {
      return createTeamMember(context.db, input);
    }),

  update: o
    .input(z.object({ id: z.string() }).merge(UpdateTeamMemberSchema))
    .handler(async ({ input, context }) => {
      const { id, ...rest } = input;
      const result = await updateTeamMember(context.db, id, rest);
      if (result === undefined) {
        throw new ORPCError("NOT_FOUND", {
          message: `TeamMember with id "${id}" not found`,
        });
      }
      return result;
    }),

  remove: o
    .input(z.object({ id: z.string() }))
    .handler(async ({ input, context }) => {
      await removeTeamMember(context.db, input.id);
      return { success: true as const };
    }),
};
