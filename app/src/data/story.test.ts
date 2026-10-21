import { describe, expect, it } from "vitest";
import {
  BIG_QUESTION,
  NTK_QUESTIONS,
  PARKED_NOTES,
  PENDING_STAGES,
  STAGE_GROUPS,
  STORY_SCENES,
} from "./story-manifest";

describe("story manifest", () => {
  it("has exactly six scenes, numbered 1..6 in order", () => {
    expect(STORY_SCENES.map((s) => s.id)).toEqual([1, 2, 3, 4, 5, 6]);
  });

  it("points every scene at its own numbered asset", () => {
    for (const scene of STORY_SCENES) {
      const nn = String(scene.id).padStart(2, "0");
      expect(scene.image).toBe(`/story/scene-${nn}.jpg`);
      expect(scene.audio).toBe(`/story/scene-${nn}.mp3`);
    }
  });

  it("uses canonical Q-numbers with no gaps and no duplicates", () => {
    const ids = NTK_QUESTIONS.map((q) => q.id).sort((a, b) => Number(a.slice(1)) - Number(b.slice(1)));
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids).toEqual(Array.from({ length: 14 }, (_, i) => `Q${i + 1}`));
  });

  it("keeps the big question verbatim", () => {
    expect(BIG_QUESTION).toBe(
      "Design a way to help a parent decide whether to let a child swim here, based on what the evidence can and can't tell them.",
    );
  });

  it("covers every scene id in exactly one stage group", () => {
    const grouped = STAGE_GROUPS.flatMap((g) => g.sceneIds);
    expect(grouped.sort()).toEqual([1, 2, 3, 4, 5, 6]);
  });

  it("has three pending stages after the produced ones", () => {
    expect(PENDING_STAGES.map((p) => p.stage)).toEqual([
      "Gather",
      "Share",
      "Conclusion",
    ]);
  });

  it("has the six unnumbered parked notes from the scene-5 artwork", () => {
    expect(PARKED_NOTES).toHaveLength(6);
    expect(PARKED_NOTES[0]).toBe("costs?");
  });
});
