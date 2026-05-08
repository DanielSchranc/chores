import {
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  format,
} from "date-fns";

import type {
  ChoreDefinition,
  ChoreInstance,
  TeamMember,
} from "@chores/shared";

import { generateOccurrences } from "@/lib/recurrence";

import { CalendarCell } from "./CalendarCell";

const DAY_NAMES = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

interface CellChore {
  definition: ChoreDefinition;
  instance?: ChoreInstance;
  dueDate: string;
}

interface MonthViewProps {
  currentMonth: Date;
  definitions: ChoreDefinition[];
  instances: ChoreInstance[];
  members: TeamMember[];
  onChoreClick: (chore: CellChore) => void;
  onDateSelect: (date: Date) => void;
  onDateDoubleClick: (date: Date) => void;
}

export function MonthView({
  currentMonth,
  definitions,
  instances,
  members,
  onChoreClick,
  onDateSelect,
  onDateDoubleClick,
}: MonthViewProps) {
  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const calStart = startOfWeek(monthStart, { weekStartsOn: 1 });
  const calEnd = endOfWeek(monthEnd, { weekStartsOn: 1 });
  const days = eachDayOfInterval({ start: calStart, end: calEnd });

  const choresByDate = new Map<string, CellChore[]>();

  for (const definition of definitions) {
    const occurrences = generateOccurrences(definition, calStart, calEnd);
    for (const date of occurrences) {
      const dateStr = format(date, "yyyy-MM-dd");
      const instance = instances.find(
        (i) =>
          i.definitionId === definition.id &&
          format(new Date(i.dueDate), "yyyy-MM-dd") === dateStr,
      );
      const existing = choresByDate.get(dateStr) ?? [];
      existing.push({
        definition: definition,
        instance,
        dueDate: dateStr,
      });
      choresByDate.set(dateStr, existing);
    }
  }

  return (
    <div className="flex flex-col flex-1 overflow-hidden">
      {/* Day headers */}
      <div className="grid grid-cols-7 border-l border-t border-gray-200 shrink-0 bg-white z-10">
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
      <div className="grid grid-cols-7 auto-rows-fr flex-1 border-l border-t border-gray-200">
        {days.map((day) => {
          const dateStr = format(day, "yyyy-MM-dd");
          const chores = choresByDate.get(dateStr) ?? [];
          return (
            <CalendarCell
              key={dateStr}
              date={day}
              currentMonth={currentMonth}
              chores={chores}
              members={members}
              onChoreClick={onChoreClick}
              onDateSelect={onDateSelect}
              onDateDoubleClick={onDateDoubleClick}
            />
          );
        })}
      </div>
    </div>
  );
}
