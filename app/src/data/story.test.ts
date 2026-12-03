import { describe, expect, it } from "vitest";
import {
  DRIVING_QUESTION,
  NTK_QUESTIONS,
  PRIORITY_QUESTION_IDS,
  STAGES,
  STORY_SCENES,
} from "./story-manifest";
import {
  cardsAtScene,
  furthestFromResponses,
  isSceneUnlocked,
  isStageUnlocked,
  nextScene,
  stageForScene,
} from "./story";

describe("story manifest", () => {
  it("has exactly ten scenes, numbered 1..10 in order", () => {
    expect(STORY_SCENES.map((s) => s.id)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  });

  it("points every scene at its own numbered audio asset", () => {
    for (const scene of STORY_SCENES) {
      const nn = String(scene.id).padStart(2, "0");
      expect(scene.audio).toBe(`/story/scene-${nn}.mp3`);
      expect(scene.image).toMatch(/^\/story\/scene-\d{2}[ab]?\.jpg$/);
    }
  });

  it("gives only scene 6 a second panel sharing its narration", () => {
    const withAlt = STORY_SCENES.filter((s) => s.imageAlt);
    expect(withAlt.map((s) => s.id)).toEqual([6]);
    expect(STORY_SCENES[5].image).toBe("/story/scene-06a.jpg");
    expect(STORY_SCENES[5].imageAlt).toBe("/story/scene-06b.jpg");
  });

  it("titles scene 1 as the question with a catch", () => {
    expect(STORY_SCENES[0].title).toBe("A Question With a Catch");
  });

  it("gives every scene captions and a transcript built from them", () => {
    for (const scene of STORY_SCENES) {
      expect(scene.captions.length).toBeGreaterThan(0);
      expect(scene.transcript).toBe(scene.captions.map((c) => c.text).join(" "));
    }
  });

  it("uses canonical Q-numbers with no gaps and no duplicates", () => {
    const ids = NTK_QUESTIONS.map((q) => q.id).sort((a, b) => Number(a.slice(1)) - Number(b.slice(1)));
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids).toEqual(Array.from({ length: 14 }, (_, i) => `Q${i + 1}`));
  });

  it("only reveals questions that exist in the canonical set", () => {
    const known = new Set(NTK_QUESTIONS.map((q) => q.id));
    for (const scene of STORY_SCENES) {
      for (const id of Object.keys(scene.reveals)) expect(known.has(id)).toBe(true);
    }
  });

  it("keeps the driving question verbatim", () => {
    expect(DRIVING_QUESTION).toBe(
      "How might we design a sign that helps a parent decide whether a child should swim here?",
    );
  });

  it("covers every scene id in exactly one of the four stages", () => {
    const grouped = STAGES.flatMap((s) => s.sceneIds);
    expect(grouped.sort((a, b) => a - b)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    expect(STAGES.map((s) => s.id)).toEqual([
      "Driving Question",
      "QFT",
      "Gather",
      "Critique & Revision",
    ]);
  });

  it("splits the stages 1 / 1 / 5 / 3", () => {
    expect(STAGES.map((s) => s.sceneIds.length)).toEqual([1, 1, 5, 3]);
  });

  it("prioritises Q6, Q3 and Q10, in that order", () => {
    expect(PRIORITY_QUESTION_IDS).toEqual(["Q6", "Q3", "Q10"]);
  });
});

describe("story logic", () => {
  const idsAt = (scene: Parameters<typeof cardsAtScene>[0]) =>
    cardsAtScene(scene)
      .map((c) => c.id)
      .sort((a, b) => Number(a.slice(1)) - Number(b.slice(1)));
  const card = (scene: Parameters<typeof cardsAtScene>[0], id: string) =>
    cardsAtScene(scene).find((c) => c.id === id)!;

  it("reveals nothing at scene 1", () => {
    expect(cardsAtScene(1)).toEqual([]);
  });

  it("reveals exactly the ten QFT questions Q1–Q10 at scene 2", () => {
    expect(idsAt(2)).toEqual(["Q1", "Q2", "Q3", "Q4", "Q5", "Q6", "Q7", "Q8", "Q9", "Q10"]);
    expect(cardsAtScene(2).every((c) => c.revealedAt === 2)).toBe(true);
  });

  it("pairs each closed question Q1–Q5 with its open rewrite Q6–Q10", () => {
    for (let i = 1; i <= 5; i++) {
      expect(card(2, `Q${i + 5}`).fromId).toBe(`Q${i}`);
    }
    for (const id of ["Q1", "Q2", "Q4", "Q5"]) {
      expect(card(2, id).status).toBe("reframed");
    }
  });

  it("pins Q6/Q3/Q10 as prioritised at scene 2, when the team chooses them", () => {
    const prioritised = cardsAtScene(2)
      .filter((c) => c.status === "prioritised")
      .map((c) => c.id)
      .sort();
    expect(prioritised).toEqual(["Q10", "Q3", "Q6"]);
    for (const id of ["Q7", "Q8", "Q9"]) {
      expect(card(2, id).status).toBe("raised");
    }
  });

  it("splits the prioritised three between the team at scene 3 without changing them", () => {
    expect(idsAt(3)).toEqual(idsAt(2));
    expect(card(3, "Q6").owner).toBe("Tom");
    expect(card(3, "Q3").owner).toBe("Priya");
    expect(card(3, "Q10").owner).toBe("Felix");
    for (const id of PRIORITY_QUESTION_IDS) {
      expect(card(3, id).status).toBe("prioritised");
    }
  });

  it("changes nothing on the board at scene 4", () => {
    expect(JSON.stringify(cardsAtScene(4))).toBe(JSON.stringify(cardsAtScene(3)));
  });

  it("answers Q11 and Q6 at scene 5 — the two numbers are different things", () => {
    expect(idsAt(5)).toContain("Q11");
    expect(idsAt(4)).not.toContain("Q11");
    expect(card(5, "Q11").status).toBe("answered");
    expect(card(5, "Q11").outcome).toMatch(/one sample/);
    expect(card(5, "Q6").status).toBe("answered");
    expect(card(5, "Q6").outcome).toMatch(/running average/i);
  });

  it("answers Q7 and Q10 at scene 6, the flagpole scene", () => {
    expect(card(5, "Q7").status).toBe("raised");
    expect(card(5, "Q10").status).toBe("prioritised");
    expect(card(6, "Q7").status).toBe("answered");
    expect(card(6, "Q7").outcome).toMatch(/empty pole/i);
    expect(card(6, "Q10").status).toBe("answered");
    expect(card(6, "Q10").outcome).toMatch(/five days old/i);
  });

  it("changes nothing on the board when the first sign is drafted at scene 7", () => {
    expect(JSON.stringify(cardsAtScene(7))).toBe(JSON.stringify(cardsAtScene(6)));
  });

  it("opens Q12 at scene 8, where the rating turns out to miss drowning", () => {
    expect(idsAt(7)).not.toContain("Q12");
    expect(card(8, "Q12").status).toBe("open");
    expect(card(8, "Q12").fromId).toBe("Q6");
    expect(card(8, "Q12").parentId).toBe("Q6");
  });

  it("answers Q8, partly answers Q3 and reopens Q9 at scene 8", () => {
    expect(card(8, "Q8").status).toBe("answered");
    expect(card(8, "Q8").outcome).toMatch(/drowning/i);
    expect(card(8, "Q3").status).toBe("open");
    expect(card(8, "Q3").outcome).toMatch(/bacteria and drowning/i);
    expect(card(8, "Q9").status).toBe("open");
  });

  it("raises Q13 at scene 9", () => {
    expect(idsAt(8)).not.toContain("Q13");
    expect(card(9, "Q13").status).toBe("raised");
  });

  it("closes at scene 10 with Q9 'not yet' and Q14 open — all fourteen on the board", () => {
    expect(idsAt(9)).not.toContain("Q14");
    expect(cardsAtScene(10)).toHaveLength(14);
    expect(card(10, "Q9").status).toBe("open");
    expect(card(10, "Q9").outcome).toMatch(/not yet/i);
    expect(card(10, "Q14").status).toBe("open");
    expect(card(10, "Q13").status).toBe("raised");
  });

  it("makes each prioritised question yield its own answer", () => {
    const q6 = card(6, "Q6").outcome!;
    const q10 = card(6, "Q10").outcome!;
    // Similar questions, different answers: "clean" resolves to the numbers,
    // freshness to an age.
    expect(q6).toMatch(/running average/i);
    expect(q10).toMatch(/five days old/i);
    expect(q6).not.toBe(q10);
  });

  it("grows new questions from answered prioritised ones", () => {
    // Each child names the parent that opened it, and appears only after it.
    const children = NTK_QUESTIONS.filter((q) => q.parentId);
    expect(children.map((c) => [c.id, c.parentId])).toEqual([
      ["Q12", "Q6"],
      ["Q13", "Q10"],
    ]);
    for (const child of children) {
      expect(PRIORITY_QUESTION_IDS).toContain(child.parentId);
      const reveal = STORY_SCENES.find((s) => s.reveals[child.id]);
      expect(reveal).toBeTruthy();
      const parentAnsweredAt = STORY_SCENES.find(
        (s) => s.reveals[child.parentId!]?.status === "answered",
      )!;
      expect(reveal!.id).toBeGreaterThan(parentAnsweredAt.id);
    }
  });

  it("keeps every answer short enough for a square note", () => {
    for (const scene of STORY_SCENES) {
      for (const patch of Object.values(scene.reveals)) {
        if (patch?.outcome) {
          // ~72 chars is the most a square note shows without an ellipsis.
          expect(patch.outcome.length).toBeLessThanOrEqual(72);
        }
      }
    }
  });

  it("spreads the settlements across scenes instead of dumping them at the end", () => {
    // An answered/discarded note appears at each of the scenes that found
    // something, not in one batch at the close.
    const settledByScene = [5, 6, 7, 8].map(
      (s) =>
        cardsAtScene(s as Parameters<typeof cardsAtScene>[0]).filter(
          (c) => c.status === "answered" || c.status === "discarded",
        ).length,
    );
    expect(settledByScene).toEqual([2, 4, 4, 5]);
    expect(cardsAtScene(4).some((c) => c.status === "answered")).toBe(false);
  });

  it("unlocks only scenes at or before the furthest reached", () => {
    expect(isSceneUnlocked(3, 3)).toBe(true);
    expect(isSceneUnlocked(2, 3)).toBe(true);
    expect(isSceneUnlocked(4, 3)).toBe(false);
    expect(isSceneUnlocked(10, 3)).toBe(false);
  });

  it("advances 1→2 … 9→10 and stops after 10", () => {
    expect(nextScene(1)).toBe(2);
    expect(nextScene(9)).toBe(10);
    expect(nextScene(10)).toBeNull();
  });

  it("maps each scene to its stage", () => {
    expect(stageForScene(1).id).toBe("Driving Question");
    expect(stageForScene(2).id).toBe("QFT");
    expect(stageForScene(3).id).toBe("Gather");
    expect(stageForScene(7).id).toBe("Gather");
    expect(stageForScene(8).id).toBe("Critique & Revision");
    expect(stageForScene(10).id).toBe("Critique & Revision");
  });

  it("unlocks stages by their opening scene", () => {
    const [driving, qft, gather, critique] = STAGES;
    expect(isStageUnlocked(driving, 1)).toBe(true);
    expect(isStageUnlocked(qft, 1)).toBe(false);
    expect(isStageUnlocked(qft, 2)).toBe(true);
    expect(isStageUnlocked(gather, 2)).toBe(false);
    expect(isStageUnlocked(gather, 3)).toBe(true);
    expect(isStageUnlocked(critique, 7)).toBe(false);
    expect(isStageUnlocked(critique, 8)).toBe(true);
  });

  it("round-trips furthest through the responses store", () => {
    expect(furthestFromResponses({})).toBe(1);
    expect(furthestFromResponses({ "0": { story_furthest: "4" } })).toBe(4);
    expect(furthestFromResponses({ "0": { story_furthest: "banana" } })).toBe(1);
    expect(furthestFromResponses({ "0": { story_furthest: "99" } })).toBe(10);
  });
});
