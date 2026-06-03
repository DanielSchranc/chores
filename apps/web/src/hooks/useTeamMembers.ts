import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

import type { TeamMember } from "@chores/shared";

import { Color, COLORS } from "@/lib/colors";
import { orpc } from "@/lib/orpc";

const QUERY_KEY = ["teamMembers", "list"] as const;

export function useTeamMembers() {
  const queryClient = useQueryClient();

  const { data: members = [] } = useQuery({
    queryKey: QUERY_KEY,
    queryFn: () => orpc.teamMembers.list(),
  });

  const createMutation = useMutation({
    mutationFn: (input: { name: string; color: string }) =>
      orpc.teamMembers.create(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEY });
    },
  });

  const updateMutation = useMutation({
    mutationFn: (input: { id: string } & Partial<Omit<TeamMember, "id">>) =>
      orpc.teamMembers.update(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEY });
    },
  });

  const removeMutation = useMutation({
    mutationFn: (id: string) => orpc.teamMembers.remove({ id }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEY });
    },
  });

  function addMember(name: string, color?: string): Promise<TeamMember> {
    return createMutation.mutateAsync({
      name,
      color: color ?? COLORS[members.length % COLORS.length] ?? Color.Blue,
    });
  }

  function removeMember(id: string): Promise<{ success: true }> {
    return removeMutation.mutateAsync(id);
  }

  function updateMember(
    id: string,
    updates: Partial<Omit<TeamMember, "id">>,
  ): Promise<TeamMember> {
    return updateMutation.mutateAsync({ id, ...updates });
  }

  return { members, addMember, removeMember, updateMember };
}
