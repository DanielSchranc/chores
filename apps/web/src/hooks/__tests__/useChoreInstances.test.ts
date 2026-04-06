import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderHook, waitFor, act } from "@testing-library/react";
import { createElement } from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";

import type { ChoreInstance } from "@chores/shared";

const mockChoreInstances = vi.hoisted(() => ({
  list: vi.fn(),
  upsert: vi.fn(),
  markComplete: vi.fn(),
  markIncomplete: vi.fn(),
  reassign: vi.fn(),
  removeForDefinition: vi.fn(),
}));

vi.mock("@/lib/orpc", () => ({
  orpc: { choreInstances: mockChoreInstances },
}));

import { useChoreInstances } from "../useChoreInstances";

const mockInstance: ChoreInstance = {
  id: "inst-1",
  definitionId: "def-1",
  dueDate: "2026-04-01",
  assigneeId: "member-1",
  completedAt: undefined,
};

function makeWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  return ({ children }: { children: React.ReactNode }) =>
    createElement(QueryClientProvider, { client: queryClient }, children);
}

describe("useChoreInstances", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it("returns instances from the list query", async () => {
    mockChoreInstances.list.mockResolvedValue([mockInstance]);

    const { result } = renderHook(() => useChoreInstances(), {
      wrapper: makeWrapper(),
    });

    await waitFor(() =>
      expect(result.current.instances).toEqual([mockInstance]),
    );
  });

  it("getInstance returns the matching instance from cache", async () => {
    mockChoreInstances.list.mockResolvedValue([mockInstance]);

    const { result } = renderHook(() => useChoreInstances(), {
      wrapper: makeWrapper(),
    });

    await waitFor(() => expect(result.current.instances).toHaveLength(1));

    expect(result.current.getInstance("inst-1")).toEqual(mockInstance);
  });

  it("markComplete calls markComplete procedure", async () => {
    mockChoreInstances.list.mockResolvedValue([]);
    mockChoreInstances.markComplete.mockResolvedValue(mockInstance);

    const { result } = renderHook(() => useChoreInstances(), {
      wrapper: makeWrapper(),
    });

    await act(async () => {
      await result.current.markComplete(
        "inst-1",
        "def-1",
        "2026-04-01",
        "member-1",
      );
    });

    expect(mockChoreInstances.markComplete).toHaveBeenCalledWith({
      definitionId: "def-1",
      dueDate: "2026-04-01",
      assigneeId: "member-1",
    });
  });

  it("removeInstancesForDefinition calls removeForDefinition", async () => {
    mockChoreInstances.list.mockResolvedValue([]);
    mockChoreInstances.removeForDefinition.mockResolvedValue({ success: true });

    const { result } = renderHook(() => useChoreInstances(), {
      wrapper: makeWrapper(),
    });

    await act(async () => {
      await result.current.removeInstancesForDefinition("def-1");
    });

    expect(mockChoreInstances.removeForDefinition).toHaveBeenCalledWith({
      definitionId: "def-1",
    });
  });
});
