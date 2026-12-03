import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { DRIVING_QUESTION, END_CARD } from "../../data/story-manifest";
import StoryEndCard from "./StoryEndCard";

afterEach(cleanup);

const noop = () => {};

function renderEnd() {
  return render(<StoryEndCard onReplay={noop} onExit={noop} />);
}

describe("StoryEndCard before/after board", () => {
  it("shows the closing heading and line", () => {
    renderEnd();
    expect(screen.getByRole("heading", { name: END_CARD.heading })).toBeInTheDocument();
    expect(screen.getByText(END_CARD.line)).toBeInTheDocument();
  });

  it("shows a Before board carrying exactly the ten scene-2 questions", () => {
    renderEnd();
    const before = screen.getByRole("region", { name: /^before/i });
    for (let n = 1; n <= 10; n++) {
      expect(within(before).getByText(`Q${n}`)).toBeInTheDocument();
    }
    // Nothing settled, nothing from later scenes.
    expect(within(before).queryByText("Q11")).not.toBeInTheDocument();
    expect(within(before).queryByText(/^answered$/i)).not.toBeInTheDocument();
    expect(within(before).queryByText(/^discarded$/i)).not.toBeInTheDocument();
  });

  it("pins the three prioritised questions on the Before board", () => {
    renderEnd();
    const before = screen.getByRole("region", { name: /^before/i });
    expect(within(before).getByText("Prioritised Questions")).toBeInTheDocument();
    expect(within(before).getAllByText(/^prioritised$/i)).toHaveLength(3);
  });

  it("shows an After board at the closing state, with annotations", () => {
    renderEnd();
    const after = screen.getByRole("region", { name: /^after/i });
    expect(within(after).getByText("Q14")).toBeInTheDocument();
    expect(within(after).getAllByText(/five days old/i).length).toBeGreaterThan(0);
    expect(within(after).getAllByText(/^answered$/i).length).toBeGreaterThan(0);
    expect(within(after).queryByText(/^discarded$/i)).not.toBeInTheDocument();
    expect(within(after).getByText("Prioritised Questions")).toBeInTheDocument();
  });

  it("keeps the driving question identical and stated once", () => {
    renderEnd();
    expect(screen.getAllByText(DRIVING_QUESTION)).toHaveLength(1);
  });

  it("summarises the change in counts", () => {
    renderEnd();
    expect(
      screen.getByText(/10 questions raised → 14 on the board, 5 answered, 0 dropped/i),
    ).toBeInTheDocument();
  });

  it("offers replay and exit", async () => {
    const user = userEvent.setup();
    const onReplay = vi.fn();
    const onExit = vi.fn();
    render(<StoryEndCard onReplay={onReplay} onExit={onExit} />);
    await user.click(screen.getByRole("button", { name: /watch again/i }));
    await user.click(screen.getByRole("button", { name: /back to the app/i }));
    expect(onReplay).toHaveBeenCalledTimes(1);
    expect(onExit).toHaveBeenCalledTimes(1);
  });

  it("links to the QFT page", () => {
    renderEnd();
    expect(screen.getByRole("link", { name: /drill deeper into qft/i })).toHaveAttribute(
      "href",
      "/qft/",
    );
  });
});
