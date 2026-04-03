import type { Context } from "./context";
import { teamMembersRouter } from "./routers/team-members";
import { choreDefinitionsRouter } from "./routers/chore-definitions";
import { choreInstancesRouter } from "./routers/chore-instances";

export { o } from "./builder";
export type { Context };

export const router = {
  teamMembers: teamMembersRouter,
  choreDefinitions: choreDefinitionsRouter,
  choreInstances: choreInstancesRouter,
};
