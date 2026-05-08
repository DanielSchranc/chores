import { format, parseISO } from "date-fns";
import {
  CheckCircleIcon,
  ClockFadingIcon,
  LoaderCircleIcon,
  XIcon,
} from "lucide-react";

import type {
  ChoreDefinition,
  ChoreInstance,
  TeamMember,
} from "@chores/shared";
import { cn } from "@chores/ui";

interface ChoreDetailSheetProps {
  definition: ChoreDefinition;
  instance?: ChoreInstance;
  dueDate: string;
  members: TeamMember[];
  isMarkingDone: boolean;
  isMarkingUndone: boolean;
  onMarkDone: () => void;
  onMarkUndone: () => void;
  onReassign: (assigneeId: string | undefined) => void;
  onEditChore: () => void;
  onClose: () => void;
}

export function ChoreDetailSheet({
  definition,
  instance,
  dueDate,
  members,
  isMarkingDone,
  isMarkingUndone,
  onMarkDone,
  onMarkUndone,
  onReassign,
  onEditChore,
  onClose,
}: ChoreDetailSheetProps) {
  const isCompleted = !!instance?.completedAt;
  const isLoadingState = isMarkingDone || isMarkingUndone;
  const assigneeId = instance?.assigneeId ?? definition.defaultAssigneeId;

  const recurrenceLabel = getRecurrenceLabel(definition);
  const dueDateFormatted = format(parseISO(dueDate), "EEEE, MMMM d, yyyy");

  return (
    <>
      <div
        className="fixed inset-0 bg-black/20 z-40"
        onClick={onClose}
      />
      <div className="fixed right-0 top-0 h-full w-full max-w-sm bg-white dark:bg-dark-surface shadow-xl z-50 flex flex-col">
        <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white truncate">
            {definition.title}
          </h2>
          <button
            onClick={onClose}
            className="p-1.5 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-500 dark:text-gray-400 flex-shrink-0"
          >
            <XIcon size={20} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          <div>
            <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-1">
              Due
            </p>
            <p className="text-sm text-gray-900 dark:text-gray-100">
              {dueDateFormatted}
            </p>
          </div>

          <div>
            <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-1">
              Recurrence
            </p>
            <p className="text-sm text-gray-900 dark:text-gray-100">
              {recurrenceLabel}
            </p>
          </div>

          {definition.description && (
            <div>
              <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-1">
                Notes
              </p>
              <p className="text-sm text-gray-700 dark:text-gray-300">
                {definition.description}
              </p>
            </div>
          )}

          <div>
            <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-1">
              Status
            </p>
            {isCompleted ? (
              <p className="flex items-center gap-1.5 text-sm text-green-700 dark:text-green-400">
                {isLoadingState ? (
                  <LoaderCircleIcon
                    size={16}
                    className="animate-spin"
                  />
                ) : (
                  <CheckCircleIcon size={16} />
                )}
                <span>
                  Done
                  {instance?.completedAt && (
                    <span className="text-gray-500 ml-1">
                      ({format(new Date(instance.completedAt), "MMM d, h:mm a")}
                      )
                    </span>
                  )}
                </span>
              </p>
            ) : (
              <p className="flex items-center gap-1.5 text-sm text-gray-500 dark:text-gray-200">
                {isLoadingState ? (
                  <LoaderCircleIcon
                    size={16}
                    className="animate-spin"
                  />
                ) : (
                  <ClockFadingIcon size={16} />
                )}
                <span>Pending</span>
              </p>
            )}
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-500 uppercase tracking-wide mb-1">
              Assignee
            </label>
            <select
              value={assigneeId ?? ""}
              onChange={(e) => onReassign(e.target.value || undefined)}
              className="w-full border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 text-sm bg-white dark:bg-gray-700 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Unassigned</option>
              {members.map((m) => (
                <option
                  key={m.id}
                  value={m.id}
                >
                  {m.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex items-center gap-1.5 p-4 border-t border-gray-200 dark:border-gray-700">
          {isCompleted ? (
            <button
              onClick={onMarkUndone}
              className={cn(
                "w-full py-2.5 text-sm font-medium text-gray-700 dark:text-gray-200 bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 rounded-lg transition-colors",
                `${isMarkingUndone ? "opacity-40" : ""}`,
              )}
            >
              {isMarkingUndone ? "Undoing..." : "Mark as Incomplete"}
            </button>
          ) : (
            <button
              onClick={onMarkDone}
              className={cn(
                "w-full py-2.5 text-sm font-medium text-white bg-green-600 hover:bg-green-700 rounded-lg transition-colors",
                `${isMarkingDone ? "opacity-40" : ""}`,
              )}
            >
              {isMarkingDone ? "Completing..." : "Mark as Done"}
            </button>
          )}
          <button
            onClick={onEditChore}
            className="w-full py-2.5 text-sm font-medium text-gray-700 dark:text-gray-200 bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 rounded-lg transition-colors"
          >
            Edit Chore
          </button>
        </div>
      </div>
    </>
  );
}

function getRecurrenceLabel(def: ChoreDefinition): string {
  const { recurrence: r } = def;
  const DOW = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  let label: string;
  switch (r.type) {
    case "once":
      label = "One-time";
      break;
    case "daily":
      label = "Every day";
      break;
    case "weekly": {
      const days = (r.daysOfWeek ?? []).map((d) => DOW[d] ?? d).join(", ");
      const every =
        r.interval && r.interval > 1 ? `Every ${r.interval} weeks` : "Weekly";
      label = days ? `${every} on ${days}` : every;
      break;
    }
    case "monthly":
      label = `Monthly on day ${r.dayOfMonth ?? 1}`;
      break;
    case "custom":
      label = `Every ${r.interval ?? 1} ${r.intervalUnit ?? "days"}`;
      break;
    default:
      label = r.type;
  }
  return def.time ? `${label} at ${def.time}` : label;
}
