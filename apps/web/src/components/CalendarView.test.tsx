import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi, beforeEach } from "vitest";

import type {
  ChoreDefinition,
  ChoreInstance,
  TeamMember,
} from "@chores/shared";

import { ThemeProvider } from "@/context/ThemeContext";

import { CalendarView } from "./CalendarView";

function renderWithTheme(ui: React.ReactElement) {
  window.matchMedia = vi
    .fn()
    .mockReturnValue({
      matches: false,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    });
  return render(<ThemeProvider>{ui}</ThemeProvider>);
}

const noop = vi.fn();

const baseProps = {
  definitions: [] as ChoreDefinition[],
  isLoading: false,
  instances: [] as ChoreInstance[],
  members: [] as TeamMember[],
  isMarkCompletePending: false,
  isMarkIncompletePending: false,
  onAddDefinition: noop,
  onUpdateDefinition: noop,
  onRemoveDefinition: noop,
  onAddMember: noop,
  onRemoveMember: noop,
  onMarkComplete: noop,
  onMarkIncomplete: noop,
  onReassign: noop,
  onRemoveInstancesForDefinition: noop,
};

describe("CalendarView", () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.classList.remove("dark");
  });

  it("renders the mobile MiniCalendar with size lg", () => {
    renderWithTheme(<CalendarView {...baseProps} />);
    // The mobile layout uses size="lg" on MiniCalendar — cells have min-h-11
    const dayButtons = screen.getAllByRole("button", {
      name: /january|february|march|april|may|june|july|august|september|october|november|december/i,
    });
    // At least one day button should have min-h-11 (from the lg MiniCalendar)
    const lgCells = dayButtons.filter((btn) =>
      btn.className.includes("min-h-11"),
    );
    expect(lgCells.length).toBeGreaterThan(0);
  });

  it("renders the MonthDayList in the mobile layout", () => {
    renderWithTheme(<CalendarView {...baseProps} />);
    // MonthDayList renders day rows with data-testid day-row-YYYY-MM-DD
    // There should be at least one such element
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");
    expect(
      screen.getByTestId(`day-row-${year}-${month}-${day}`),
    ).toBeInTheDocument();
  });

  it("renders the FloatingActionButton in the mobile layout", () => {
    renderWithTheme(<CalendarView {...baseProps} />);
    expect(
      screen.getByRole("button", { name: /open actions/i }),
    ).toBeInTheDocument();
  });

  it("renders the desktop sidebar MiniCalendar with size sm", () => {
    renderWithTheme(<CalendarView {...baseProps} />);
    // The desktop sidebar uses size="sm" — cells have aspect-square not min-h-11
    const dayButtons = screen.getAllByRole("button", {
      name: /january|february|march|april|may|june|july|august|september|october|november|december/i,
    });
    const smCells = dayButtons.filter((btn) =>
      btn.className.includes("aspect-square"),
    );
    expect(smCells.length).toBeGreaterThan(0);
  });
});
