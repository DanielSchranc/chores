import { describe, expect, it } from "vitest";

import {
  CreateTeamMemberSchema,
  TeamMemberSchema,
  UpdateTeamMemberSchema,
} from "./team-member";

describe("TeamMemberSchema", () => {
  const validMember = { id: "user-1", name: "Alice", color: "#ff5733" };

  it("accepts valid team member", () => {
    const result = TeamMemberSchema.parse(validMember);
    expect(result).toEqual(validMember);
  });

  it("rejects missing id", () => {
    expect(() =>
      TeamMemberSchema.parse({ name: "Alice", color: "#ff5733" }),
    ).toThrow();
  });

  it("rejects missing name", () => {
    expect(() =>
      TeamMemberSchema.parse({ id: "user-1", color: "#ff5733" }),
    ).toThrow();
  });

  it("rejects missing color", () => {
    expect(() =>
      TeamMemberSchema.parse({ id: "user-1", name: "Alice" }),
    ).toThrow();
  });

  it("rejects empty id", () => {
    expect(() =>
      TeamMemberSchema.parse({ id: "", name: "Alice", color: "#ff5733" }),
    ).toThrow();
  });

  it("rejects empty name", () => {
    expect(() =>
      TeamMemberSchema.parse({ id: "user-1", name: "", color: "#ff5733" }),
    ).toThrow();
  });

  it("rejects empty color", () => {
    expect(() =>
      TeamMemberSchema.parse({ id: "user-1", name: "Alice", color: "" }),
    ).toThrow();
  });

  it("rejects null input", () => {
    expect(() => TeamMemberSchema.parse(null)).toThrow();
  });

  it("rejects non-string fields", () => {
    expect(() =>
      TeamMemberSchema.parse({ id: 1, name: "Alice", color: "#ff5733" }),
    ).toThrow();
  });
});

describe("CreateTeamMemberSchema", () => {
  it("accepts valid create input (no id)", () => {
    const result = CreateTeamMemberSchema.parse({
      name: "Bob",
      color: "#aabbcc",
    });
    expect(result).toEqual({ name: "Bob", color: "#aabbcc" });
  });

  it("strips id if provided", () => {
    const result = CreateTeamMemberSchema.parse({
      id: "should-be-stripped",
      name: "Bob",
      color: "#aabbcc",
    });
    expect((result as Record<string, unknown>)["id"]).toBeUndefined();
  });

  it("rejects missing name", () => {
    expect(() => CreateTeamMemberSchema.parse({ color: "#aabbcc" })).toThrow();
  });

  it("rejects missing color", () => {
    expect(() => CreateTeamMemberSchema.parse({ name: "Bob" })).toThrow();
  });
});

describe("UpdateTeamMemberSchema", () => {
  it("accepts partial update (name only)", () => {
    const result = UpdateTeamMemberSchema.parse({ name: "Charlie" });
    expect(result).toEqual({ name: "Charlie" });
  });

  it("accepts partial update (color only)", () => {
    const result = UpdateTeamMemberSchema.parse({ color: "#123456" });
    expect(result).toEqual({ color: "#123456" });
  });

  it("accepts empty object (all fields optional)", () => {
    const result = UpdateTeamMemberSchema.parse({});
    expect(result).toEqual({});
  });

  it("strips id if provided", () => {
    const result = UpdateTeamMemberSchema.parse({
      id: "should-be-stripped",
      name: "Charlie",
    });
    expect((result as Record<string, unknown>)["id"]).toBeUndefined();
  });

  it("rejects empty name string", () => {
    expect(() => UpdateTeamMemberSchema.parse({ name: "" })).toThrow();
  });

  it("rejects empty color string", () => {
    expect(() => UpdateTeamMemberSchema.parse({ color: "" })).toThrow();
  });
});
