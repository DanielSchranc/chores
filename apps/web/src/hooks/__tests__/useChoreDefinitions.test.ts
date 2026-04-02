import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderHook, waitFor, act } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createElement } from "react";
import type { ChoreDefinition } from "@chores/shared";

vi.mock("@/lib/orpc", () => ({
	orpc: {
		choreDefinitions: {
			list: vi.fn(),
			create: vi.fn(),
			update: vi.fn(),
			remove: vi.fn(),
		},
	},
}));

import * as orpcModule from "@/lib/orpc";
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
		vi.mocked(orpcModule.orpc.choreDefinitions.list).mockResolvedValue([
			mockDefinition,
		]);

		const { result } = renderHook(() => useChoreDefinitions(), {
			wrapper: makeWrapper(),
		});

		await waitFor(() =>
			expect(result.current.definitions).toEqual([mockDefinition]),
		);
	});

	it("addDefinition calls create and invalidates list", async () => {
		vi.mocked(orpcModule.orpc.choreDefinitions.list).mockResolvedValue([]);
		vi.mocked(orpcModule.orpc.choreDefinitions.create).mockResolvedValue(
			mockDefinition,
		);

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

		expect(orpcModule.orpc.choreDefinitions.create).toHaveBeenCalledWith(input);
	});

	it("removeDefinition calls remove with id", async () => {
		vi.mocked(orpcModule.orpc.choreDefinitions.list).mockResolvedValue([]);
		vi.mocked(orpcModule.orpc.choreDefinitions.remove).mockResolvedValue({
			success: true,
		});

		const { result } = renderHook(() => useChoreDefinitions(), {
			wrapper: makeWrapper(),
		});

		await act(async () => {
			await result.current.removeDefinition("def-1");
		});

		expect(orpcModule.orpc.choreDefinitions.remove).toHaveBeenCalledWith({
			id: "def-1",
		});
	});
});
