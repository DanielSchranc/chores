import { ORPCError } from "@orpc/server";
import { describe, it, expect, vi, beforeEach } from "vitest";

// Mock the @chores/db root exports (repositories are re-exported with aliased names)
vi.mock("@chores/db", async (importOriginal) => {
  const original = await importOriginal<typeof import("@chores/db")>();
  return {
    ...original,
    findAllTeamMembers: vi.fn(),
    createTeamMember: vi.fn(),
    updateTeamMember: vi.fn(),
    removeTeamMember: vi.fn(),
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

describe("teamMembersRouter", () => {
  const mockDb = { mock: true };
  const mockContext = { db: mockDb as never };

  beforeEach(() => {
    vi.resetAllMocks();
  });

  describe("list", () => {
    it("returns array from findAll", async () => {
      const members = [
        { id: "1", name: "Alice", color: "#ff0000" },
        { id: "2", name: "Bob", color: "#00ff00" },
      ];
      vi.mocked(dbExports.findAllTeamMembers).mockResolvedValue(members);

      const { teamMembersRouter } = await import("../team-members");
      const result = await call(teamMembersRouter.list, undefined, {
        context: mockContext,
      });

      expect(dbExports.findAllTeamMembers).toHaveBeenCalledWith(mockDb);
      expect(result).toEqual(members);
    });

    it("returns an empty array when there are no members", async () => {
      vi.mocked(dbExports.findAllTeamMembers).mockResolvedValue([]);

      const { teamMembersRouter } = await import("../team-members");
      const result = await call(teamMembersRouter.list, undefined, {
        context: mockContext,
      });

      expect(result).toEqual([]);
    });
  });

  describe("create", () => {
    it("passes input to create repository and returns result", async () => {
      const input = { name: "Alice", color: "#ff0000" };
      const created = { id: "new-id", ...input };
      vi.mocked(dbExports.createTeamMember).mockResolvedValue(created);

      const { teamMembersRouter } = await import("../team-members");
      const result = await call(teamMembersRouter.create, input, {
        context: mockContext,
      });

      expect(dbExports.createTeamMember).toHaveBeenCalledWith(mockDb, input);
      expect(result).toEqual(created);
    });
  });

  describe("update", () => {
    it("passes id and rest fields to update repository and returns result", async () => {
      const input = { id: "abc", name: "Updated Name" };
      const updated = { id: "abc", name: "Updated Name", color: "#000000" };
      vi.mocked(dbExports.updateTeamMember).mockResolvedValue(updated);

      const { teamMembersRouter } = await import("../team-members");
      const result = await call(teamMembersRouter.update, input, {
        context: mockContext,
      });

      expect(dbExports.updateTeamMember).toHaveBeenCalledWith(mockDb, "abc", {
        name: "Updated Name",
      });
      expect(result).toEqual(updated);
    });

    it("throws NOT_FOUND ORPCError when repository returns undefined", async () => {
      vi.mocked(dbExports.updateTeamMember).mockResolvedValue(undefined);

      const { teamMembersRouter } = await import("../team-members");

      await expect(
        call(
          teamMembersRouter.update,
          { id: "missing", name: "X" },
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
      vi.mocked(dbExports.removeTeamMember).mockResolvedValue(undefined);

      const { teamMembersRouter } = await import("../team-members");
      const result = await call(
        teamMembersRouter.remove,
        { id: "abc" },
        { context: mockContext },
      );

      expect(dbExports.removeTeamMember).toHaveBeenCalledWith(mockDb, "abc");
      expect(result).toEqual({ success: true });
    });
  });
});
