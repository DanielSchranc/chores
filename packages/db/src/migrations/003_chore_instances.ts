import { sql, type Kysely } from "kysely";

export async function up(db: Kysely<unknown>): Promise<void> {
  await db.schema
    .createTable("chore_instances")
    .addColumn("id", "uuid", (col) =>
      col.primaryKey().defaultTo(sql`gen_random_uuid()`),
    )
    .addColumn("definition_id", "uuid", (col) =>
      col.notNull().references("chore_definitions.id").onDelete("cascade"),
    )
    .addColumn("due_date", "date", (col) => col.notNull())
    .addColumn("assignee_id", "uuid", (col) =>
      col.references("team_members.id").onDelete("set null"),
    )
    .addColumn("completed_at", "timestamptz")
    .addColumn("created_at", "timestamptz", (col) =>
      col.notNull().defaultTo(sql`now()`),
    )
    .addColumn("updated_at", "timestamptz", (col) =>
      col.notNull().defaultTo(sql`now()`),
    )
    .addUniqueConstraint("chore_instances_definition_id_due_date_unique", [
      "definition_id",
      "due_date",
    ])
    .execute();
}

export async function down(db: Kysely<unknown>): Promise<void> {
  await db.schema.dropTable("chore_instances").execute();
}
