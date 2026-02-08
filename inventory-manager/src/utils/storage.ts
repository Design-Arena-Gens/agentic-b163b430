import { DashboardState } from "@/types";

const STORAGE_KEY = "inventory-dashboard-state";

export function persistState(state: DashboardState) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (error) {
    console.error("Failed to persist state", error);
  }
}

export function loadState(): DashboardState | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as DashboardState) : null;
  } catch (error) {
    console.error("Failed to load state", error);
    return null;
  }
}

export function clearState() {
  if (typeof window === "undefined") return;
  localStorage.removeItem(STORAGE_KEY);
}
