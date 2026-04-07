import { useState } from "react";
import { DayChecklist } from "../components/DayChecklist";
import { ProblemCard } from "../components/ProblemCard";
import { useAppStore } from "../store/useAppStore";

export function DailyPlanPage() {
  const dailyPlan = useAppStore((state) => state.dailyPlan);
  const activeDay = useAppStore((state) => state.activeDay);
  const loadDay = useAppStore((state) => state.loadDay);
  const [reflection, setReflection] = useState("");

  if (!dailyPlan) {
    return null;
  }

  const revisions = dailyPlan.plan.revision_problems || [];

  return (
    <div className="space-y-6">
      <section className="rounded-[2rem] border border-white/10 bg-[linear-gradient(135deg,rgba(125,211,252,0.14),rgba(255,255,255,0.04),rgba(253,230,138,0.08))] p-6 shadow-card">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm uppercase tracking-[0.28em] text-brand">Today&apos;s Execution Stack</p>
            <h1 className="mt-2 font-display text-4xl text-white">Day {dailyPlan.dayNumber} plan</h1>
            <p className="mt-2 text-sm text-slate-400">
              Estimated focus block: {dailyPlan.plan.estimated_time} minutes
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => loadDay(Math.max(1, activeDay - 1))}
              className="rounded-2xl border border-white/10 bg-slate-950/35 px-4 py-3 text-sm text-slate-300"
            >
              Previous
            </button>
            <button
              type="button"
              onClick={() => loadDay(Math.min(90, activeDay + 1))}
              className="rounded-2xl border border-white/10 bg-slate-950/35 px-4 py-3 text-sm text-slate-300"
            >
              Next
            </button>
          </div>
        </div>
      </section>

      <DayChecklist key={dailyPlan.dayNumber} dailyPlan={dailyPlan} />

      <section className="rounded-[2rem] border border-white/10 bg-[linear-gradient(180deg,rgba(255,255,255,0.08),rgba(255,255,255,0.03))] p-6 shadow-card">
        <p className="text-sm uppercase tracking-[0.28em] text-brand">Learn First</p>
        <div className="mt-4 grid gap-5 lg:grid-cols-[1.2fr,0.8fr]">
          <div className="max-w-3xl rounded-[1.6rem] border border-white/10 bg-slate-950/35 p-5">
            <h2 className="text-2xl font-semibold text-white">{dailyPlan.plan.learning_resource?.title}</h2>
            <p className="mt-3 text-sm leading-7 text-slate-300">
              {dailyPlan.plan.learning_resource?.objective}
            </p>
            <p className="mt-3 text-sm text-slate-400">
              Playlist target: {dailyPlan.plan.learning_resource?.videoHint}
            </p>
            <p className="mt-3 text-sm text-slate-400">
              Practice order today: {(dailyPlan.plan.learning_resource?.practiceOrder || []).join(" -> ")}
            </p>
          </div>
          <div className="grid gap-3">
            <a
              href={dailyPlan.plan.learning_resource?.watchUrl}
              target="_blank"
              rel="noreferrer"
              className="rounded-[1.5rem] bg-brand px-4 py-4 text-center text-sm font-semibold text-slate-950 shadow-lg shadow-sky-500/20"
            >
              Open playlist
            </a>
            <a
              href={dailyPlan.plan.learning_resource?.backupUrl}
              target="_blank"
              rel="noreferrer"
              className="rounded-[1.5rem] border border-white/10 bg-slate-950/40 px-4 py-4 text-center text-sm text-slate-300"
            >
              Open DSA course page
            </a>
            <div className="rounded-[1.5rem] border border-white/10 bg-slate-950/40 px-4 py-4">
              <p className="text-[11px] uppercase tracking-[0.24em] text-slate-500">Workflow</p>
              <p className="mt-2 text-sm text-slate-300">Watch → Solve same topic → Revise → Save day</p>
            </div>
          </div>
        </div>
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.15fr,0.85fr]">
        <div className="space-y-6">
          <div className="rounded-[2rem] border border-white/10 bg-[linear-gradient(180deg,rgba(255,255,255,0.08),rgba(255,255,255,0.03))] p-6 shadow-card">
            <h2 className="text-xl font-semibold text-white">DSA block</h2>
            <p className="mt-1 text-sm text-slate-400">
              Today&apos;s practice topic is exactly the same as the lesson topic: {dailyPlan.plan.dsa_topics.join(", ")}
            </p>
            <div className="mt-5 space-y-4">
              {dailyPlan.plan.dsa_problems.map((problem) => (
                <ProblemCard key={problem.id} problem={problem} />
              ))}
            </div>
          </div>

          <div className="rounded-[2rem] border border-white/10 bg-[linear-gradient(180deg,rgba(255,255,255,0.08),rgba(255,255,255,0.03))] p-6 shadow-card">
            <h2 className="text-xl font-semibold text-white">Revision engine</h2>
            <p className="mt-1 text-sm text-slate-400">Due items are automatically promoted based on weak performance.</p>
            <div className="mt-5 space-y-4">
              {revisions.map((problem) => (
                <ProblemCard key={problem.id} problem={problem} revision />
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="rounded-[2rem] border border-white/10 bg-[linear-gradient(180deg,rgba(255,255,255,0.08),rgba(255,255,255,0.03))] p-6 shadow-card">
            <h2 className="text-xl font-semibold text-white">DSA reflection</h2>
            <p className="mt-3 text-sm leading-6 text-slate-300">
              Capture what clicked, what broke, and what you want to revisit tomorrow. Keep this short and useful.
            </p>
            <textarea
              rows="7"
              value={reflection}
              onChange={(event) => setReflection(event.target.value)}
              className="mt-3 w-full rounded-[1.4rem] border border-white/10 bg-white/5 px-4 py-3 text-sm"
              placeholder="Example: Binary search boundary cases were shaky. I should revisit first/last occurrence tomorrow."
            />
            <div className="mt-4 rounded-[1.4rem] border border-white/10 bg-slate-950/35 px-4 py-4">
              <p className="text-[11px] uppercase tracking-[0.24em] text-slate-500">Focus</p>
              <p className="mt-2 text-sm text-slate-300">
                For now this page is intentionally DSA-only: learn, solve, revise, reflect.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
