import { useEffect } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { AuthScreen } from "./components/AuthScreen";
import { Layout } from "./components/Layout";
import { DashboardPage } from "./pages/DashboardPage";
import { DailyPlanPage } from "./pages/DailyPlanPage";
import { LibraryPage } from "./pages/LibraryPage";
import { useAuthStore } from "./store/useAuthStore";
import { useAppStore } from "./store/useAppStore";
import { useBrowserNotifications } from "./hooks/useBrowserNotifications";

export default function App() {
  const { token, user, bootstrap, loading, initialized } = useAuthStore();
  const loadInitialData = useAppStore((state) => state.loadInitialData);
  const notifications = useAppStore((state) => state.notifications);

  useBrowserNotifications(notifications);

  useEffect(() => {
    bootstrap();
  }, [bootstrap]);

  useEffect(() => {
    if (token) {
      loadInitialData().catch(() => {});
    }
  }, [token, loadInitialData]);

  if (!initialized) {
    return <div className="flex min-h-screen items-center justify-center bg-slate-950 text-slate-200">Loading...</div>;
  }

  if (!token || !user) {
    return <AuthScreen />;
  }

  if (loading) {
    return <div className="flex min-h-screen items-center justify-center bg-slate-950 text-slate-200">Loading...</div>;
  }

  return (
    <Layout>
      <Routes>
        <Route path="/" element={<DashboardPage />} />
        <Route path="/day" element={<DailyPlanPage />} />
        <Route path="/library" element={<LibraryPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Layout>
  );
}
