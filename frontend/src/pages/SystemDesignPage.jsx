import { useState } from "react";
import { CanvasBoard } from "../components/CanvasBoard";
import { useAppStore } from "../store/useAppStore";

export function SystemDesignPage() {
  const topics = useAppStore((state) => state.systemDesignTopics);
  const saveDesignAttempt = useAppStore((state) => state.saveDesignAttempt);
  const [selected, setSelected] = useState(topics[0]?.id || null);
  const [notes, setNotes] = useState("");
  const [tradeoffs, setTradeoffs] = useState("");
  const topic = topics.find((entry) => entry.id === selected) || topics[0];

  if (!topic) {
    return null;
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[0.4fr,0.6fr]">
      <aside className="rounded-[2rem] border border-white/10 bg-white/5 p-4 shadow-card">
        {topics.map((entry) => (
          <button
            key={entry.id}
            type="button"
            onClick={() => setSelected(entry.id)}
            className={`mb-2 w-full rounded-2xl px-4 py-3 text-left text-sm ${
              entry.id === topic.id ? "bg-brand/20 text-brand" : "bg-slate-950/40 text-slate-300"
            }`}
          >
            {entry.type} • {entry.topic}
          </button>
        ))}
      </aside>

      <section className="rounded-[2rem] border border-white/10 bg-white/5 p-6 shadow-card">
        <p className="text-sm uppercase tracking-[0.28em] text-brand">{topic.type}</p>
        <h1 className="mt-2 text-3xl font-semibold text-white">{topic.topic}</h1>
        <p className="mt-4 text-sm leading-7 text-slate-300">{topic.description}</p>

        <div className="mt-5 grid gap-3">
          {topic.prompts.map((prompt) => (
            <div key={prompt} className="rounded-2xl border border-white/10 bg-slate-950/40 px-4 py-3 text-sm text-slate-300">
              {prompt}
            </div>
          ))}
        </div>

        <div className="mt-6">
          <CanvasBoard />
        </div>

        <textarea
          rows="5"
          value={notes}
          onChange={(event) => setNotes(event.target.value)}
          className="mt-6 w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm"
          placeholder="Clarify requirements, entities, APIs, and data model."
        />
        <textarea
          rows="4"
          value={tradeoffs}
          onChange={(event) => setTradeoffs(event.target.value)}
          className="mt-4 w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm"
          placeholder="Discuss bottlenecks, CAP tradeoffs, scaling and consistency."
        />
        <button
          type="button"
          onClick={() => saveDesignAttempt(topic.id, { notes, tradeoffs })}
          className="mt-4 rounded-2xl bg-brand px-4 py-3 text-sm font-semibold text-slate-950"
        >
          Save design practice
        </button>
      </section>
    </div>
  );
}
