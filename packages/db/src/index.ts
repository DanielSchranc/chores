export { createDb } from "./client";
export type {
  Database,
  TeamMemberRow,
  ChoreDefinitionRow,
  ChoreInstanceRow,
} from "./types";
export { createMigrator, runMigrations } from "./migrator";

export {
  findAll as findAllTeamMembers,
  findById as findTeamMemberById,
  create as createTeamMember,
  update as updateTeamMember,
  remove as removeTeamMember,
} from "./repositories/team-members";

export {
  findAll as findAllChoreDefinitions,
  findById as findChoreDefinitionById,
  create as createChoreDefinition,
  update as updateChoreDefinition,
  remove as removeChoreDefinition,
} from "./repositories/chore-definitions";

export {
  findAll as findAllChoreInstances,
  findById as findChoreInstanceById,
  findByDateRange as findChoreInstancesByDateRange,
  upsert as upsertChoreInstance,
  update as updateChoreInstance,
  remove as removeChoreInstance,
  removeByDefinitionId as removeChoreInstancesByDefinitionId,
} from "./repositories/chore-instances";
