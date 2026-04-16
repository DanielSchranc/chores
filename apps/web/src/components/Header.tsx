import type { CalendarView } from "@/lib/types";
import { ThemeToggle } from "./ThemeToggle";

interface HeaderProps {
  headerLabel: string;
  selectedView: CalendarView;
  onPrev: () => void;
  onNext: () => void;
  onToday: () => void;
  onViewChange: (view: CalendarView) => void;
  onAddChore: () => void;
  onManageTeam: () => void;
}

export function Header({
  headerLabel,
  selectedView,
  onPrev,
  onNext,
  onToday,
  onViewChange,
  onAddChore,
  onManageTeam,
}: HeaderProps) {
  return (
    <header className="bg-white dark:bg-dark-surface border-b border-gray-200 dark:border-gray-700 px-4 py-3 flex items-center justify-between">
      <div className="flex items-center gap-3">
        <button
          onClick={onPrev}
          className="p-1.5 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
          aria-label={
            selectedView === "month"
              ? "Previous month"
              : selectedView === "workWeek"
                ? "Previous work week"
                : "Previous week"
          }
        >
          <svg
            className="w-5 h-5 text-gray-600 dark:text-gray-300"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M15 19l-7-7 7-7"
            />
          </svg>
        </button>
        <button
          onClick={onToday}
          className="px-2.5 py-1 text-sm font-medium text-gray-700 dark:text-gray-200 border border-gray-300 dark:border-gray-600 rounded-md hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
        >
          Today
        </button>
        <button
          onClick={onNext}
          className="p-1.5 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
          aria-label={
            selectedView === "month"
              ? "Next month"
              : selectedView === "workWeek"
                ? "Next work week"
                : "Next week"
          }
        >
          <svg
            className="w-5 h-5 text-gray-600 dark:text-gray-300"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9 5l7 7-7 7"
            />
          </svg>
        </button>
        <h1 className="text-xl font-semibold text-gray-900 dark:text-gray-100 min-w-[180px] text-center">
          {headerLabel}
        </h1>
      </div>

      <div className="flex items-center gap-2">
        {/* View switcher — desktop only */}
        <div
          role="tablist"
          aria-label="Calendar view"
          className="hidden md:flex rounded-md border border-gray-300 dark:border-gray-600 overflow-hidden"
        >
          {(["month", "workWeek", "week"] as CalendarView[]).map((view) => (
            <button
              key={view}
              role="tab"
              aria-selected={selectedView === view}
              onClick={() => onViewChange(view)}
              className={`px-3 py-1.5 text-sm font-medium transition-colors ${
                selectedView === view
                  ? "bg-blue-600 text-white"
                  : "bg-white dark:bg-dark-surface text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700"
              }`}
            >
              {view === "month"
                ? "Month"
                : view === "workWeek"
                  ? "Work Week"
                  : "Week"}
            </button>
          ))}
        </div>

        <ThemeToggle />
        <button
          onClick={onManageTeam}
          className="hidden md:inline-flex px-3 py-1.5 text-sm font-medium text-gray-700 dark:text-gray-200 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-md transition-colors"
        >
          Team
        </button>
        <button
          onClick={onAddChore}
          className="hidden md:inline-flex px-3 py-1.5 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-md transition-colors"
        >
          + Add Chore
        </button>
      </div>
    </header>
  );
}
