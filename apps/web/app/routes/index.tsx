import { createFileRoute } from '@tanstack/react-router'
import { useCalendarState } from '@/hooks/useCalendarState'
import { useTeamMembers } from '@/hooks/useTeamMembers'
import { useChoreDefinitions } from '@/hooks/useChoreDefinitions'
import { useChoreInstances } from '@/hooks/useChoreInstances'
import { CalendarView } from '@/components/CalendarView'

export const Route = createFileRoute('/')({
  component: HomePage,
})

function HomePage() {
  const { selectedDate, goToPrev, goToNext } = useCalendarState()

  const { members, addMember, removeMember } = useTeamMembers()
  const { definitions, addDefinition, updateDefinition, removeDefinition } =
    useChoreDefinitions()
  const {
    instances,
    markComplete,
    markIncomplete,
    reassign,
    removeInstancesForDefinition,
  } = useChoreInstances()

  return (
    <CalendarView
      currentMonth={selectedDate}
      definitions={definitions}
      instances={instances}
      members={members}
      onPrevMonth={goToPrev}
      onNextMonth={goToNext}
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
  )
}
