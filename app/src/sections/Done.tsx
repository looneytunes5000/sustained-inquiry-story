import { Link } from "react-router-dom";
import { REQUIRED_SECTIONS } from "../content";
import { useSession } from "../session";
import CheckBadge from "../components/CheckBadge";

/** S7 — completion recap + print summary (Task 11 refines). */
export default function Done() {
  const { user, completedCount, isComplete } = useSession();

  if (!user) return <Link to="/" className="p-8">Start here</Link>;
  const missing = REQUIRED_SECTIONS.filter((id) => !isComplete(id));

  return (
    <main className="mx-auto max-w-2xl px-6 py-16">
      <div className="print-summary rounded-2xl border border-ink/10 bg-white p-8">
        <div className="flex items-center gap-3">
          <CheckBadge done={true} size={40} />
          <h1 className="text-3xl font-semibold text-plum">You're ready for the session!</h1>
        </div>
        {missing.length > 0 ? (
          <p className="mt-4 text-ink-soft">
            Finish{" "}
            {missing.map((id, i) => (
              <span key={id}>
                {i > 0 && ", "}
                <Link className="font-semibold text-teal-deep underline" to={`/section/${id}`}>
                  Section {id}
                </Link>
              </span>
            ))}{" "}
            first — then this page becomes your session summary.
          </p>
        ) : (
          <p className="mt-4 text-ink-soft">
            Here's a summary of what you explored — {completedCount}/4 sections complete.
            (Task 11 adds the full recap + print button.)
          </p>
        )}
        <p className="mt-6 border-t border-ink/10 pt-4 text-xs text-ink-soft">
          {user.name} · {user.email}
        </p>
      </div>
    </main>
  );
}
