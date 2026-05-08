import type { Kysely } from "kysely";

import type {
  ChoreInstance,
  CreateChoreInstance,
  UpdateChoreInstance,
} from "@chores/shared";

import type { Database, ChoreInstanceRow } from "../types";

function mapRow(row: ChoreInstanceRow): ChoreInstance {
  const result: ChoreInstance = {
    id: row.id,
    definitionId: row.definition_id,
    dueDate: row.due_date,
  };

  if (row.assignee_id != null) {
    result.assigneeId = row.assignee_id;
  }

  if (row.completed_at != null) {
    result.completedAt = row.completed_at.toISOString();
  }

  return result;
}

export async function findAll(db: Kysely<Database>): Promise<ChoreInstance[]> {
  const rows = await db.selectFrom("chore_instances").selectAll().execute();
  return rows.map(mapRow);
}

export async function findById(
  db: Kysely<Database>,
  id: string,
): Promise<ChoreInstance | undefined> {
  const row = await db
    .selectFrom("chore_instances")
    .selectAll()
    .where("id", "=", id)
    .executeTakeFirst();
  return row ? mapRow(row) : undefined;
}

export async function findByDateRange(
  db: Kysely<Database>,
  startDate: string,
  endDate: string,
): Promise<ChoreInstance[]> {
  const rows = await db
    .selectFrom("chore_instances")
    .selectAll()
    .where("due_date", ">=", startDate)
    .where("due_date", "<=", endDate)
    .execute();

  return rows.map(mapRow);
}

export async function upsert(
  db: Kysely<Database>,
  input: CreateChoreInstance,
): Promise<ChoreInstance> {
  const conflictUpdate: {
    updated_at: Date;
    assignee_id?: string | null;
    completed_at?: Date | null;
  } = { updated_at: new Date() };

  if ("assigneeId" in input) {
    conflictUpdate.assignee_id = input.assigneeId ?? null;
  }

  if ("completedAt" in input) {
    conflictUpdate.completed_at = input.completedAt
      ? new Date(input.completedAt)
      : null;
  }

  const row = await db
    .insertInto("chore_instances")
    .values({
      definition_id: input.definitionId,
      due_date: input.dueDate,
      assignee_id: input.assigneeId ?? null,
      completed_at: input.completedAt ? new Date(input.completedAt) : null,
    })
    .onConflict((oc) =>
      oc.columns(["definition_id", "due_date"]).doUpdateSet(conflictUpdate),
    )
    .returningAll()
    .executeTakeFirstOrThrow();

  return mapRow(row);
}

export async function update(
  db: Kysely<Database>,
  id: string,
  input: UpdateChoreInstance,
): Promise<ChoreInstance | undefined> {
  const setValues: Partial<ChoreInstanceRow> & { updated_at: Date } = {
    updated_at: new Date(),
  };

  if (input.definitionId !== undefined) {
    setValues.definition_id = input.definitionId;
  }

  if (input.dueDate !== undefined) {
    setValues.due_date = input.dueDate;
  }

  if (input.assigneeId !== undefined) {
    setValues.assignee_id = input.assigneeId;
  }

  if (input.completedAt !== undefined) {
    setValues.completed_at = input.completedAt
      ? new Date(input.completedAt)
      : null;
  }

  const row = await db
    .updateTable("chore_instances")
    .set(setValues)
    .where("id", "=", id)
    .returningAll()
    .executeTakeFirst();

  return row ? mapRow(row) : undefined;
}

export async function remove(db: Kysely<Database>, id: string): Promise<void> {
  await db.deleteFrom("chore_instances").where("id", "=", id).execute();
}

export async function removeByDefinitionId(
  db: Kysely<Database>,
  definitionId: string,
): Promise<void> {
  await db
    .deleteFrom("chore_instances")
    .where("definition_id", "=", definitionId)
    .execute();
}
