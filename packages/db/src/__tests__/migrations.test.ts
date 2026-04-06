import { describe, it, expect, vi } from "vitest";

// We test migrations using a mock Kysely builder so no live DB is needed.
// The important invariants are:
//   1. `up` calls createTable with the correct table name
//   2. `down` calls dropTable with the correct table name
//   3. Both functions are exported and return Promises

function makeMockBuilder(tableName: string) {
  const columnCalls: string[] = [];
  const execute = vi.fn().mockResolvedValue(undefined);

  const colBuilder = {
    primaryKey: vi.fn().mockReturnThis(),
    defaultTo: vi.fn().mockReturnThis(),
    notNull: vi.fn().mockReturnThis(),
    references: vi.fn().mockReturnThis(),
    onDelete: vi.fn().mockReturnThis(),
    unique: vi.fn().mockReturnThis(),
  };

  const tableBuilder = {
    addColumn: vi.fn((name: string) => {
      columnCalls.push(name);
      return tableBuilder;
    }),
    addUniqueConstraint: vi.fn().mockReturnThis(),
    execute,
  };

  const dropBuilder = { execute };

  const schema = {
    createTable: vi.fn((name: string) =>
      name === tableName ? tableBuilder : { execute: vi.fn() },
    ),
    dropTable: vi.fn((name: string) =>
      name === tableName ? dropBuilder : { execute: vi.fn() },
    ),
  };

  const db = { schema, selectFrom: vi.fn() };

  return {
    db,
    schema,
    tableBuilder,
    dropBuilder,
    execute,
    columnCalls,
    colBuilder,
  };
}

describe("migration 001_team_members", () => {
  it("up: creates team_members table with correct columns", async () => {
    const { db, schema, tableBuilder, execute } =
      makeMockBuilder("team_members");

    const { up } = await import("../migrations/001_team_members");

    await up(db as unknown as Parameters<typeof up>[0]);

    expect(schema.createTable).toHaveBeenCalledWith("team_members");
    const columns = tableBuilder.addColumn.mock.calls.map((c) => c[0]);
    expect(columns).toEqual(
      expect.arrayContaining([
        "id",
        "name",
        "color",
        "created_at",
        "updated_at",
      ]),
    );
    expect(execute).toHaveBeenCalled();
  });

  it("down: drops team_members table", async () => {
    const { db, schema, execute } = makeMockBuilder("team_members");

    const { down } = await import("../migrations/001_team_members");

    await down(db as unknown as Parameters<typeof down>[0]);

    expect(schema.dropTable).toHaveBeenCalledWith("team_members");
    expect(execute).toHaveBeenCalled();
  });
});

describe("migration 002_chore_definitions", () => {
  it("up: creates chore_definitions table with correct columns", async () => {
    const { db, schema, tableBuilder, execute } =
      makeMockBuilder("chore_definitions");

    const { up } = await import("../migrations/002_chore_definitions");

    await up(db as unknown as Parameters<typeof up>[0]);

    expect(schema.createTable).toHaveBeenCalledWith("chore_definitions");
    const columns = tableBuilder.addColumn.mock.calls.map((c) => c[0]);
    expect(columns).toEqual(
      expect.arrayContaining([
        "id",
        "title",
        "description",
        "time",
        "recurrence",
        "default_assignee_id",
        "created_at",
        "updated_at",
      ]),
    );
    expect(execute).toHaveBeenCalled();
  });

  it("down: drops chore_definitions table", async () => {
    const { db, schema, execute } = makeMockBuilder("chore_definitions");

    const { down } = await import("../migrations/002_chore_definitions");

    await down(db as unknown as Parameters<typeof down>[0]);

    expect(schema.dropTable).toHaveBeenCalledWith("chore_definitions");
    expect(execute).toHaveBeenCalled();
  });
});

describe("migration 003_chore_instances", () => {
  it("up: creates chore_instances table with correct columns", async () => {
    const { db, schema, tableBuilder, execute } =
      makeMockBuilder("chore_instances");

    const { up } = await import("../migrations/003_chore_instances");

    await up(db as unknown as Parameters<typeof up>[0]);

    expect(schema.createTable).toHaveBeenCalledWith("chore_instances");
    const columns = tableBuilder.addColumn.mock.calls.map((c) => c[0]);
    expect(columns).toEqual(
      expect.arrayContaining([
        "id",
        "definition_id",
        "due_date",
        "assignee_id",
        "completed_at",
        "created_at",
        "updated_at",
      ]),
    );
    expect(execute).toHaveBeenCalled();
  });

  it("up: adds unique constraint on (definition_id, due_date)", async () => {
    const { db, tableBuilder, execute } = makeMockBuilder("chore_instances");

    const { up } = await import("../migrations/003_chore_instances");

    await up(db as unknown as Parameters<typeof up>[0]);

    expect(tableBuilder.addUniqueConstraint).toHaveBeenCalled();
    const [constraintName, cols] =
      tableBuilder.addUniqueConstraint.mock.calls[0] ?? [];
    expect(cols).toEqual(expect.arrayContaining(["definition_id", "due_date"]));
    expect(constraintName).toEqual(
      "chore_instances_definition_id_due_date_unique",
    );
    expect(execute).toHaveBeenCalled();
  });

  it("down: drops chore_instances table", async () => {
    const { db, schema, execute } = makeMockBuilder("chore_instances");

    const { down } = await import("../migrations/003_chore_instances");

    await down(db as unknown as Parameters<typeof down>[0]);

    expect(schema.dropTable).toHaveBeenCalledWith("chore_instances");
    expect(execute).toHaveBeenCalled();
  });
});
