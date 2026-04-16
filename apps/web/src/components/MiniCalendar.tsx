import {
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  format,
  isSameMonth,
  isSameDay,
  isToday,
  addMonths,
  subMonths,
} from "date-fns";
import { useEffect, useState } from "react";

const DAY_HEADERS = ["M", "T", "W", "T", "F", "S", "S"];

interface MiniCalendarProps {
  selectedDate: Date;
  onDateSelect: (date: Date) => void;
  size?: "sm" | "lg";
}

export function MiniCalendar({
  selectedDate,
  onDateSelect,
  size = "sm",
}: MiniCalendarProps) {
  const [viewDate, setViewDate] = useState(() => new Date(selectedDate));

  const monthStart = startOfMonth(viewDate);
  const monthEnd = endOfMonth(viewDate);
  const calStart = startOfWeek(monthStart, { weekStartsOn: 1 });
  const calEnd = endOfWeek(monthEnd, { weekStartsOn: 1 });
  const days = eachDayOfInterval({ start: calStart, end: calEnd });

  useEffect(() => setViewDate(selectedDate), [selectedDate]);

  return (
    <div className="p-3 select-none">
      {/* Month navigation */}
      <div className="flex items-center justify-between mb-2">
        <button
          aria-label="Previous month"
          onClick={() => setViewDate((d) => subMonths(d, 1))}
          className="p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-500 dark:text-gray-400"
        >
          <svg
            className="w-4 h-4"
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
        <span className="text-sm font-semibold text-gray-800 dark:text-gray-100">
          {format(viewDate, "MMMM yyyy")}
        </span>
        <button
          aria-label="Next month"
          onClick={() => setViewDate((d) => addMonths(d, 1))}
          className="p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-500 dark:text-gray-400"
        >
          <svg
            className="w-4 h-4"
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
      </div>

      {/* Day headers */}
      <div className="grid grid-cols-7 mb-1">
        {DAY_HEADERS.map((h, i) => (
          <div
            key={i}
            className="text-center text-[10px] font-medium text-gray-400 dark:text-gray-500 py-0.5"
          >
            {h}
          </div>
        ))}
      </div>

      {/* Day grid */}
      <div className="grid grid-cols-7">
        {days.map((day) => {
          const inMonth = isSameMonth(day, viewDate);
          const today = isToday(day);
          const selected = isSameDay(day, selectedDate);

          return (
            <button
              key={day.toISOString()}
              aria-label={format(day, "MMMM d, yyyy")}
              aria-pressed={selected}
              onClick={() => {
                onDateSelect(day);
                setViewDate(day);
              }}
              className={`
                w-full flex items-center justify-center rounded-full transition-colors cursor-pointer
                ${size === "lg" ? "min-h-11 text-sm" : "aspect-square text-xs"}
                ${today ? "bg-blue-600 text-white font-semibold" : ""}
                ${selected && !today ? "bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300 font-semibold" : ""}
                ${!today && !selected && inMonth ? "text-gray-800 dark:text-gray-100 hover:bg-gray-200 dark:hover:bg-gray-700" : ""}
                ${!inMonth ? "text-gray-300 dark:text-gray-600" : ""}
              `}
            >
              {format(day, "d")}
            </button>
          );
        })}
      </div>
    </div>
  );
}
