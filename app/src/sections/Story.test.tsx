import { cleanup, render, screen, act, fireEvent } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import Story, { type StoryShell } from "./Story";

const mocks = vi.hoisted(() => ({
  saveFurthest: vi.fn(),
  exit: vi.fn(),
}));

const ADMITTED = { ready: true, admitted: true } as const;

/** Mirrors a host's shell: the story itself knows nothing about sign-in. */
function renderStory({
  ready = true,
  admitted = true,
  responses = {},
}: {
  ready?: boolean;
  admitted?: boolean;
  responses?: Record<string, Record<string, string>>;
} = {}) {
  const shell: StoryShell = {
    ready,
    admitted,
    responses,
    saveFurthest: mocks.saveFurthest,
    exit: mocks.exit,
    exitLabel: "Home",
  };
  return render(<Story shell={shell} />);
}

/** jsdom has no media stack: drive the container's <audio> handlers by hand. */
function advanceAudioToEnd() {
  const audio = document.querySelector("audio");
  // Wrapped in act: the container's state updates run inside React here.
  act(() => {
    audio?.dispatchEvent(new Event("ended"));
  });
}

describe("Story route", () => {
  // jsdom has no media stack: stub play/pause so nothing hangs or logs
  // "Not implemented" noise from the real (missing) media backend. Defined
  // before the cleanup hook because vitest runs afterEach hooks in reverse —
  // cleanup must unmount while the stub is still in place.
  let playSpy: ReturnType<typeof vi.spyOn>;
  let pauseSpy: ReturnType<typeof vi.spyOn>;
  beforeEach(() => {
    vi.clearAllMocks();
    playSpy = vi.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue(undefined);
    pauseSpy = vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(() => {});
  });
  afterEach(() => {
    playSpy.mockRestore();
    pauseSpy.mockRestore();
  });

  // vitest runs without globals, so RTL's auto-cleanup never registers
  afterEach(cleanup);

  it("shows a loading state while the host is still resolving", () => {
    renderStory({ ready: false });
    expect(screen.getByRole("status", { name: /loading/i })).toBeInTheDocument();
  });

  it("renders the Begin gate once the host is ready", () => {
    const view = renderStory({ ready: false });
    expect(screen.getByRole("status", { name: /loading/i })).toBeInTheDocument();

    view.rerender(
      <Story
        shell={{ ...ADMITTED, responses: {}, saveFurthest: mocks.saveFurthest, exit: mocks.exit }}
      />,
    );
    expect(screen.getByRole("button", { name: /begin/i })).toBeInTheDocument();
  });

  it("leaves when the host does not admit the viewer", () => {
    renderStory({ admitted: false });
    expect(mocks.exit).toHaveBeenCalled();
  });

  it("shows the Begin gate first and starts at scene 1 after Begin", async () => {
    const user = userEvent.setup();
    renderStory();

    const begin = screen.getByRole("button", { name: /begin/i });
    await user.click(begin);

    expect(screen.getByRole("img", { name: "A Question With a Catch" })).toBeInTheDocument();
    expect(screen.getByText("Nothing on the board yet.")).toBeInTheDocument();
  });

  it("offers Continue from the saved scene and Start from the beginning", () => {
    renderStory({ responses: { "0": { story_furthest: "4" } } });
    expect(screen.getByRole("button", { name: /continue from scene 4/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /start from the beginning/i })).toBeInTheDocument();
  });

  it("advances to the next scene when the narration ends", async () => {
    const user = userEvent.setup();
    renderStory();
    await user.click(screen.getByRole("button", { name: /begin/i }));

    advanceAudioToEnd();
    expect(await screen.findByRole("img", { name: "Question Formulation" })).toBeInTheDocument();
  });

  it("saves the furthest scene reached through the host's saveFurthest", async () => {
    const user = userEvent.setup();
    renderStory();
    await user.click(screen.getByRole("button", { name: /begin/i }));
    advanceAudioToEnd();

    expect(mocks.saveFurthest).toHaveBeenCalledWith("2");
  });

  it("blocks a locked stage and explains why", async () => {
    const user = userEvent.setup();
    renderStory();
    await user.click(screen.getByRole("button", { name: /begin/i }));

    await user.click(screen.getByRole("button", { name: /gather/i }));
    expect(screen.getByText(/watch to here first/i)).toBeInTheDocument();
    expect(screen.getByText(/gather unlocks/i)).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "A Question With a Catch" })).toBeInTheDocument();
  });

  it("jumps to a stage's opening scene when its node is clicked", async () => {
    const user = userEvent.setup();
    renderStory({ responses: { "0": { story_furthest: "5" } } });
    await user.click(screen.getByRole("button", { name: /start from the beginning/i }));

    // QFT now opens at scene 2.
    await user.click(screen.getByRole("button", { name: /^QFT/i }));
    expect(
      await screen.findByRole("img", { name: "Question Formulation" }),
    ).toBeInTheDocument();
  });

  it("shows the failure block when the audio fires an error", async () => {
    const user = userEvent.setup();
    renderStory();
    await user.click(screen.getByRole("button", { name: /begin/i }));

    const audio = document.querySelector("audio") as HTMLAudioElement;
    act(() => {
      audio.dispatchEvent(new Event("error"));
    });

    expect(screen.getByRole("alert")).toBeInTheDocument();
  });

  it("retries the same file through the hook rather than reloading", async () => {
    const user = userEvent.setup();
    renderStory();
    await user.click(screen.getByRole("button", { name: /begin/i }));

    const audio = document.querySelector("audio") as HTMLAudioElement;
    act(() => {
      audio.dispatchEvent(new Event("error"));
    });

    await user.click(screen.getByRole("button", { name: /retry/i }));

    // The retry path is the hook's nonce bump (same URL, v=1), not a page reload.
    expect(document.querySelector("audio")?.getAttribute("src")).toBe(
      "/story/scene-01.mp3?v=1",
    );
  });

  it("resumes playback after a successful retry", async () => {
    const user = userEvent.setup();
    renderStory();
    await user.click(screen.getByRole("button", { name: /begin/i }));

    const before = playSpy.mock.calls.length;
    const audio = document.querySelector("audio") as HTMLAudioElement;
    act(() => {
      audio.dispatchEvent(new Event("error"));
    });

    await user.click(screen.getByRole("button", { name: /retry/i }));

    // The retry bump re-runs the play effect, so playback is attempted again
    // instead of leaving a silent paused scene behind the cleared error card.
    expect(playSpy.mock.calls.length).toBeGreaterThan(before);
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("moves forward and back with the arrow keys without scrolling", async () => {
    // furthest 2 makes scene 2 unlocked; "Start from the beginning" puts the
    // viewer on scene 1, so ArrowRight may legally advance to it.
    const user = userEvent.setup();
    renderStory({ responses: { "0": { story_furthest: "2" } } });
    await user.click(screen.getByRole("button", { name: /start from the beginning/i }));

    fireEvent.keyDown(window, { key: "ArrowRight" });
    expect(await screen.findByRole("img", { name: "Question Formulation" })).toBeInTheDocument();

    fireEvent.keyDown(window, { key: "ArrowLeft" });
    expect(await screen.findByRole("img", { name: "A Question With a Catch" })).toBeInTheDocument();
  });

  it("toggles pause and play with the space bar", async () => {
    const user = userEvent.setup();
    renderStory();
    await user.click(screen.getByRole("button", { name: /begin/i }));

    const before = playSpy.mock.calls.length;
    fireEvent.keyDown(window, { key: " " });
    expect(pauseSpy).toHaveBeenCalled();

    fireEvent.keyDown(window, { key: " " });
    expect(playSpy.mock.calls.length).toBeGreaterThan(before);
  });

  it("ignores the caption and mute shortcuts while a modifier is held", async () => {
    const user = userEvent.setup();
    renderStory();
    await user.click(screen.getByRole("button", { name: /begin/i }));

    fireEvent.keyDown(window, { key: "c", ctrlKey: true });
    fireEvent.keyDown(window, { key: "m", metaKey: true });
    fireEvent.keyDown(window, { key: "c", altKey: true });

    // Captions start on, so a fired "C" would have flipped the label to "Show".
    expect(screen.getByRole("button", { name: /hide captions/i })).toBeInTheDocument();
  });

  it("asks the host to leave on Escape", async () => {
    const user = userEvent.setup();
    renderStory();
    await user.click(screen.getByRole("button", { name: /begin/i }));

    fireEvent.keyDown(window, { key: "Escape" });
    expect(mocks.exit).toHaveBeenCalled();
  });

  it("shows the end card once the final scene finishes", async () => {
    const user = userEvent.setup();
    renderStory({ responses: { "0": { story_furthest: "10" } } });

    await user.click(screen.getByRole("button", { name: /continue from scene 10/i }));
    advanceAudioToEnd();

    expect(screen.getByRole("region", { name: /story end/i })).toBeInTheDocument();
  });

  it("keeps the furthest scene monotonic", async () => {
    const user = userEvent.setup();
    renderStory({ responses: { "0": { story_furthest: "4" } } });

    // Continue from the saved scene 4: ending it only ever saves 5, never lower.
    await user.click(screen.getByRole("button", { name: /continue from scene 4/i }));
    advanceAudioToEnd();
    expect(mocks.saveFurthest).toHaveBeenCalledWith("5");

    // Going back to scene 3 and finishing it must not save a lower furthest.
    fireEvent.keyDown(window, { key: "ArrowLeft" });
    fireEvent.keyDown(window, { key: "ArrowLeft" });
    advanceAudioToEnd();
    expect(mocks.saveFurthest).not.toHaveBeenCalledWith("4");
    expect(mocks.saveFurthest).toHaveBeenCalledTimes(1);
  });
});
