import { ORPCError } from "@orpc/server";
import { describe, it, expect, vi, beforeEach } from "vitest";

// Mock the @chores/db root exports (repositories are re-exported with aliased names)
vi.mock("@chores/db", async (importOriginal) => {
  const original = await importOriginal<typeof import("@chores/db")>();
  return {
    ...original,
    findAllChoreDefinitions: vi.fn(),
    createChoreDefinition: vi.fn(),
    updateChoreDefinition: vi.fn(),
    removeChoreDefinition: vi.fn(),
  };
});

// Mock the db singleton so no real database connection is needed
vi.mock("../../db", () => ({
  db: { mock: true },
}));

vi.mock("../../env", () => ({
  env: {
    DATABASE_URL: "postgresql://localhost/test",
    NODE_ENV: "test",
  },
}));

import { call } from "@orpc/server";

import * as dbExports from "@chores/db";

describe("choreDefinitionsRouter", () => {
  const mockDb = { mock: true };
  const mockContext = { db: mockDb as never };

  beforeEach(() => {
    vi.resetAllMocks();
  });

  describe("list", () => {
    it("returns array from findAllChoreDefinitions", async () => {
      const definitions = [
        {
          id: "1",
          title: "Vacuum",
          recurrence: { type: "weekly", startDate: "2024-01-01" },
        },
        {
          id: "2",
          title: "Dishes",
          recurrence: { type: "daily", startDate: "2024-01-01" },
        },
      ];
      vi.mocked(dbExports.findAllChoreDefinitions).mockResolvedValue(
        definitions as never,
      );

      const { choreDefinitionsRouter } = await import("../chore-definitions");
      const result = await call(choreDefinitionsRouter.list, undefined, {
        context: mockContext,
      });

      expect(dbExports.findAllChoreDefinitions).toHaveBeenCalledWith(mockDb);
      expect(result).toEqual(definitions);
    });

    it("returns an empty array when there are no definitions", async () => {
      vi.mocked(dbExports.findAllChoreDefinitions).mockResolvedValue([]);

      const { choreDefinitionsRouter } = await import("../chore-definitions");
      const result = await call(choreDefinitionsRouter.list, undefined, {
        context: mockContext,
      });

      expect(result).toEqual([]);
    });
  });

  describe("create", () => {
    it("passes input to create repository and returns result", async () => {
      const input = {
        title: "Vacuum",
        recurrence: { type: "weekly" as const, startDate: "2024-01-01" },
      };
      const created = { id: "new-id", ...input };
      vi.mocked(dbExports.createChoreDefinition).mockResolvedValue(
        created as never,
      );

      const { choreDefinitionsRouter } = await import("../chore-definitions");
      const result = await call(choreDefinitionsRouter.create, input, {
        context: mockContext,
      });

      expect(dbExports.createChoreDefinition).toHaveBeenCalledWith(
        mockDb,
        input,
      );
      expect(result).toEqual(created);
    });
  });

  describe("update", () => {
    it("passes id and rest fields to update repository and returns result", async () => {
      const input = { id: "abc", title: "Updated Title" };
      const updated = {
        id: "abc",
        title: "Updated Title",
        recurrence: { type: "daily" as const, startDate: "2024-01-01" },
      };
      vi.mocked(dbExports.updateChoreDefinition).mockResolvedValue(
        updated as never,
      );

      const { choreDefinitionsRouter } = await import("../chore-definitions");
      const result = await call(choreDefinitionsRouter.update, input, {
        context: mockContext,
      });

      expect(dbExports.updateChoreDefinition).toHaveBeenCalledWith(
        mockDb,
        "abc",
        { title: "Updated Title" },
      );
      expect(result).toEqual(updated);
    });

    it("throws NOT_FOUND ORPCError when repository returns undefined", async () => {
      vi.mocked(dbExports.updateChoreDefinition).mockResolvedValue(undefined);

      const { choreDefinitionsRouter } = await import("../chore-definitions");

      await expect(
        call(
          choreDefinitionsRouter.update,
          { id: "missing", title: "X" },
          {
            context: mockContext,
          },
        ),
      ).rejects.toSatisfy(
        (err: unknown) => err instanceof ORPCError && err.code === "NOT_FOUND",
      );
    });
  });

  describe("remove", () => {
    it("calls remove repository and returns success true", async () => {
      vi.mocked(dbExports.removeChoreDefinition).mockResolvedValue(undefined);

      const { choreDefinitionsRouter } = await import("../chore-definitions");
      const result = await call(
        choreDefinitionsRouter.remove,
        { id: "abc" },
        { context: mockContext },
      );

      expect(dbExports.removeChoreDefinition).toHaveBeenCalledWith(
        mockDb,
        "abc",
      );
      expect(result).toEqual({ success: true });
    });
  });
});
