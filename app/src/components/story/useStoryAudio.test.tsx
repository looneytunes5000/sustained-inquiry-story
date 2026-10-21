import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useStoryAudio } from "./useStoryAudio";

/**
 * Harness for the ref-bound hook. The screen (Task 8) renders a real
 * <audio ref={audio.el}>; here we populate the hook's ref during render, so
 * the hook's effect — which runs after the commit — binds to a live element
 * deterministically.
 */
function Harness({ src, onBound }: { src: string; onBound: (el: HTMLAudioElement) => void }) {
  const audio = useStoryAudio(src);
  if (!audio.el.current) {
    audio.el.current = document.createElement("audio");
  }
  onBound(audio.el.current);
  return <div>harness</div>;
}

describe("useStoryAudio", () => {
  // vitest runs without globals, so RTL's auto-cleanup never registers
  afterEach(cleanup);

  it("pauses and clears the src attribute on unmount", () => {
    // jsdom has no media stack and logs "Not implemented" if the real method
    // runs; stub it while still recording calls.
    const pauseSpy = vi
      .spyOn(HTMLMediaElement.prototype, "pause")
      .mockImplementation(() => {});
    let bound: HTMLAudioElement | null = null;

    const { unmount } = render(
      <Harness src="/story/scene-01.mp3" onBound={(el) => (bound = el)} />,
    );

    expect(bound).not.toBeNull();
    // The hook bound on mount and requested the track (with the nonce suffix).
    expect(bound!.getAttribute("src")).toBe("/story/scene-01.mp3?v=0");
    expect(pauseSpy).not.toHaveBeenCalled();

    unmount();

    expect(pauseSpy).toHaveBeenCalledTimes(1);
    expect(bound!.getAttribute("src")).toBeNull();
    pauseSpy.mockRestore();
  });
});
