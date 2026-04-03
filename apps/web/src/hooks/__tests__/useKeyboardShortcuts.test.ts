import { renderHook, act } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";

import { useKeyboardShortcuts } from "../useKeyboardShortcuts";

function fireKey(key: string, target: EventTarget = document) {
  act(() => {
    target.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true }));
  });
}

describe("useKeyboardShortcuts", () => {
  it("calls onMonthView when M is pressed", () => {
    const handlers = {
      onMonthView: vi.fn(),
      onWeekView: vi.fn(),
      onWorkWeekView: vi.fn(),
      onToday: vi.fn(),
    };
    renderHook(() => useKeyboardShortcuts(handlers));
    fireKey("m");
    expect(handlers.onMonthView).toHaveBeenCalledOnce();
  });

  it("calls onWeekView when W is pressed", () => {
    const handlers = {
      onMonthView: vi.fn(),
      onWeekView: vi.fn(),
      onWorkWeekView: vi.fn(),
      onToday: vi.fn(),
    };
    renderHook(() => useKeyboardShortcuts(handlers));
    fireKey("w");
    expect(handlers.onWeekView).toHaveBeenCalledOnce();
  });

  it("calls onWorkWeekView when X is pressed", () => {
    const handlers = {
      onMonthView: vi.fn(),
      onWeekView: vi.fn(),
      onWorkWeekView: vi.fn(),
      onToday: vi.fn(),
    };
    renderHook(() => useKeyboardShortcuts(handlers));
    fireKey("x");
    expect(handlers.onWorkWeekView).toHaveBeenCalledOnce();
  });

  it("calls onToday when T is pressed", () => {
    const handlers = {
      onMonthView: vi.fn(),
      onWeekView: vi.fn(),
      onWorkWeekView: vi.fn(),
      onToday: vi.fn(),
    };
    renderHook(() => useKeyboardShortcuts(handlers));
    fireKey("t");
    expect(handlers.onToday).toHaveBeenCalledOnce();
  });

  it("ignores keys when focus is inside an input", () => {
    const handlers = {
      onMonthView: vi.fn(),
      onWeekView: vi.fn(),
      onWorkWeekView: vi.fn(),
      onToday: vi.fn(),
    };
    renderHook(() => useKeyboardShortcuts(handlers));
    const input = document.createElement("input");
    document.body.appendChild(input);
    fireKey("m", input);
    expect(handlers.onMonthView).not.toHaveBeenCalled();
    document.body.removeChild(input);
  });

  it("ignores keys when focus is inside a textarea", () => {
    const handlers = {
      onMonthView: vi.fn(),
      onWeekView: vi.fn(),
      onWorkWeekView: vi.fn(),
      onToday: vi.fn(),
    };
    renderHook(() => useKeyboardShortcuts(handlers));
    const textarea = document.createElement("textarea");
    document.body.appendChild(textarea);
    fireKey("t", textarea);
    expect(handlers.onToday).not.toHaveBeenCalled();
    document.body.removeChild(textarea);
  });
});
