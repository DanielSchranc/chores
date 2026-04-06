import type { Generated, Selectable } from "kysely";

import type { ChoreRecurrence } from "@chores/shared";

export interface TeamMemberTable {
  id: Generated<string>;
  name: string;
  color: string;
  created_at: Generated<Date>;
  updated_at: Generated<Date>;
}

export interface ChoreDefinitionTable {
  id: Generated<string>;
  title: string;
  description: string | null;
  time: string | null;
  recurrence: ChoreRecurrence;
  default_assignee_id: string | null;
  created_at: Generated<Date>;
  updated_at: Generated<Date>;
}

export interface ChoreInstanceTable {
  id: Generated<string>;
  definition_id: string;
  due_date: string;
  assignee_id: string | null;
  completed_at: Date | null;
  created_at: Generated<Date>;
  updated_at: Generated<Date>;
}

export interface Database {
  team_members: TeamMemberTable;
  chore_definitions: ChoreDefinitionTable;
  chore_instances: ChoreInstanceTable;
}

// Selectable row types (plain TS types after DB read — no Generated wrapper)
export type TeamMemberRow = Selectable<TeamMemberTable>;
export type ChoreDefinitionRow = Selectable<ChoreDefinitionTable>;
export type ChoreInstanceRow = Selectable<ChoreInstanceTable>;
