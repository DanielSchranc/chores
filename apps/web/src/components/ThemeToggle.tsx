import { MoonIcon, SunIcon } from "lucide-react";

import { useTheme } from "@/context/ThemeContext";

export function ThemeToggle() {
  const { isDark, toggleTheme } = useTheme();

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      aria-pressed={isDark}
      className="p-1.5 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
    >
      {isDark ? (
        <SunIcon
          data-testid="icon-sun"
          size={20}
          className="text-yellow-400"
          aria-hidden="true"
        />
      ) : (
        <MoonIcon
          data-testid="icon-moon"
          size={20}
          className="text-gray-600"
          aria-hidden="true"
        />
      )}
    </button>
  );
}
