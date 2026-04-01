import type { ChoreRecurrence } from "@chores/shared";

export interface TeamMemberRow {
	id: string;
	name: string;
	color: string;
	created_at: Date;
	updated_at: Date;
}

export interface ChoreDefinitionRow {
	id: string;
	title: string;
	description: string | null;
	time: string | null;
	recurrence: ChoreRecurrence;
	default_assignee_id: string | null;
	created_at: Date;
	updated_at: Date;
}

export interface ChoreInstanceRow {
	id: string;
	definition_id: string;
	due_date: string;
	assignee_id: string | null;
	completed_at: Date | null;
	created_at: Date;
	updated_at: Date;
}

export interface Database {
	team_members: TeamMemberRow;
	chore_definitions: ChoreDefinitionRow;
	chore_instances: ChoreInstanceRow;
}
