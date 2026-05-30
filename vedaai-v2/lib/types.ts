import { z } from "zod";

// ── Enums ─────────────────────────────────────────────────────────────────────

export const DIFFICULTY = ["Easy", "Moderate", "Hard"] as const;
export type Difficulty = typeof DIFFICULTY[number];

export const JOB_STATUS = ["queued", "processing", "complete", "error"] as const;
export type JobStatus = typeof JOB_STATUS[number];

export const QUESTION_TYPES = [
  "Multiple Choice Questions",
  "Short Questions",
  "Long Questions",
  "Diagram/Graph-Based Questions",
  "Numerical Problems",
  "True/False",
  "Fill in the Blanks",
] as const;

// ── Zod schemas ───────────────────────────────────────────────────────────────

export const QuestionTypeConfigSchema = z.object({
  type: z.string().min(1),
  count: z.number().int().min(1).max(50),
  marks: z.number().int().min(1).max(20),
});
export type QuestionTypeConfig = z.infer<typeof QuestionTypeConfigSchema>;

export const CreateAssignmentSchema = z.object({
  title: z.string().min(1, "Title is required"),
  subject: z.string().min(1, "Subject is required"),
  className: z.string().min(1, "Class is required"),
  schoolName: z.string().optional().default("School"),
  dueDate: z.string().min(1, "Due date is required"),
  questionTypes: z.array(QuestionTypeConfigSchema).min(1, "Add at least one question type"),
  additionalInstructions: z.string().optional().default(""),
});
export type CreateAssignment = z.infer<typeof CreateAssignmentSchema>;

export const QuestionSchema = z.object({
  number: z.number().int().min(1),
  text: z.string().min(1),
  difficulty: z.enum(DIFFICULTY),
  marks: z.number().int().min(1),
  answer: z.string().optional(),
  options: z.array(z.string()).optional(),
});
export type Question = z.infer<typeof QuestionSchema>;

export const SectionSchema = z.object({
  title: z.string().min(1),
  instruction: z.string().optional(),
  questionType: z.string().min(1),
  totalMarks: z.number().int().min(1),
  questions: z.array(QuestionSchema).min(1),
});
export type Section = z.infer<typeof SectionSchema>;

export const GeneratedPaperSchema = z.object({
  schoolName: z.string(),
  subject: z.string(),
  className: z.string(),
  timeAllowed: z.string(),
  maxMarks: z.number().int().min(1),
  totalQuestions: z.number().int().min(1),
  sections: z.array(SectionSchema).min(1),
});
export type GeneratedPaperData = z.infer<typeof GeneratedPaperSchema>;

// ── SSE event payloads ────────────────────────────────────────────────────────

export interface SSEEvent {
  status: JobStatus;
  message: string;
  paperId?: string;
  error?: string;
  progress?: number; // 0-100
}

// ── API response wrappers ─────────────────────────────────────────────────────

export interface ApiOk<T> { success: true; data: T }
export interface ApiErr  { success: false; error: string }
export type ApiRes<T> = ApiOk<T> | ApiErr;

// ── Client-side assignment type (from DB) ─────────────────────────────────────

export interface Assignment {
  _id: string;
  title: string;
  subject: string;
  className: string;
  schoolName: string;
  dueDate: string;
  questionTypes: QuestionTypeConfig[];
  status: JobStatus;
  paperId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Paper {
  _id: string;
  assignmentId: string;
  schoolName: string;
  subject: string;
  className: string;
  timeAllowed: string;
  maxMarks: number;
  totalQuestions: number;
  sections: Section[];
  generatedAt: string;
}
