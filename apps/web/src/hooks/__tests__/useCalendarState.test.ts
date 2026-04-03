import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useCalendarState } from "../useCalendarState";

describe("useCalendarState", () => {
  it("initialises with month view", () => {
    const { result } = renderHook(() => useCalendarState());
    expect(result.current.selectedView).toBe("month");
  });

  it("setSelectedView switches view", () => {
    const { result } = renderHook(() => useCalendarState());
    act(() => result.current.setSelectedView("week"));
    expect(result.current.selectedView).toBe("week");
  });

  it("goToNext advances by one month in month view", () => {
    const { result } = renderHook(() => useCalendarState());
    act(() => result.current.setSelectedDate(new Date(2025, 0, 15))); // Jan 15
    act(() => result.current.goToNext());
    expect(result.current.selectedDate.getMonth()).toBe(1); // Feb
  });

  it("goToPrev moves back by one month in month view", () => {
    const { result } = renderHook(() => useCalendarState());
    act(() => result.current.setSelectedDate(new Date(2025, 1, 15))); // Feb 15
    act(() => result.current.goToPrev());
    expect(result.current.selectedDate.getMonth()).toBe(0); // Jan
  });

  it("goToNext advances by one week in week view", () => {
    const { result } = renderHook(() => useCalendarState());
    act(() => result.current.setSelectedDate(new Date(2025, 0, 6))); // Mon Jan 6
    act(() => result.current.setSelectedView("week"));
    act(() => result.current.goToNext());
    expect(result.current.selectedDate.getDate()).toBe(13); // Mon Jan 13
  });

  it("goToToday resets selectedDate to today", () => {
    const { result } = renderHook(() => useCalendarState());
    act(() => result.current.setSelectedDate(new Date(2020, 0, 1)));
    act(() => result.current.goToToday());
    const today = new Date();
    expect(result.current.selectedDate.toDateString()).toBe(
      today.toDateString(),
    );
  });

  it("headerLabel shows month and year in month view", () => {
    const { result } = renderHook(() => useCalendarState());
    act(() => result.current.setSelectedDate(new Date(2025, 2, 1))); // March 2025
    expect(result.current.headerLabel).toBe("March 2025");
  });

  it("rangeStart is Monday in month view", () => {
    const { result } = renderHook(() => useCalendarState());
    act(() => result.current.setSelectedDate(new Date(2025, 2, 1))); // March 2025
    expect(result.current.rangeStart.getDay()).toBe(1); // Monday
  });

  it("workWeek rangeEnd is Friday", () => {
    const { result } = renderHook(() => useCalendarState());
    act(() => result.current.setSelectedDate(new Date(2025, 0, 6))); // Mon Jan 6
    act(() => result.current.setSelectedView("workWeek"));
    expect(result.current.rangeEnd.getDay()).toBe(5); // Friday
  });
});
