import { useState } from "react";
import SectionShell from "../components/SectionShell";
import { CYCLE_NODES, CYCLE_EXAMPLES, DISCIPLINES, type CycleNodeId, type Discipline } from "../content";
import { useSession } from "../session";

/** S2 — inquiry cycle. Task 8 replaces this with the SVG showpiece; the
    gating/visited logic here is already the real contract. */
export default function Cycle() {
  const { markCompleted } = useSession();
  const [visited, setVisited] = useState<Set<CycleNodeId>>(new Set());
  const [active, setActive] = useState<CycleNodeId | null>(null);
  const [discipline, setDiscipline] = useState<Discipline>("engineering");

  const toggle = (id: CycleNodeId) => {
    setActive(id);
    setVisited((v) => new Set(v).add(id));
  };
  const allVisited = visited.size === CYCLE_NODES.length;
  const node = CYCLE_NODES.find((n) => n.id === active) ?? null;

  return (
    <SectionShell
      id={2}
      canContinue={allVisited}
      continueLabel={allVisited ? "Continue" : `Visit all 5 nodes (${visited.size}/5)`}
      onContinue={() => markCompleted(2)}
    >
      <div className="flex flex-col gap-4">
        {CYCLE_NODES.map((n) => (
          <button
            key={n.id}
            type="button"
            onClick={() => toggle(n.id)}
            aria-expanded={active === n.id}
            className={`rounded-xl border-2 px-4 py-3 text-left font-medium transition-colors ${
              active === n.id ? "border-teal bg-teal/10 text-teal-deep" : "border-ink/15 bg-white hover:border-teal/50"
            }`}
          >
            {n.n}. {n.title}
          </button>
        ))}
      </div>
      {node && (
        <div role="region" aria-label={node.title} className="mt-6 rounded-2xl border border-ink/10 bg-white p-6">
          <p className="text-lg text-ink">{node.definition}</p>
          <div className="mt-4 flex flex-wrap gap-2" role="tablist" aria-label="Discipline examples">
            {DISCIPLINES.map((d) => (
              <button
                key={d.id}
                type="button"
                role="tab"
                aria-selected={discipline === d.id}
                onClick={() => setDiscipline(d.id)}
                className={`rounded-full px-3 py-1 text-xs font-semibold ${
                  discipline === d.id ? "bg-plum text-white" : "bg-cream-deep text-ink-soft hover:bg-ink/10"
                }`}
              >
                {d.label}
              </button>
            ))}
          </div>
          <p className="mt-3 text-sm text-ink-soft">{CYCLE_EXAMPLES[node.id][discipline]}</p>
        </div>
      )}
    </SectionShell>
  );
}
