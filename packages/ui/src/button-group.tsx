import * as React from "react";

import { cn } from "./cn";

interface ButtonGroupOption<T extends string> {
  value: T;
  label: string;
}

interface ButtonGroupProps<T extends string> {
  options: ButtonGroupOption<T>[];
  value: T;
  onChange: (value: T) => void;
  className?: string;
  "aria-label"?: string;
}

export function ButtonGroup<T extends string>({
  options,
  value,
  onChange,
  className,
  "aria-label": ariaLabel = "Button group",
}: ButtonGroupProps<T>) {
  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className={cn(
        "flex items-center rounded-lg border border-gray-300 dark:border-gray-600 overflow-hidden",
        "divide-x divide-gray-300 dark:divide-gray-600",
        className,
      )}
    >
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          onClick={() => onChange(option.value)}
          className={cn(
            "px-3 py-1.5 text-sm font-medium transition-colors",
            "focus:outline-none focus:ring-2 focus:ring-inset focus:ring-blue-500",
            value === option.value
              ? "bg-gray-200 dark:bg-gray-700 text-gray-900 dark:text-gray-100 hover:bg-gray-300 dark:hover:bg-gray-600"
              : "bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700 hover:text-gray-900 dark:hover:text-gray-200",
          )}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
