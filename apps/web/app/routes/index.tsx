import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { addMonths, subMonths } from 'date-fns'
import { Header } from '@/components/Header'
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
  const [currentMonth, setCurrentMonth] = useState(new Date())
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
    <div className="flex flex-col h-screen">
      <Header
        currentMonth={currentMonth}
        onPrevMonth={() => setCurrentMonth((m) => subMonths(m, 1))}
        onNextMonth={() => setCurrentMonth((m) => addMonths(m, 1))}
        onAddChore={() => setSheet({ type: 'addChore' })}
        onManageTeam={() => setSheet({ type: 'team' })}
      />

      {definitions.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
          <svg
            className="w-16 h-16 text-gray-300 mb-4"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1}
              d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"
            />
          </svg>
          <h2 className="text-lg font-semibold text-gray-700 mb-1">
            No chores yet
          </h2>
          <p className="text-sm text-gray-500 mb-4">
            Add your first chore to get started.
          </p>
          <button
            onClick={() => setSheet({ type: 'addChore' })}
            className="px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-md transition-colors"
          >
            + Add Chore
          </button>
        </div>
      ) : (
        <CalendarView
          currentMonth={currentMonth}
          definitions={definitions}
          instances={instances}
          members={members}
          onChoreClick={({ definition, instance, dueDate, instanceId }) =>
            setSheet({ type: 'choreDetail', definition, instance, dueDate, instanceId })
          }
        />
      )}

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
    </div>
  )
}
