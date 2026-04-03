import { describe, it, expect, vi, beforeEach } from "vitest";

// Mock the db singleton so the test does not need a real database
vi.mock("../db", () => ({
  db: { selectFrom: vi.fn(), introspection: "mock-db" },
}));

// Also mock env so dotenv/process.env validation does not run during tests
vi.mock("../env", () => ({
  env: {
    DATABASE_URL: "postgresql://localhost/test",
    NODE_ENV: "test",
  },
}));

describe("createContext", () => {
  beforeEach(() => {
    vi.resetModules();
  });

  it("returns an object with a db property", async () => {
    const { createContext } = await import("../rpc/context");
    const ctx = createContext();

    expect(ctx).toHaveProperty("db");
  });

  it("db property is the singleton db instance", async () => {
    const { db } = await import("../db");
    const { createContext } = await import("../rpc/context");

    const ctx = createContext();

    expect(ctx.db).toBe(db);
  });

  it("each call returns a fresh context object", async () => {
    const { createContext } = await import("../rpc/context");

    const ctx1 = createContext();
    const ctx2 = createContext();

    expect(ctx1).not.toBe(ctx2);
  });
});
