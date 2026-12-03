import { useCallback, useMemo, useState } from "react";
import { BrowserRouter, Navigate, Route, Routes, useNavigate, useSearchParams } from "react-router-dom";
import Landing from "./sections/Landing";
import QFT from "./sections/QFT";
import Sift from "./sections/Sift";
import Story, { type StoryShell } from "./sections/Story";

const STORY_KEY = "pbl:story_progress";

/** /story — no sign-in: progress lives in localStorage, exit returns to "/". */
function StoryRoute() {
  const navigate = useNavigate();
  const [responses, setResponses] = useState<Record<string, Record<string, string>>>(() => {
    try {
      const raw = localStorage.getItem(STORY_KEY);
      return raw ? (JSON.parse(raw) as Record<string, Record<string, string>>) : {};
    } catch {
      return {};
    }
  });

  const saveFurthest = useCallback((value: string) => {
    setResponses((prev) => {
      const next = { ...prev, "0": { ...prev["0"], story_furthest: value } };
      try {
        localStorage.setItem(STORY_KEY, JSON.stringify(next));
      } catch {
        // Private mode or a full quota: the story still works in memory.
      }
      return next;
    });
  }, []);

  const exit = useCallback(() => navigate("/"), [navigate]);

  const shell = useMemo<StoryShell>(
    () => ({ ready: true, admitted: true, responses, saveFurthest, exit, exitLabel: "Home" }),
    [responses, saveFurthest, exit],
  );

  return <Story shell={shell} />;
}

/** /sift — forwards the ?mission= deep link to the simulator iframe. */
function SiftRoute() {
  const [params] = useSearchParams();
  return <Sift mission={params.get("mission") === "beach" ? "beach" : undefined} />;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/story" element={<StoryRoute />} />
        <Route path="/qft" element={<QFT />} />
        <Route path="/sift" element={<SiftRoute />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
