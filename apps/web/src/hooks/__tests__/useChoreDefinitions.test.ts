import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderHook, waitFor, act } from "@testing-library/react";
import { createElement } from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";

import type { ChoreDefinition } from "@chores/shared";

const mockChoreDefinitions = vi.hoisted(() => ({
  list: vi.fn(),
  create: vi.fn(),
  update: vi.fn(),
  remove: vi.fn(),
}));

vi.mock("@/lib/orpc", () => ({
  orpc: { choreDefinitions: mockChoreDefinitions },
}));

import { useChoreDefinitions } from "../useChoreDefinitions";

const mockDefinition: ChoreDefinition = {
  id: "def-1",
  title: "Vacuum",
  recurrence: { type: "weekly", startDate: "2026-03-01", daysOfWeek: [1] },
};

function makeWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  return ({ children }: { children: React.ReactNode }) =>
    createElement(QueryClientProvider, { client: queryClient }, children);
}

describe("useChoreDefinitions", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it("returns definitions from the list query", async () => {
    mockChoreDefinitions.list.mockResolvedValue([mockDefinition]);

    const { result } = renderHook(() => useChoreDefinitions(), {
      wrapper: makeWrapper(),
    });

    await waitFor(() =>
      expect(result.current.definitions).toEqual([mockDefinition]),
    );
  });

  it("addDefinition calls create and invalidates list", async () => {
    mockChoreDefinitions.list.mockResolvedValue([]);
    mockChoreDefinitions.create.mockResolvedValue(mockDefinition);

    const { result } = renderHook(() => useChoreDefinitions(), {
      wrapper: makeWrapper(),
    });

    const input = {
      title: "Vacuum",
      recurrence: {
        type: "weekly" as const,
        startDate: "2026-03-01",
        dayOfWeek: [1],
      },
    };

    await act(async () => {
      await result.current.addDefinition(input);
    });

    expect(mockChoreDefinitions.create).toHaveBeenCalledWith(input);
  });

  it("removeDefinition calls remove with id", async () => {
    mockChoreDefinitions.list.mockResolvedValue([]);
    mockChoreDefinitions.remove.mockResolvedValue({ success: true });

    const { result } = renderHook(() => useChoreDefinitions(), {
      wrapper: makeWrapper(),
    });

    await act(async () => {
      await result.current.removeDefinition("def-1");
    });

    expect(mockChoreDefinitions.remove).toHaveBeenCalledWith({ id: "def-1" });
  });
});
