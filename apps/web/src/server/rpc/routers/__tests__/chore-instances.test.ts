import { describe, it, expect, vi, beforeEach } from "vitest";

// Mock the @chores/db root exports (aliased names)
vi.mock("@chores/db", async (importOriginal) => {
  const original = await importOriginal<typeof import("@chores/db")>();
  return {
    ...original,
    findAllChoreInstances: vi.fn(),
    findChoreInstancesByDateRange: vi.fn(),
    upsertChoreInstance: vi.fn(),
    removeChoreInstancesByDefinitionId: vi.fn(),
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

const mockDb = { mock: true };
const mockContext = { db: mockDb as never };

const mockInstance = {
  id: "inst-1",
  definitionId: "def-1",
  dueDate: "2024-03-15",
  assigneeId: "member-1",
  completedAt: undefined,
};

describe("choreInstancesRouter", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  describe("list", () => {
    it("calls findAllChoreInstances when no dates provided", async () => {
      vi.mocked(dbExports.findAllChoreInstances).mockResolvedValue([
        mockInstance,
      ] as never);

      const { choreInstancesRouter } = await import("../chore-instances");
      const result = await call(
        choreInstancesRouter.list,
        {},
        {
          context: mockContext,
        },
      );

      expect(dbExports.findAllChoreInstances).toHaveBeenCalledWith(mockDb);
      expect(dbExports.findChoreInstancesByDateRange).not.toHaveBeenCalled();
      expect(result).toEqual([mockInstance]);
    });

    it("calls findAllChoreInstances when only startDate provided", async () => {
      vi.mocked(dbExports.findAllChoreInstances).mockResolvedValue([] as never);

      const { choreInstancesRouter } = await import("../chore-instances");
      await call(
        choreInstancesRouter.list,
        { startDate: "2024-01-01" },
        { context: mockContext },
      );

      expect(dbExports.findAllChoreInstances).toHaveBeenCalledWith(mockDb);
      expect(dbExports.findChoreInstancesByDateRange).not.toHaveBeenCalled();
    });

    it("calls findAllChoreInstances when only endDate provided", async () => {
      vi.mocked(dbExports.findAllChoreInstances).mockResolvedValue([] as never);

      const { choreInstancesRouter } = await import("../chore-instances");
      await call(
        choreInstancesRouter.list,
        { endDate: "2024-12-31" },
        { context: mockContext },
      );

      expect(dbExports.findAllChoreInstances).toHaveBeenCalledWith(mockDb);
      expect(dbExports.findChoreInstancesByDateRange).not.toHaveBeenCalled();
    });

    it("calls findChoreInstancesByDateRange when both dates provided", async () => {
      const instances = [mockInstance];
      vi.mocked(dbExports.findChoreInstancesByDateRange).mockResolvedValue(
        instances as never,
      );

      const { choreInstancesRouter } = await import("../chore-instances");
      const result = await call(
        choreInstancesRouter.list,
        { startDate: "2024-01-01", endDate: "2024-01-31" },
        { context: mockContext },
      );

      expect(dbExports.findChoreInstancesByDateRange).toHaveBeenCalledWith(
        mockDb,
        "2024-01-01",
        "2024-01-31",
      );
      expect(dbExports.findAllChoreInstances).not.toHaveBeenCalled();
      expect(result).toEqual(instances);
    });

    it("returns empty array when no instances exist", async () => {
      vi.mocked(dbExports.findAllChoreInstances).mockResolvedValue([] as never);

      const { choreInstancesRouter } = await import("../chore-instances");
      const result = await call(
        choreInstancesRouter.list,
        {},
        {
          context: mockContext,
        },
      );

      expect(result).toEqual([]);
    });
  });

  describe("upsert", () => {
    it("passes input to upsertChoreInstance and returns result", async () => {
      const input = {
        definitionId: "def-1",
        dueDate: "2024-03-15",
        assigneeId: "member-1",
      };
      vi.mocked(dbExports.upsertChoreInstance).mockResolvedValue(
        mockInstance as never,
      );

      const { choreInstancesRouter } = await import("../chore-instances");
      const result = await call(choreInstancesRouter.upsert, input, {
        context: mockContext,
      });

      expect(dbExports.upsertChoreInstance).toHaveBeenCalledWith(mockDb, input);
      expect(result).toEqual(mockInstance);
    });

    it("passes input without assigneeId", async () => {
      const input = { definitionId: "def-1", dueDate: "2024-03-15" };
      vi.mocked(dbExports.upsertChoreInstance).mockResolvedValue(
        mockInstance as never,
      );

      const { choreInstancesRouter } = await import("../chore-instances");
      await call(choreInstancesRouter.upsert, input, {
        context: mockContext,
      });

      expect(dbExports.upsertChoreInstance).toHaveBeenCalledWith(mockDb, input);
    });
  });

  describe("markComplete", () => {
    it("calls upsert with completedAt set to an ISO timestamp server-side", async () => {
      const input = {
        definitionId: "def-1",
        dueDate: "2024-03-15",
        assigneeId: "member-1",
      };
      const completed = {
        ...mockInstance,
        completedAt: "2024-03-15T10:00:00.000Z",
      };
      vi.mocked(dbExports.upsertChoreInstance).mockResolvedValue(
        completed as never,
      );

      const { choreInstancesRouter } = await import("../chore-instances");
      const result = await call(choreInstancesRouter.markComplete, input, {
        context: mockContext,
      });

      expect(dbExports.upsertChoreInstance).toHaveBeenCalledWith(
        mockDb,
        expect.objectContaining({
          definitionId: "def-1",
          dueDate: "2024-03-15",
          assigneeId: "member-1",
          completedAt: expect.stringMatching(
            /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/,
          ),
        }),
      );
      expect(result).toEqual(completed);
    });

    it("sets completedAt server-side even when assigneeId is omitted", async () => {
      const input = { definitionId: "def-1", dueDate: "2024-03-15" };
      vi.mocked(dbExports.upsertChoreInstance).mockResolvedValue(
        mockInstance as never,
      );

      const { choreInstancesRouter } = await import("../chore-instances");
      await call(choreInstancesRouter.markComplete, input, {
        context: mockContext,
      });

      expect(dbExports.upsertChoreInstance).toHaveBeenCalledWith(
        mockDb,
        expect.objectContaining({
          completedAt: expect.stringMatching(
            /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/,
          ),
        }),
      );
    });
  });

  describe("markIncomplete", () => {
    it("calls upsert with completedAt set to undefined", async () => {
      const input = { definitionId: "def-1", dueDate: "2024-03-15" };
      const incomplete = { ...mockInstance, completedAt: undefined };
      vi.mocked(dbExports.upsertChoreInstance).mockResolvedValue(
        incomplete as never,
      );

      const { choreInstancesRouter } = await import("../chore-instances");
      const result = await call(choreInstancesRouter.markIncomplete, input, {
        context: mockContext,
      });

      expect(dbExports.upsertChoreInstance).toHaveBeenCalledWith(mockDb, {
        definitionId: "def-1",
        dueDate: "2024-03-15",
        completedAt: undefined,
      });
      expect(result).toEqual(incomplete);
    });
  });

  describe("reassign", () => {
    it("calls upsert with new assigneeId", async () => {
      const input = {
        definitionId: "def-1",
        dueDate: "2024-03-15",
        assigneeId: "member-2",
      };
      const reassigned = { ...mockInstance, assigneeId: "member-2" };
      vi.mocked(dbExports.upsertChoreInstance).mockResolvedValue(
        reassigned as never,
      );

      const { choreInstancesRouter } = await import("../chore-instances");
      const result = await call(choreInstancesRouter.reassign, input, {
        context: mockContext,
      });

      expect(dbExports.upsertChoreInstance).toHaveBeenCalledWith(mockDb, {
        definitionId: "def-1",
        dueDate: "2024-03-15",
        assigneeId: "member-2",
      });
      expect(result).toEqual(reassigned);
    });

    it("calls upsert with assigneeId undefined to unassign", async () => {
      const input = {
        definitionId: "def-1",
        dueDate: "2024-03-15",
        assigneeId: undefined,
      };
      vi.mocked(dbExports.upsertChoreInstance).mockResolvedValue(
        mockInstance as never,
      );

      const { choreInstancesRouter } = await import("../chore-instances");
      await call(choreInstancesRouter.reassign, input, {
        context: mockContext,
      });

      expect(dbExports.upsertChoreInstance).toHaveBeenCalledWith(mockDb, {
        definitionId: "def-1",
        dueDate: "2024-03-15",
        assigneeId: undefined,
      });
    });
  });

  describe("removeForDefinition", () => {
    it("calls removeChoreInstancesByDefinitionId and returns success true", async () => {
      vi.mocked(dbExports.removeChoreInstancesByDefinitionId).mockResolvedValue(
        undefined,
      );

      const { choreInstancesRouter } = await import("../chore-instances");
      const result = await call(
        choreInstancesRouter.removeForDefinition,
        { definitionId: "def-1" },
        { context: mockContext },
      );

      expect(dbExports.removeChoreInstancesByDefinitionId).toHaveBeenCalledWith(
        mockDb,
        "def-1",
      );
      expect(result).toEqual({ success: true });
    });
  });
});
