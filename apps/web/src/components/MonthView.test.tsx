import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi } from "vitest";

import { MonthView } from "./MonthView";

// March 2026 — starts on Sunday, so Mon 2 is first visible Mon
const CURRENT_MONTH = new Date(2026, 2, 15); // March 15 2026

describe("MonthView", () => {
  it("renders Mon–Sun day headers", () => {
    render(
      <MonthView
        currentMonth={CURRENT_MONTH}
        definitions={[]}
        instances={[]}
        members={[]}
        onChoreClick={vi.fn()}
        onDateSelect={vi.fn()}
        onDateDoubleClick={vi.fn()}
      />,
    );
    ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].forEach((d) =>
      expect(screen.getByText(d)).toBeInTheDocument(),
    );
  });

  it("renders day cells for the month", () => {
    render(
      <MonthView
        currentMonth={CURRENT_MONTH}
        definitions={[]}
        instances={[]}
        members={[]}
        onChoreClick={vi.fn()}
        onDateSelect={vi.fn()}
        onDateDoubleClick={vi.fn()}
      />,
    );
    // March has 31 days — day 1 should be present
    expect(screen.getAllByText("1").length).toBeGreaterThan(0);
    expect(screen.getAllByText("31").length).toBeGreaterThan(0);
  });

  it("calls onDateSelect when a cell is clicked", async () => {
    const onDateSelect = vi.fn();
    render(
      <MonthView
        currentMonth={CURRENT_MONTH}
        definitions={[]}
        instances={[]}
        members={[]}
        onChoreClick={vi.fn()}
        onDateSelect={onDateSelect}
        onDateDoubleClick={vi.fn()}
      />,
    );
    // Click the cell for March 10
    await userEvent.click(screen.getByTestId("cell-2026-03-10"));
    expect(onDateSelect).toHaveBeenCalledOnce();
    const date = onDateSelect.mock.calls[0]?.[0] as Date;
    expect(date.getDate()).toBe(10);
    expect(date.getMonth()).toBe(2);
  });

  it("calls onDateDoubleClick when a cell is double-clicked", async () => {
    const onDateDoubleClick = vi.fn();
    render(
      <MonthView
        currentMonth={CURRENT_MONTH}
        definitions={[]}
        instances={[]}
        members={[]}
        onChoreClick={vi.fn()}
        onDateSelect={vi.fn()}
        onDateDoubleClick={onDateDoubleClick}
      />,
    );
    await userEvent.dblClick(screen.getByTestId("cell-2026-03-10"));
    expect(onDateDoubleClick).toHaveBeenCalledOnce();
    const date = onDateDoubleClick.mock.calls[0]?.[0] as Date;
    expect(date.getDate()).toBe(10);
  });
});
