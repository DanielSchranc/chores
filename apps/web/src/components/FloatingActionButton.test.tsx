import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { FloatingActionButton } from "./FloatingActionButton";

const baseProps = {
  onAddChore: vi.fn(),
  onAddTeamMember: vi.fn(),
};

describe("FloatingActionButton", () => {
  it("renders the main + button", () => {
    render(<FloatingActionButton {...baseProps} />);
    expect(
      screen.getByRole("button", { name: /open actions/i }),
    ).toBeInTheDocument();
  });

  it("submenu is hidden by default", () => {
    render(<FloatingActionButton {...baseProps} />);
    expect(
      screen.queryByRole("button", { name: /add chore/i }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: /add team member/i }),
    ).not.toBeInTheDocument();
  });

  it("opens submenu when main button is clicked", async () => {
    render(<FloatingActionButton {...baseProps} />);
    await userEvent.click(
      screen.getByRole("button", { name: /open actions/i }),
    );
    expect(
      screen.getByRole("button", { name: /add chore/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /add team member/i }),
    ).toBeInTheDocument();
  });

  it("closes submenu when main button is clicked again", async () => {
    render(<FloatingActionButton {...baseProps} />);
    const mainBtn = screen.getByRole("button", { name: /open actions/i });
    await userEvent.click(mainBtn);
    await userEvent.click(
      screen.getByRole("button", { name: /close actions/i }),
    );
    expect(
      screen.queryByRole("button", { name: /add chore/i }),
    ).not.toBeInTheDocument();
  });

  it("calls onAddChore when Add Chore is clicked", async () => {
    const onAddChore = vi.fn();
    render(
      <FloatingActionButton
        {...baseProps}
        onAddChore={onAddChore}
      />,
    );
    await userEvent.click(
      screen.getByRole("button", { name: /open actions/i }),
    );
    await userEvent.click(screen.getByRole("button", { name: /add chore/i }));
    expect(onAddChore).toHaveBeenCalledOnce();
  });

  it("calls onAddTeamMember when Add Team Member is clicked", async () => {
    const onAddTeamMember = vi.fn();
    render(
      <FloatingActionButton
        {...baseProps}
        onAddTeamMember={onAddTeamMember}
      />,
    );
    await userEvent.click(
      screen.getByRole("button", { name: /open actions/i }),
    );
    await userEvent.click(
      screen.getByRole("button", { name: /add team member/i }),
    );
    expect(onAddTeamMember).toHaveBeenCalledOnce();
  });

  it("closes submenu when clicking outside", async () => {
    render(
      <div>
        <FloatingActionButton {...baseProps} />
        <button>outside</button>
      </div>,
    );
    await userEvent.click(
      screen.getByRole("button", { name: /open actions/i }),
    );
    expect(
      screen.getByRole("button", { name: /add chore/i }),
    ).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: /outside/i }));
    expect(
      screen.queryByRole("button", { name: /add chore/i }),
    ).not.toBeInTheDocument();
  });
});
