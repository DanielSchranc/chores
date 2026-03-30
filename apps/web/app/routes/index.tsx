import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { useCalendarState } from '@/hooks/useCalendarState'
import { CalendarView } from '@/components/CalendarView'
import { ChoreModal } from '@/components/ChoreModal'
import { ChoreDetailSheet } from '@/components/ChoreDetailSheet'
import { TeamModal } from '@/components/TeamModal'
import { useTeamMembers } from '@/hooks/useTeamMembers'
import { useChoreDefinitions } from '@/hooks/useChoreDefinitions'
import { useChoreInstances } from '@/hooks/useChoreInstances'
import type { ChoreDefinition, ChoreInstance } from '@/lib/types'

export const Route = createFileRoute('/')({
  component: HomePage,
})

type Sheet =
  | { type: 'none' }
  | { type: 'addChore' }
  | { type: 'editChore'; definition: ChoreDefinition }
  | {
      type: 'choreDetail'
      definition: ChoreDefinition
      instance?: ChoreInstance
      dueDate: string
      instanceId: string
    }
  | { type: 'team' }

function HomePage() {
  const { selectedDate, goToPrev, goToNext } = useCalendarState()
  const [sheet, setSheet] = useState<Sheet>({ type: 'none' })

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
    <>
      <CalendarView
        currentMonth={selectedDate}
        definitions={definitions}
        instances={instances}
        members={members}
        onPrevMonth={goToPrev}
        onNextMonth={goToNext}
        onAddChore={() => setSheet({ type: 'addChore' })}
        onManageTeam={() => setSheet({ type: 'team' })}
        onChoreClick={({ definition, instance, dueDate, instanceId }) =>
          setSheet({ type: 'choreDetail', definition, instance, dueDate, instanceId })
        }
      />

      {/* Add/Edit Chore Modal */}
      {(sheet.type === 'addChore' || sheet.type === 'editChore') && (
        <ChoreModal
          members={members}
          editingDef={sheet.type === 'editChore' ? sheet.definition : undefined}
          onSave={(def) => {
            if (sheet.type === 'editChore') {
              updateDefinition(sheet.definition.id, def)
            } else {
              addDefinition(def)
            }
          }}
          onClose={() => setSheet({ type: 'none' })}
          onDelete={
            sheet.type === 'editChore'
              ? () => {
                  if (confirm('Delete this chore and all its data?')) {
                    removeDefinition(sheet.definition.id)
                    removeInstancesForDefinition(sheet.definition.id)
                    setSheet({ type: 'none' })
                  }
                }
              : undefined
          }
        />
      )}

      {/* Chore Detail Sheet */}
      {sheet.type === 'choreDetail' && (
        <ChoreDetailSheet
          definition={sheet.definition}
          instance={instances.find((i) => i.id === sheet.instanceId)}
          dueDate={sheet.dueDate}
          members={members}
          onMarkDone={() => {
            const assigneeId =
              instances.find((i) => i.id === sheet.instanceId)?.assigneeId ??
              sheet.definition.defaultAssigneeId
            markComplete(sheet.instanceId, sheet.definition.id, sheet.dueDate, assigneeId)
          }}
          onMarkUndone={() => {
            const assigneeId =
              instances.find((i) => i.id === sheet.instanceId)?.assigneeId ??
              sheet.definition.defaultAssigneeId
            markIncomplete(sheet.instanceId, sheet.definition.id, sheet.dueDate, assigneeId)
          }}
          onReassign={(assigneeId) => {
            reassign(sheet.instanceId, sheet.definition.id, sheet.dueDate, assigneeId)
          }}
          onEditChore={() =>
            setSheet({ type: 'editChore', definition: sheet.definition })
          }
          onClose={() => setSheet({ type: 'none' })}
        />
      )}

      {/* Team Modal */}
      {sheet.type === 'team' && (
        <TeamModal
          members={members}
          definitions={definitions}
          onAddMember={addMember}
          onRemoveMember={removeMember}
          onClose={() => setSheet({ type: 'none' })}
        />
      )}
    </>
  )
}
