import { useState } from "react";
import SectionShell from "../components/SectionShell";
import { useSession } from "../session";

/** S4 — diagnostic quiz. Task 9 replaces this with the full verbatim content. */
export default function Quiz() {
  const { markCompleted } = useSession();
  const [answered, setAnswered] = useState(false);
  return (
    <SectionShell
      id={4}
      canContinue={answered}
      onContinue={() => markCompleted(4)}
    >
      <button type="button" onClick={() => setAnswered(true)} className="rounded-xl bg-white px-4 py-3 text-left ring-1 ring-ink/10 hover:ring-teal">
        Quiz placeholder — correct to continue
      </button>
    </SectionShell>
  );
}
