import { describe, expect, it } from "vitest";
import {
  BIG_QUESTION,
  NTK_QUESTIONS,
  PARKED_NOTES,
  PENDING_STAGES,
  STAGE_GROUPS,
  STORY_SCENES,
} from "./story-manifest";
import {
  cardsAtScene,
  furthestFromResponses,
  isSceneUnlocked,
  nextScene,
} from "./story";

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

describe("story logic", () => {
  it("reveals nothing at scenes 1 and 2", () => {
    expect(cardsAtScene(1)).toEqual([]);
    expect(cardsAtScene(2)).toEqual([]);
  });

  it("reveals exactly Q1–Q5 at scene 3, all raised", () => {
    const cards = cardsAtScene(3);
    expect(cards.map((c) => c.id).sort((a, b) => Number(a.slice(1)) - Number(b.slice(1)))).toEqual([
      "Q1", "Q2", "Q3", "Q4", "Q5",
    ]);
    expect(cards.every((c) => c.status === "raised")).toBe(true);
  });

  it("adds Q6 and Q7 at scene 4 and reframes Q2/Q3/Q4 in place", () => {
    const cards = cardsAtScene(4);
    expect(cards.map((c) => c.id).sort((a, b) => Number(a.slice(1)) - Number(b.slice(1)))).toEqual([
      "Q1", "Q2", "Q3", "Q4", "Q5", "Q6", "Q7",
    ]);
    const q2 = cards.find((c) => c.id === "Q2")!;
    expect(q2.status).toBe("reframed");
    expect(q2.reframedAs).toBe("What hours are lifeguards on duty, and on which days?");
    expect(cards.find((c) => c.id === "Q6")!.fromId).toBe("Q1");
  });

  it("prioritises the top three and parks Q4 at scene 5", () => {
    const cards = cardsAtScene(5);
    expect(cards.find((c) => c.id === "Q6")!.status).toBe("prioritised");
    expect(cards.find((c) => c.id === "Q3")!.status).toBe("prioritised");
    expect(cards.find((c) => c.id === "Q7")!.status).toBe("prioritised");
    expect(cards.find((c) => c.id === "Q4")!.status).toBe("parked");
  });

  it("adds only Q8 at scene 6 — no spoilers from unproduced scenes", () => {
    const cards = cardsAtScene(6);
    expect(cards.map((c) => c.id).sort((a, b) => Number(a.slice(1)) - Number(b.slice(1)))).toEqual([
      "Q1", "Q2", "Q3", "Q4", "Q5", "Q6", "Q7", "Q8",
    ]);
    expect(cards.some((c) => ["Q9", "Q10", "Q11", "Q12", "Q13", "Q14"].includes(c.id))).toBe(
      false,
    );
  });

  it("is not cumulative across jumps: scene 2 from scene 5 shows an empty wall", () => {
    expect(cardsAtScene(2)).toEqual([]);
  });

  it("unlocks only scenes at or before the furthest reached", () => {
    expect(isSceneUnlocked(3, 3)).toBe(true);
    expect(isSceneUnlocked(2, 3)).toBe(true);
    expect(isSceneUnlocked(4, 3)).toBe(false);
    expect(isSceneUnlocked(1, 1)).toBe(true);
    expect(isSceneUnlocked(6, 1)).toBe(false);
  });

  it("advances 1→2 … 5→6 and stops after 6", () => {
    expect(nextScene(1)).toBe(2);
    expect(nextScene(5)).toBe(6);
    expect(nextScene(6)).toBeNull();
  });

  it("round-trips furthest through the responses store", () => {
    expect(furthestFromResponses({})).toBe(1);
    expect(furthestFromResponses({ "0": { story_furthest: "4" } })).toBe(4);
    expect(furthestFromResponses({ "0": { story_furthest: "banana" } })).toBe(1);
    expect(furthestFromResponses({ "0": { story_furthest: "99" } })).toBe(6);
  });
});
