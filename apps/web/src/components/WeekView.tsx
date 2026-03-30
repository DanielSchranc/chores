import { eachDayOfInterval, format, isToday, isSameDay } from 'date-fns'

const HOURS = Array.from({ length: 24 }, (_, i) => i)
import { ChoreChip } from './ChoreChip'
import type { ChoreDefinition, ChoreInstance, TeamMember } from '@/lib/types'

interface WeekViewProps {
  rangeStart: Date
  rangeEnd: Date
  selectedDate: Date
  definitions: ChoreDefinition[]
  instances: ChoreInstance[]
  members: TeamMember[]
  onChoreClick: (payload: {
    definition: ChoreDefinition
    instance?: ChoreInstance
    dueDate: string
    instanceId: string
  }) => void
  onDateSelect: (date: Date) => void
  onTimeSlotDoubleClick: (date: Date, time: string) => void
}

export function WeekView({
  rangeStart,
  rangeEnd,
  selectedDate,
  definitions,
  instances,
  members,
  onChoreClick,
  onDateSelect,
  onTimeSlotDoubleClick,
}: WeekViewProps) {
  const days = eachDayOfInterval({ start: rangeStart, end: rangeEnd })

  // All-day chores: definitions without a time, keyed by date string
  const allDayByDate = new Map<string, Array<{ definition: ChoreDefinition; instance?: ChoreInstance; dueDate: string; instanceId: string }>>()
  for (const day of days) {
    const dateStr = format(day, 'yyyy-MM-dd')
    allDayByDate.set(dateStr, [])
  }
  for (const def of definitions) {
    if (def.time) continue
    for (const day of days) {
      const dateStr = format(day, 'yyyy-MM-dd')
      const instanceId = `${def.id}:${dateStr}`
      const instance = instances.find((i) => i.id === instanceId)
      if (instance !== undefined || def.recurrence.startDate <= dateStr) {
        const existing = allDayByDate.get(dateStr) ?? []
        existing.push({ definition: def, instance, dueDate: dateStr, instanceId })
        allDayByDate.set(dateStr, existing)
      }
    }
  }

  const colCount = days.length

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* Column headers — sticky */}
      <div
        className="grid border-b border-gray-200 bg-white z-20 sticky top-0"
        style={{ gridTemplateColumns: `4rem repeat(${colCount}, 1fr)` }}
      >
        {/* Gutter */}
        <div className="border-r border-gray-200" />
        {days.map((day) => {
          const today = isToday(day)
          const selected = isSameDay(day, selectedDate)
          return (
            <button
              key={day.toISOString()}
              onClick={() => onDateSelect(day)}
              className="flex flex-col items-center py-2 border-r border-gray-200 hover:bg-gray-50 transition-colors"
            >
              <span className="text-xs font-medium text-gray-500 uppercase">
                {format(day, 'EEE')}
              </span>
              <span
                className={`text-sm font-semibold w-7 h-7 flex items-center justify-center rounded-full mt-0.5 ${
                  today
                    ? 'bg-blue-600 text-white'
                    : selected
                      ? 'bg-blue-100 text-blue-700'
                      : 'text-gray-900'
                }`}
              >
                {format(day, 'd')}
              </span>
            </button>
          )
        })}
      </div>

      {/* All-day row — sticky below header */}
      <div
        className="grid border-b border-gray-200 bg-white z-10 sticky top-[4.5rem]"
        style={{ gridTemplateColumns: `4rem repeat(${colCount}, 1fr)` }}
      >
        <div className="border-r border-gray-200 flex items-center justify-center">
          <span className="text-xs text-gray-400">all-day</span>
        </div>
        {days.map((day) => {
          const dateStr = format(day, 'yyyy-MM-dd')
          const chores = allDayByDate.get(dateStr) ?? []
          return (
            <div key={dateStr} className="border-r border-gray-200 p-1 space-y-0.5 min-h-8">
              {chores.map((chore) => {
                const memberId = chore.instance?.assigneeId ?? chore.definition.defaultAssigneeId
                const assignee = memberId ? members.find((m) => m.id === memberId) : undefined
                return (
                  <ChoreChip
                    key={chore.instanceId}
                    title={chore.definition.title}
                    assignee={assignee}
                    completed={!!chore.instance?.completedAt}
                    color={stringToColor(chore.definition.id)}
                    onClick={() => onChoreClick(chore)}
                  />
                )
              })}
            </div>
          )
        })}
      </div>

      {/* Scrollable time grid */}
      <div className="flex-1 overflow-auto">
        {HOURS.map((hour) => {
          const label = `${String(hour).padStart(2, '0')}:00`
          return (
            <div
              key={hour}
              className="grid border-b border-gray-100"
              style={{ gridTemplateColumns: `4rem repeat(${colCount}, 1fr)`, height: '3rem' }}
            >
              {/* Hour label */}
              <div className="border-r border-gray-200 flex items-start justify-end pr-2 pt-0.5">
                <span className="text-xs text-gray-400">{label}</span>
              </div>
              {/* Day cells */}
              {days.map((day) => (
                <div
                  key={day.toISOString()}
                  className="border-r border-gray-100 hover:bg-blue-50/30 transition-colors cursor-default"
                  onDoubleClick={() =>
                    onTimeSlotDoubleClick(day, label)
                  }
                />
              ))}
            </div>
          )
        })}
      </div>
    </div>
  )
}

export function stringToColor(str: string): string {
  const colors = [
    '#ef4444', '#f97316', '#eab308', '#22c55e',
    '#06b6d4', '#3b82f6', '#8b5cf6', '#ec4899',
  ]
  let hash = 0
  for (let i = 0; i < str.length; i++) {
    hash = (hash * 31 + str.charCodeAt(i)) >>> 0
  }
  return colors[hash % colors.length] ?? '#3b82f6'
}
