/* Standalone entry for the published story (served at <base>story/).
 *
 * Renders the exact same Story screen as the training app. Only the two
 * app-only concerns are swapped out: nobody signs in, and progress lives in
 * localStorage instead of the PHP API. The manifest, reveal schedule, stages
 * and player are imported from the app source, so the two builds cannot drift.
 */
import { StrictMode, useCallback, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import "./styles.css";
import Story, { type StoryShell } from "../../app/src/sections/Story";

const KEY = "pbl:story_progress";

/** Standalone shell: no gate, browser-local progress, the landing as exit. */
function StandaloneStory() {
  const [responses, setResponses] = useState<Record<string, Record<string, string>>>(() => {
    try {
      const raw = localStorage.getItem(KEY);
      return raw ? (JSON.parse(raw) as Record<string, Record<string, string>>) : {};
    } catch {
      return {};
    }
  });

  const saveFurthest = useCallback((value: string) => {
    setResponses((prev) => {
      const next = { ...prev, "0": { ...prev["0"], story_furthest: value } };
      try {
        localStorage.setItem(KEY, JSON.stringify(next));
      } catch {
        // Private mode or a full quota: the session still works in memory.
      }
      return next;
    });
  }, []);

  const shell: StoryShell = useMemo(
    () => ({
      ready: true,
      admitted: true,
      responses,
      saveFurthest,
      // Progress is kept, so coming back offers "resume" or "restart".
      exit: () => window.location.assign(import.meta.env.BASE_URL),
      exitLabel: "Home",
    }),
    [responses, saveFurthest],
  );

  return <Story shell={shell} />;
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <StandaloneStory />
  </StrictMode>,
);
