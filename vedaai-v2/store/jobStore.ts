import { create } from "zustand";
import { JobStatus } from "@/lib/types";

export interface JobState {
  status:   JobStatus | null;
  message:  string;
  paperId:  string | null;
  error:    string | null;
  progress: number;
}

const DEFAULT: JobState = {
  status: null, message: "", paperId: null, error: null, progress: 0,
};

interface JobStore {
  jobs: Record<string, JobState>;
  setJob:   (id: string, patch: Partial<JobState>) => void;
  clearJob: (id: string) => void;
}

export const useJobStore = create<JobStore>((set) => ({
  jobs: {},

  setJob: (id, patch) =>
    set((s) => ({
      jobs: {
        ...s.jobs,
        [id]: { ...(s.jobs[id] ?? DEFAULT), ...patch },
      },
    })),

  clearJob: (id) =>
    set((s) => {
      const j = { ...s.jobs };
      delete j[id];
      return { jobs: j };
    }),
}));
