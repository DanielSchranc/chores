import { format, isToday, isSameMonth, isSameDay, isWeekend } from "date-fns";

import type {
  ChoreDefinition,
  ChoreInstance,
  TeamMember,
} from "@chores/shared";

import { stringToColor } from "@/lib/colors";

import { ChoreChip } from "./ChoreChip";

interface CellChore {
  definition: ChoreDefinition;
  instance?: ChoreInstance;
  dueDate: string;
}

interface CalendarCellProps {
  date: Date;
  currentMonth: Date;
  chores: CellChore[];
  members: TeamMember[];
  onChoreClick: (chore: CellChore) => void;
  onDateSelect?: (date: Date) => void;
  onDateDoubleClick?: (date: Date) => void;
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
  const today = isToday(date);
  const inMonth = isSameMonth(date, currentMonth);
  const selected = isSameDay(date, currentMonth);
  const weekend = isWeekend(date);
  const dayNum = format(date, "d");
  const dateStr = format(date, "yyyy-MM-dd");

  return (
    <div
      role="gridcell"
      tabIndex={0}
      aria-label={format(date, "MMMM d, yyyy")}
      aria-current={isToday(date) ? "date" : undefined}
      data-testid={`cell-${dateStr}`}
      className={`h-full p-1 border-b border-r  cursor-pointer transition-all
        ${today ? "border-blue-500 border-t border-l" : ""}
        ${today && selected && inMonth ? "bg-blue-100" : ""}
        ${!today && selected && inMonth ? "border-gray-200 bg-blue-100" : ""}
        ${!today && !selected && inMonth && weekend ? "border-gray-200 bg-orange-50 hover:bg-orange-100" : ""}
        ${!today && !selected && inMonth && !weekend ? "border-gray-200 bg-white hover:bg-gray-100" : ""}
        ${!today && !selected && !inMonth && weekend ? "border-gray-200 bg-orange-50/60 hover:bg-orange-100/60" : ""}
        ${!today && !selected && !inMonth && !weekend ? "border-gray-200 bg-gray-50 hover:bg-gray-100" : ""}
      `}
      onClick={() => onDateSelect?.(date)}
      onDoubleClick={() => onDateDoubleClick?.(date)}
      onKeyDown={(e) => {
        if (e.key === "Enter") onDateSelect?.(date);
        if (e.key === " ") {
          e.preventDefault();
          onDateSelect?.(date);
        }
      }}
    >
      <div className="flex items-center justify-end mb-1">
        <span
          className={`text-xs w-6 h-6 flex items-center justify-center rounded-full ${
            today
              ? "bg-blue-600 text-white font-bold"
              : inMonth && selected
                ? "text-blue-700 font-bold"
                : inMonth
                  ? "text-gray-800 font-medium"
                  : "text-gray-400 font-medium"
          }`}
        >
          {dayNum}
        </span>
      </div>
      <div className="space-y-0.5">
        {chores.map((chore) => {
          const memberId =
            chore.instance?.assigneeId ?? chore.definition.defaultAssigneeId;
          const assignee = memberId
            ? members.find((m) => m.id === memberId)
            : undefined;
          const color = stringToColor(chore.definition.id);
          const choreChipId = `${chore.definition.id}:${chore.dueDate}`;

          return (
            <ChoreChip
              key={choreChipId}
              title={chore.definition.title}
              time={chore.definition.time}
              assignee={assignee}
              completed={!!chore.instance?.completedAt}
              color={color}
              onClick={() => onChoreClick(chore)}
            />
          );
        })}
      </div>
    </div>
  );
}
