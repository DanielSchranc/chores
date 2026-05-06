/**
 * Visual regression snapshots — light & dark
 *
 * These snapshot the rendered HTML of key components in both themes.
 * Run `npx vitest run --update-snapshots` to regenerate after intentional
 * visual changes.
 */
import { render } from "@testing-library/react";
import React from "react";
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

import { ThemeProvider } from "@/context/ThemeContext";

import { FloatingActionButton } from "../FloatingActionButton";
import { Header } from "../Header";
import { MiniCalendar } from "../MiniCalendar";

const FIXED_DATE = new Date("2026-04-16");

function mockMatchMedia(prefersDark: boolean) {
  window.matchMedia = vi.fn().mockReturnValue({
    matches: prefersDark,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  });
}

function renderInTheme(ui: React.ReactElement, dark: boolean) {
  localStorage.clear();
  document.documentElement.classList.remove("dark");
  localStorage.setItem("theme", dark ? "dark" : "light");
  mockMatchMedia(dark);
  const { asFragment } = render(<ThemeProvider>{ui}</ThemeProvider>);
  return asFragment();
}

const headerProps = {
  headerLabel: "April 2026",
  selectedView: "month" as const,
  onPrev: vi.fn(),
  onNext: vi.fn(),
  onToday: vi.fn(),
  onViewChange: vi.fn(),
  onAddChore: vi.fn(),
  onManageTeam: vi.fn(),
};

describe("Visual snapshots — Header", () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.classList.remove("dark");
  });

  it("light mode", () => {
    expect(renderInTheme(<Header {...headerProps} />, false)).toMatchSnapshot();
  });

  it("dark mode", () => {
    expect(renderInTheme(<Header {...headerProps} />, true)).toMatchSnapshot();
  });
});

describe("Visual snapshots — MiniCalendar", () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.classList.remove("dark");
    vi.useFakeTimers();
    vi.setSystemTime(FIXED_DATE);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("light mode", () => {
    expect(
      renderInTheme(
        <MiniCalendar
          selectedDate={FIXED_DATE}
          onDateSelect={vi.fn()}
        />,
        false,
      ),
    ).toMatchSnapshot();
  });

  it("dark mode", () => {
    expect(
      renderInTheme(
        <MiniCalendar
          selectedDate={FIXED_DATE}
          onDateSelect={vi.fn()}
        />,
        true,
      ),
    ).toMatchSnapshot();
  });
});

describe("Visual snapshots — FloatingActionButton", () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.classList.remove("dark");
  });

  it("light mode (closed)", () => {
    expect(
      renderInTheme(
        <FloatingActionButton
          onAddChore={vi.fn()}
          onAddTeamMember={vi.fn()}
        />,
        false,
      ),
    ).toMatchSnapshot();
  });

  it("dark mode (closed)", () => {
    expect(
      renderInTheme(
        <FloatingActionButton
          onAddChore={vi.fn()}
          onAddTeamMember={vi.fn()}
        />,
        true,
      ),
    ).toMatchSnapshot();
  });
});
