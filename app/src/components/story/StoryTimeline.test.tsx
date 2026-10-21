import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import StoryTimeline from "./StoryTimeline";

// vitest runs without globals, so RTL's auto-cleanup never registers
beforeEach(() => {
  cleanup();
});

function renderTimeline(overrides: Partial<Parameters<typeof StoryTimeline>[0]> = {}) {
  const onSelect = vi.fn();
  const onLockedSelect = vi.fn();
  render(
    <StoryTimeline
      current={2}
      furthest={3}
      onSelect={onSelect}
      onLockedSelect={onLockedSelect}
      {...overrides}
    />,
  );
  return { onSelect, onLockedSelect };
}

describe("StoryTimeline", () => {
  it("renders six scene chips plus three pending stages", () => {
    renderTimeline();
    expect(screen.getAllByRole("button", { name: /scene \d/i })).toHaveLength(6);
    expect(screen.getByText("findings")).toBeInTheDocument();
    expect(screen.getByText("share")).toBeInTheDocument();
    expect(screen.getByText("conclude")).toBeInTheDocument();
  });

  it("marks the current scene with aria-current", () => {
    renderTimeline();
    const current = screen.getByRole("button", { name: /scene 2/i });
    expect(current).toHaveAttribute("aria-current", "step");
  });

  it("calls onSelect for an unlocked scene", async () => {
    const user = userEvent.setup();
    const { onSelect, onLockedSelect } = renderTimeline();
    await user.click(screen.getByRole("button", { name: /scene 3/i }));
    expect(onSelect).toHaveBeenCalledWith(3);
    expect(onLockedSelect).not.toHaveBeenCalled();
  });

  it("routes a locked scene to onLockedSelect and never onSelect", async () => {
    const user = userEvent.setup();
    const { onSelect, onLockedSelect } = renderTimeline();
    await user.click(screen.getByRole("button", { name: /scene 5/i }));
    expect(onLockedSelect).toHaveBeenCalledWith(5);
    expect(onSelect).not.toHaveBeenCalled();
  });

  it("exposes locks to assistive technology via aria-disabled", () => {
    renderTimeline();
    expect(screen.getByRole("button", { name: /scene 5/i })).toHaveAttribute(
      "aria-disabled",
      "true",
    );
    expect(screen.getByRole("button", { name: /scene 2/i })).toHaveAttribute(
      "aria-disabled",
      "false",
    );
  });

  it("keeps the unproduced stages non-interactive", () => {
    renderTimeline();
    for (const label of ["findings", "share", "conclude"]) {
      expect(screen.getByText(label).closest("li")).toHaveAttribute("aria-hidden", "true");
    }
  });
});
