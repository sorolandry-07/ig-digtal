const API_URL = import.meta.env.VITE_API_URL ?? "http://127.0.0.1:8000/api";
const TOKEN_KEY = "ig_digital_token";

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

function setToken(token: string) {
  localStorage.setItem(TOKEN_KEY, token);
}

function clearToken() {
  localStorage.removeItem(TOKEN_KEY);
}

export interface ApiUser {
  id: number;
  nom: string;
  email: string;
  telephone?: string | null;
  role: string;
}

export interface ApiSession {
  id: string;
  device: string;
  lastUsedAt: string | null;
  createdAt: string;
  current: boolean;
}

export interface NotificationPreferences {
  nouvelleMission: boolean;
  rapportValider: boolean;
  passation: boolean;
  dialogue: boolean;
  rappelEcheance: boolean;
  recapHebdo: boolean;
}

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export async function apiRequest<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();
  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  if (!res.ok) {
    const body = await res.json().catch(() => null);
    const firstError = body?.errors ? (Object.values(body.errors)[0] as string[] | undefined)?.[0] : undefined;
    const message = body?.message || firstError || "Une erreur est survenue.";
    throw new ApiError(res.status, message);
  }

  if (res.status === 204) return undefined as T;
  return res.json() as Promise<T>;
}

const request = apiRequest;

export const apiClient = {
  async login(email: string, password: string): Promise<ApiUser> {
    const data = await request<{ token: string; user: ApiUser }>("/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
    setToken(data.token);
    return data.user;
  },

  async me(): Promise<ApiUser> {
    return request<ApiUser>("/me");
  },

  async updateProfile(updates: { nom?: string; telephone?: string | null }): Promise<ApiUser> {
    return request<ApiUser>("/me", { method: "PATCH", body: JSON.stringify(updates) });
  },

  async updatePassword(currentPassword: string, newPassword: string): Promise<void> {
    await request<{ message: string }>("/me/password", {
      method: "POST",
      body: JSON.stringify({ currentPassword, newPassword }),
    });
  },

  async logout(): Promise<void> {
    try {
      await request<void>("/logout", { method: "POST" });
    } finally {
      clearToken();
    }
  },

  async listSessions(): Promise<ApiSession[]> {
    const res = await request<{ data: ApiSession[] }>("/me/sessions");
    return res.data;
  },

  async revokeSession(id: string): Promise<void> {
    await request<{ message: string }>(`/me/sessions/${id}`, { method: "DELETE" });
  },

  async getNotificationPreferences(): Promise<NotificationPreferences> {
    const res = await request<{ data: NotificationPreferences }>("/me/notification-preferences");
    return res.data;
  },

  async updateNotificationPreferences(updates: Partial<NotificationPreferences>): Promise<NotificationPreferences> {
    const res = await request<{ data: NotificationPreferences }>("/me/notification-preferences", {
      method: "PUT",
      body: JSON.stringify(updates),
    });
    return res.data;
  },
};
