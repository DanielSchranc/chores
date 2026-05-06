/**
 * Accessibility audit — axe-core via vitest-axe
 *
 * Verifies ThemeToggle and Header have no detectable a11y violations
 * in both light and dark modes.
 */
import { render } from "@testing-library/react";
import React from "react";
import { describe, it, expect, beforeEach, vi } from "vitest";
import { axe } from "vitest-axe";

import { ThemeProvider } from "@/context/ThemeContext";

import { Header } from "../Header";
import { ThemeToggle } from "../ThemeToggle";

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
  return render(<ThemeProvider>{ui}</ThemeProvider>);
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

describe("Accessibility — ThemeToggle", () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.classList.remove("dark");
  });

  it("has no violations in light mode", async () => {
    const { container } = renderInTheme(<ThemeToggle />, false);
    const results = await axe(container);
    expect(results.violations).toHaveLength(0);
  });

  it("has no violations in dark mode", async () => {
    const { container } = renderInTheme(<ThemeToggle />, true);
    const results = await axe(container);
    expect(results.violations).toHaveLength(0);
  });
});

describe("Accessibility — Header", () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.classList.remove("dark");
  });

  it("has no violations in light mode", async () => {
    const { container } = renderInTheme(<Header {...headerProps} />, false);
    const results = await axe(container);
    expect(results.violations).toHaveLength(0);
  });

  it("has no violations in dark mode", async () => {
    const { container } = renderInTheme(<Header {...headerProps} />, true);
    const results = await axe(container);
    expect(results.violations).toHaveLength(0);
  });
});
