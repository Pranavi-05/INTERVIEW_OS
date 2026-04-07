import { NavLink } from "react-router-dom";
import { useAuthStore } from "../store/useAuthStore";

const navItems = [
  ["/", "Dashboard", "Control"],
  ["/day", "Daily Plan", "Execute"],
  ["/library", "Problem Library", "Practice"]
];

export function Layout({ children }) {
  const { user, logout } = useAuthStore();

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(125,211,252,0.16),_transparent_28%),radial-gradient(circle_at_top_right,_rgba(253,230,138,0.10),_transparent_26%),linear-gradient(180deg,#020617_0%,#07111f_46%,#020617_100%)] text-slate-100">
      <div className="mx-auto flex min-h-screen max-w-[1500px] gap-6 px-4 py-4 lg:px-6 lg:py-6">
        <aside className="hidden w-80 flex-col rounded-[2rem] border border-white/10 bg-[linear-gradient(180deg,rgba(15,23,42,0.88),rgba(6,11,22,0.82))] p-6 shadow-card backdrop-blur lg:flex">
          <div>
            <div className="inline-flex items-center rounded-full border border-brand/20 bg-brand/10 px-3 py-1 text-xs uppercase tracking-[0.24em] text-brand">
              90-Day System
            </div>
            <p className="mt-4 font-display text-4xl text-white">InterviewOS</p>
            <p className="mt-3 text-sm leading-6 text-slate-400">
              Learn the topic, solve the same topic, review weak spots, and keep the streak alive.
            </p>
          </div>

          <div className="mt-8 rounded-[1.6rem] border border-white/10 bg-white/5 p-5">
            <p className="text-xs uppercase tracking-[0.24em] text-brand">Account</p>
            <p className="mt-3 text-lg font-semibold text-white">{user?.name}</p>
            <p className="text-sm text-slate-400">{user?.email}</p>
            <div className="mt-4 grid grid-cols-2 gap-3">
              <div className="rounded-2xl border border-white/10 bg-slate-950/50 px-3 py-3">
                <p className="text-[11px] uppercase tracking-[0.2em] text-slate-500">Mode</p>
                <p className="mt-1 text-sm text-slate-200">Focused</p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-slate-950/50 px-3 py-3">
                <p className="text-[11px] uppercase tracking-[0.2em] text-slate-500">Goal</p>
                <p className="mt-1 text-sm text-slate-200">Interview Ready</p>
              </div>
            </div>
          </div>

          <nav className="mt-8 space-y-2">
            {navItems.map(([to, label, sublabel]) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  `block rounded-[1.4rem] px-4 py-4 transition ${
                    isActive
                      ? "border border-brand/30 bg-brand/15 text-white"
                      : "border border-transparent text-slate-300 hover:border-white/10 hover:bg-white/5 hover:text-white"
                  }`
                }
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium">{label}</p>
                    <p className="mt-1 text-xs text-slate-400">{sublabel}</p>
                  </div>
                  <span className="text-xs text-slate-500">→</span>
                </div>
              </NavLink>
            ))}
          </nav>

          <button
            type="button"
            onClick={logout}
            className="mt-auto rounded-[1.4rem] border border-white/10 bg-white/5 px-4 py-3 text-left text-sm text-slate-300 transition hover:border-rose-300/40 hover:text-rose-200"
          >
            Log out
          </button>
        </aside>

        <main className="min-w-0 flex-1">
          <div className="mb-4 rounded-[1.8rem] border border-white/10 bg-[linear-gradient(180deg,rgba(255,255,255,0.08),rgba(255,255,255,0.03))] px-4 py-4 shadow-card backdrop-blur lg:hidden">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="font-display text-2xl text-white">InterviewOS</p>
                <p className="text-sm text-slate-400">{user?.name}</p>
              </div>
              <button
                type="button"
                onClick={logout}
                className="rounded-2xl border border-white/10 px-3 py-2 text-sm text-slate-300"
              >
                Log out
              </button>
            </div>
            <nav className="mt-4 grid grid-cols-2 gap-2">
              {navItems.map(([to, label]) => (
                <NavLink
                  key={to}
                  to={to}
                  className={({ isActive }) =>
                    `rounded-2xl px-3 py-3 text-center text-sm ${
                      isActive ? "bg-brand/20 text-brand" : "bg-slate-950/50 text-slate-300"
                    }`
                  }
                >
                  {label}
                </NavLink>
              ))}
            </nav>
          </div>
          {children}
        </main>
      </div>
    </div>
  );
}
