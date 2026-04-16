import { useState } from "react";

import type { ChoreDefinition, TeamMember } from "@chores/shared";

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
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-dark-surface rounded-xl shadow-xl w-full max-w-sm">
        <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">Team Members</h2>
          <button
            onClick={onClose}
            className="p-1.5 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-500 dark:text-gray-400"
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

        <div className="p-4 space-y-4">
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
                      className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold text-white flex-shrink-0"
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
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Name"
                className="flex-1 border border-gray-300 dark:border-gray-600 rounded-md px-3 py-2 text-sm bg-white dark:bg-dark-base text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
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

        <div className="p-4 border-t border-gray-200 dark:border-gray-700">
          <button
            onClick={onClose}
            className="w-full py-2 text-sm font-medium text-gray-700 dark:text-gray-200 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-md transition-colors"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
