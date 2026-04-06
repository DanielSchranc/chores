import type { Kysely } from "kysely";

import type {
  TeamMember,
  CreateTeamMember,
  UpdateTeamMember,
} from "@chores/shared";

import type { Database, TeamMemberRow } from "../types";

function mapRow(row: TeamMemberRow): TeamMember {
  return {
    id: row.id,
    name: row.name,
    color: row.color,
  };
}

export async function findAll(db: Kysely<Database>): Promise<TeamMember[]> {
  const rows = await db.selectFrom("team_members").selectAll().execute();
  return rows.map(mapRow);
}

export async function findById(
  db: Kysely<Database>,
  id: string,
): Promise<TeamMember | undefined> {
  const row = await db
    .selectFrom("team_members")
    .selectAll()
    .where("id", "=", id)
    .executeTakeFirst();
  return row ? mapRow(row) : undefined;
}

export async function create(
  db: Kysely<Database>,
  input: CreateTeamMember,
): Promise<TeamMember> {
  const row = await db
    .insertInto("team_members")
    .values({
      name: input.name,
      color: input.color,
    })
    .returningAll()
    .executeTakeFirstOrThrow();
  return mapRow(row);
}

export async function update(
  db: Kysely<Database>,
  id: string,
  input: UpdateTeamMember,
): Promise<TeamMember | undefined> {
  const row = await db
    .updateTable("team_members")
    .set({
      ...(input.name !== undefined && { name: input.name }),
      ...(input.color !== undefined && { color: input.color }),
      updated_at: new Date(),
    })
    .where("id", "=", id)
    .returningAll()
    .executeTakeFirst();
  return row ? mapRow(row) : undefined;
}

export async function remove(db: Kysely<Database>, id: string): Promise<void> {
  await db.deleteFrom("team_members").where("id", "=", id).execute();
}
