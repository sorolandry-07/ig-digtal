import { apiRequest } from "./apiClient";
import type { AppNotification } from "../context/AppContext";

async function one<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await apiRequest<{ data: T }>(path, options);
  return res.data;
}

async function many<T>(path: string): Promise<T[]> {
  const res = await apiRequest<{ data: T[] }>(path);
  return res.data;
}

export const notificationApi = {
  listNotifications: () => many<AppNotification>("/notifications"),
  createNotification: (input: { role: string; message: string; demandRef?: string; passationRef?: string; missionRef?: string }) =>
    one<AppNotification>("/notifications", { method: "POST", body: JSON.stringify(input) }),
  markRead: (id: string) => one<AppNotification>(`/notifications/${id}/lue`, { method: "POST" }),
  markAllRead: (role: string) => apiRequest<{ message: string }>("/notifications/lues", { method: "POST", body: JSON.stringify({ role }) }),
};
