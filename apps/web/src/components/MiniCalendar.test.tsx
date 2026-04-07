import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi } from "vitest";

import { MiniCalendar } from "./MiniCalendar";

// Pin to a known date: Wednesday 2026-03-11
const SELECTED = new Date(2026, 2, 11); // March 11 2026

describe("MiniCalendar", () => {
  it("renders the month/year label", () => {
    render(
      <MiniCalendar
        selectedDate={SELECTED}
        onDateSelect={vi.fn()}
      />,
    );
    expect(screen.getByText("March 2026")).toBeInTheDocument();
  });

  it("renders Mon–Sun day headers", () => {
    render(
      <MiniCalendar
        selectedDate={SELECTED}
        onDateSelect={vi.fn()}
      />,
    );
    const headers = ["M", "T", "W", "T", "F", "S", "S"];
    headers.forEach((h, i) => {
      const cells = screen.getAllByText(h);
      expect(cells.length).toBeGreaterThan(0);
      void i;
    });
  });

  it("highlights today", () => {
    // Use today as selectedDate so today circle is rendered
    const today = new Date();
    const month = today.toLocaleString("en-US", { month: "long" });
    const day = today.getDate();
    const year = today.getFullYear();
    render(
      <MiniCalendar
        selectedDate={today}
        onDateSelect={vi.fn()}
      />,
    );
    // The today cell should have a blue bg class — query by full aria-label
    const todayBtn = screen.getByRole("button", {
      name: `${month} ${day}, ${year}`,
    });
    expect(todayBtn.className.includes("bg-blue-600")).toBe(true);
  });

  it("calls onDateSelect when a day is clicked", async () => {
    const onDateSelect = vi.fn();
    render(
      <MiniCalendar
        selectedDate={SELECTED}
        onDateSelect={onDateSelect}
      />,
    );
    // Click day 15 — aria-label is now full date
    const btn = screen.getByRole("button", { name: "March 15, 2026" });
    await userEvent.click(btn);
    expect(onDateSelect).toHaveBeenCalledOnce();
    const called = onDateSelect.mock.calls[0]?.[0] as Date;
    expect(called.getFullYear()).toBe(2026);
    expect(called.getMonth()).toBe(2); // March
    expect(called.getDate()).toBe(15);
  });

  it("navigates to the previous month", async () => {
    render(
      <MiniCalendar
        selectedDate={SELECTED}
        onDateSelect={vi.fn()}
      />,
    );
    await userEvent.click(
      screen.getByRole("button", { name: /previous month/i }),
    );
    expect(screen.getByText("February 2026")).toBeInTheDocument();
  });

  it("navigates to the next month", async () => {
    render(
      <MiniCalendar
        selectedDate={SELECTED}
        onDateSelect={vi.fn()}
      />,
    );
    await userEvent.click(screen.getByRole("button", { name: /next month/i }));
    expect(screen.getByText("April 2026")).toBeInTheDocument();
  });

  it("defaults to size sm when no size prop given", () => {
    render(
      <MiniCalendar
        selectedDate={SELECTED}
        onDateSelect={vi.fn()}
      />,
    );
    const btn = screen.getByRole("button", { name: "March 11, 2026" });
    expect(btn).not.toHaveStyle({ minHeight: "44px" });
  });

  it("renders larger cells when size is lg", () => {
    render(
      <MiniCalendar
        selectedDate={SELECTED}
        onDateSelect={vi.fn()}
        size="lg"
      />,
    );
    const btn = screen.getByRole("button", { name: "March 11, 2026" });
    expect(btn).toHaveClass("min-h-11");
  });

  it("renders larger text when size is lg", () => {
    render(
      <MiniCalendar
        selectedDate={SELECTED}
        onDateSelect={vi.fn()}
        size="lg"
      />,
    );
    const btn = screen.getByRole("button", { name: "March 11, 2026" });
    expect(btn).toHaveClass("text-sm");
  });
});
