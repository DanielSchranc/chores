import { XIcon } from "lucide-react";
import { useEffect, useState } from "react";

import type { ChoreDefinition, TeamMember } from "@chores/shared";
import { Input } from "@chores/ui";

import { COLORS } from "@/lib/colors";

interface TeamModalProps {
  members: TeamMember[];
  definitions: ChoreDefinition[];
  onAddMember: (name: string, color: string) => void;
  onRemoveMember: (id: string) => void;
  onClose: () => void;
}

export function TeamModal({
  members,
  definitions,
  onAddMember,
  onRemoveMember,
  onClose,
}: TeamModalProps) {
  const [name, setName] = useState("");
  const [color, setColor] = useState(COLORS[0] ?? "#3b82f6");

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    onAddMember(name.trim(), color);
    setName("");
    setColor(COLORS[members.length % COLORS.length] ?? "#3b82f6");
  }

  function handleRemove(member: TeamMember) {
    const assignedChores = definitions.filter(
      (d) => d.defaultAssigneeId === member.id,
    );
    if (assignedChores.length > 0) {
      const names = assignedChores.map((d) => d.title).join(", ");
      if (
        !confirm(
          `${member.name} is the default assignee for: ${names}.\n\nRemove them anyway? (Their chores will become unassigned.)`,
        )
      ) {
        return;
      }
    }
    onRemoveMember(member.id);
  }

  return (
    <>
      <div className="fixed inset-0 bg-black/40 z-40" onClick={onClose} />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Team Members"
        className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-50 w-full max-w-sm bg-white dark:bg-dark-surface rounded-xl p-6 shadow-xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-semibold text-gray-900 dark:text-white">
            Team Members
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

        <div className="space-y-4">
          {/* Member list */}
          {members.length === 0 ? (
            <p className="text-sm text-gray-500 dark:text-gray-400 text-center py-4">
              No team members yet. Add one below.
            </p>
          ) : (
            <ul className="space-y-2">
              {members.map((member) => (
                <li
                  key={member.id}
                  className="flex items-center justify-between py-1"
                >
                  <div className="flex items-center gap-2">
                    <div
                      className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold text-white shrink-0"
                      style={{ backgroundColor: member.color }}
                    >
                      {member.name
                        .split(" ")
                        .map((n) => n[0])
                        .join("")
                        .toUpperCase()
                        .slice(0, 2)}
                    </div>
                    <span className="text-sm font-medium text-gray-900 dark:text-gray-100">
                      {member.name}
                    </span>
                  </div>
                  <button
                    onClick={() => handleRemove(member)}
                    className="text-xs text-red-500 hover:text-red-700 font-medium"
                  >
                    Remove
                  </button>
                </li>
              ))}
            </ul>
          )}

          {/* Add member form */}
          <form
            onSubmit={handleAdd}
            className="border-t border-gray-200 dark:border-gray-700 pt-4"
          >
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Add Member
            </label>
            <div className="flex gap-2">
              <Input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Name"
                className="flex-1"
              />
              <input
                type="color"
                value={color}
                onChange={(e) => setColor(e.target.value)}
                className="w-10 h-10 p-1 border border-gray-300 dark:border-gray-600 rounded-md cursor-pointer bg-transparent"
                title="Pick color"
              />
              <button
                type="submit"
                className="px-3 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-md transition-colors"
              >
                Add
              </button>
            </div>
            {/* Color presets */}
            <div className="flex gap-1.5 mt-2">
              {COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColor(c)}
                  className={`w-5 h-5 rounded-full transition-transform ${
                    color === c
                      ? "scale-125 ring-2 ring-offset-1 ring-gray-400 dark:ring-gray-500 dark:ring-offset-dark-surface"
                      : ""
                  }`}
                  style={{ backgroundColor: c }}
                  title={c}
                />
              ))}
            </div>
          </form>
        </div>

        <div className="border-t border-gray-200 dark:border-gray-700 pt-4 mt-4">
          <button
            onClick={onClose}
            className="w-full py-2 text-sm font-medium text-gray-700 dark:text-gray-200 bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 rounded-md transition-colors"
          >
            Done
          </button>
        </div>
      </div>
    </>
  );
}
