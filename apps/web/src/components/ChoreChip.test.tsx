import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { ChoreChip } from "./ChoreChip";

const baseProps = {
  title: "Clean kitchen",
  completed: false,
  color: "#6366f1",
  onClick: vi.fn(),
};

describe("ChoreChip", () => {
  it("renders the chore title", () => {
    render(<ChoreChip {...baseProps} />);
    expect(screen.getByText("Clean kitchen")).toBeInTheDocument();
  });

  it("calls onClick when clicked", async () => {
    const onClick = vi.fn();
    render(
      <ChoreChip
        {...baseProps}
        onClick={onClick}
      />,
    );
    await userEvent.click(screen.getByRole("button"));
    expect(onClick).toHaveBeenCalledOnce();
  });

  it("applies line-through style when completed", () => {
    render(
      <ChoreChip
        {...baseProps}
        completed={true}
      />,
    );
    expect(screen.getByText("Clean kitchen")).toHaveClass("line-through");
  });

  it("shows assignee initials when assignee is provided", () => {
    render(
      <ChoreChip
        {...baseProps}
        assignee={{ id: "1", name: "Daniel Schranc", color: "#f97316" }}
      />,
    );
    expect(screen.getByText("DS")).toBeInTheDocument();
  });

  it("does not show initials when no assignee", () => {
    render(<ChoreChip {...baseProps} />);
    expect(screen.queryByText(/^[A-Z]{1,2}$/)).not.toBeInTheDocument();
  });
});
