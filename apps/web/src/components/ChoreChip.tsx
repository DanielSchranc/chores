import type { TeamMember } from '@/lib/types'

interface ChoreChipProps {
  title: string
  time?: string
  assignee?: TeamMember
  completed: boolean
  color: string
  onClick: () => void
}

export function ChoreChip({
  title,
  time,
  assignee,
  completed,
  color,
  onClick,
}: ChoreChipProps) {
  const initials = assignee
    ? assignee.name
        .split(' ')
        .map((n) => n[0])
        .join('')
        .toUpperCase()
        .slice(0, 2)
    : null

  return (
    <button
      onClick={onClick}
      className={`w-full text-left flex items-center gap-1 px-1.5 py-0.5 rounded text-xs font-medium truncate transition-opacity ${
        completed ? 'opacity-50' : 'opacity-100'
      }`}
      style={{ backgroundColor: color + '22', color }}
    >
      <span className={`truncate flex-1 ${completed ? 'line-through' : ''}`}>
        {time && (
          <span className="mr-1 opacity-75">{time}</span>
        )}
        {title}
      </span>
      {initials && (
        <span
          className="flex-shrink-0 w-4 h-4 rounded-full flex items-center justify-center text-[9px] font-bold text-white"
          style={{ backgroundColor: assignee?.color ?? color }}
        >
          {initials}
        </span>
      )}
    </button>
  )
}
