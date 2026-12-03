import { assetUrl } from "./asset";
import captionsJson from "./story-captions.json";

/* Story content. Wording is verbatim from "Story 2_Shorten.docx" — do not
   paraphrase. Scene titles and UI labels are the only authored copy, plus
   Priya's scene 8 reply (the docx left a placeholder).
   Captions are generated with the audio (one cue per synthesised line), so
   their timings are exact — regenerate both together, never by hand. */

export type SceneId = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10;
export type Stage = "Driving Question" | "QFT" | "Gather" | "Critique & Revision";

export interface StageDef {
  id: Stage;
  label: string;
  /* Scenes that belong to this stage, in play order. */
  sceneIds: SceneId[];
}
export type QuestionStatus =
  | "raised"
  | "reframed"
  | "prioritised"
  | "parked"
  | "answered"
  | "discarded"
  | "open";

export interface NtkQuestion {
  id: string;
  text: string;
  owner: "Tom" | "Priya" | "Felix" | "";
  status: QuestionStatus;
  fromId?: string;
  reframedAs?: string;
  /* What settled an answered/discarded question. Rendered in red and kept to
     one short line so it fits a square note without an ellipsis. */
  outcome?: string;
  /* A question that only exists because a prioritised question was worked
     on. Children render nested under their parent in the pinned block. */
  parentId?: string;
}

export interface CaptionCue {
  start: number;
  end: number;
  /* "" is the narrator. */
  speaker: string;
  text: string;
}

export interface StoryScene {
  id: SceneId;
  title: string;
  image: string;
  /* Second panel sharing one narration track; cross-fades in mid-audio. */
  imageAlt?: string;
  audio: string;
  transcript: string;
  captions: CaptionCue[];
  reveals: Partial<Record<string, Partial<NtkQuestion>>>;
}

export const DRIVING_QUESTION =
  "How might we design a sign that helps a parent decide whether a child should swim here?";

/* The four inquiry stages shown on the rail. */
export const STAGES: StageDef[] = [
  { id: "Driving Question", label: "Driving Question", sceneIds: [1] },
  { id: "QFT", label: "QFT", sceneIds: [2] },
  { id: "Gather", label: "Gather", sceneIds: [3, 4, 5, 6, 7] },
  { id: "Critique & Revision", label: "Critique & Revision", sceneIds: [8, 9, 10] },
];

/* Base texts/owners. `status` here is the status at reveal; later scenes patch
   it. Q1–Q10 are the QFT output, exactly as the docx "Produced questions"
   lists them: each closed question (Q1–Q5) is paired with the open rewrite it
   became (Q6–Q10). Later numbers are added as the inquiry unfolds. */
export const NTK_QUESTIONS: NtkQuestion[] = [
  { id: "Q1", text: "Is the water clean?", owner: "Tom", status: "reframed", reframedAs: "Q6" },
  { id: "Q2", text: "Is there a lifeguard?", owner: "Tom", status: "reframed", reframedAs: "Q7" },
  { id: "Q3", text: "Safe from what?", owner: "Priya", status: "prioritised" },
  { id: "Q4", text: "Safe for who?", owner: "Priya", status: "reframed", reframedAs: "Q9" },
  { id: "Q5", text: "How old is the information on that sign?", owner: "Felix", status: "reframed", reframedAs: "Q10" },
  { id: "Q6", text: "What does “clean” mean, and who checked?", owner: "Tom", status: "prioritised", fromId: "Q1" },
  { id: "Q7", text: "What hours are lifeguards on duty, and on which days?", owner: "Tom", status: "raised", fromId: "Q2" },
  { id: "Q8", text: "Is bacteria the only risk to a swimmer here?", owner: "Priya", status: "raised", fromId: "Q3" },
  { id: "Q9", text: "Is it safe for a 12-year-old who is an okay swimmer?", owner: "Priya", status: "raised", fromId: "Q4" },
  { id: "Q10", text: "How old is the information a parent sees?", owner: "Felix", status: "prioritised", fromId: "Q5" },

  /* Raised while gathering. */
  { id: "Q11", text: "Why did the AI say 35 in one chat and 104 in another?", owner: "Tom", status: "raised" },
  /* Children of the prioritised three: they exist only because working on
     the parent opened something new — answering one question is how the next
     one is found. */
  { id: "Q12", text: "What is the rating missing?", owner: "Tom", status: "open", fromId: "Q6", parentId: "Q6" },
  { id: "Q13", text: "Are Saturdays actually crowded at the west end?", owner: "Felix", status: "raised", parentId: "Q10" },
  { id: "Q14", text: "Would the new sign change what parents decide?", owner: "", status: "open" },
];

const CAPTIONS = captionsJson as Record<string, CaptionCue[]>;
const cues = (id: SceneId) => CAPTIONS[String(id)] ?? [];
const transcriptOf = (id: SceneId) => cues(id).map((c) => c.text).join(" ");

function scene(
  id: SceneId,
  title: string,
  reveals: StoryScene["reveals"],
  imageAlt?: string,
  imageName = String(id).padStart(2, "0"),
): StoryScene {
  const nn = String(id).padStart(2, "0");
  return {
    id,
    title,
    image: assetUrl(`/story/scene-${imageName}.jpg`),
    ...(imageAlt ? { imageAlt: assetUrl(`/story/scene-${imageAlt}.jpg`) } : {}),
    audio: assetUrl(`/story/scene-${nn}.mp3`),
    transcript: transcriptOf(id),
    captions: cues(id),
    reveals,
  };
}

/* Reveal schedule, following the docx scene by scene:
   S1 nothing · S2 Q1–Q10 produced, Q6/Q3/Q10 prioritised · S3 owners ·
   S4 nothing new · S5 Q11 raised then answered, Q6 answered · S6 Q7, Q10
   answered · S7 nothing new · S8 Q8 answered, Q3 partly, Q9 reopened, Q12
   opened · S9 Q13 · S10 Q9 "not yet", Q14 open. */
export const STORY_SCENES: StoryScene[] = [
  scene(1, "A Question With a Catch", {}),
  scene(2, "Question Formulation", {
    Q1: {}, Q6: {},
    Q2: {}, Q7: {},
    Q3: {}, Q8: {},
    Q4: {}, Q9: {},
    Q5: {}, Q10: {},
  }),
  scene(3, "Splitting the Questions", {
    Q6: { owner: "Tom" },
    Q3: { owner: "Priya" },
    Q10: { owner: "Felix" },
  }),
  scene(4, "Eleven Seconds", {}),
  scene(5, "35 or 104?", {
    Q11: { status: "answered", outcome: "35 is the average target; 104 was one sample." },
    Q6: {
      status: "answered",
      outcome: "Running average of many tests. Latest 61, one spot.",
    },
  }),
  scene(
    6,
    "Empty Flagpole, Old Result",
    {
      Q7: { status: "answered", outcome: "Flags only where lifeguards work. Empty pole = nobody watching." },
      Q10: { status: "answered", outcome: "Monday sample; five days old by Saturday." },
    },
    "06b",
    "06a",
  ),
  scene(7, "Good in Green", {}),
  scene(8, "Safe From What?", {
    Q8: { status: "answered", outcome: "No. Drowning is risk two." },
    Q3: { status: "open", outcome: "Partly: bacteria and drowning — two risks." },
    Q9: { status: "open" },
    Q12: { status: "open" },
  }),
  scene(9, "Which Parts Did You Assume?", {
    Q13: { status: "raised" },
  }),
  scene(10, "Not Yet", {
    Q9: { status: "open", outcome: "“Not yet.” Ask again with the data." },
    Q14: { status: "open" },
  }),
];

/* The three questions the team voted to prioritise. Held as ids rather than
   read off `status` so the group survives those questions being answered —
   the choice is part of the record, not a transient state. */
export const PRIORITY_QUESTION_IDS = ["Q6", "Q3", "Q10"];

export const END_CARD = {
  heading: "That's where we stop — for now.",
  line: "The driving question on the wall hadn't changed. Everything around it had.",
};
