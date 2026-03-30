import { useState } from 'react'
import {
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  format,
} from 'date-fns'
import { Header } from './Header'
import { CalendarCell } from './CalendarCell'
import { WeekView } from './WeekView'
import { ChoreModal } from './ChoreModal'
import { ChoreDetailSheet } from './ChoreDetailSheet'
import { TeamModal } from './TeamModal'
import { useCalendarState } from '@/hooks/useCalendarState'
import { MiniCalendar } from './MiniCalendar'
import { generateOccurrences } from '@/lib/recurrence'
import type { ChoreDefinition, ChoreInstance, TeamMember } from '@/lib/types'

const DAY_NAMES = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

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

interface CalendarViewProps {
  definitions: ChoreDefinition[]
  instances: ChoreInstance[]
  members: TeamMember[]
  onAddDefinition: (def: Omit<ChoreDefinition, 'id'>) => void
  onUpdateDefinition: (id: string, def: Omit<ChoreDefinition, 'id'>) => void
  onRemoveDefinition: (id: string) => void
  onAddMember: (name: string, color: string) => void
  onRemoveMember: (id: string) => void
  onMarkComplete: (instanceId: string, definitionId: string, dueDate: string, assigneeId?: string) => void
  onMarkIncomplete: (instanceId: string, definitionId: string, dueDate: string, assigneeId?: string) => void
  onReassign: (instanceId: string, definitionId: string, dueDate: string, assigneeId: string | undefined) => void
  onRemoveInstancesForDefinition: (definitionId: string) => void
}

export function CalendarView({
  definitions,
  instances,
  members,
  onAddDefinition,
  onUpdateDefinition,
  onRemoveDefinition,
  onAddMember,
  onRemoveMember,
  onMarkComplete,
  onMarkIncomplete,
  onReassign,
  onRemoveInstancesForDefinition,
}: CalendarViewProps) {
  const {
    selectedDate,
    selectedView,
    rangeStart,
    rangeEnd,
    headerLabel,
    goToPrev,
    goToNext,
    goToToday,
    setSelectedDate,
    setSelectedView,
  } = useCalendarState()
  const [sheet, setSheet] = useState<Sheet>({ type: 'none' })

  const monthStart = startOfMonth(selectedDate)
  const monthEnd = endOfMonth(selectedDate)
  const calStart = startOfWeek(monthStart, { weekStartsOn: 1 })
  const calEnd = endOfWeek(monthEnd, { weekStartsOn: 1 })
  const days = eachDayOfInterval({ start: calStart, end: calEnd })

  const choresByDate = new Map<
    string,
    Array<{
      definition: ChoreDefinition
      instance?: ChoreInstance
      dueDate: string
      instanceId: string
    }>
  >()

  for (const def of definitions) {
    const occurrences = generateOccurrences(def, calStart, calEnd)
    for (const date of occurrences) {
      const dateStr = format(date, 'yyyy-MM-dd')
      const instanceId = `${def.id}:${dateStr}`
      const instance = instances.find((i) => i.id === instanceId)
      const existing = choresByDate.get(dateStr) ?? []
      existing.push({ definition: def, instance, dueDate: dateStr, instanceId })
      choresByDate.set(dateStr, existing)
    }
  }

  return (
    <div className="flex flex-col h-screen">
      <Header
        headerLabel={headerLabel}
        selectedView={selectedView}
        onPrev={goToPrev}
        onNext={goToNext}
        onToday={goToToday}
        onViewChange={setSelectedView}
        onAddChore={() => setSheet({ type: 'addChore' })}
        onManageTeam={() => setSheet({ type: 'team' })}
      />

      <div className="flex flex-row flex-1 overflow-hidden">
        {/* Sidebar */}
        <div className="w-56 flex-shrink-0 border-r border-gray-200 flex flex-col">
          <MiniCalendar selectedDate={selectedDate} onDateSelect={setSelectedDate} />
          <div className="px-3 pb-3">
            <button
              onClick={goToToday}
              className="w-full py-1.5 text-xs font-medium text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-md transition-colors"
            >
              Today
            </button>
          </div>
        </div>

        {/* Main content */}
        {selectedView === 'month' ? (
          <div className="flex-1 overflow-auto">
            {/* Day headers */}
            <div className="grid grid-cols-7 border-l border-t border-gray-200 sticky top-0 bg-white z-10">
              {DAY_NAMES.map((day) => (
                <div
                  key={day}
                  className="text-center text-xs font-semibold text-gray-500 py-2 border-b border-r border-gray-200 uppercase tracking-wide"
                >
                  {day}
                </div>
              ))}
            </div>

            {/* Calendar grid */}
            <div className="grid grid-cols-7 border-l border-t border-gray-200">
              {days.map((day) => {
                const dateStr = format(day, 'yyyy-MM-dd')
                const chores = choresByDate.get(dateStr) ?? []
                return (
                  <CalendarCell
                    key={dateStr}
                    date={day}
                    currentMonth={selectedDate}
                    chores={chores}
                    members={members}
                    onChoreClick={({ definition, instance, dueDate, instanceId }) =>
                      setSheet({ type: 'choreDetail', definition, instance, dueDate, instanceId })
                    }
                  />
                )
              })}
            </div>
          </div>
        ) : (
          <div className="flex-1 overflow-hidden">
          <WeekView
            rangeStart={rangeStart}
            rangeEnd={rangeEnd}
            selectedDate={selectedDate}
            definitions={definitions}
            instances={instances}
            members={members}
            onChoreClick={({ definition, instance, dueDate, instanceId }) =>
              setSheet({ type: 'choreDetail', definition, instance, dueDate, instanceId })
            }
            onDateSelect={setSelectedDate}
            onTimeSlotDoubleClick={(date, _time) => {
              setSelectedDate(date)
              setSheet({ type: 'addChore' })
            }}
          />
          </div>
        )}
      </div>

      {/* Add/Edit Chore Modal */}
      {(sheet.type === 'addChore' || sheet.type === 'editChore') && (
        <ChoreModal
          members={members}
          editingDef={sheet.type === 'editChore' ? sheet.definition : undefined}
          onSave={(def) => {
            if (sheet.type === 'editChore') {
              onUpdateDefinition(sheet.definition.id, def)
            } else {
              onAddDefinition(def)
            }
          }}
          onClose={() => setSheet({ type: 'none' })}
          onDelete={
            sheet.type === 'editChore'
              ? () => {
                  if (confirm('Delete this chore and all its data?')) {
                    onRemoveDefinition(sheet.definition.id)
                    onRemoveInstancesForDefinition(sheet.definition.id)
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
            onMarkComplete(sheet.instanceId, sheet.definition.id, sheet.dueDate, assigneeId)
          }}
          onMarkUndone={() => {
            const assigneeId =
              instances.find((i) => i.id === sheet.instanceId)?.assigneeId ??
              sheet.definition.defaultAssigneeId
            onMarkIncomplete(sheet.instanceId, sheet.definition.id, sheet.dueDate, assigneeId)
          }}
          onReassign={(assigneeId) => {
            onReassign(sheet.instanceId, sheet.definition.id, sheet.dueDate, assigneeId)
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
          onAddMember={onAddMember}
          onRemoveMember={onRemoveMember}
          onClose={() => setSheet({ type: 'none' })}
        />
      )}
    </div>
  )
}
