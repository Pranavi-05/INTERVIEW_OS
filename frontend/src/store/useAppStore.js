import { create } from "zustand";
import { api } from "../lib/api";

export const useAppStore = create((set, get) => ({
  dailyPlan: null,
  dashboard: null,
  problems: [],
  notifications: [],
  loading: false,
  activeDay: 1,
  async loadInitialData() {
    set({ loading: true });
    const [dashboard, dailyPlan, problems, notifications] =
      await Promise.all([
        api.get("/api/dashboard"),
        api.get("/api/daily-plan/today"),
        api.get("/api/problems"),
        api.get("/api/notifications")
      ]);

    set({
      dashboard,
      dailyPlan,
      problems: problems.problems,
      notifications: notifications.notifications,
      activeDay: dailyPlan.dayNumber,
      loading: false
    });
  },
  async loadDay(dayNumber) {
    const dailyPlan = await api.get(`/api/daily-plan/today?day=${dayNumber}`);
    set({ dailyPlan, activeDay: dayNumber });
  },
  async saveProblemProgress(problemId, payload) {
    await api.post(`/api/problems/${problemId}/progress`, payload);
    await Promise.all([get().loadInitialData()]);
  },
  async saveDayProgress(dayNumber, checklist, totalMinutes) {
    const response = await api.post(`/api/daily-plan/${dayNumber}/progress`, {
      checklist,
      totalMinutes
    });

    set((state) => ({
      dailyPlan: {
        ...state.dailyPlan,
        progress: response.progress
      }
    }));
    await get().loadInitialData();
  },
  async completeRevision(revisionId) {
    await api.post(`/api/daily-plan/revisions/${revisionId}/complete`, {});
    await get().loadInitialData();
  },
  async markNotificationsRead() {
    await api.post("/api/notifications/mark-read", {});
    set((state) => ({
      notifications: state.notifications.map((notification) => ({ ...notification, read: true }))
    }));
  }
}));
