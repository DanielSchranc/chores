import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { format } from "date-fns";
import { describe, expect, it, vi } from "vitest";

import type {
  ChoreDefinition,
  ChoreInstance,
  TeamMember,
} from "@chores/shared";

import { MonthDayList } from "./MonthDayList";

const members: TeamMember[] = [
  { id: "m1", name: "Alice Brown", color: "#f97316" },
];

const definitions: ChoreDefinition[] = [
  {
    id: "chore-1",
    title: "Vacuum living room",
    recurrence: { type: "weekly", startDate: "2026-03-01" },
    defaultAssigneeId: "m1",
  },
  {
    id: "chore-2",
    title: "Take out trash",
    recurrence: { type: "weekly", startDate: "2026-03-01" },
  },
];

const instances: ChoreInstance[] = [
  {
    id: "chore-1:2026-03-15",
    definitionId: "chore-1",
    dueDate: "2026-03-15",
  },
  {
    id: "chore-2:2026-03-20",
    definitionId: "chore-2",
    dueDate: "2026-03-20",
    completedAt: "2026-03-20T10:00:00Z",
  },
];

const baseProps = {
  currentMonth: new Date("2026-03-01"),
  selectedDate: new Date("2026-03-15"),
  choreInstances: instances,
  choreDefinitions: definitions,
  members,
  onChoreClick: vi.fn(),
  onDateSelect: vi.fn(),
};

describe("MonthDayList", () => {
  it("renders all days of the current month", () => {
    render(<MonthDayList {...baseProps} />);
    // March has 31 days
    expect(screen.getByTestId("day-row-2026-03-01")).toBeInTheDocument();
    expect(screen.getByTestId("day-row-2026-03-31")).toBeInTheDocument();
  });

  it("does not render days outside the current month", () => {
    render(<MonthDayList {...baseProps} />);
    expect(screen.queryByTestId("day-row-2026-02-28")).not.toBeInTheDocument();
    expect(screen.queryByTestId("day-row-2026-04-01")).not.toBeInTheDocument();
  });

  it("shows a chore chip on the correct day", () => {
    render(<MonthDayList {...baseProps} />);
    const dayRow = screen.getByTestId("day-row-2026-03-15");
    expect(dayRow).toHaveTextContent("Vacuum living room");
  });

  it("does not show chore chips on days with no chores", () => {
    render(<MonthDayList {...baseProps} />);
    const dayRow = screen.getByTestId("day-row-2026-03-01");
    expect(dayRow).not.toHaveTextContent("Vacuum living room");
    expect(dayRow).not.toHaveTextContent("Take out trash");
  });

  it("calls onDateSelect with the date when a day header is clicked", async () => {
    const onDateSelect = vi.fn();
    render(
      <MonthDayList
        {...baseProps}
        onDateSelect={onDateSelect}
      />,
    );
    await userEvent.click(screen.getByTestId("day-header-2026-03-10"));
    expect(onDateSelect).toHaveBeenCalledOnce();
    const calledWith = onDateSelect.mock.calls[0]?.[0] as Date;
    expect(format(calledWith, "yyyy-MM-dd")).toBe("2026-03-10");
  });

  it("calls onChoreClick when a chore chip is clicked", async () => {
    const onChoreClick = vi.fn();
    render(
      <MonthDayList
        {...baseProps}
        onChoreClick={onChoreClick}
      />,
    );
    const chip = screen.getByText("Vacuum living room");
    await userEvent.click(chip);
    expect(onChoreClick).toHaveBeenCalledOnce();
  });

  it("highlights the selected date row", () => {
    render(
      <MonthDayList
        {...baseProps}
        selectedDate={new Date("2026-03-15")}
      />,
    );
    const dayRow = screen.getByTestId("day-row-2026-03-15");
    expect(dayRow).toHaveClass("bg-blue-50");
  });
});
