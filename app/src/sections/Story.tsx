import { ArrowLeft } from "lucide-react";
import { Navigate, useNavigate } from "react-router-dom";
import { useSession } from "../session";

/**
 * /story — full-screen visual story. Deliberately outside AppShell: no app nav
 * during playback. Requires an entered session so furthest-scene persists
 * server-side; deep links without one bounce to the landing page.
 */
export default function Story() {
  const { ready, user } = useSession();
  const navigate = useNavigate();

  if (!ready) {
    return (
      <main className="grid min-h-screen place-items-center bg-cream">
        <span
          role="status"
          aria-label="Loading"
          className="size-10 animate-spin rounded-full border-[3px] border-teal border-t-transparent"
        />
      </main>
    );
  }
  if (!user) return <Navigate to="/" replace state={{ from: "/story" }} />;

  return (
    <main className="min-h-screen bg-cream px-4 py-6">
      <header className="mx-auto flex max-w-4xl items-center justify-between">
        <button
          type="button"
          onClick={() => navigate("/")}
          className="inline-flex items-center gap-2 text-sm font-medium text-ink-soft hover:text-plum"
        >
          <ArrowLeft size={16} aria-hidden="true" /> Back
        </button>
        <h1 className="font-display text-lg text-plum">Sustained Inquiry · The Story</h1>
      </header>
      <p className="mx-auto mt-16 max-w-md text-center text-ink-soft">
        Scene playback arrives in the next task.
      </p>
    </main>
  );
}
