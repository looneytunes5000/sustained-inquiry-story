import { useNavigate } from "react-router-dom";
import { LANDING } from "../content";
import { useSession } from "../session";

/** S0 — entry form + resume. Replaced by Task 6's full implementation. */
export default function Landing() {
  const { ready, user, enter } = useSession();
  const navigate = useNavigate();

  if (!ready) return <div className="grid min-h-screen place-items-center bg-cream" />;

  return (
    <main className="grid min-h-screen place-items-center bg-cream px-6">
      <div className="max-w-xl text-center">
        <h1 className="text-4xl font-semibold text-plum sm:text-5xl">{LANDING.title}</h1>
        {user ? (
          <button
            type="button"
            onClick={() => navigate("/section/1")}
            className="mt-8 rounded-xl bg-teal px-6 py-3 font-semibold text-white hover:bg-teal-deep"
          >
            Continue, {user.name.split(" ")[0]} →
          </button>
        ) : (
          <button
            type="button"
            onClick={() => void enter("Demo", "demo@example.com", "").then(() => navigate("/section/1"))}
            className="mt-8 rounded-xl bg-teal px-6 py-3 font-semibold text-white hover:bg-teal-deep"
          >
            Start (demo entry) →
          </button>
        )}
      </div>
    </main>
  );
}
