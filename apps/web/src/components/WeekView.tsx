import {
  eachDayOfInterval,
  format,
  isToday,
  isSameDay,
  isWithinInterval,
} from "date-fns";
import { useEffect, useState } from "react";

import type {
  ChoreDefinition,
  ChoreInstance,
  TeamMember,
} from "@chores/shared";

import { stringToColor } from "@/lib/colors";

import { ChoreChip } from "./ChoreChip";

const HOURS = Array.from({ length: 24 }, (_, i) => i);
const HOUR_HEIGHT_REM = 3;

function useNow(intervalMs = 60_000): Date {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), intervalMs);
    return () => clearInterval(id);
  }, [intervalMs]);
  return now;
}

interface WeekViewProps {
  rangeStart: Date;
  rangeEnd: Date;
  selectedDate: Date;
  definitions: ChoreDefinition[];
  instances: ChoreInstance[];
  members: TeamMember[];
  onChoreClick: (payload: {
    definition: ChoreDefinition;
    instance?: ChoreInstance;
    dueDate: string;
    instanceId: string;
  }) => void;
  onDateSelect: (date: Date) => void;
  onTimeSlotDoubleClick: (date: Date, time: string) => void;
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
  const now = useNow();
  const days = eachDayOfInterval({ start: rangeStart, end: rangeEnd });
  const todayInRange = isWithinInterval(now, {
    start: rangeStart,
    end: rangeEnd,
  });
  const nowTopRem = (now.getHours() + now.getMinutes() / 60) * HOUR_HEIGHT_REM;

  // All-day chores: definitions without a time, keyed by date string
  const allDayByDate = new Map<
    string,
    Array<{
      definition: ChoreDefinition;
      instance?: ChoreInstance;
      dueDate: string;
      instanceId: string;
    }>
  >();
  for (const day of days) {
    const dateStr = format(day, "yyyy-MM-dd");
    allDayByDate.set(dateStr, []);
  }
  for (const def of definitions) {
    if (def.time) continue;
    for (const day of days) {
      const dateStr = format(day, "yyyy-MM-dd");
      const instanceId = `${def.id}:${dateStr}`;
      const instance = instances.find((i) => i.id === instanceId);
      if (instance !== undefined || def.recurrence.startDate <= dateStr) {
        const existing = allDayByDate.get(dateStr) ?? [];
        existing.push({
          definition: def,
          instance,
          dueDate: dateStr,
          instanceId,
        });
        allDayByDate.set(dateStr, existing);
      }
    }
  }

  const colCount = days.length;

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
          const today = isToday(day);
          const selected = isSameDay(day, selectedDate);
          return (
            <button
              key={day.toISOString()}
              onClick={() => onDateSelect(day)}
              className="flex flex-col items-center py-2 border-r border-gray-200 hover:bg-gray-50 transition-colors"
            >
              <span className="text-xs font-medium text-gray-500 uppercase">
                {format(day, "EEE")}
              </span>
              <span
                className={`text-sm font-semibold w-7 h-7 flex items-center justify-center rounded-full mt-0.5 ${
                  today
                    ? "bg-blue-600 text-white"
                    : selected
                      ? "bg-blue-100 text-blue-700"
                      : "text-gray-900"
                }`}
              >
                {format(day, "d")}
              </span>
            </button>
          );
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
          const dateStr = format(day, "yyyy-MM-dd");
          const chores = allDayByDate.get(dateStr) ?? [];
          return (
            <div
              key={dateStr}
              className="border-r border-gray-200 p-1 space-y-0.5 min-h-8"
            >
              {chores.map((chore) => {
                const memberId =
                  chore.instance?.assigneeId ??
                  chore.definition.defaultAssigneeId;
                const assignee = memberId
                  ? members.find((m) => m.id === memberId)
                  : undefined;
                return (
                  <ChoreChip
                    key={chore.instanceId}
                    title={chore.definition.title}
                    assignee={assignee}
                    completed={!!chore.instance?.completedAt}
                    color={stringToColor(chore.definition.id)}
                    onClick={() => onChoreClick(chore)}
                  />
                );
              })}
            </div>
          );
        })}
      </div>

      {/* Scrollable time grid */}
      <div className="flex-1 overflow-auto">
        <div
          className="grid relative"
          style={{
            gridTemplateColumns: `4rem repeat(${colCount}, 1fr)`,
            height: `${HOURS.length * HOUR_HEIGHT_REM}rem`,
          }}
        >
          {/* Hour label gutter */}
          <div className="border-r border-gray-200 relative">
            {HOURS.map((hour) => (
              <div
                key={hour}
                className="absolute flex items-start justify-end pr-2 pt-0.5 w-full"
                style={{
                  top: `${hour * HOUR_HEIGHT_REM}rem`,
                  height: `${HOUR_HEIGHT_REM}rem`,
                }}
              >
                <span className="text-xs text-gray-400">
                  {`${String(hour).padStart(2, "0")}:00`}
                </span>
              </div>
            ))}
          </div>

          {/* Day columns */}
          {days.map((day) => {
            const dateStr = format(day, "yyyy-MM-dd");
            const timedChores = definitions
              .filter((def) => !!def.time)
              .map((def) => {
                const instanceId = `${def.id}:${dateStr}`;
                const instance = instances.find((i) => i.id === instanceId);
                return {
                  definition: def,
                  instance,
                  dueDate: dateStr,
                  instanceId,
                };
              });

            return (
              <div
                key={dateStr}
                className="border-r border-gray-200 relative"
              >
                {/* Hour boundary lines + double-click targets */}
                {HOURS.map((hour) => {
                  const label = `${String(hour).padStart(2, "0")}:00`;
                  return (
                    <div
                      key={hour}
                      aria-label={`${label}, ${format(day, "EEEE MMMM d")}`}
                      className="absolute w-full border-b border-gray-100 hover:bg-blue-50/30 transition-colors"
                      style={{
                        top: `${hour * HOUR_HEIGHT_REM}rem`,
                        height: `${HOUR_HEIGHT_REM}rem`,
                      }}
                      onDoubleClick={() => onTimeSlotDoubleClick(day, label)}
                    />
                  );
                })}

                {/* Current time indicator */}
                {todayInRange && isToday(day) && (
                  <div
                    className="absolute left-0 right-0 z-20 pointer-events-none flex items-center"
                    style={{ top: `${nowTopRem}rem` }}
                  >
                    <div className="w-2 h-2 rounded-full bg-blue-500 -ml-1 flex-shrink-0" />
                    <div className="flex-1 h-px bg-blue-500" />
                  </div>
                )}

                {/* Timed chore blocks */}
                {timedChores.map(
                  ({ definition: def, instance, dueDate, instanceId }) => {
                    const [hStr, mStr] = (def.time ?? "00:00").split(":");
                    const hour = parseInt(hStr ?? "0", 10);
                    const minute = parseInt(mStr ?? "0", 10);
                    const topRem =
                      hour * HOUR_HEIGHT_REM + (minute / 60) * HOUR_HEIGHT_REM;
                    const color = stringToColor(def.id);
                    const memberId =
                      instance?.assigneeId ?? def.defaultAssigneeId;
                    const assignee = memberId
                      ? members.find((m) => m.id === memberId)
                      : undefined;
                    const initials = assignee
                      ? assignee.name
                          .split(" ")
                          .map((n) => n[0])
                          .join("")
                          .toUpperCase()
                          .slice(0, 2)
                      : null;
                    return (
                      <button
                        key={instanceId}
                        onClick={() =>
                          onChoreClick({
                            definition: def,
                            instance,
                            dueDate,
                            instanceId,
                          })
                        }
                        className="absolute left-0 right-0 mx-0.5 rounded text-xs overflow-hidden z-10 flex items-center gap-1 px-1"
                        style={{
                          top: `${topRem}rem`,
                          height: `${HOUR_HEIGHT_REM}rem`,
                          backgroundColor: color + "22",
                          borderLeft: `3px solid ${color}`,
                          color,
                          opacity: instance?.completedAt ? 0.5 : 1,
                        }}
                      >
                        <span className="truncate flex-1 font-medium">
                          {def.title}
                        </span>
                        {initials && (
                          <span
                            className="flex-shrink-0 w-4 h-4 rounded-full flex items-center justify-center text-[9px] font-bold text-white"
                            style={{
                              backgroundColor: assignee?.color ?? color,
                            }}
                          >
                            {initials}
                          </span>
                        )}
                      </button>
                    );
                  },
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
