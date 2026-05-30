import { create } from "zustand";
import { persist } from "zustand/middleware";
import { Assignment, QuestionTypeConfig } from "@/lib/types";

export interface FormState {
  title:                  string;
  subject:                string;
  className:              string;
  schoolName:             string;
  dueDate:                string;
  questionTypes:          QuestionTypeConfig[];
  additionalInstructions: string;
  file:                   File | null;
}

const DEFAULT_FORM: FormState = {
  title: "",
  subject: "",
  className: "",
  schoolName: "",
  dueDate: "",
  questionTypes: [{ type: "Multiple Choice Questions", count: 5, marks: 1 }],
  additionalInstructions: "",
  file: null,
};

interface Store {
  // Form
  form: FormState;
  setField:       <K extends keyof FormState>(k: K, v: FormState[K]) => void;
  addQType:       () => void;
  removeQType:    (i: number) => void;
  updateQType:    (i: number, f: keyof QuestionTypeConfig, v: string | number) => void;
  resetForm:      () => void;
  // Assignments list
  assignments:    Assignment[];
  setAssignments: (a: Assignment[]) => void;
  upsertAssignment: (a: Assignment) => void;
  patchAssignment:  (id: string, patch: Partial<Assignment>) => void;
  removeAssignment: (id: string) => void;
}

export const useAssignmentStore = create<Store>()(
  persist(
    (set) => ({
      form: DEFAULT_FORM,

      setField: (k, v) =>
        set((s) => ({ form: { ...s.form, [k]: v } })),

      addQType: () =>
        set((s) => ({
          form: {
            ...s.form,
            questionTypes: [
              ...s.form.questionTypes,
              { type: "Short Questions", count: 3, marks: 2 },
            ],
          },
        })),

      removeQType: (i) =>
        set((s) => ({
          form: {
            ...s.form,
            questionTypes: s.form.questionTypes.filter((_, idx) => idx !== i),
          },
        })),

      updateQType: (i, f, v) =>
        set((s) => ({
          form: {
            ...s.form,
            questionTypes: s.form.questionTypes.map((qt, idx) =>
              idx === i ? { ...qt, [f]: v } : qt
            ),
          },
        })),

      resetForm: () => set({ form: DEFAULT_FORM }),

      assignments: [],
      setAssignments: (assignments) => set({ assignments }),

      upsertAssignment: (a) =>
        set((s) => {
          const exists = s.assignments.some((x) => x._id === a._id);
          return {
            assignments: exists
              ? s.assignments.map((x) => (x._id === a._id ? a : x))
              : [a, ...s.assignments],
          };
        }),

      patchAssignment: (id, patch) =>
        set((s) => ({
          assignments: s.assignments.map((a) =>
            a._id === id ? { ...a, ...patch } : a
          ),
        })),

      removeAssignment: (id) =>
        set((s) => ({
          assignments: s.assignments.filter((a) => a._id !== id),
        })),
    }),
    {
      name: "vedaai-v1",
      // Don't persist File objects
      partialize: (s) => ({ assignments: s.assignments }),
    }
  )
);
