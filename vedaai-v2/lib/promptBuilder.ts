import { QuestionTypeConfig } from "./types";

const LABELS = ["A", "B", "C", "D", "E", "F"];

export interface PromptInput {
  subject:      string;
  className:    string;
  schoolName:   string;
  questionTypes: QuestionTypeConfig[];
  additionalInstructions?: string;
  fileText?: string;
}

export function computeTime(marks: number): string {
  if (marks <= 20) return "45 minutes";
  if (marks <= 40) return "1 hour 30 minutes";
  if (marks <= 80) return "2 hours";
  return "3 hours";
}

export function buildPrompt(input: PromptInput): string {
  const { subject, className, schoolName, questionTypes, additionalInstructions, fileText } = input;
  const totalQ = questionTypes.reduce((s, q) => s + q.count, 0);
  const totalM = questionTypes.reduce((s, q) => s + q.count * q.marks, 0);
  const time   = computeTime(totalM);

  const breakdown = questionTypes
    .map((q, i) =>
      `  Section ${LABELS[i]}: ${q.count} × ${q.type} @ ${q.marks} mark each = ${q.count * q.marks} marks`
    )
    .join("\n");

  const context  = fileText     ? `\n<syllabus>\n${fileText.slice(0, 2500)}\n</syllabus>\n` : "";
  const extra    = additionalInstructions?.trim()
    ? `\n<extra_instructions>\n${additionalInstructions}\n</extra_instructions>` : "";

  return `You are an expert CBSE/ICSE exam paper creator for Indian schools.

Generate a complete question paper with EXACTLY these specifications:

School:   ${schoolName}
Subject:  ${subject}
Class:    ${className}
Total:    ${totalQ} questions, ${totalM} marks, ${time}

Section breakdown:
${breakdown}
${context}${extra}

STRICT RULES:
1. Generate EXACTLY the specified number of questions per section
2. Difficulty split per section: ~40% Easy, ~40% Moderate, ~20% Hard
3. MCQ: provide exactly 4 options labeled "(A)" through "(D)"
4. Omit "options" field for all non-MCQ question types
5. Every question must have a complete, educationally accurate answer
6. Questions must be age-appropriate for Class ${className} ${subject}
7. Cover varied subtopics across the paper

OUTPUT: Respond with ONLY a raw JSON object. No markdown. No code fences. No explanation.
Start immediately with { and end with }

Required JSON structure:
{
  "schoolName": "${schoolName}",
  "subject": "${subject}",
  "className": "${className}",
  "timeAllowed": "${time}",
  "maxMarks": ${totalM},
  "totalQuestions": ${totalQ},
  "sections": [
    {
      "title": "Section A",
      "instruction": "Attempt all questions. Each question carries X marks.",
      "questionType": "<exact type name from breakdown>",
      "totalMarks": <number>,
      "questions": [
        {
          "number": 1,
          "text": "<full question text>",
          "difficulty": "Easy",
          "marks": <number>,
          "answer": "<complete answer>",
          "options": ["(A) ...", "(B) ...", "(C) ...", "(D) ..."]
        }
      ]
    }
  ]
}`;
}
