import {
  eachDayOfInterval,
  endOfMonth,
  format,
  isSameDay,
  startOfMonth,
} from "date-fns";
import { useEffect, useRef } from "react";

import type {
  ChoreDefinition,
  ChoreInstance,
  TeamMember,
} from "@chores/shared";

import { stringToColor } from "@/lib/colors";

import { ChoreChip } from "./ChoreChip";

interface ChoreClickPayload {
  definition: ChoreDefinition;
  instance?: ChoreInstance;
  dueDate: string;
}

interface MonthDayListProps {
  currentMonth: Date;
  selectedDate: Date;
  choreInstances: ChoreInstance[];
  choreDefinitions: ChoreDefinition[];
  members: TeamMember[];
  onChoreClick: (chore: ChoreClickPayload) => void;
  onDateSelect: (date: Date) => void;
}

export function MonthDayList({
  currentMonth,
  selectedDate,
  choreInstances,
  choreDefinitions,
  members,
  onChoreClick,
  onDateSelect,
}: MonthDayListProps) {
  const days = eachDayOfInterval({
    start: startOfMonth(currentMonth),
    end: endOfMonth(currentMonth),
  });

  const rowRefs = useRef<Map<string, HTMLDivElement>>(new Map());

  useEffect(() => {
    const key = format(selectedDate, "yyyy-MM-dd");
    const el = rowRefs.current.get(key);
    el?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [selectedDate]);

  return (
    <div className="overflow-y-auto flex-1">
      {days.map((day) => {
        const dateStr = format(day, "yyyy-MM-dd");
        const isSelected = isSameDay(day, selectedDate);

        const dayChores: ChoreClickPayload[] = choreInstances
          .filter((inst) => inst.dueDate === dateStr)
          .reduce<ChoreClickPayload[]>((acc, inst) => {
            const definition = choreDefinitions.find(
              (d) => d.id === inst.definitionId,
            );
            if (!definition) return acc;
            acc.push({
              definition,
              instance: inst,
              dueDate: dateStr,
            });
            return acc;
          }, []);

        return (
          <div
            key={dateStr}
            data-testid={`day-row-${dateStr}`}
            className={`border-b border-gray-100 ${isSelected ? "bg-blue-50" : ""}`}
            ref={(el) => {
              if (el) rowRefs.current.set(dateStr, el);
              else rowRefs.current.delete(dateStr);
            }}
          >
            <button
              data-testid={`day-header-${dateStr}`}
              className="w-full text-left px-4 py-2 flex items-center gap-2"
              onClick={() => onDateSelect(day)}
            >
              <span className="text-xs font-semibold text-gray-500 w-8">
                {format(day, "EEE")}
              </span>
              <span
                className={`text-sm font-medium w-7 h-7 flex items-center justify-center rounded-full ${
                  isSelected ? "bg-blue-600 text-white" : "text-gray-900"
                }`}
              >
                {format(day, "d")}
              </span>
            </button>

            {dayChores.length > 0 && (
              <div className="px-4 pb-2 space-y-1">
                {dayChores.map((chore) => {
                  const assigneeId =
                    chore.instance?.assigneeId ??
                    chore.definition.defaultAssigneeId;
                  const assignee = assigneeId
                    ? members.find((m) => m.id === assigneeId)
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
            )}
          </div>
        );
      })}
    </div>
  );
}
