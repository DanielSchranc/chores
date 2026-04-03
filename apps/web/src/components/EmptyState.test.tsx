import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi } from "vitest";

import { EmptyState } from "./EmptyState";

describe("EmptyState", () => {
  it("renders the empty state message", () => {
    render(<EmptyState onAddChore={vi.fn()} />);
    expect(screen.getByText(/no chores yet/i)).toBeInTheDocument();
  });

  it("renders an add chore call-to-action button", () => {
    render(<EmptyState onAddChore={vi.fn()} />);
    expect(
      screen.getByRole("button", { name: /add.*chore/i }),
    ).toBeInTheDocument();
  });

  it("calls onAddChore when the button is clicked", async () => {
    const onAddChore = vi.fn();
    render(<EmptyState onAddChore={onAddChore} />);
    await userEvent.click(screen.getByRole("button", { name: /add.*chore/i }));
    expect(onAddChore).toHaveBeenCalledOnce();
  });
});
