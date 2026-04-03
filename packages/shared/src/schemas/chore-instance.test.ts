import { describe, expect, it } from "vitest";

import {
  ChoreInstanceSchema,
  CreateChoreInstanceSchema,
  UpdateChoreInstanceSchema,
} from "./chore-instance";

const validInstance = {
  id: "chore-1:2024-01-15",
  definitionId: "chore-1",
  dueDate: "2024-01-15",
};

describe("ChoreInstanceSchema", () => {
  it("accepts minimal valid instance", () => {
    const result = ChoreInstanceSchema.parse(validInstance);
    expect(result.id).toBe("chore-1:2024-01-15");
    expect(result.definitionId).toBe("chore-1");
    expect(result.dueDate).toBe("2024-01-15");
    expect(result.assigneeId).toBeUndefined();
    expect(result.completedAt).toBeUndefined();
  });

  it("accepts full instance with all optional fields", () => {
    const result = ChoreInstanceSchema.parse({
      ...validInstance,
      assigneeId: "user-1",
      completedAt: "2024-01-15T10:30:00.000Z",
    });
    expect(result.assigneeId).toBe("user-1");
    expect(result.completedAt).toBe("2024-01-15T10:30:00.000Z");
  });

  it("rejects missing id", () => {
    const { id: _id, ...rest } = validInstance;
    expect(() => ChoreInstanceSchema.parse(rest)).toThrow();
  });

  it("rejects missing definitionId", () => {
    const { definitionId: _def, ...rest } = validInstance;
    expect(() => ChoreInstanceSchema.parse(rest)).toThrow();
  });

  it("rejects missing dueDate", () => {
    const { dueDate: _due, ...rest } = validInstance;
    expect(() => ChoreInstanceSchema.parse(rest)).toThrow();
  });

  it("rejects invalid dueDate format", () => {
    expect(() =>
      ChoreInstanceSchema.parse({ ...validInstance, dueDate: "Jan 15 2024" }),
    ).toThrow();
  });

  it("rejects invalid completedAt format", () => {
    expect(() =>
      ChoreInstanceSchema.parse({
        ...validInstance,
        completedAt: "not-a-timestamp",
      }),
    ).toThrow();
  });

  it("rejects empty id", () => {
    expect(() =>
      ChoreInstanceSchema.parse({ ...validInstance, id: "" }),
    ).toThrow();
  });

  it("rejects empty definitionId", () => {
    expect(() =>
      ChoreInstanceSchema.parse({ ...validInstance, definitionId: "" }),
    ).toThrow();
  });

  it("rejects null input", () => {
    expect(() => ChoreInstanceSchema.parse(null)).toThrow();
  });
});

describe("CreateChoreInstanceSchema", () => {
  it("accepts valid input without id", () => {
    const result = CreateChoreInstanceSchema.parse({
      definitionId: "chore-1",
      dueDate: "2024-01-15",
    });
    expect(result.definitionId).toBe("chore-1");
    expect((result as Record<string, unknown>)["id"]).toBeUndefined();
  });

  it("strips id if provided", () => {
    const result = CreateChoreInstanceSchema.parse({
      id: "should-be-stripped",
      definitionId: "chore-1",
      dueDate: "2024-01-15",
    });
    expect((result as Record<string, unknown>)["id"]).toBeUndefined();
  });

  it("accepts optional assigneeId", () => {
    const result = CreateChoreInstanceSchema.parse({
      definitionId: "chore-1",
      dueDate: "2024-01-15",
      assigneeId: "user-2",
    });
    expect(result.assigneeId).toBe("user-2");
  });

  it("rejects missing definitionId", () => {
    expect(() =>
      CreateChoreInstanceSchema.parse({ dueDate: "2024-01-15" }),
    ).toThrow();
  });

  it("rejects missing dueDate", () => {
    expect(() =>
      CreateChoreInstanceSchema.parse({ definitionId: "chore-1" }),
    ).toThrow();
  });
});

describe("UpdateChoreInstanceSchema", () => {
  it("accepts partial update (assigneeId only)", () => {
    const result = UpdateChoreInstanceSchema.parse({
      assigneeId: "user-3",
    });
    expect(result.assigneeId).toBe("user-3");
  });

  it("accepts partial update (completedAt only)", () => {
    const result = UpdateChoreInstanceSchema.parse({
      completedAt: "2024-01-15T14:00:00.000Z",
    });
    expect(result.completedAt).toBe("2024-01-15T14:00:00.000Z");
  });

  it("accepts empty object (all fields optional)", () => {
    const result = UpdateChoreInstanceSchema.parse({});
    expect(result).toEqual({});
  });

  it("strips id if provided", () => {
    const result = UpdateChoreInstanceSchema.parse({
      id: "should-be-stripped",
      assigneeId: "user-3",
    });
    expect((result as Record<string, unknown>)["id"]).toBeUndefined();
  });

  it("rejects invalid dueDate format in partial update", () => {
    expect(() =>
      UpdateChoreInstanceSchema.parse({ dueDate: "bad-date" }),
    ).toThrow();
  });

  it("rejects invalid completedAt format in partial update", () => {
    expect(() =>
      UpdateChoreInstanceSchema.parse({ completedAt: "bad-timestamp" }),
    ).toThrow();
  });
});
