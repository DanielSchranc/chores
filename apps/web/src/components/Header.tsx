import { format } from 'date-fns'

interface HeaderProps {
  currentMonth: Date
  onPrevMonth: () => void
  onNextMonth: () => void
  onAddChore: () => void
  onManageTeam: () => void
}

export function Header({
  currentMonth,
  onPrevMonth,
  onNextMonth,
  onAddChore,
  onManageTeam,
}: HeaderProps) {
  return (
    <header className="bg-white border-b border-gray-200 px-4 py-3 flex items-center justify-between">
      <div className="flex items-center gap-3">
        <button
          onClick={onPrevMonth}
          className="p-1.5 rounded-md hover:bg-gray-100 transition-colors"
          aria-label="Previous month"
        >
          <svg className="w-5 h-5 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <h1 className="text-xl font-semibold text-gray-900 min-w-[180px] text-center">
          {format(currentMonth, 'MMMM yyyy')}
        </h1>
        <button
          onClick={onNextMonth}
          className="p-1.5 rounded-md hover:bg-gray-100 transition-colors"
          aria-label="Next month"
        >
          <svg className="w-5 h-5 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>
      <div className="flex items-center gap-2">
        <button
          onClick={onManageTeam}
          className="px-3 py-1.5 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-md transition-colors"
        >
          Team
        </button>
        <button
          onClick={onAddChore}
          className="px-3 py-1.5 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-md transition-colors"
        >
          + Add Chore
        </button>
      </div>
    </header>
  )
}
