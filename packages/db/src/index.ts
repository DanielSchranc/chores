export { createDb } from "./client.ts";
export type {
	Database,
	TeamMemberRow,
	ChoreDefinitionRow,
	ChoreInstanceRow,
} from "./types.ts";
export { createMigrator, runMigrations } from "./migrator.ts";

export {
	findAll as findAllTeamMembers,
	findById as findTeamMemberById,
	create as createTeamMember,
	update as updateTeamMember,
	remove as removeTeamMember,
} from "./repositories/team-members.ts";

export {
	findAll as findAllChoreDefinitions,
	findById as findChoreDefinitionById,
	create as createChoreDefinition,
	update as updateChoreDefinition,
	remove as removeChoreDefinition,
} from "./repositories/chore-definitions.ts";

export {
	findAll as findAllChoreInstances,
	findById as findChoreInstanceById,
	findByDateRange as findChoreInstancesByDateRange,
	upsert as upsertChoreInstance,
	update as updateChoreInstance,
	remove as removeChoreInstance,
	removeByDefinitionId as removeChoreInstancesByDefinitionId,
} from "./repositories/chore-instances.ts";
