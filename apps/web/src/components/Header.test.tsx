import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi, beforeEach } from "vitest";

import { ThemeProvider } from "@/context/ThemeContext";
import { Header } from "./Header";

function renderWithTheme(ui: React.ReactElement) {
  window.matchMedia = vi.fn().mockReturnValue({ matches: false, addEventListener: vi.fn(), removeEventListener: vi.fn() });
  return render(<ThemeProvider>{ui}</ThemeProvider>);
}

const baseProps = {
  headerLabel: "March 2026",
  selectedView: "month" as const,
  onPrev: vi.fn(),
  onNext: vi.fn(),
  onToday: vi.fn(),
  onViewChange: vi.fn(),
  onAddChore: vi.fn(),
  onManageTeam: vi.fn(),
};

describe("Header", () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.classList.remove("dark");
  });

  it("renders the header label", () => {
    renderWithTheme(<Header {...baseProps} />);
    expect(screen.getByText("March 2026")).toBeInTheDocument();
  });

  it("renders prev/next/today buttons", () => {
    renderWithTheme(<Header {...baseProps} />);
    expect(
      screen.getByRole("button", { name: /previous month/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /next month/i }),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /today/i })).toBeInTheDocument();
  });

  it("view switcher is hidden on mobile", () => {
    renderWithTheme(<Header {...baseProps} />);
    const switcher = screen.getByRole("tablist", { name: /calendar view/i });
    expect(switcher).toHaveClass("hidden");
    expect(switcher).toHaveClass("md:flex");
  });

  it("Team button is hidden on mobile", () => {
    renderWithTheme(<Header {...baseProps} />);
    const teamBtn = screen.getByRole("button", { name: /^team$/i });
    expect(teamBtn).toHaveClass("hidden");
    expect(teamBtn).toHaveClass("md:inline-flex");
  });

  it("Add Chore button is hidden on mobile", () => {
    renderWithTheme(<Header {...baseProps} />);
    const addBtn = screen.getByRole("button", { name: /add chore/i });
    expect(addBtn).toHaveClass("hidden");
    expect(addBtn).toHaveClass("md:inline-flex");
  });

  it("renders the theme toggle button", () => {
    renderWithTheme(<Header {...baseProps} />);
    expect(screen.getByRole("button", { name: /switch to dark mode/i })).toBeInTheDocument();
  });
});
