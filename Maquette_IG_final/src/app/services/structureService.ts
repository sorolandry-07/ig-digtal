import { Structure } from "../context/AppContext";

const delay = (ms: number = 300) => new Promise((resolve) => setTimeout(resolve, ms));

export const structureService = {
  getAll: async (structuresState: Structure[]): Promise<Structure[]> => {
    await delay();
    return [...structuresState];
  },
};
