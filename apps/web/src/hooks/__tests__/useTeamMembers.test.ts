import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderHook, waitFor, act } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createElement } from "react";
import type { TeamMember } from "@chores/shared";

vi.mock("@/lib/orpc", () => ({
	orpc: {
		teamMembers: {
			list: vi.fn(),
			create: vi.fn(),
			update: vi.fn(),
			remove: vi.fn(),
		},
	},
}));

import * as orpcModule from "@/lib/orpc";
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
		vi.mocked(orpcModule.orpc.teamMembers.list).mockResolvedValue(mockMembers);

		const { result } = renderHook(() => useTeamMembers(), {
			wrapper: makeWrapper(),
		});

		await waitFor(() => expect(result.current.members).toEqual(mockMembers));
	});

	it("addMember calls create and invalidates list", async () => {
		vi.mocked(orpcModule.orpc.teamMembers.list).mockResolvedValue([]);
		vi.mocked(orpcModule.orpc.teamMembers.create).mockResolvedValue({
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

		expect(orpcModule.orpc.teamMembers.create).toHaveBeenCalledWith({
			name: "Carol",
			color: "#0000ff",
		});
	});

	it("removeMember calls remove with id", async () => {
		vi.mocked(orpcModule.orpc.teamMembers.list).mockResolvedValue(mockMembers);
		vi.mocked(orpcModule.orpc.teamMembers.remove).mockResolvedValue({
			success: true,
		});

		const { result } = renderHook(() => useTeamMembers(), {
			wrapper: makeWrapper(),
		});

		await act(async () => {
			await result.current.removeMember("1");
		});

		expect(orpcModule.orpc.teamMembers.remove).toHaveBeenCalledWith({ id: "1" });
	});

	it("updateMember calls update with id and partial fields", async () => {
		vi.mocked(orpcModule.orpc.teamMembers.list).mockResolvedValue(mockMembers);
		vi.mocked(orpcModule.orpc.teamMembers.update).mockResolvedValue({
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

		expect(orpcModule.orpc.teamMembers.update).toHaveBeenCalledWith({
			id: "1",
			name: "Alice Updated",
		});
	});
});
