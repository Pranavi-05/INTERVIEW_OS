import { MetricCard } from "../components/MetricCard";
import { useAppStore } from "../store/useAppStore";

export function DashboardPage() {
  const dashboard = useAppStore((state) => state.dashboard);
  const notifications = useAppStore((state) => state.notifications);
  const markNotificationsRead = useAppStore((state) => state.markNotificationsRead);

  if (!dashboard) {
    return null;
  }

  return (
    <div className="space-y-6">
      <section className="rounded-[2rem] border border-white/10 bg-[linear-gradient(140deg,rgba(125,211,252,0.16),rgba(255,255,255,0.04),rgba(253,230,138,0.10))] p-6 shadow-card">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm uppercase tracking-[0.28em] text-brand">Mission Control</p>
            <h1 className="mt-3 max-w-2xl font-display text-4xl text-white">Stay on the plan. Fix weak spots fast. Keep the system moving.</h1>
          </div>
          <div className="rounded-[1.4rem] border border-white/10 bg-slate-950/40 px-4 py-4">
            <p className="text-xs uppercase tracking-[0.24em] text-slate-500">Today</p>
            <p className="mt-2 text-lg text-white">{dashboard.dueRevision.length} revision items due</p>
          </div>
        </div>
        <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-5">
          <MetricCard label="Solved" value={dashboard.metrics.solvedCount} hint="Total solved problems logged." />
          <MetricCard label="Accuracy" value={`${dashboard.metrics.accuracy}%`} hint="Based on attempted DSA items." />
          <MetricCard label="Streak" value={dashboard.streaks.currentStreak} hint="Consecutive completed days." />
          <MetricCard label="Longest Streak" value={dashboard.streaks.longestStreak} hint="Best execution run." />
          <MetricCard label="Time Spent" value={`${dashboard.metrics.totalMinutes}m`} hint="Cumulative DSA focus time." />
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-[1.2fr,0.8fr]">
        <div className="rounded-[2rem] border border-white/10 bg-[linear-gradient(180deg,rgba(255,255,255,0.08),rgba(255,255,255,0.03))] p-6 shadow-card">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-white">Weekly execution</h2>
            <span className="text-sm text-slate-400">Last 7 recorded days</span>
          </div>
          <div className="mt-6 space-y-4">
            {dashboard.weeklyProgress.map((day) => (
              <div key={day.day_number}>
                <div className="flex items-center justify-between text-sm text-slate-300">
                  <span className="font-medium">Day {day.day_number}</span>
                  <span>{day.total_minutes} min</span>
                </div>
                <div className="mt-2 h-3 rounded-full bg-white/5">
                  <div
                    className={`h-3 rounded-full ${day.completed ? "bg-[linear-gradient(90deg,#7dd3fc,#38bdf8)]" : "bg-amber-300/60"}`}
                    style={{ width: `${Math.min((day.total_minutes / 240) * 100, 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-6">
          <div className="rounded-[2rem] border border-white/10 bg-[linear-gradient(180deg,rgba(255,255,255,0.08),rgba(255,255,255,0.03))] p-6 shadow-card">
            <h2 className="text-xl font-semibold text-white">Weak areas</h2>
            <div className="mt-4 space-y-3">
              {dashboard.weakTopics.length ? (
                dashboard.weakTopics.map((topic) => (
                  <div key={topic.topic} className="flex items-center justify-between rounded-[1.3rem] border border-white/10 bg-slate-950/40 px-4 py-3">
                    <span>{topic.topic}</span>
                    <span className="text-sm text-rose-300">{topic.miss_count} mistakes</span>
                  </div>
                ))
              ) : (
                <p className="text-sm text-slate-400">No mistake data yet.</p>
              )}
            </div>
          </div>

          <div className="rounded-[2rem] border border-white/10 bg-[linear-gradient(180deg,rgba(255,255,255,0.08),rgba(255,255,255,0.03))] p-6 shadow-card">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold text-white">Alerts</h2>
              <button type="button" onClick={markNotificationsRead} className="text-sm text-brand">
                Mark all read
              </button>
            </div>
            <div className="mt-4 space-y-3">
              {notifications.slice(0, 5).map((notification) => (
                <div key={notification.id} className="rounded-[1.3rem] border border-white/10 bg-slate-950/50 p-4">
                  <p className="text-sm font-semibold text-white">{notification.title}</p>
                  <p className="mt-1 text-sm text-slate-400">{notification.message}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
