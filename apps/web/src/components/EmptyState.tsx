import { ClipboardPlusIcon } from "lucide-react";

import { Center } from "@chores/ui";

interface EmptyStateProps {
  onAddChore: () => void;
}

export function EmptyState({ onAddChore }: EmptyStateProps) {
  return (
    <Center>
      <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center">
        <ClipboardPlusIcon />
      </div>
      <div>
        <p className="text-sm font-semibold text-gray-800">No chores yet</p>
        <p className="text-xs text-gray-500 mt-1">
          Add your first chore to get started
        </p>
      </div>
      <button
        onClick={onAddChore}
        className="px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors"
      >
        Add chore
      </button>
    </Center>
  );
}
