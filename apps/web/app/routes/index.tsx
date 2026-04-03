import { createFileRoute } from "@tanstack/react-router";
import { useTeamMembers } from "@/hooks/useTeamMembers";
import { useChoreDefinitions } from "@/hooks/useChoreDefinitions";
import { useChoreInstances } from "@/hooks/useChoreInstances";
import { CalendarView } from "@/components/CalendarView";

export const Route = createFileRoute("/")({
  component: HomePage,
});

function HomePage() {
  const { members, addMember, removeMember } = useTeamMembers();
  const { definitions, addDefinition, updateDefinition, removeDefinition } =
    useChoreDefinitions();
  const {
    instances,
    markComplete,
    markIncomplete,
    reassign,
    removeInstancesForDefinition,
  } = useChoreInstances();

  return (
    <CalendarView
      definitions={definitions}
      instances={instances}
      members={members}
      onAddDefinition={addDefinition}
      onUpdateDefinition={updateDefinition}
      onRemoveDefinition={removeDefinition}
      onAddMember={addMember}
      onRemoveMember={removeMember}
      onMarkComplete={markComplete}
      onMarkIncomplete={markIncomplete}
      onReassign={reassign}
      onRemoveInstancesForDefinition={removeInstancesForDefinition}
    />
  );
}
