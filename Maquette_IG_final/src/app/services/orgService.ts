import { OrgDemand } from "../context/AppContext";

const delay = (ms: number = 300) => new Promise((resolve) => setTimeout(resolve, ms));

export const orgService = {
  getAll: async (demandsState: OrgDemand[]): Promise<OrgDemand[]> => {
    await delay();
    return [...demandsState];
  },
};
