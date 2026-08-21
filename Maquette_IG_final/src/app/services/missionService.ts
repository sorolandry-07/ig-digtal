import { Mission } from "../context/AppContext";

// Simulate a network delay
const delay = (ms: number = 300) => new Promise((resolve) => setTimeout(resolve, ms));

export const missionService = {
  getAll: async (missionsState: Mission[]): Promise<Mission[]> => {
    await delay();
    return [...missionsState];
  },
};
