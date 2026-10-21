import { cleanup, render, screen, act } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import Story from "./Story";

const mocks = vi.hoisted(() => ({
  ready: true,
  user: { name: "Alex Chan", email: "alex@school.edu.hk", subject_area: "Engineering" },
  responses: {} as Record<string, Record<string, string>>,
  saveResponse: vi.fn(),
}));

vi.mock("../session", () => ({
  useSession: () => ({
    ready: mocks.ready,
    user: mocks.user,
    responses: mocks.responses,
    saveResponse: mocks.saveResponse,
  }),
}));

function renderStory() {
  return render(
    <MemoryRouter initialEntries={["/story"]}>
      <Routes>
        <Route path="/story" element={<Story />} />
        <Route path="/" element={<h1>Landing</h1>} />
      </Routes>
    </MemoryRouter>,
  );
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
    mocks.user = { name: "Alex Chan", email: "alex@school.edu.hk", subject_area: "Engineering" };
    mocks.ready = true;
    mocks.responses = {};
  });
  afterEach(() => {
    playSpy.mockRestore();
    pauseSpy.mockRestore();
  });

  // vitest runs without globals, so RTL's auto-cleanup never registers
  afterEach(cleanup);

  it("sends an unauthenticated trainee back to the landing page", () => {
    mocks.user = null as never;
    renderStory();
    expect(screen.getByRole("heading", { name: "Landing" })).toBeInTheDocument();
  });

  it("does not render the story while the session is still loading", () => {
    mocks.ready = false;
    renderStory();
    expect(screen.getByRole("status", { name: /loading/i })).toBeInTheDocument();
  });

  it("shows the Begin gate first and starts at scene 1 after Begin", async () => {
    const user = userEvent.setup();
    renderStory();

    const begin = screen.getByRole("button", { name: /begin/i });
    await user.click(begin);

    expect(screen.getByRole("img", { name: "The Big Question" })).toBeInTheDocument();
    expect(screen.getByText("No questions raised yet.")).toBeInTheDocument();
  });

  it("offers Continue from the saved scene and Start from the beginning", () => {
    mocks.responses = { "0": { story_furthest: "4" } };
    renderStory();
    expect(screen.getByRole("button", { name: /continue from scene 4/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /start from the beginning/i })).toBeInTheDocument();
  });

  it("advances to the next scene when the narration ends", async () => {
    const user = userEvent.setup();
    renderStory();
    await user.click(screen.getByRole("button", { name: /begin/i }));

    advanceAudioToEnd();
    expect(await screen.findByRole("img", { name: "Would You Let Him Swim?" })).toBeInTheDocument();
  });

  it("persists the furthest scene reached through saveResponse", async () => {
    const user = userEvent.setup();
    renderStory();
    await user.click(screen.getByRole("button", { name: /begin/i }));
    advanceAudioToEnd();

    expect(mocks.saveResponse).toHaveBeenCalledWith(0, "story_furthest", "2");
  });

  it("blocks a locked scene and explains why", async () => {
    const user = userEvent.setup();
    renderStory();
    await user.click(screen.getByRole("button", { name: /begin/i }));

    await user.click(screen.getByRole("button", { name: /scene 5/i }));
    expect(screen.getByText(/watch to here first/i)).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "The Big Question" })).toBeInTheDocument();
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
});
