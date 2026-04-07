import { useState } from "react";
import { useAppStore } from "../store/useAppStore";

export function CoreSubjectsPage() {
  const topics = useAppStore((state) => state.coreSubjects);
  const saveCoreResponse = useAppStore((state) => state.saveCoreResponse);
  const [selected, setSelected] = useState(topics[0]?.id || null);
  const [answer, setAnswer] = useState("");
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
            {entry.subject} • {entry.topic}
          </button>
        ))}
      </aside>

      <section className="rounded-[2rem] border border-white/10 bg-white/5 p-6 shadow-card">
        <p className="text-sm uppercase tracking-[0.28em] text-brand">{topic.subject}</p>
        <h1 className="mt-2 text-3xl font-semibold text-white">{topic.topic}</h1>
        <p className="mt-4 text-sm leading-7 text-slate-300">{topic.content}</p>

        <div className="mt-6 grid gap-4 lg:grid-cols-2">
          <div className="rounded-3xl border border-white/10 bg-slate-950/40 p-5">
            <h2 className="text-lg font-semibold text-white">Interview prompts</h2>
            <div className="mt-3 space-y-3">
              {topic.key_questions.map((question) => (
                <div key={question} className="rounded-2xl border border-white/10 px-4 py-3 text-sm text-slate-300">
                  {question}
                </div>
              ))}
            </div>
          </div>
          <div className="rounded-3xl border border-white/10 bg-slate-950/40 p-5">
            <h2 className="text-lg font-semibold text-white">Resources</h2>
            <div className="mt-3 space-y-3">
              {topic.video_links.map((link) => (
                <a key={link} href={link} target="_blank" rel="noreferrer" className="block rounded-2xl border border-white/10 px-4 py-3 text-sm text-brand">
                  {link}
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-6 grid gap-4 lg:grid-cols-2">
          <div className="rounded-3xl border border-white/10 bg-slate-950/40 p-5">
            <h2 className="text-lg font-semibold text-white">Flashcards</h2>
            <div className="mt-3 space-y-3">
              {topic.flashcards.map((flashcard) => (
                <div key={flashcard.prompt} className="rounded-2xl border border-white/10 px-4 py-3">
                  <p className="text-sm text-slate-400">{flashcard.prompt}</p>
                  <p className="mt-2 text-sm text-white">{flashcard.answer}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="rounded-3xl border border-white/10 bg-slate-950/40 p-5">
            <h2 className="text-lg font-semibold text-white">MCQ</h2>
            {topic.mcqs.map((mcq) => (
              <div key={mcq.question} className="mt-3 rounded-2xl border border-white/10 px-4 py-3 text-sm text-slate-300">
                <p className="text-white">{mcq.question}</p>
                <p className="mt-2 text-slate-400">Answer: {mcq.answer}</p>
              </div>
            ))}
          </div>
        </div>

        <textarea
          rows="6"
          value={answer}
          onChange={(event) => setAnswer(event.target.value)}
          className="mt-6 w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm"
          placeholder="Write your subject answer. Voice input can be layered in later using Web Speech API."
        />
        <button
          type="button"
          onClick={() => saveCoreResponse(topic.id, { answer, confidence: 4 })}
          className="mt-4 rounded-2xl bg-brand px-4 py-3 text-sm font-semibold text-slate-950"
        >
          Save practice response
        </button>
      </section>
    </div>
  );
}
