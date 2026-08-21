import { apiRequest } from "./apiClient";

export interface AppUser {
  id: number;
  nom: string;
  email: string;
  telephone: string | null;
  role: string;
  actif: boolean;
}

async function one<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await apiRequest<{ data: T }>(path, options);
  return res.data;
}

async function many<T>(path: string): Promise<T[]> {
  const res = await apiRequest<{ data: T[] }>(path);
  return res.data;
}

export const userApi = {
  listUsers: () => many<AppUser>("/users"),
  createUser: (input: { nom: string; email: string; telephone?: string; role: string; password: string }) =>
    one<AppUser>("/users", { method: "POST", body: JSON.stringify(input) }),
  toggleActif: (id: number) => one<AppUser>(`/users/${id}/toggle-actif`, { method: "POST" }),
  updateUser: (id: number, updates: { nom?: string; telephone?: string | null; role?: string }) =>
    one<AppUser>(`/users/${id}`, { method: "PATCH", body: JSON.stringify(updates) }),
};
