import { Select } from "@base-ui-components/react/select";
import { CheckIcon, ChevronDownIcon } from "lucide-react";
import * as React from "react";

import { cn } from "./cn";

export const SelectRoot = Select.Root;
export const SelectValue = Select.Value;

export function SelectTrigger({
  className,
  children,
  ...props
}: React.ComponentPropsWithoutRef<typeof Select.Trigger>) {
  return (
    <Select.Trigger
      className={cn(
        "flex w-full items-center justify-between rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm",
        "dark:border-gray-600 dark:bg-gray-700 dark:text-white",
        "focus:outline-none focus:ring-2 focus:ring-blue-500",
        "disabled:cursor-not-allowed disabled:opacity-50",
        className,
      )}
      {...props}
    >
      {children}
      <ChevronDownIcon
        size={14}
        className="shrink-0 text-gray-400"
      />
    </Select.Trigger>
  );
}

export function SelectContent({
  className,
  children,
  ...props
}: React.ComponentPropsWithoutRef<typeof Select.Popup>) {
  return (
    <Select.Positioner>
      <Select.Popup
        className={cn(
          "z-50 min-w-32 overflow-hidden rounded-lg border border-gray-200 bg-white shadow-md",
          "dark:border-gray-600 dark:bg-gray-800",
          className,
        )}
        {...props}
      >
        <Select.ScrollUpArrow className="flex cursor-default items-center justify-center py-1">
          <ChevronDownIcon
            size={14}
            className="rotate-180"
          />
        </Select.ScrollUpArrow>
        <div className="p-1">{children}</div>
        <Select.ScrollDownArrow className="flex cursor-default items-center justify-center py-1">
          <ChevronDownIcon size={14} />
        </Select.ScrollDownArrow>
      </Select.Popup>
    </Select.Positioner>
  );
}

export function SelectItem({
  className,
  children,
  ...props
}: React.ComponentPropsWithoutRef<typeof Select.Item>) {
  return (
    <Select.Item
      className={cn(
        "relative flex w-full cursor-default select-none items-center rounded-md py-1.5 pl-8 pr-2 text-sm",
        "text-gray-700 dark:text-gray-200",
        "data-highlighted:bg-blue-50 data-highlighted:text-blue-600 outline-none",
        "dark:data-highlighted:bg-gray-700 dark:data-highlighted:text-white",
        "data-disabled:pointer-events-none data-disabled:opacity-50",
        className,
      )}
      {...props}
    >
      <span className="absolute left-2 flex h-3.5 w-3.5 items-center justify-center">
        <Select.ItemIndicator>
          <CheckIcon size={12} />
        </Select.ItemIndicator>
      </span>
      <Select.ItemText>{children}</Select.ItemText>
    </Select.Item>
  );
}

export function SelectSeparator({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("-mx-1 my-1 h-px bg-gray-100 dark:bg-gray-700", className)}
      {...props}
    />
  );
}
