import { apiRequest } from "./apiClient";
import type { Inspector } from "../context/AppContext";

async function many<T>(path: string): Promise<T[]> {
  const res = await apiRequest<{ data: T[] }>(path);
  return res.data;
}

export const inspecteurApi = {
  listInspectors: () => many<Inspector>("/inspecteurs"),
};
