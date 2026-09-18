import { useState } from "react";
import { api } from "../api";
import { useSession } from "../session";

/** Trainer dashboard (Task 12 builds the full version). Password gate first. */
export default function Admin() {
  const { config } = useSession();
  const [password, setPassword] = useState(sessionStorage.getItem("pbl:admin") ?? "");
  const [error, setError] = useState("");
  const [verified, setVerified] = useState(!!sessionStorage.getItem("pbl:admin"));
  const [seeded, setSeeded] = useState<number | null>(null);

  const verify = async () => {
    setError("");
    try {
      await api.admin.overview(password);
      sessionStorage.setItem("pbl:admin", password);
      setVerified(true);
    } catch {
      setError("Incorrect password");
    }
  };

  if (!verified) {
    return (
      <main className="grid min-h-screen place-items-center bg-cream px-6">
        <form
          className="w-full max-w-sm rounded-2xl border border-ink/10 bg-white p-8"
          onSubmit={(e) => {
            e.preventDefault();
            void verify();
          }}
        >
          <h1 className="text-2xl font-semibold text-plum">Trainer dashboard</h1>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Admin password"
            aria-label="Admin password"
            className="mt-4 w-full rounded-xl border-2 border-ink/15 px-4 py-2.5 focus:border-teal focus:outline-none"
          />
          {error && <p className="mt-2 text-sm font-medium text-maroon">{error}</p>}
          <button type="submit" className="mt-4 w-full rounded-xl bg-teal px-4 py-2.5 font-semibold text-white hover:bg-teal-deep">
            Sign in
          </button>
        </form>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-5xl px-6 py-10">
      <h1 className="text-3xl font-semibold text-plum">Trainer dashboard</h1>
      {config?.seed_enabled && (
        <button
          type="button"
          onClick={() =>
            void api.admin.seed(password).then((r) => setSeeded(r.inserted))
          }
          className="mt-4 rounded-xl bg-plum px-4 py-2 text-sm font-semibold text-white hover:bg-maroon"
        >
          Load demo data
        </button>
      )}
      {seeded !== null && (
        <p className="mt-2 text-sm text-moss" role="status">
          {seeded > 0 ? `Seeded ${seeded} demo trainees.` : "Demo data already present."}
        </p>
      )}
      <p className="mt-6 text-sm text-ink-soft">
        (Task 12 adds completion tracker, quiz aggregates, responses table + CSV.)
      </p>
    </main>
  );
}
