import { os } from "@orpc/server";
import type { Context } from "./context";
import { teamMembersRouter } from "./routers/team-members";

export const o = os.$context<Context>();

export const router = {
	teamMembers: teamMembersRouter,
};
