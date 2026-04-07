import { useState } from "react";
import { useAppStore } from "../store/useAppStore";

export function ProblemCard({ problem, revision = false }) {
  const saveProblemProgress = useAppStore((state) => state.saveProblemProgress);
  const completeRevision = useAppStore((state) => state.completeRevision);
  const [form, setForm] = useState({
    status: problem.status || "solved",
    timeTaken: problem.time_taken || problem.estimated_minutes || 30,
    attempts: 1,
    confidence: problem.confidence || "confident",
    notes: problem.notes || "",
    addMistake: false,
    mistakeType: "pattern_miss",
    wrongIntuition: "",
    correctPattern: ""
  });

  return (
    <div className="rounded-[1.8rem] border border-white/10 bg-[linear-gradient(180deg,rgba(15,23,42,0.86),rgba(8,15,28,0.82))] p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-base font-semibold text-white">{problem.title}</p>
            <span className="rounded-full border border-white/10 bg-white/5 px-2 py-1 text-[11px] uppercase tracking-[0.18em] text-slate-400">
              {problem.difficulty}
            </span>
          </div>
          <p className="mt-2 text-xs uppercase tracking-[0.22em] text-slate-400">
            {problem.topic} • {problem.pattern_tag || problem.patternTag}
          </p>
        </div>
        <a href={problem.link} target="_blank" rel="noreferrer" className="rounded-full border border-brand/20 bg-brand/10 px-3 py-2 text-sm text-brand">
          Open problem
        </a>
      </div>

      <textarea
        rows="4"
        value={form.notes}
        onChange={(event) => setForm((current) => ({ ...current, notes: event.target.value }))}
        className="mt-4 w-full rounded-[1.4rem] border border-white/10 bg-white/5 px-4 py-3 text-sm outline-none transition focus:border-brand/40 focus:bg-white/10"
        placeholder="Write code draft, approach, or post-solve notes here."
      />

      {revision ? (
        <button
          type="button"
          onClick={() =>
            problem.reason
              ? completeRevision(problem.id)
              : saveProblemProgress(problem.id, { ...form, status: "solved", confidence: "confident" })
          }
          className="mt-4 rounded-2xl border border-emerald-400/30 bg-emerald-400/10 px-4 py-2 text-sm text-emerald-200"
        >
          {problem.reason ? "Mark revision complete" : "Mark as revised"}
        </button>
      ) : (
        <div className="mt-4 space-y-4">
          <div className="grid gap-3 md:grid-cols-4">
            <select
              value={form.status}
              onChange={(event) => setForm((current) => ({ ...current, status: event.target.value }))}
              className="rounded-[1.2rem] border border-white/10 bg-white/5 px-4 py-3 text-sm"
            >
              <option value="solved">Solved</option>
              <option value="unsolved">Unsolved</option>
              <option value="in_progress">In progress</option>
            </select>
            <input
              type="number"
              value={form.timeTaken}
              onChange={(event) => setForm((current) => ({ ...current, timeTaken: event.target.value }))}
              className="rounded-[1.2rem] border border-white/10 bg-white/5 px-4 py-3 text-sm"
              placeholder="Minutes"
            />
            <input
              type="number"
              min="1"
              value={form.attempts}
              onChange={(event) => setForm((current) => ({ ...current, attempts: event.target.value }))}
              className="rounded-[1.2rem] border border-white/10 bg-white/5 px-4 py-3 text-sm"
              placeholder="Attempts"
            />
            <select
              value={form.confidence}
              onChange={(event) => setForm((current) => ({ ...current, confidence: event.target.value }))}
              className="rounded-[1.2rem] border border-white/10 bg-white/5 px-4 py-3 text-sm"
            >
              <option value="confident">Confident</option>
              <option value="not_confident">Not confident</option>
              <option value="unknown">Unknown</option>
            </select>
          </div>

          <label className="flex items-center gap-3 text-sm text-slate-300">
            <input
              type="checkbox"
              checked={form.addMistake}
              onChange={(event) => setForm((current) => ({ ...current, addMistake: event.target.checked }))}
            />
            Add to mistake log
          </label>

          {form.addMistake ? (
            <div className="grid gap-3 md:grid-cols-3">
              <input
                value={form.mistakeType}
                onChange={(event) => setForm((current) => ({ ...current, mistakeType: event.target.value }))}
                className="rounded-[1.2rem] border border-white/10 bg-white/5 px-4 py-3 text-sm"
                placeholder="Mistake type"
              />
              <input
                value={form.wrongIntuition}
                onChange={(event) => setForm((current) => ({ ...current, wrongIntuition: event.target.value }))}
                className="rounded-[1.2rem] border border-white/10 bg-white/5 px-4 py-3 text-sm"
                placeholder="Wrong intuition"
              />
              <input
                value={form.correctPattern}
                onChange={(event) => setForm((current) => ({ ...current, correctPattern: event.target.value }))}
                className="rounded-[1.2rem] border border-white/10 bg-white/5 px-4 py-3 text-sm"
                placeholder="Correct pattern"
              />
            </div>
          ) : null}

          <button
            type="button"
            onClick={() => saveProblemProgress(problem.id, form)}
            className="rounded-2xl bg-brand px-5 py-3 text-sm font-semibold text-slate-950 shadow-lg shadow-sky-500/20"
          >
            Save problem outcome
          </button>
        </div>
      )}
    </div>
  );
}
