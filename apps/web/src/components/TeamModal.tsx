import { useState } from "react";

import type { ChoreDefinition, TeamMember } from "@chores/shared";
import {
  DialogContent,
  DialogHeader,
  DialogRoot,
  DialogTitle,
  Input,
} from "@chores/ui";

import { Color, COLORS } from "@/lib/colors";

interface TeamModalProps {
  open: boolean;
  members: TeamMember[];
  definitions: ChoreDefinition[];
  onAddMember: (name: string, color: string) => void;
  onRemoveMember: (id: string) => void;
  onClose: () => void;
}

export function TeamModal({
  open,
  members,
  definitions,
  onAddMember,
  onRemoveMember,
  onClose,
}: TeamModalProps) {
  const [name, setName] = useState("");
  const [color, setColor] = useState(COLORS[0] ?? Color.Blue);

  function handleAdd(e: React.SyntheticEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!name.trim()) return;
    onAddMember(name.trim(), color);
    setName("");
    setColor(COLORS[members.length % COLORS.length] ?? Color.Blue);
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
    <DialogRoot
      open={open}
      onOpenChange={(isOpen) => {
        if (!isOpen) {
          onClose();
        }
      }}
    >
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle>Team Members</DialogTitle>
        </DialogHeader>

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
      </DialogContent>
    </DialogRoot>
  );
}
