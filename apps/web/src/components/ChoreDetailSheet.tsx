import { format, parseISO } from "date-fns";

import type {
  ChoreDefinition,
  ChoreInstance,
  TeamMember,
} from "@chores/shared";

interface ChoreDetailSheetProps {
  definition: ChoreDefinition;
  instance?: ChoreInstance;
  dueDate: string;
  members: TeamMember[];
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
  onMarkDone,
  onMarkUndone,
  onReassign,
  onEditChore,
  onClose,
}: ChoreDetailSheetProps) {
  const completed = !!instance?.completedAt;
  const assigneeId = instance?.assigneeId ?? definition.defaultAssigneeId;

  const recurrenceLabel = getRecurrenceLabel(definition);
  const dueDateFormatted = format(parseISO(dueDate), "EEEE, MMMM d, yyyy");

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/20 z-40"
        onClick={onClose}
      />
      {/* Sheet */}
      <div className="fixed right-0 top-0 h-full w-full max-w-sm bg-white shadow-xl z-50 flex flex-col">
        <div className="flex items-center justify-between p-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900 truncate">
            {definition.title}
          </h2>
          <button
            onClick={onClose}
            className="p-1.5 rounded-md hover:bg-gray-100 text-gray-500 flex-shrink-0"
          >
            <svg
              className="w-5 h-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {/* Due date */}
          <div>
            <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-1">
              Due
            </p>
            <p className="text-sm text-gray-900">{dueDateFormatted}</p>
          </div>

          {/* Recurrence */}
          <div>
            <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-1">
              Recurrence
            </p>
            <p className="text-sm text-gray-900">{recurrenceLabel}</p>
          </div>

          {/* Description */}
          {definition.description && (
            <div>
              <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-1">
                Notes
              </p>
              <p className="text-sm text-gray-700">{definition.description}</p>
            </div>
          )}

          {/* Status */}
          <div>
            <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-1">
              Status
            </p>
            {completed ? (
              <div className="flex items-center gap-1.5 text-sm text-green-700">
                <svg
                  className="w-4 h-4"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path
                    fillRule="evenodd"
                    d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                    clipRule="evenodd"
                  />
                </svg>
                <span>
                  Done
                  {instance?.completedAt && (
                    <span className="text-gray-500 ml-1">
                      ({format(new Date(instance.completedAt), "MMM d, h:mm a")}
                      )
                    </span>
                  )}
                </span>
              </div>
            ) : (
              <p className="text-sm text-gray-500">Pending</p>
            )}
          </div>

          {/* Assignee */}
          <div>
            <label className="block text-xs font-medium text-gray-500 uppercase tracking-wide mb-1">
              Assignee
            </label>
            <select
              value={assigneeId ?? ""}
              onChange={(e) => onReassign(e.target.value || undefined)}
              className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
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

        <div className="p-4 border-t border-gray-200 space-y-2">
          {completed ? (
            <button
              onClick={onMarkUndone}
              className="w-full py-2.5 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
            >
              Mark as Incomplete
            </button>
          ) : (
            <button
              onClick={onMarkDone}
              className="w-full py-2.5 text-sm font-medium text-white bg-green-600 hover:bg-green-700 rounded-lg transition-colors"
            >
              Mark as Done
            </button>
          )}
          <button
            onClick={onEditChore}
            className="w-full py-2.5 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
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
