import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

import type { ChoreDefinition } from "@chores/shared";

import { orpc } from "@/lib/orpc";

const QUERY_KEY = ["choreDefinitions", "list"] as const;

export function useChoreDefinitions() {
  const queryClient = useQueryClient();

  const { data: definitions = [], isLoading: isLoadingDefinitions } = useQuery({
    queryKey: QUERY_KEY,
    queryFn: () => orpc.choreDefinitions.list(),
  });

  const createMutation = useMutation({
    mutationFn: (def: Omit<ChoreDefinition, "id">) =>
      orpc.choreDefinitions.create(def),
    onSuccess: () => {
      queryClient.invalidateQueries(
        { queryKey: QUERY_KEY },
        { throwOnError: true },
      );
    },
  });

  const updateMutation = useMutation({
    mutationFn: (
      input: { id: string } & Partial<Omit<ChoreDefinition, "id">>,
    ) => orpc.choreDefinitions.update(input),
    onSuccess: () => {
      queryClient.invalidateQueries(
        { queryKey: QUERY_KEY },
        { throwOnError: true },
      );
    },
  });

  const removeMutation = useMutation({
    mutationFn: (id: string) => orpc.choreDefinitions.remove({ id }),
    onSuccess: () => {
      queryClient.invalidateQueries(
        { queryKey: QUERY_KEY },
        { throwOnError: true },
      );
    },
  });

  function addDefinition(
    def: Omit<ChoreDefinition, "id">,
  ): Promise<ChoreDefinition> {
    return createMutation.mutateAsync(def);
  }

  function updateDefinition(
    id: string,
    updates: Partial<Omit<ChoreDefinition, "id">>,
  ): Promise<ChoreDefinition> {
    return updateMutation.mutateAsync({ id, ...updates });
  }

  function removeDefinition(id: string): Promise<{ success: true }> {
    return removeMutation.mutateAsync(id);
  }

  return {
    definitions,
    isLoadingDefinitions,
    addDefinition,
    updateDefinition,
    removeDefinition,
  };
}
