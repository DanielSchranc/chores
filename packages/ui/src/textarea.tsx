import * as React from "react";

import { cn } from "./cn";

export function Textarea({
  className,
  ...props
}: React.ComponentPropsWithoutRef<"textarea">) {
  return (
    <textarea
      className={cn(
        "w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm",
        "dark:border-gray-600 dark:bg-gray-700 dark:text-white",
        "focus:outline-none focus:ring-2 focus:ring-blue-500",
        "resize-none",
        className,
      )}
      {...props}
    />
  );
}
