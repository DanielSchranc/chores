import { useEffect } from "react";

interface KeyboardShortcutHandlers {
  onMonthView: () => void;
  onWeekView: () => void;
  onWorkWeekView: () => void;
  onToday: () => void;
}

export function useKeyboardShortcuts({
  onMonthView,
  onWeekView,
  onWorkWeekView,
  onToday,
}: KeyboardShortcutHandlers) {
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase() ?? "";
      if (tag === "input" || tag === "textarea" || tag === "select") return;

      switch (e.key.toLowerCase()) {
        case "m":
          onMonthView();
          break;
        case "w":
          onWeekView();
          break;
        case "x":
          onWorkWeekView();
          break;
        case "t":
          onToday();
          break;
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [onMonthView, onWeekView, onWorkWeekView, onToday]);
}
