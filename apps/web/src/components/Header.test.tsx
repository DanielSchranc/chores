import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi, beforeEach } from "vitest";

import { ThemeProvider } from "@/context/ThemeContext";

import { Header } from "./Header";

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
    const switcher = screen.getByRole("group", { name: /calendar view/i });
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
    expect(
      screen.getByRole("button", { name: /switch to dark mode/i }),
    ).toBeInTheDocument();
  });
});

describe("Header — theme toggle integration", () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.classList.remove("dark");
    window.matchMedia = vi
      .fn()
      .mockReturnValue({
        matches: false,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      });
  });

  it("adds .dark to <html> when toggle is clicked in light mode", async () => {
    renderWithTheme(<Header {...baseProps} />);
    expect(document.documentElement.classList.contains("dark")).toBe(false);
    await userEvent.click(
      screen.getByRole("button", { name: /switch to dark mode/i }),
    );
    expect(document.documentElement.classList.contains("dark")).toBe(true);
  });

  it("removes .dark from <html> when toggle is clicked in dark mode", async () => {
    localStorage.setItem("theme", "dark");
    renderWithTheme(<Header {...baseProps} />);
    expect(document.documentElement.classList.contains("dark")).toBe(true);
    await userEvent.click(
      screen.getByRole("button", { name: /switch to light mode/i }),
    );
    expect(document.documentElement.classList.contains("dark")).toBe(false);
  });

  it("persists dark preference to localStorage after toggle", async () => {
    renderWithTheme(<Header {...baseProps} />);
    await userEvent.click(
      screen.getByRole("button", { name: /switch to dark mode/i }),
    );
    expect(localStorage.getItem("theme")).toBe("dark");
  });

  it("updates aria-label and aria-pressed after toggle", async () => {
    renderWithTheme(<Header {...baseProps} />);
    const btn = screen.getByRole("button", { name: /switch to dark mode/i });
    expect(btn).toHaveAttribute("aria-pressed", "false");
    await userEvent.click(btn);
    expect(btn).toHaveAttribute("aria-label", "Switch to light mode");
    expect(btn).toHaveAttribute("aria-pressed", "true");
  });
});
