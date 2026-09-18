import { useState } from "react";
import { PlayCircle } from "lucide-react";
import SectionShell from "../components/SectionShell";
import TextField from "../components/TextField";
import { S1 } from "../content";
import { useSession } from "../session";

/** S1 — provocation video stub + required reflection (Task 7 refines). */
export default function Video() {
  const { responses, saveResponse, markCompleted } = useSession();
  const [value, setValue] = useState(responses["1"]?.[S1.reflectionField] ?? "");
  const filled = value.trim().length > 0;

  return (
    <SectionShell
      id={1}
      canContinue={filled}
      onContinue={() => {
        void saveResponse(1, S1.reflectionField, value);
        markCompleted(1);
      }}
    >
      <div className="diag-cut grid aspect-video place-items-center rounded-2xl bg-cream-deep">
        <div className="text-center">
          <PlayCircle size={56} className="mx-auto text-teal" aria-hidden={true} />
          <p className="mt-3 font-display text-lg text-ink">{S1.videoStubLabel}</p>
          <p className="mx-auto mt-1 max-w-sm text-xs text-ink-soft">{S1.videoStubHint}</p>
        </div>
      </div>
      <div className="mt-8">
        <TextField
          label={S1.reflectionPrompt}
          value={value}
          onChange={setValue}
          onSave={(v) => saveResponse(1, S1.reflectionField, v)}
          long={true}
          required={true}
          minChars={10}
        />
      </div>
    </SectionShell>
  );
}
