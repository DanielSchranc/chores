import type { Kysely } from "kysely";
import { describe, it, expect, vi } from "vitest";

import type {
  TeamMember,
  CreateTeamMember,
  UpdateTeamMember,
  ChoreDefinition,
  CreateChoreDefinition,
  UpdateChoreDefinition,
  ChoreInstance,
  CreateChoreInstance,
  UpdateChoreInstance,
} from "@chores/shared";

import type {
  Database,
  TeamMemberRow,
  ChoreDefinitionRow,
  ChoreInstanceRow,
} from "../types";

// ─── Helpers ─────────────────────────────────────────────────────────────────

function makeTeamMemberRow(
  overrides: Partial<TeamMemberRow> = {},
): TeamMemberRow {
  return {
    id: "tm-1",
    name: "Alice",
    color: "#ff0000",
    created_at: new Date("2024-01-01"),
    updated_at: new Date("2024-01-02"),
    ...overrides,
  };
}

function makeChoreDefinitionRow(
  overrides: Partial<ChoreDefinitionRow> = {},
): ChoreDefinitionRow {
  return {
    id: "cd-1",
    title: "Dishes",
    description: null,
    time: null,
    recurrence: { type: "daily", startDate: "2024-01-01" },
    default_assignee_id: null,
    created_at: new Date("2024-01-01"),
    updated_at: new Date("2024-01-02"),
    ...overrides,
  };
}

function makeChoreInstanceRow(
  overrides: Partial<ChoreInstanceRow> = {},
): ChoreInstanceRow {
  return {
    id: "ci-1",
    definition_id: "cd-1",
    due_date: "2024-06-15",
    assignee_id: null,
    completed_at: null,
    created_at: new Date("2024-01-01"),
    updated_at: new Date("2024-01-02"),
    ...overrides,
  };
}

/**
 * Build a minimal fluent mock that records the method chain and resolves with
 * `rows` when `.execute()` is called.
 */
function makeQueryMock(rows: unknown[] | unknown = []) {
  const returnVal = Array.isArray(rows) ? rows : rows;
  const self: Record<string, unknown> = {};
  const chain = new Proxy(self, {
    get(_target, prop: string) {
      if (prop === "execute") return vi.fn().mockResolvedValue(returnVal);
      if (prop === "executeTakeFirst")
        return vi
          .fn()
          .mockResolvedValue(
            Array.isArray(returnVal) ? returnVal[0] : returnVal,
          );
      if (prop === "executeTakeFirstOrThrow") {
        return vi
          .fn()
          .mockResolvedValue(
            Array.isArray(returnVal) ? returnVal[0] : returnVal,
          );
      }
      return vi.fn().mockReturnValue(chain);
    },
  });
  return chain;
}

function makeMockDb(
  selectRows: Partial<Record<keyof Database, unknown[]>> = {},
  mutationRow: unknown = undefined,
) {
  const mutationChain = makeQueryMock(mutationRow ? [mutationRow] : []);

  const db = {
    selectFrom: vi.fn((tableName: keyof Database) =>
      makeQueryMock(selectRows[tableName] ?? []),
    ),
    insertInto: vi.fn().mockReturnValue(mutationChain),
    updateTable: vi.fn().mockReturnValue(mutationChain),
    deleteFrom: vi.fn().mockReturnValue(mutationChain),
  } as unknown as Kysely<Database>;

  return { db, mutationChain };
}

// ─── team-members ─────────────────────────────────────────────────────────────

describe("team-members repository", () => {
  describe("findAll", () => {
    it("returns mapped domain objects (no timestamps)", async () => {
      const row = makeTeamMemberRow();
      const { db } = makeMockDb({ team_members: [row] });
      const { findAll } = await import("../repositories/team-members");
      const result = await findAll(db);
      expect(result).toHaveLength(1);
      const member = result[0]!;
      expect(member).toEqual<TeamMember>({
        id: "tm-1",
        name: "Alice",
        color: "#ff0000",
      });
      expect(member).not.toHaveProperty("created_at");
      expect(member).not.toHaveProperty("updated_at");
    });

    it("returns empty array when no rows", async () => {
      const { db } = makeMockDb({ team_members: [] });
      const { findAll } = await import("../repositories/team-members");
      expect(await findAll(db)).toEqual([]);
    });
  });

  describe("findById", () => {
    it("returns mapped domain object when found", async () => {
      const row = makeTeamMemberRow({
        id: "tm-42",
        name: "Bob",
        color: "#blue",
      });
      const { db } = makeMockDb({ team_members: [row] });
      const { findById } = await import("../repositories/team-members");
      const result = await findById(db, "tm-42");
      expect(result).toEqual<TeamMember>({
        id: "tm-42",
        name: "Bob",
        color: "#blue",
      });
    });

    it("returns undefined when not found", async () => {
      const { db } = makeMockDb({ team_members: [] });
      const { findById } = await import("../repositories/team-members");
      expect(await findById(db, "nonexistent")).toBeUndefined();
    });
  });

  describe("create", () => {
    it("returns the created domain object", async () => {
      const row = makeTeamMemberRow({ id: "tm-new" });
      const { db } = makeMockDb({}, row);
      const { create } = await import("../repositories/team-members");
      const input: CreateTeamMember = { name: "Alice", color: "#ff0000" };
      const result = await create(db, input);
      expect(result).toEqual<TeamMember>({
        id: "tm-new",
        name: "Alice",
        color: "#ff0000",
      });
      expect(result).not.toHaveProperty("created_at");
    });
  });

  describe("update", () => {
    it("returns updated domain object", async () => {
      const row = makeTeamMemberRow({ name: "Updated" });
      const { db } = makeMockDb({}, row);
      const { update } = await import("../repositories/team-members");
      const input: UpdateTeamMember = { name: "Updated" };
      const result = await update(db, "tm-1", input);
      expect(result?.name).toBe("Updated");
      expect(result).not.toHaveProperty("updated_at");
    });

    it("returns undefined when row not found", async () => {
      const { db } = makeMockDb({}, undefined);
      const { update } = await import("../repositories/team-members");
      expect(await update(db, "missing", { name: "X" })).toBeUndefined();
    });
  });

  describe("remove", () => {
    it("resolves without error", async () => {
      const { db } = makeMockDb();
      const { remove } = await import("../repositories/team-members");
      await expect(remove(db, "tm-1")).resolves.toBeUndefined();
    });
  });
});

// ─── chore-definitions ────────────────────────────────────────────────────────

describe("chore-definitions repository", () => {
  describe("findAll", () => {
    it("maps snake_case row to camelCase domain type", async () => {
      const row = makeChoreDefinitionRow({
        id: "cd-1",
        description: "Keep clean",
        time: "09:00",
        default_assignee_id: "tm-1",
      });
      const { db } = makeMockDb({ chore_definitions: [row] });
      const { findAll } = await import("../repositories/chore-definitions");
      const result = await findAll(db);
      expect(result).toHaveLength(1);
      const def = result[0]!;
      expect(def).toMatchObject<Partial<ChoreDefinition>>({
        id: "cd-1",
        title: "Dishes",
        description: "Keep clean",
        time: "09:00",
        defaultAssigneeId: "tm-1",
      });
      expect(def).not.toHaveProperty("default_assignee_id");
      expect(def).not.toHaveProperty("created_at");
    });

    it("omits optional fields when null in DB", async () => {
      const row = makeChoreDefinitionRow();
      const { db } = makeMockDb({ chore_definitions: [row] });
      const { findAll } = await import("../repositories/chore-definitions");
      const [def] = await findAll(db);
      expect(def).not.toHaveProperty("description");
      expect(def).not.toHaveProperty("time");
      expect(def).not.toHaveProperty("defaultAssigneeId");
    });
  });

  describe("findById", () => {
    it("returns undefined when not found", async () => {
      const { db } = makeMockDb({ chore_definitions: [] });
      const { findById } = await import("../repositories/chore-definitions");
      expect(await findById(db, "missing")).toBeUndefined();
    });
  });

  describe("create", () => {
    it("returns created domain object with camelCase", async () => {
      const row = makeChoreDefinitionRow({ id: "cd-new" });
      const { db } = makeMockDb({}, row);
      const { create } = await import("../repositories/chore-definitions");
      const input: CreateChoreDefinition = {
        title: "Dishes",
        recurrence: { type: "daily", startDate: "2024-01-01" },
      };
      const result = await create(db, input);
      expect(result.id).toBe("cd-new");
      expect(result).not.toHaveProperty("default_assignee_id");
    });
  });

  describe("update", () => {
    it("returns undefined when not found", async () => {
      const { db } = makeMockDb({}, undefined);
      const { update } = await import("../repositories/chore-definitions");
      const input: UpdateChoreDefinition = { title: "X" };
      expect(await update(db, "missing", input)).toBeUndefined();
    });
  });

  describe("remove", () => {
    it("resolves without error", async () => {
      const { db } = makeMockDb();
      const { remove } = await import("../repositories/chore-definitions");
      await expect(remove(db, "cd-1")).resolves.toBeUndefined();
    });
  });
});

// ─── chore-instances ─────────────────────────────────────────────────────────

describe("chore-instances repository", () => {
  describe("findAll", () => {
    it("maps row to domain type", async () => {
      const row = makeChoreInstanceRow({ assignee_id: "tm-1" });
      const { db } = makeMockDb({ chore_instances: [row] });
      const { findAll } = await import("../repositories/chore-instances");
      const [instance] = await findAll(db);
      expect(instance).toMatchObject<Partial<ChoreInstance>>({
        id: "ci-1",
        definitionId: "cd-1",
        dueDate: "2024-06-15",
        assigneeId: "tm-1",
      });
      expect(instance).not.toHaveProperty("definition_id");
      expect(instance).not.toHaveProperty("assignee_id");
      expect(instance).not.toHaveProperty("created_at");
    });

    it("maps completed_at Date to ISO string", async () => {
      const completedAt = new Date("2024-06-15T10:30:00.000Z");
      const row = makeChoreInstanceRow({ completed_at: completedAt });
      const { db } = makeMockDb({ chore_instances: [row] });
      const { findAll } = await import("../repositories/chore-instances");
      const [instance] = await findAll(db);
      expect(instance?.completedAt).toBe(completedAt.toISOString());
    });

    it("omits completedAt when null", async () => {
      const { db } = makeMockDb({ chore_instances: [makeChoreInstanceRow()] });
      const { findAll } = await import("../repositories/chore-instances");
      const [instance] = await findAll(db);
      expect(instance).not.toHaveProperty("completedAt");
    });
  });

  describe("findById", () => {
    it("returns undefined when not found", async () => {
      const { db } = makeMockDb({ chore_instances: [] });
      const { findById } = await import("../repositories/chore-instances");
      expect(await findById(db, "missing")).toBeUndefined();
    });
  });

  describe("findByDateRange", () => {
    it("returns filtered instances", async () => {
      const row = makeChoreInstanceRow({ due_date: "2024-06-15" });
      const { db } = makeMockDb({ chore_instances: [row] });
      const { findByDateRange } =
        await import("../repositories/chore-instances");
      const result = await findByDateRange(db, "2024-06-01", "2024-06-30");
      expect(result).toHaveLength(1);
    });
  });

  describe("upsert", () => {
    it("returns the upserted domain object", async () => {
      const row = makeChoreInstanceRow({ id: "ci-upsert" });
      const { db } = makeMockDb({}, row);
      const { upsert } = await import("../repositories/chore-instances");
      const input: CreateChoreInstance = {
        definitionId: "cd-1",
        dueDate: "2024-06-15",
      };
      const result = await upsert(db, input);
      expect(result.id).toBe("ci-upsert");
    });
  });

  describe("update", () => {
    it("returns updated domain object", async () => {
      const completedAt = new Date("2024-06-15T12:00:00.000Z");
      const row = makeChoreInstanceRow({ completed_at: completedAt });
      const { db } = makeMockDb({}, row);
      const { update } = await import("../repositories/chore-instances");
      const input: UpdateChoreInstance = {
        completedAt: completedAt.toISOString(),
      };
      const result = await update(db, "ci-1", input);
      expect(result?.completedAt).toBe(completedAt.toISOString());
    });

    it("returns undefined when not found", async () => {
      const { db } = makeMockDb({}, undefined);
      const { update } = await import("../repositories/chore-instances");
      expect(await update(db, "missing", {})).toBeUndefined();
    });
  });

  describe("remove", () => {
    it("resolves without error", async () => {
      const { db } = makeMockDb();
      const { remove } = await import("../repositories/chore-instances");
      await expect(remove(db, "ci-1")).resolves.toBeUndefined();
    });
  });

  describe("removeByDefinitionId", () => {
    it("resolves without error", async () => {
      const { db } = makeMockDb();
      const { removeByDefinitionId } =
        await import("../repositories/chore-instances");
      await expect(removeByDefinitionId(db, "cd-1")).resolves.toBeUndefined();
    });
  });
});
