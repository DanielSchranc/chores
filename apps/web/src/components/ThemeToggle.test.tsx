import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import React from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";

import { ThemeProvider } from "@/context/ThemeContext";

import { ThemeToggle } from "./ThemeToggle";

function renderWithTheme(isDarkStored: boolean | null = null) {
  if (isDarkStored !== null) {
    localStorage.setItem("theme", isDarkStored ? "dark" : "light");
  }
  window.matchMedia = vi.fn().mockReturnValue({
    matches: false,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  });
  return render(
    <ThemeProvider>
      <ThemeToggle />
    </ThemeProvider>,
  );
}

describe("ThemeToggle", () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.classList.remove("dark");
  });

  it("renders a button with aria-label", () => {
    renderWithTheme(false);
    expect(
      screen.getByRole("button", { name: /switch to dark mode/i }),
    ).toBeInTheDocument();
  });

  it("has aria-pressed=false in light mode", () => {
    renderWithTheme(false);
    expect(screen.getByRole("button")).toHaveAttribute("aria-pressed", "false");
  });

  it("has aria-pressed=true in dark mode", () => {
    renderWithTheme(true);
    expect(screen.getByRole("button")).toHaveAttribute("aria-pressed", "true");
  });

  it("shows moon icon in light mode", () => {
    renderWithTheme(false);
    expect(screen.getByTestId("icon-moon")).toBeInTheDocument();
  });

  it("shows sun icon in dark mode", () => {
    renderWithTheme(true);
    expect(screen.getByTestId("icon-sun")).toBeInTheDocument();
  });

  it("toggles theme and updates aria-label on click", async () => {
    renderWithTheme(false);
    const btn = screen.getByRole("button");
    expect(btn).toHaveAttribute("aria-label", "Switch to dark mode");
    await userEvent.click(btn);
    expect(btn).toHaveAttribute("aria-label", "Switch to light mode");
  });
});
