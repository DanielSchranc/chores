import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

import type { ChoreInstance } from "@chores/shared";

import { orpc } from "@/lib/orpc";

const QUERY_KEY = ["choreInstances", "list"] as const;

export function useChoreInstances() {
  const queryClient = useQueryClient();

  const { data: instances = [] } = useQuery({
    queryKey: QUERY_KEY,
    queryFn: () => orpc.choreInstances.list({}),
  });

  const markCompleteMutation = useMutation({
    mutationFn: (input: {
      definitionId: string;
      dueDate: string;
      assigneeId?: string;
    }) => orpc.choreInstances.markComplete(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEY });
    },
  });

  const markIncompleteMutation = useMutation({
    mutationFn: (input: { definitionId: string; dueDate: string }) =>
      orpc.choreInstances.markIncomplete(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEY });
    },
  });

  const reassignMutation = useMutation({
    mutationFn: (input: {
      definitionId: string;
      dueDate: string;
      assigneeId?: string;
    }) => orpc.choreInstances.reassign(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEY });
    },
  });

  const removeForDefinitionMutation = useMutation({
    mutationFn: (definitionId: string) =>
      orpc.choreInstances.removeForDefinition({ definitionId }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEY });
    },
  });

  function getInstance(instanceId: string): ChoreInstance | undefined {
    return instances.find((i) => i.id === instanceId);
  }

  function markComplete(
    definitionId: string,
    dueDate: string,
    assigneeId?: string,
  ): Promise<ChoreInstance> {
    return markCompleteMutation.mutateAsync({
      definitionId,
      dueDate,
      assigneeId,
    });
  }

  function markIncomplete(
    definitionId: string,
    dueDate: string,
  ): Promise<ChoreInstance> {
    return markIncompleteMutation.mutateAsync({ definitionId, dueDate });
  }

  function reassign(
    definitionId: string,
    dueDate: string,
    assigneeId: string | undefined,
  ): Promise<ChoreInstance> {
    return reassignMutation.mutateAsync({ definitionId, dueDate, assigneeId });
  }

  function removeInstancesForDefinition(
    definitionId: string,
  ): Promise<{ success: true }> {
    return removeForDefinitionMutation.mutateAsync(definitionId);
  }

  return {
    instances,
    getInstance,
    markComplete,
    markIncomplete,
    reassign,
    removeInstancesForDefinition,
    isMarkCompletePending: markCompleteMutation.isPending,
    isMarkIncompletePending: markIncompleteMutation.isPending,
  };
}
