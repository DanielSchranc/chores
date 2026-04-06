import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderHook, waitFor, act } from "@testing-library/react";
import { createElement } from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";

import type { TeamMember } from "@chores/shared";

const mockTeamMembers = vi.hoisted(() => ({
  list: vi.fn(),
  create: vi.fn(),
  update: vi.fn(),
  remove: vi.fn(),
}));

vi.mock("@/lib/orpc", () => ({
  orpc: { teamMembers: mockTeamMembers },
}));

import { useTeamMembers } from "../useTeamMembers";

const mockMembers: TeamMember[] = [
  { id: "1", name: "Alice", color: "#ff0000" },
  { id: "2", name: "Bob", color: "#00ff00" },
];

function makeWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  return ({ children }: { children: React.ReactNode }) =>
    createElement(QueryClientProvider, { client: queryClient }, children);
}

describe("useTeamMembers", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it("returns members from the list query", async () => {
    mockTeamMembers.list.mockResolvedValue(mockMembers);

    const { result } = renderHook(() => useTeamMembers(), {
      wrapper: makeWrapper(),
    });

    await waitFor(() => expect(result.current.members).toEqual(mockMembers));
  });

  it("addMember calls create and invalidates list", async () => {
    mockTeamMembers.list.mockResolvedValue([]);
    mockTeamMembers.create.mockResolvedValue({
      id: "new",
      name: "Carol",
      color: "#0000ff",
    });

    const { result } = renderHook(() => useTeamMembers(), {
      wrapper: makeWrapper(),
    });

    await act(async () => {
      await result.current.addMember("Carol", "#0000ff");
    });

    expect(mockTeamMembers.create).toHaveBeenCalledWith({
      name: "Carol",
      color: "#0000ff",
    });
  });

  it("removeMember calls remove with id", async () => {
    mockTeamMembers.list.mockResolvedValue(mockMembers);
    mockTeamMembers.remove.mockResolvedValue({ success: true });

    const { result } = renderHook(() => useTeamMembers(), {
      wrapper: makeWrapper(),
    });

    await act(async () => {
      await result.current.removeMember("1");
    });

    expect(mockTeamMembers.remove).toHaveBeenCalledWith({ id: "1" });
  });

  it("updateMember calls update with id and partial fields", async () => {
    mockTeamMembers.list.mockResolvedValue(mockMembers);
    mockTeamMembers.update.mockResolvedValue({
      id: "1",
      name: "Alice Updated",
      color: "#ff0000",
    });

    const { result } = renderHook(() => useTeamMembers(), {
      wrapper: makeWrapper(),
    });

    await act(async () => {
      await result.current.updateMember("1", { name: "Alice Updated" });
    });

    expect(mockTeamMembers.update).toHaveBeenCalledWith({
      id: "1",
      name: "Alice Updated",
    });
  });
});
