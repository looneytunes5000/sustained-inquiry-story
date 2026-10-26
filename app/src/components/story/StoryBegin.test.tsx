import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import StoryBegin from "./StoryBegin";

afterEach(cleanup);

const noop = () => {};

describe("StoryBegin", () => {
  it("autoplays the opening clip on a loop, muted", () => {
    render(<StoryBegin resumeFrom={null} onBegin={noop} onRestart={noop} />);
    const video = screen.getByLabelText(/story opening/i) as HTMLVideoElement;
    // Autoplay is only permitted while muted, so this pair must both hold.
    expect(video).toHaveAttribute("autoplay");
    expect(video).toHaveProperty("muted", true);
    expect(video).toHaveAttribute("loop");
    expect(video).toHaveAttribute("playsinline");
  });

  it("keeps native controls so the viewer can turn sound on", () => {
    render(<StoryBegin resumeFrom={null} onBegin={noop} onRestart={noop} />);
    expect(screen.getByLabelText(/story opening/i)).toHaveAttribute("controls");
  });

  it("offers a plain Begin when there is no saved progress", () => {
    render(<StoryBegin resumeFrom={null} onBegin={noop} onRestart={noop} />);
    expect(screen.getByRole("button", { name: /begin/i })).toBeInTheDocument();
    expect(screen.queryByText(/start from the beginning/i)).not.toBeInTheDocument();
  });

  it("offers resume and restart when progress exists", () => {
    render(<StoryBegin resumeFrom={7} onBegin={noop} onRestart={noop} />);
    expect(screen.getByRole("button", { name: /continue from scene 7/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /start from the beginning/i })).toBeInTheDocument();
  });
});
