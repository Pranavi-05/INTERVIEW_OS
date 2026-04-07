import { useMemo, useState } from "react";
import { ProblemCard } from "../components/ProblemCard";
import { useAppStore } from "../store/useAppStore";

export function LibraryPage() {
  const problems = useAppStore((state) => state.problems);
  const [topic, setTopic] = useState("All");
  const [difficulty, setDifficulty] = useState("All");
  const topics = useMemo(() => ["All", ...new Set(problems.map((problem) => problem.topic))], [problems]);

  const filtered = problems.filter((problem) => {
    const topicMatch = topic === "All" || problem.topic === topic;
    const difficultyMatch = difficulty === "All" || problem.difficulty === difficulty;
    return topicMatch && difficultyMatch;
  });

  return (
    <div className="space-y-6">
      <section className="rounded-[2rem] border border-white/10 bg-white/5 p-6 shadow-card">
        <h1 className="text-3xl font-semibold text-white">Problem library</h1>
        <p className="mt-2 text-sm text-slate-400">Pattern-tagged DSA bank with progress capture and revision triggers.</p>
        <div className="mt-5 flex flex-wrap gap-3">
          <select value={topic} onChange={(event) => setTopic(event.target.value)} className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm">
            {topics.map((entry) => (
              <option key={entry}>{entry}</option>
            ))}
          </select>
          <select value={difficulty} onChange={(event) => setDifficulty(event.target.value)} className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm">
            {["All", "Easy", "Medium", "Hard"].map((entry) => (
              <option key={entry}>{entry}</option>
            ))}
          </select>
        </div>
      </section>

      <div className="grid gap-4">
        {filtered.map((problem) => (
          <ProblemCard key={problem.id} problem={problem} />
        ))}
      </div>
    </div>
  );
}
