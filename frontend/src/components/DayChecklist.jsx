import { useEffect, useMemo, useState } from "react";
import { useAppStore } from "../store/useAppStore";

export function DayChecklist({ dailyPlan }) {
  const progress = dailyPlan.progress?.checklist || {
    learnDone: false,
    dsaCompleted: 0,
    revisionCompleted: 0,
    coreDone: false,
    designDone: false,
    mockDone: false
  };
  const [checklist, setChecklist] = useState(progress);
  const [minutes, setMinutes] = useState(dailyPlan.progress?.total_minutes || dailyPlan.plan.estimated_time);
  const saveDayProgress = useAppStore((state) => state.saveDayProgress);

  useEffect(() => {
    setChecklist(progress);
    setMinutes(dailyPlan.progress?.total_minutes || dailyPlan.plan.estimated_time);
  }, [dailyPlan.dayNumber, dailyPlan.progress?.completed_at, dailyPlan.progress?.total_minutes, dailyPlan.plan.estimated_time]);

  const score = useMemo(() => {
    const completedItems = [
      checklist.learnDone ? 1 : 0,
      Math.min(Number(checklist.dsaCompleted || 0), 2),
      Math.min(Number(checklist.revisionCompleted || 0), 1),
      checklist.coreDone ? 1 : 0,
      checklist.designDone ? 1 : 0,
      checklist.mockDone ? 1 : 0
    ].reduce((sum, item) => sum + item, 0);

    return Math.round((completedItems / 7) * 100);
  }, [checklist]);

  return (
    <div className="rounded-[2rem] border border-white/10 bg-[linear-gradient(180deg,rgba(125,211,252,0.10),rgba(255,255,255,0.03))] p-6 shadow-card">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.28em] text-brand">Daily Checklist</p>
          <h2 className="mt-2 text-2xl font-semibold text-white">Discipline score: {score}%</h2>
          <p className="mt-2 text-sm text-slate-400">Finish the lesson, solve the topic, then lock the day.</p>
        </div>
        <button
          type="button"
          onClick={() => saveDayProgress(dailyPlan.dayNumber, checklist, Number(minutes))}
          className="rounded-2xl bg-brand px-5 py-3 text-sm font-semibold text-slate-950 shadow-lg shadow-sky-500/20"
        >
          Save day
        </button>
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-3">
        <div className="rounded-[1.6rem] border border-white/10 bg-slate-950/45 p-4">
          <p className="text-xs uppercase tracking-[0.24em] text-slate-500">Completion</p>
          <div className="mt-4 h-3 overflow-hidden rounded-full bg-white/5">
            <div className="h-full rounded-full bg-[linear-gradient(90deg,#7dd3fc,#fde68a)]" style={{ width: `${score}%` }} />
          </div>
          <p className="mt-3 text-sm text-slate-400">{score < 70 ? "Still building momentum." : "Solid day shape."}</p>
        </div>
        <label className="rounded-[1.6rem] border border-white/10 bg-slate-950/50 p-4">
          <span className="text-sm text-slate-300">DSA solved today</span>
          <input
            type="number"
            min="0"
            max="4"
            value={checklist.dsaCompleted}
            onChange={(event) => setChecklist((current) => ({ ...current, dsaCompleted: event.target.value }))}
            className="mt-3 w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3"
          />
        </label>
        <label className="rounded-[1.6rem] border border-white/10 bg-slate-950/50 p-4">
          <span className="text-sm text-slate-300">Revisions completed</span>
          <input
            type="number"
            min="0"
            max="4"
            value={checklist.revisionCompleted}
            onChange={(event) => setChecklist((current) => ({ ...current, revisionCompleted: event.target.value }))}
            className="mt-3 w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3"
          />
        </label>
      </div>

      <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-5">
        {[
          ["learnDone", "Learning video done"],
          ["coreDone", "Core subject done"],
          ["designDone", "System design done"],
          ["mockDone", "Mock task done"]
        ].map(([key, label]) => (
          <label key={key} className="flex items-center gap-3 rounded-[1.3rem] border border-white/10 bg-slate-950/50 px-4 py-3">
            <input
              type="checkbox"
              checked={Boolean(checklist[key])}
              onChange={(event) => setChecklist((current) => ({ ...current, [key]: event.target.checked }))}
            />
            <span className="text-sm text-slate-300">{label}</span>
          </label>
        ))}
        <label className="rounded-[1.3rem] border border-white/10 bg-slate-950/50 px-4 py-3">
          <span className="text-sm text-slate-300">Minutes spent</span>
          <input
            type="number"
            min="0"
            value={minutes}
            onChange={(event) => setMinutes(event.target.value)}
            className="mt-2 w-full bg-transparent outline-none"
          />
        </label>
      </div>
    </div>
  );
}
