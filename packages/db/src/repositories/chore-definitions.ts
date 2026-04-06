import type { Kysely } from "kysely";

import type {
  ChoreDefinition,
  CreateChoreDefinition,
  UpdateChoreDefinition,
} from "@chores/shared";

import type { Database, ChoreDefinitionRow } from "../types";

function mapRow(row: ChoreDefinitionRow): ChoreDefinition {
  const result: ChoreDefinition = {
    id: row.id,
    title: row.title,
    recurrence: row.recurrence,
  };

  if (row.description !== null) {
    result.description = row.description;
  }

  if (row.time !== null) {
    result.time = row.time;
  }

  if (row.default_assignee_id !== null) {
    result.defaultAssigneeId = row.default_assignee_id;
  }

  return result;
}

export async function findAll(
  db: Kysely<Database>,
): Promise<ChoreDefinition[]> {
  const rows = await db.selectFrom("chore_definitions").selectAll().execute();
  return rows.map(mapRow);
}

export async function findById(
  db: Kysely<Database>,
  id: string,
): Promise<ChoreDefinition | undefined> {
  const row = await db
    .selectFrom("chore_definitions")
    .selectAll()
    .where("id", "=", id)
    .executeTakeFirst();
  return row ? mapRow(row) : undefined;
}

export async function create(
  db: Kysely<Database>,
  input: CreateChoreDefinition,
): Promise<ChoreDefinition> {
  const row = await db
    .insertInto("chore_definitions")
    .values({
      title: input.title,
      description: input.description ?? null,
      time: input.time ?? null,
      recurrence: JSON.stringify(
        input.recurrence,
      ) as unknown as ChoreDefinitionRow["recurrence"],
      default_assignee_id: input.defaultAssigneeId ?? null,
    })
    .returningAll()
    .executeTakeFirstOrThrow();
  return mapRow(row);
}

export async function update(
  db: Kysely<Database>,
  id: string,
  input: UpdateChoreDefinition,
): Promise<ChoreDefinition | undefined> {
  const setValues: Partial<ChoreDefinitionRow> & { updated_at: Date } = {
    updated_at: new Date(),
  };

  if (input.title !== undefined) setValues.title = input.title;
  if (input.description !== undefined)
    setValues.description = input.description;
  if (input.time !== undefined) setValues.time = input.time;
  if (input.recurrence !== undefined) {
    setValues.recurrence = JSON.stringify(
      input.recurrence,
    ) as unknown as ChoreDefinitionRow["recurrence"];
  }
  if (input.defaultAssigneeId !== undefined) {
    setValues.default_assignee_id = input.defaultAssigneeId;
  }

  const row = await db
    .updateTable("chore_definitions")
    .set(setValues)
    .where("id", "=", id)
    .returningAll()
    .executeTakeFirst();
  return row ? mapRow(row) : undefined;
}

export async function remove(db: Kysely<Database>, id: string): Promise<void> {
  await db.deleteFrom("chore_definitions").where("id", "=", id).execute();
}
