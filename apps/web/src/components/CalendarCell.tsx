import { format, isToday, isSameMonth } from 'date-fns'
import { ChoreChip } from './ChoreChip'
import type { ChoreDefinition, ChoreInstance, TeamMember } from '@/lib/types'

interface CellChore {
  definition: ChoreDefinition
  instance?: ChoreInstance
  dueDate: string
  instanceId: string
}

interface CalendarCellProps {
  date: Date
  currentMonth: Date
  chores: CellChore[]
  members: TeamMember[]
  onChoreClick: (chore: CellChore) => void
  onDateSelect?: (date: Date) => void
  onDateDoubleClick?: (date: Date) => void
}

export function CalendarCell({
  date,
  currentMonth,
  chores,
  members,
  onChoreClick,
  onDateSelect,
  onDateDoubleClick,
}: CalendarCellProps) {
  const today = isToday(date)
  const inMonth = isSameMonth(date, currentMonth)
  const dayNum = format(date, 'd')
  const dateStr = format(date, 'yyyy-MM-dd')

  return (
    <div
      role="gridcell"
      tabIndex={0}
      aria-label={format(date, 'MMMM d, yyyy')}
      aria-current={isToday(date) ? 'date' : undefined}
      data-testid={`cell-${dateStr}`}
      className={`min-h-24 p-1 border-b border-r border-gray-200 cursor-pointer ${
        inMonth ? 'bg-white' : 'bg-gray-50'
      }`}
      onClick={() => onDateSelect?.(date)}
      onDoubleClick={() => onDateDoubleClick?.(date)}
      onKeyDown={(e) => {
        if (e.key === 'Enter') onDateSelect?.(date)
        if (e.key === ' ') { e.preventDefault(); onDateSelect?.(date) }
      }}
    >
      <div className="flex items-center justify-end mb-1">
        <span
          className={`text-xs font-medium w-6 h-6 flex items-center justify-center rounded-full ${
            today
              ? 'bg-blue-600 text-white'
              : inMonth
                ? 'text-gray-900'
                : 'text-gray-400'
          }`}
        >
          {dayNum}
        </span>
      </div>
      <div className="space-y-0.5">
        {chores.map((chore) => {
          const memberId =
            chore.instance?.assigneeId ?? chore.definition.defaultAssigneeId
          const assignee = memberId
            ? members.find((m) => m.id === memberId)
            : undefined
          // Use a consistent color per definition based on id hash
          const color = stringToColor(chore.definition.id)
          return (
            <ChoreChip
              key={chore.instanceId}
              title={chore.definition.title}
              time={chore.definition.time}
              assignee={assignee}
              completed={!!chore.instance?.completedAt}
              color={color}
              onClick={() => onChoreClick(chore)}
            />
          )
        })}
      </div>
    </div>
  )
}

function stringToColor(str: string): string {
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
