import { useState } from "react";
import { useAuthStore } from "../store/useAuthStore";

export function AuthScreen() {
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({
    name: "",
    email: "demo@interviewos.dev",
    password: "demo1234"
  });
  const { login, register, loading, error } = useAuthStore();

  async function handleSubmit(event) {
    event.preventDefault();
    if (mode === "login") {
      await login({ email: form.email, password: form.password });
      return;
    }

    await register(form);
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[linear-gradient(140deg,#020617_10%,#0f172a_55%,#082f49_100%)] px-4 py-8 text-slate-100">
      <div className="grid w-full max-w-5xl gap-8 lg:grid-cols-[1.2fr,0.8fr]">
        <section className="rounded-[2rem] border border-white/10 bg-white/5 p-8 shadow-card backdrop-blur">
          <p className="text-sm uppercase tracking-[0.28em] text-brand">90-Day Operating System</p>
          <h1 className="mt-5 max-w-2xl font-display text-5xl leading-tight text-white">
            A daily execution stack to get interview-ready without wasting cognitive bandwidth.
          </h1>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {[
              ["Structured Roadmap", "90 days pre-planned across DSA, core subjects, and design."],
              ["Weak-Area Engine", "Mistake logging and spaced revision at 1, 3, and 7-day intervals."],
              ["Discipline Score", "Daily completion, streaks, time-blocking, and mock tracking."]
            ].map(([title, copy]) => (
              <div key={title} className="rounded-3xl border border-white/10 bg-slate-950/60 p-5">
                <p className="text-sm font-semibold text-white">{title}</p>
                <p className="mt-2 text-sm leading-6 text-slate-400">{copy}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-[2rem] border border-white/10 bg-slate-950/80 p-8 shadow-card">
          <div className="flex rounded-full border border-white/10 p-1 text-sm">
            {["login", "register"].map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setMode(item)}
                className={`flex-1 rounded-full px-4 py-2 capitalize ${
                  mode === item ? "bg-brand/20 text-brand" : "text-slate-400"
                }`}
              >
                {item}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {mode === "register" ? (
              <label className="block">
                <span className="mb-2 block text-sm text-slate-300">Name</span>
                <input
                  value={form.name}
                  onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
                  className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 outline-none transition focus:border-brand/50"
                  placeholder="Your name"
                />
              </label>
            ) : null}

            <label className="block">
              <span className="mb-2 block text-sm text-slate-300">Email</span>
              <input
                type="email"
                value={form.email}
                onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))}
                className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 outline-none transition focus:border-brand/50"
              />
            </label>

            <label className="block">
              <span className="mb-2 block text-sm text-slate-300">Password</span>
              <input
                type="password"
                value={form.password}
                onChange={(event) => setForm((current) => ({ ...current, password: event.target.value }))}
                className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 outline-none transition focus:border-brand/50"
              />
            </label>

            {error ? <p className="text-sm text-rose-300">{error}</p> : null}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-2xl bg-brand px-4 py-3 font-semibold text-slate-950 transition hover:bg-sky-200 disabled:opacity-70"
            >
              {loading ? "Working..." : mode === "login" ? "Enter InterviewOS" : "Create account"}
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}
