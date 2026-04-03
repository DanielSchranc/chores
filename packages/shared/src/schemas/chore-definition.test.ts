import { describe, expect, it } from "vitest";

import {
  ChoreDefinitionSchema,
  CreateChoreDefinitionSchema,
  UpdateChoreDefinitionSchema,
} from "./chore-definition";

const validRecurrence = {
  type: "weekly",
  startDate: "2024-01-01",
  daysOfWeek: [1, 3, 5],
};

const validDefinition = {
  id: "chore-1",
  title: "Vacuum living room",
  recurrence: validRecurrence,
};

describe("ChoreDefinitionSchema", () => {
  it("accepts minimal valid definition", () => {
    const result = ChoreDefinitionSchema.parse(validDefinition);
    expect(result.id).toBe("chore-1");
    expect(result.title).toBe("Vacuum living room");
    expect(result.description).toBeUndefined();
    expect(result.time).toBeUndefined();
    expect(result.defaultAssigneeId).toBeUndefined();
  });

  it("accepts full definition with all optional fields", () => {
    const result = ChoreDefinitionSchema.parse({
      ...validDefinition,
      description: "Use the Dyson",
      time: "09:30",
      defaultAssigneeId: "user-1",
    });
    expect(result.description).toBe("Use the Dyson");
    expect(result.time).toBe("09:30");
    expect(result.defaultAssigneeId).toBe("user-1");
  });

  it("rejects missing id", () => {
    const { id: _id, ...rest } = validDefinition;
    expect(() => ChoreDefinitionSchema.parse(rest)).toThrow();
  });

  it("rejects empty title", () => {
    expect(() =>
      ChoreDefinitionSchema.parse({ ...validDefinition, title: "" }),
    ).toThrow();
  });

  it("rejects missing title", () => {
    const { title: _title, ...rest } = validDefinition;
    expect(() => ChoreDefinitionSchema.parse(rest)).toThrow();
  });

  it("rejects missing recurrence", () => {
    const { recurrence: _r, ...rest } = validDefinition;
    expect(() => ChoreDefinitionSchema.parse(rest)).toThrow();
  });

  it("rejects invalid time format", () => {
    expect(() =>
      ChoreDefinitionSchema.parse({ ...validDefinition, time: "9:30 AM" }),
    ).toThrow();
    expect(() =>
      ChoreDefinitionSchema.parse({ ...validDefinition, time: "25:00" }),
    ).toThrow();
  });

  it("accepts valid time boundary values (00:00 and 23:59)", () => {
    expect(() =>
      ChoreDefinitionSchema.parse({ ...validDefinition, time: "00:00" }),
    ).not.toThrow();
    expect(() =>
      ChoreDefinitionSchema.parse({ ...validDefinition, time: "23:59" }),
    ).not.toThrow();
  });

  it("rejects null input", () => {
    expect(() => ChoreDefinitionSchema.parse(null)).toThrow();
  });
});

describe("CreateChoreDefinitionSchema", () => {
  it("accepts valid input without id", () => {
    const result = CreateChoreDefinitionSchema.parse({
      title: "Take out trash",
      recurrence: { type: "weekly", startDate: "2024-01-01", daysOfWeek: [0] },
    });
    expect(result.title).toBe("Take out trash");
    expect((result as Record<string, unknown>)["id"]).toBeUndefined();
  });

  it("strips id if provided", () => {
    const result = CreateChoreDefinitionSchema.parse({
      id: "should-be-stripped",
      title: "Take out trash",
      recurrence: { type: "weekly", startDate: "2024-01-01", daysOfWeek: [0] },
    });
    expect((result as Record<string, unknown>)["id"]).toBeUndefined();
  });

  it("rejects missing title", () => {
    expect(() =>
      CreateChoreDefinitionSchema.parse({
        recurrence: { type: "once", startDate: "2024-01-01" },
      }),
    ).toThrow();
  });
});

describe("UpdateChoreDefinitionSchema", () => {
  it("accepts partial update (title only)", () => {
    const result = UpdateChoreDefinitionSchema.parse({ title: "New title" });
    expect(result.title).toBe("New title");
  });

  it("accepts empty object (all fields optional)", () => {
    const result = UpdateChoreDefinitionSchema.parse({});
    expect(result).toEqual({});
  });

  it("strips id if provided", () => {
    const result = UpdateChoreDefinitionSchema.parse({
      id: "should-be-stripped",
      title: "Updated",
    });
    expect((result as Record<string, unknown>)["id"]).toBeUndefined();
  });

  it("rejects empty title string", () => {
    expect(() => UpdateChoreDefinitionSchema.parse({ title: "" })).toThrow();
  });

  it("rejects invalid time in partial update", () => {
    expect(() =>
      UpdateChoreDefinitionSchema.parse({ time: "bad-time" }),
    ).toThrow();
  });
});
