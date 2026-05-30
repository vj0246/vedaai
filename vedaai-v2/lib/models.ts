import mongoose, { Schema, Document, Model } from "mongoose";

// ── Assignment ─────────────────────────────────────────────────────────────────

export interface IAssignment extends Document {
  title: string;
  subject: string;
  className: string;
  schoolName: string;
  dueDate: string;
  questionTypes: { type: string; count: number; marks: number }[];
  additionalInstructions: string;
  fileText?: string;
  status: "queued" | "processing" | "complete" | "error";
  paperId?: string;
  errorMessage?: string;
  createdAt: Date;
  updatedAt: Date;
}

const AssignmentSchema = new Schema<IAssignment>(
  {
    title:      { type: String, required: true, trim: true },
    subject:    { type: String, required: true, trim: true },
    className:  { type: String, required: true, trim: true },
    schoolName: { type: String, default: "School", trim: true },
    dueDate:    { type: String, required: true },
    questionTypes: [
      {
        type:  { type: String, required: true },
        count: { type: Number, required: true, min: 1 },
        marks: { type: Number, required: true, min: 1 },
      },
    ],
    additionalInstructions: { type: String, default: "" },
    fileText:      String,
    status:        { type: String, enum: ["queued","processing","complete","error"], default: "queued" },
    paperId:       String,
    errorMessage:  String,
  },
  { timestamps: true }
);

export const AssignmentModel: Model<IAssignment> =
  mongoose.models.Assignment ??
  mongoose.model<IAssignment>("Assignment", AssignmentSchema);

// ── Generated Paper ────────────────────────────────────────────────────────────

export interface IGeneratedPaper extends Document {
  assignmentId: string;
  schoolName:   string;
  subject:      string;
  className:    string;
  timeAllowed:  string;
  maxMarks:     number;
  totalQuestions: number;
  sections: {
    title:        string;
    instruction?: string;
    questionType: string;
    totalMarks:   number;
    questions: {
      number:     number;
      text:       string;
      difficulty: "Easy" | "Moderate" | "Hard";
      marks:      number;
      answer?:    string;
      options?:   string[];
    }[];
  }[];
  generatedAt: Date;
}

const PaperSchema = new Schema<IGeneratedPaper>(
  {
    assignmentId:   { type: String, required: true, index: true },
    schoolName:     { type: String, required: true },
    subject:        { type: String, required: true },
    className:      { type: String, required: true },
    timeAllowed:    { type: String, required: true },
    maxMarks:       { type: Number, required: true },
    totalQuestions: { type: Number, required: true },
    sections: [
      {
        title:        { type: String, required: true },
        instruction:  String,
        questionType: { type: String, required: true },
        totalMarks:   { type: Number, required: true },
        questions: [
          {
            number:     { type: Number, required: true },
            text:       { type: String, required: true },
            difficulty: { type: String, enum: ["Easy","Moderate","Hard"], required: true },
            marks:      { type: Number, required: true },
            answer:     String,
            options:    [String],
          },
        ],
      },
    ],
    generatedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export const GeneratedPaperModel: Model<IGeneratedPaper> =
  mongoose.models.GeneratedPaper ??
  mongoose.model<IGeneratedPaper>("GeneratedPaper", PaperSchema);
