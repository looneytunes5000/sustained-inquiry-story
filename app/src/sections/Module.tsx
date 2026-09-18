import { useState } from "react";
import SectionShell from "../components/SectionShell";
import TextField from "../components/TextField";
import { S6 } from "../content";
import { useSession } from "../session";

/** S6 — "Your Module" reflection (Task 10 refines). */
export default function Module() {
  const { responses, saveResponse, markCompleted } = useSession();
  const [values, setValues] = useState<Record<string, string>>(() =>
    Object.fromEntries(S6.fields.map((f) => [f.name, responses["6"]?.[f.name] ?? ""])),
  );

  const allRequired = S6.fields.filter((f) => f.required).every((f) => values[f.name]?.trim());

  return (
    <SectionShell
      id={6}
      canContinue={allRequired}
      onContinue={() => markCompleted(6)}
    >
      <p className="mb-8 text-[15px] leading-relaxed text-ink-soft">{S6.framing}</p>
      {S6.fields.map((f) => (
        <TextField
          key={f.name}
          label={f.label}
          value={values[f.name] ?? ""}
          onChange={(v) => setValues((vs) => ({ ...vs, [f.name]: v }))}
          onSave={(v) => saveResponse(6, f.name, v)}
          long={f.long}
          required={f.required}
          minChars={f.long ? 20 : 2}
        />
      ))}
    </SectionShell>
  );
}
