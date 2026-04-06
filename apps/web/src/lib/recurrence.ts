import {
  addDays,
  addWeeks,
  addMonths,
  parseISO,
  getDay,
  setDate,
  startOfMonth,
  endOfMonth,
  isAfter,
  isBefore,
  isEqual,
} from "date-fns";

import type { ChoreDefinition } from "@chores/shared";

function inRange(date: Date, from: Date, to: Date): boolean {
  return (
    (isEqual(date, from) || isAfter(date, from)) &&
    (isEqual(date, to) || isBefore(date, to))
  );
}

export function generateOccurrences(
  def: ChoreDefinition,
  from: Date,
  to: Date,
): Date[] {
  const { recurrence } = def;
  const start = parseISO(recurrence.startDate);
  const end = recurrence.endDate ? parseISO(recurrence.endDate) : null;
  const results: Date[] = [];

  const rangeEnd = end && isBefore(end, to) ? end : to;

  switch (recurrence.type) {
    case "once": {
      if (inRange(start, from, rangeEnd)) {
        results.push(start);
      }
      break;
    }

    case "daily": {
      let cursor = start;
      while (inRange(cursor, from, rangeEnd) || isBefore(cursor, from)) {
        if (inRange(cursor, from, rangeEnd)) results.push(cursor);
        cursor = addDays(cursor, 1);
        if (isAfter(cursor, rangeEnd)) break;
      }
      break;
    }

    case "weekly": {
      const days = recurrence.daysOfWeek ?? [];
      const interval = recurrence.interval ?? 1;
      // Find first week >= start
      let weekStart = start;
      while (isBefore(weekStart, from) && isBefore(weekStart, rangeEnd)) {
        // Advance by interval weeks until we're >= from
        const next = addWeeks(weekStart, interval);
        if (isAfter(next, from) || isEqual(next, from)) {
          weekStart = next;
          break;
        }
        weekStart = next;
      }
      // Go back interval weeks to ensure we don't miss occurrences at range start
      weekStart = addWeeks(weekStart, -interval);

      let cursor = weekStart;
      while (!isAfter(cursor, rangeEnd)) {
        for (const dow of days) {
          // Find the date in this week with the given day-of-week
          const dayOffset = (dow - getDay(cursor) + 7) % 7;
          const occurrence = addDays(cursor, dayOffset);
          if (inRange(occurrence, from, rangeEnd)) {
            results.push(occurrence);
          }
        }
        cursor = addWeeks(cursor, interval);
      }
      break;
    }

    case "monthly": {
      const dom = recurrence.dayOfMonth ?? 1;
      let cursor = startOfMonth(isBefore(start, from) ? from : start);
      while (!isAfter(cursor, rangeEnd)) {
        const monthEnd = endOfMonth(cursor);
        const targetDay = Math.min(dom, monthEnd.getDate());
        const occurrence = setDate(cursor, targetDay);
        if (
          inRange(occurrence, from, rangeEnd) &&
          !isBefore(occurrence, start)
        ) {
          results.push(occurrence);
        }
        cursor = addMonths(cursor, 1);
      }
      break;
    }

    case "custom": {
      const interval = recurrence.interval ?? 1;
      const unit = recurrence.intervalUnit ?? "days";
      let cursor = start;
      while (!isAfter(cursor, rangeEnd)) {
        if (inRange(cursor, from, rangeEnd)) {
          results.push(cursor);
        }
        cursor =
          unit === "weeks"
            ? addWeeks(cursor, interval)
            : addDays(cursor, interval);
      }
      break;
    }
  }

  // Deduplicate and sort
  const seen = new Set<string>();
  return results
    .filter((d) => {
      const key = d.toISOString().slice(0, 10);
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .sort((a, b) => a.getTime() - b.getTime());
}
