import { useCallback } from "react";
import { useLocalStorage } from "./useLocalStorage";
import { COLORS } from "@/lib/colors";
import type { TeamMember } from "@chores/shared";

export function useTeamMembers() {
	const [members, setMembers] = useLocalStorage<TeamMember[]>(
		"chores:teamMembers",
		[],
	);

	const addMember = useCallback(
		(name: string, color?: string) => {
			const newMember: TeamMember = {
				id: crypto.randomUUID(),
				name,
				color: color ?? COLORS[members.length % COLORS.length] ?? "#3b82f6",
			};
			setMembers((prev) => [...prev, newMember]);
			return newMember;
		},
		[members.length, setMembers],
	);

	const removeMember = useCallback(
		(id: string) => {
			setMembers((prev) => prev.filter((m) => m.id !== id));
		},
		[setMembers],
	);

	const updateMember = useCallback(
		(id: string, updates: Partial<Omit<TeamMember, "id">>) => {
			setMembers((prev) =>
				prev.map((m) => (m.id === id ? { ...m, ...updates } : m)),
			);
		},
		[setMembers],
	);

	return { members, addMember, removeMember, updateMember };
}
