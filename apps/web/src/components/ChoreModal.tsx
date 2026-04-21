import { format } from "date-fns";
import { XIcon } from "lucide-react";
import { useEffect, useState } from "react";

import type {
  ChoreDefinition,
  ChoreRecurrence,
  ChoreRecurrenceType,
  TeamMember,
} from "@chores/shared";
import { Input, Textarea } from "@chores/ui";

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

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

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
    <>
      <div className="fixed inset-0 bg-black/40 z-40" onClick={onClose} />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={editingDef ? "Edit Chore" : "Add Chore"}
        className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-50 w-full max-w-lg max-h-[90vh] overflow-y-auto bg-white dark:bg-dark-surface rounded-xl p-6 shadow-xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-semibold text-gray-900 dark:text-white">
            {editingDef ? "Edit Chore" : "Add Chore"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
          >
            <XIcon size={16} />
            <span className="sr-only">Close</span>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Title */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Title <span className="text-red-500">*</span>
            </label>
            <Input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Take out trash"
              required
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Description
            </label>
            <Textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={2}
              placeholder="Optional details..."
            />
          </div>

          {/* Assignee */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Default Assignee
            </label>
            <select
              value={defaultAssigneeId}
              onChange={(e) => setDefaultAssigneeId(e.target.value)}
              className="w-full border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 text-sm bg-white dark:bg-gray-700 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Unassigned</option>
              {members.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </select>
          </div>

          {/* Recurrence type */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Recurrence
            </label>
            <div className="flex flex-wrap gap-1">
              {(
                ["once", "daily", "weekly", "monthly", "custom"] as ChoreRecurrenceType[]
              ).map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => handleRecurrenceType(type)}
                  className={`px-3 py-1 rounded-full text-xs font-medium capitalize transition-colors ${
                    recurrence.type === type
                      ? "bg-blue-600 text-white"
                      : "bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600"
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
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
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
                        : "bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <div className="mt-2">
                <label className="block text-xs text-gray-500 dark:text-gray-400 mb-1">
                  Every N weeks
                </label>
                <Input
                  type="number"
                  min={1}
                  value={recurrence.interval ?? 1}
                  onChange={(e) =>
                    setRecurrence((r) => ({
                      ...r,
                      interval: parseInt(e.target.value) || 1,
                    }))
                  }
                  className="w-20"
                />
              </div>
            </div>
          )}

          {/* Monthly: day of month */}
          {recurrence.type === "monthly" && (
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Day of Month
              </label>
              <Input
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
                className="w-24"
              />
            </div>
          )}

          {/* Custom interval */}
          {recurrence.type === "custom" && (
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Repeat every
              </label>
              <div className="flex items-center gap-2">
                <Input
                  type="number"
                  min={1}
                  value={recurrence.interval ?? 1}
                  onChange={(e) =>
                    setRecurrence((r) => ({
                      ...r,
                      interval: parseInt(e.target.value) || 1,
                    }))
                  }
                  className="w-20"
                />
                <select
                  value={recurrence.intervalUnit ?? "days"}
                  onChange={(e) =>
                    setRecurrence((r) => ({
                      ...r,
                      intervalUnit: e.target.value as "days" | "weeks",
                    }))
                  }
                  className="border border-gray-300 dark:border-gray-600 rounded-lg px-2 py-2 text-sm bg-white dark:bg-gray-700 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="days">days</option>
                  <option value="weeks">weeks</option>
                </select>
              </div>
            </div>
          )}

          {/* Start / End date */}
          <div className="flex gap-3">
            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Start Date
              </label>
              <Input
                type="date"
                value={recurrence.startDate}
                onChange={(e) =>
                  setRecurrence((r) => ({ ...r, startDate: e.target.value }))
                }
              />
            </div>
            {recurrence.type !== "once" && (
              <div className="flex-1">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  End Date (optional)
                </label>
                <Input
                  type="date"
                  value={recurrence.endDate ?? ""}
                  onChange={(e) =>
                    setRecurrence((r) => ({
                      ...r,
                      endDate: e.target.value || undefined,
                    }))
                  }
                />
              </div>
            )}
          </div>

          {/* Time of day */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Time (optional)
            </label>
            <Input
              type="time"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              className="w-36"
            />
            <p className="mt-1 text-xs text-gray-400">
              Without a time the chore appears in the all-day row on week views.
            </p>
          </div>

          {/* Footer */}
          <div className="mt-6 flex items-center justify-between">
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
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-200 hover:bg-gray-300 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600 rounded-md transition-colors"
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
    </>
  );
}
