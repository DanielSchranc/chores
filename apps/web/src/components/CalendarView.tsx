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
import { generateOccurrences } from '@/lib/recurrence'
import type { ChoreDefinition, ChoreInstance, TeamMember } from '@/lib/types'

const DAY_NAMES = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

interface CalendarViewProps {
  currentMonth: Date
  definitions: ChoreDefinition[]
  instances: ChoreInstance[]
  members: TeamMember[]
  onPrevMonth: () => void
  onNextMonth: () => void
  onAddChore: () => void
  onManageTeam: () => void
  onChoreClick: (payload: {
    definition: ChoreDefinition
    instance?: ChoreInstance
    dueDate: string
    instanceId: string
  }) => void
}

export function CalendarView({
  currentMonth,
  definitions,
  instances,
  members,
  onPrevMonth,
  onNextMonth,
  onAddChore,
  onManageTeam,
  onChoreClick,
}: CalendarViewProps) {
  const monthStart = startOfMonth(currentMonth)
  const monthEnd = endOfMonth(currentMonth)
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
        currentMonth={currentMonth}
        onPrevMonth={onPrevMonth}
        onNextMonth={onNextMonth}
        onAddChore={onAddChore}
        onManageTeam={onManageTeam}
      />

      <div className="flex flex-row flex-1 overflow-hidden">
        {/* Sidebar placeholder — filled in by feature #6 */}
        <div className="w-64 flex-shrink-0 border-r border-gray-200" />

        {/* Main content */}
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
                  currentMonth={currentMonth}
                  chores={chores}
                  members={members}
                  onChoreClick={onChoreClick}
                />
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}
