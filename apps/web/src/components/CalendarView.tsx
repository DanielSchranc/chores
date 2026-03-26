import {
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  format,
} from 'date-fns'
import { CalendarCell } from './CalendarCell'
import { generateOccurrences } from '@/lib/recurrence'
import type { ChoreDefinition, ChoreInstance, TeamMember } from '@/lib/types'

const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

interface CalendarViewProps {
  currentMonth: Date
  definitions: ChoreDefinition[]
  instances: ChoreInstance[]
  members: TeamMember[]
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
  onChoreClick,
}: CalendarViewProps) {
  const monthStart = startOfMonth(currentMonth)
  const monthEnd = endOfMonth(currentMonth)
  const calStart = startOfWeek(monthStart)
  const calEnd = endOfWeek(monthEnd)
  const days = eachDayOfInterval({ start: calStart, end: calEnd })

  // Build a map: dateStr -> list of chores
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
  )
}
