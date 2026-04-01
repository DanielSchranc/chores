import type { Context } from "./context";
import { teamMembersRouter } from "./routers/team-members";
import { choreDefinitionsRouter } from "./routers/chore-definitions";

export { o } from "./builder";
export type { Context };

export const router = {
	teamMembers: teamMembersRouter,
	choreDefinitions: choreDefinitionsRouter,
};
