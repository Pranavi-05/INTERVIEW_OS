import { create } from "zustand";
import { api } from "../lib/api";

export const useAuthStore = create((set) => ({
  token: localStorage.getItem("interview-os-token"),
  user: null,
  loading: false,
  initialized: false,
  error: "",
  async bootstrap() {
    const token = localStorage.getItem("interview-os-token");
    if (!token) {
      set({ initialized: true });
      return;
    }

    set({ loading: true, error: "" });
    try {
      const data = await api.get("/api/auth/me");
      set({ user: data.user, token, loading: false, initialized: true });
    } catch (error) {
      localStorage.removeItem("interview-os-token");
      set({ user: null, token: null, loading: false, error: error.message, initialized: true });
    }
  },
  async login(credentials) {
    set({ loading: true, error: "" });
    try {
      const data = await api.post("/api/auth/login", credentials);
      localStorage.setItem("interview-os-token", data.token);
      set({ token: data.token, user: data.user, loading: false, initialized: true });
    } catch (error) {
      set({ loading: false, error: error.message });
      throw error;
    }
  },
  async register(payload) {
    set({ loading: true, error: "" });
    try {
      const data = await api.post("/api/auth/register", payload);
      localStorage.setItem("interview-os-token", data.token);
      set({ token: data.token, user: data.user, loading: false, initialized: true });
    } catch (error) {
      set({ loading: false, error: error.message });
      throw error;
    }
  },
  logout() {
    localStorage.removeItem("interview-os-token");
    set({ token: null, user: null, error: "", initialized: true });
  }
}));
