import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";

import { ButtonGroup } from "@chores/ui";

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
          <ChevronLeftIcon
            size={20}
            className="text-gray-600 dark:text-gray-300"
          />
        </button>
        <button
          onClick={onToday}
          className="px-2.5 py-1 text-sm font-medium text-gray-700 dark:text-gray-200 bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 rounded-md transition-colors"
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
          <ChevronRightIcon
            size={20}
            className="text-gray-600 dark:text-gray-300"
          />
        </button>
        <h1 className="text-xl font-semibold text-gray-900 dark:text-gray-100 min-w-[180px] text-center">
          {headerLabel}
        </h1>
      </div>

      <div className="flex items-center gap-2">
        {/* View switcher — desktop only */}
        <ButtonGroup
          aria-label="Calendar view"
          className="hidden md:flex"
          options={[
            { value: "month", label: "Month" },
            { value: "workWeek", label: "Work Week" },
            { value: "week", label: "Week" },
          ]}
          value={selectedView}
          onChange={onViewChange}
        />

        <ThemeToggle />
        <button
          onClick={onManageTeam}
          className="hidden md:inline-flex px-3 py-1.5 text-sm font-medium text-gray-700 dark:text-gray-200 bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 rounded-md transition-colors"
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
