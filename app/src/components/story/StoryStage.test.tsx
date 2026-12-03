import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import StoryStage from "./StoryStage";
import { STORY_SCENES } from "../../data/story-manifest";

const scene = STORY_SCENES[2];

describe("StoryStage", () => {
  // vitest runs without globals, so RTL's auto-cleanup never registers
  afterEach(cleanup);

  it("renders the panel image with a meaningful alt", () => {
    render(
      <StoryStage scene={scene} captions={true} showError={false} onRetry={vi.fn()} onLeave={vi.fn()} />,
    );
    expect(screen.getByRole("img", { name: scene.title })).toHaveAttribute("src", scene.image);
  });

  it("hides the caption strip when captions are off", () => {
    render(
      <StoryStage scene={scene} captions={false} showError={false} onRetry={vi.fn()} onLeave={vi.fn()} />,
    );
    expect(screen.queryByTestId("caption-strip")).not.toBeInTheDocument();
  });

  it("shows the caption strip when captions are on", () => {
    render(
      <StoryStage scene={scene} captions={true} showError={false} onRetry={vi.fn()} onLeave={vi.fn()} />,
    );
    expect(screen.getByTestId("caption-strip")).toBeInTheDocument();
  });

  it("renders the failure block with Retry and Leave, and no advancing on its own", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn();
    const onLeave = vi.fn();
    render(
      <StoryStage scene={scene} captions={false} showError={true} onRetry={onRetry} onLeave={onLeave} />,
    );

    expect(screen.getByRole("alert")).toHaveTextContent(/narration didn't load/i);
    expect(screen.getByRole("img", { name: scene.title })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /retry/i }));
    expect(onRetry).toHaveBeenCalledTimes(1);

    await user.click(screen.getByRole("button", { name: /leave the story/i }));
    expect(onLeave).toHaveBeenCalledTimes(1);
  });

  it("shows the first cue, with no speaker label, before narration starts", () => {
    const first = STORY_SCENES[0];
    render(
      <StoryStage scene={first} captions={true} showError={false} onRetry={vi.fn()} onLeave={vi.fn()} elapsed={0} />,
    );
    const strip = screen.getByTestId("caption-strip");
    expect(strip).toHaveTextContent(
      "Tom had one rule for class projects: get to the answer fast.",
    );
    expect(strip.querySelector("span")).toBeNull();
  });

  it("shows the speaker and text of the cue playing at elapsed", () => {
    const first = STORY_SCENES[0];
    const cue = first.captions.find((c) => c.speaker === "Dr. Reyes")!;
    render(
      <StoryStage scene={first} captions={true} showError={false} onRetry={vi.fn()} onLeave={vi.fn()} elapsed={cue.start + 0.05} />,
    );
    const strip = screen.getByTestId("caption-strip");
    expect(screen.getByText("Dr. Reyes:")).toBeInTheDocument();
    expect(strip).toHaveTextContent(
      "Dr. Reyes:“How might we design a sign that helps a parent decide whether a child should swim here?”",
    );
    expect(strip).not.toHaveTextContent(/get to the answer fast/);
  });

  it("holds the last started cue between lines", () => {
    const first = STORY_SCENES[0];
    const cue = first.captions.find((c) => c.speaker === "Dr. Reyes")!;
    render(
      <StoryStage scene={first} captions={true} showError={false} onRetry={vi.fn()} onLeave={vi.fn()} elapsed={cue.end + 0.05} />,
    );
    expect(screen.getByTestId("caption-strip")).toHaveTextContent(cue.text);
  });

  it("does not show the failure block on a healthy scene", () => {
    render(
      <StoryStage scene={scene} captions={false} showError={false} onRetry={vi.fn()} onLeave={vi.fn()} />,
    );
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });
});
