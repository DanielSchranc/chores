import {
  addMonths,
  addWeeks,
  subMonths,
  subWeeks,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  format,
} from "date-fns";
import { useState } from "react";

import type { CalendarView } from "@/lib/types";

const WEEK_STARTS_ON = 1; // Monday
const HOUR_IN_MILLIS = 60 * 60 * 1000;
const DAY_IN_MILLIS = 24 * HOUR_IN_MILLIS;

interface CalendarState {
  selectedDate: Date;
  selectedView: CalendarView;
  rangeStart: Date;
  rangeEnd: Date;
  headerLabel: string;
  setSelectedDate: (date: Date) => void;
  setSelectedView: (view: CalendarView) => void;
  goToPrev: () => void;
  goToNext: () => void;
  goToToday: () => void;
}

function deriveRange(
  date: Date,
  view: CalendarView,
): { rangeStart: Date; rangeEnd: Date; headerLabel: string } {
  if (view === "month") {
    const rangeStart = startOfWeek(startOfMonth(date), {
      weekStartsOn: WEEK_STARTS_ON,
    });
    const rangeEnd = endOfWeek(endOfMonth(date), {
      weekStartsOn: WEEK_STARTS_ON,
    });
    return { rangeStart, rangeEnd, headerLabel: format(date, "MMMM yyyy") };
  }

  const rangeStart = startOfWeek(date, { weekStartsOn: WEEK_STARTS_ON });
  const rangeEnd =
    view === "workWeek"
      ? new Date(rangeStart.getTime() + 4 * DAY_IN_MILLIS) // Mon–Fri
      : endOfWeek(date, { weekStartsOn: WEEK_STARTS_ON }); // Mon–Sun

  const headerLabel =
    format(rangeStart, "MMM d") + " – " + format(rangeEnd, "MMM d, yyyy");

  return { rangeStart, rangeEnd, headerLabel };
}

export function useCalendarState(): CalendarState {
  const [selectedDate, setSelectedDate] = useState<Date>(() => new Date());
  const [selectedView, setSelectedView] = useState<CalendarView>("month");

  const { rangeStart, rangeEnd, headerLabel } = deriveRange(
    selectedDate,
    selectedView,
  );

  function goToPrev() {
    setSelectedDate((d) =>
      selectedView === "month" ? subMonths(d, 1) : subWeeks(d, 1),
    );
  }

  function goToNext() {
    setSelectedDate((d) =>
      selectedView === "month" ? addMonths(d, 1) : addWeeks(d, 1),
    );
  }

  function goToToday() {
    setSelectedDate(new Date());
  }

  return {
    selectedDate,
    selectedView,
    rangeStart,
    rangeEnd,
    headerLabel,
    setSelectedDate,
    setSelectedView,
    goToPrev,
    goToNext,
    goToToday,
  };
}
