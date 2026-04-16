import { useEffect, useRef, useState } from "react";

interface FloatingActionButtonProps {
  onAddChore: () => void;
  onAddTeamMember: () => void;
}

export function FloatingActionButton({
  onAddChore,
  onAddTeamMember,
}: FloatingActionButtonProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function handleClickOutside(e: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [open]);

  return (
    <div
      ref={containerRef}
      className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-3 md:hidden"
    >
      {open && (
        <div className="flex flex-col items-end gap-2">
          <button
            aria-label="Add team member"
            onClick={() => {
              setOpen(false);
              onAddTeamMember();
            }}
            className="flex items-center gap-2 bg-white dark:bg-dark-surface shadow-lg rounded-full px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
          >
            Add Team Member
          </button>
          <button
            aria-label="Add chore"
            onClick={() => {
              setOpen(false);
              onAddChore();
            }}
            className="flex items-center gap-2 bg-white dark:bg-dark-surface shadow-lg rounded-full px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
          >
            Add Chore
          </button>
        </div>
      )}

      <button
        aria-label={open ? "Close actions" : "Open actions"}
        onClick={() => setOpen((v) => !v)}
        className={`w-14 h-14 rounded-full bg-blue-600 text-white shadow-lg flex items-center justify-center transition-transform hover:bg-blue-700 ${
          open ? "rotate-45" : ""
        }`}
      >
        <svg
          className="w-6 h-6"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M12 4v16m8-8H4"
          />
        </svg>
      </button>
    </div>
  );
}
