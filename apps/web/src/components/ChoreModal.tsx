import { format } from "date-fns";
import { useState } from "react";

import type {
  ChoreDefinition,
  ChoreRecurrence,
  ChoreRecurrenceType,
  TeamMember,
} from "@chores/shared";

interface ChoreModalProps {
  members: TeamMember[];
  editingDef?: ChoreDefinition;
  onSave: (def: Omit<ChoreDefinition, "id">) => void;
  onClose: () => void;
  onDelete?: () => void;
}

const today = format(new Date(), "yyyy-MM-dd");

const DEFAULT_RECURRENCE: ChoreRecurrence = {
  type: "weekly",
  daysOfWeek: [1],
  startDate: today,
};

export function ChoreModal({
  members,
  editingDef,
  onSave,
  onClose,
  onDelete,
}: ChoreModalProps) {
  const [title, setTitle] = useState(editingDef?.title ?? "");
  const [description, setDescription] = useState(editingDef?.description ?? "");
  const [defaultAssigneeId, setDefaultAssigneeId] = useState(
    editingDef?.defaultAssigneeId ?? "",
  );
  const [time, setTime] = useState(editingDef?.time ?? "");
  const [recurrence, setRecurrence] = useState<ChoreRecurrence>(
    editingDef?.recurrence ?? DEFAULT_RECURRENCE,
  );

  function handleRecurrenceType(type: ChoreRecurrenceType) {
    const base: ChoreRecurrence = { type, startDate: recurrence.startDate };
    if (type === "weekly") base.daysOfWeek = [1];
    if (type === "monthly") base.dayOfMonth = 1;
    if (type === "custom") {
      base.interval = 1;
      base.intervalUnit = "days";
    }
    setRecurrence(base);
  }

  function toggleDayOfWeek(dow: number) {
    const current = recurrence.daysOfWeek ?? [];
    const next = current.includes(dow)
      ? current.filter((d) => d !== dow)
      : [...current, dow].sort();
    setRecurrence((r) => ({ ...r, daysOfWeek: next }));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    onSave({
      title: title.trim(),
      description: description.trim() || undefined,
      time: time || undefined,
      defaultAssigneeId: defaultAssigneeId || undefined,
      recurrence,
    });
    onClose();
  }

  const DOW_LABELS = ["S", "M", "T", "W", "T", "F", "S"];
  const DOW_FULL = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-md max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">
            {editingDef ? "Edit Chore" : "Add Chore"}
          </h2>
          <button
            onClick={onClose}
            className="p-1.5 rounded-md hover:bg-gray-100 text-gray-500"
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

        <form
          onSubmit={handleSubmit}
          className="p-4 space-y-4"
        >
          {/* Title */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Title <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="e.g. Take out trash"
              required
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Description
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              rows={2}
              placeholder="Optional details..."
            />
          </div>

          {/* Assignee */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Default Assignee
            </label>
            <select
              value={defaultAssigneeId}
              onChange={(e) => setDefaultAssigneeId(e.target.value)}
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

          {/* Recurrence type */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Recurrence
            </label>
            <div className="flex flex-wrap gap-1">
              {(
                [
                  "once",
                  "daily",
                  "weekly",
                  "monthly",
                  "custom",
                ] as ChoreRecurrenceType[]
              ).map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => handleRecurrenceType(type)}
                  className={`px-3 py-1 rounded-full text-xs font-medium capitalize transition-colors ${
                    recurrence.type === type
                      ? "bg-blue-600 text-white"
                      : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>

          {/* Weekly: days of week */}
          {recurrence.type === "weekly" && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Days of Week
              </label>
              <div className="flex gap-1">
                {DOW_LABELS.map((label, i) => (
                  <button
                    key={i}
                    type="button"
                    title={DOW_FULL[i]}
                    onClick={() => toggleDayOfWeek(i)}
                    className={`w-8 h-8 rounded-full text-xs font-medium transition-colors ${
                      (recurrence.daysOfWeek ?? []).includes(i)
                        ? "bg-blue-600 text-white"
                        : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <div className="mt-2">
                <label className="block text-xs text-gray-500 mb-1">
                  Every N weeks
                </label>
                <input
                  type="number"
                  min={1}
                  value={recurrence.interval ?? 1}
                  onChange={(e) =>
                    setRecurrence((r) => ({
                      ...r,
                      interval: parseInt(e.target.value) || 1,
                    }))
                  }
                  className="w-20 border border-gray-300 rounded-md px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
          )}

          {/* Monthly: day of month */}
          {recurrence.type === "monthly" && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Day of Month
              </label>
              <input
                type="number"
                min={1}
                max={31}
                value={recurrence.dayOfMonth ?? 1}
                onChange={(e) =>
                  setRecurrence((r) => ({
                    ...r,
                    dayOfMonth: parseInt(e.target.value) || 1,
                  }))
                }
                className="w-24 border border-gray-300 rounded-md px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          )}

          {/* Custom interval */}
          {recurrence.type === "custom" && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Repeat every
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min={1}
                  value={recurrence.interval ?? 1}
                  onChange={(e) =>
                    setRecurrence((r) => ({
                      ...r,
                      interval: parseInt(e.target.value) || 1,
                    }))
                  }
                  className="w-20 border border-gray-300 rounded-md px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <select
                  value={recurrence.intervalUnit ?? "days"}
                  onChange={(e) =>
                    setRecurrence((r) => ({
                      ...r,
                      intervalUnit: e.target.value as "days" | "weeks",
                    }))
                  }
                  className="border border-gray-300 rounded-md px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="days">days</option>
                  <option value="weeks">weeks</option>
                </select>
              </div>
            </div>
          )}

          {/* Start date */}
          <div className="flex gap-3">
            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Start Date
              </label>
              <input
                type="date"
                value={recurrence.startDate}
                onChange={(e) =>
                  setRecurrence((r) => ({ ...r, startDate: e.target.value }))
                }
                className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            {recurrence.type !== "once" && (
              <div className="flex-1">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  End Date (optional)
                </label>
                <input
                  type="date"
                  value={recurrence.endDate ?? ""}
                  onChange={(e) =>
                    setRecurrence((r) => ({
                      ...r,
                      endDate: e.target.value || undefined,
                    }))
                  }
                  className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            )}
          </div>

          {/* Time of day */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Time (optional)
            </label>
            <input
              type="time"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              className="w-36 border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <p className="mt-1 text-xs text-gray-400">
              Without a time the chore appears in the all-day row on week views.
            </p>
          </div>

          {/* Actions */}
          <div className="flex items-center justify-between pt-2">
            {onDelete && (
              <button
                type="button"
                onClick={onDelete}
                className="text-sm text-red-600 hover:text-red-700 font-medium"
              >
                Delete chore
              </button>
            )}
            <div className="flex gap-2 ml-auto">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-md transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-md transition-colors"
              >
                {editingDef ? "Save Changes" : "Add Chore"}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
