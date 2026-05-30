"use client";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { clsx } from "clsx";
import toast from "react-hot-toast";
import { AppLayout } from "@/components/layout/AppLayout";
import { useGenerationSSE } from "@/hooks/useGenerationSSE";
import { useJobStore } from "@/store/jobStore";
import { useAssignmentStore } from "@/store/assignmentStore";
import { getPaper } from "@/lib/apiClient";
import { Paper } from "@/lib/types";

export default function OutputPage() {
  const { id }    = useParams<{ id: string }>();
  const router    = useRouter();
  const [paper,       setPaper]       = useState<Paper | null>(null);
  const [showAnswers, setShowAnswers] = useState(false);
  const [pdfLoading,  setPdfLoading]  = useState(false);

  const { jobs, setJob }           = useJobStore();
  const { assignments, patchAssignment } = useAssignmentStore();

  const job        = jobs[id];
  const assignment = assignments.find((a) => a._id === id);

  // Connect SSE — only if not already done
  const sseEnabled = !paper && job?.status !== "complete";
  useGenerationSSE(id, sseEnabled || (!job?.status));

  // Load paper if assignment already complete
  useEffect(() => {
    if (assignment?.status === "complete" && assignment.paperId && !paper) {
      getPaper(id).then((p) => setPaper(p as Paper)).catch(() => null);
    }
    if (assignment?.status && !job?.status) {
      setJob(id, { status: assignment.status, message: "" });
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // When SSE says complete, fetch paper
  useEffect(() => {
    if (job?.status === "complete" && job.paperId && !paper) {
      patchAssignment(id, { status: "complete", paperId: job.paperId });
      getPaper(id)
        .then((p) => { setPaper(p as Paper); toast.success("Question paper is ready!"); })
        .catch(() => toast.error("Failed to load paper"));
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [job?.status, job?.paperId]);

  async function downloadPDF() {
    if (!paper) return;
    setPdfLoading(true);
    try {
      const { generatePDF } = await import("@/lib/generatePdf");
      await generatePDF(paper);
      toast.success("PDF downloaded!");
    } catch (e) {
      console.error(e);
      toast.error("PDF generation failed");
    } finally { setPdfLoading(false); }
  }

  const isGenerating = !paper && (!job?.status || job.status === "queued" || job.status === "processing");
  const steps        = ["queued", "processing", "complete"] as const;
  const stepIdx      = steps.indexOf((job?.status as typeof steps[number]) ?? "queued");

  return (
    <AppLayout>
      {/* Top bar */}
      <header className="sticky top-0 z-20 bg-white border-b border-gray-200 h-14 px-5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button onClick={() => router.push("/assignments")}
            className="p-1.5 rounded-lg text-gray-500 hover:text-gray-900 hover:bg-gray-100 transition-colors">
            <svg width="16" height="16" viewBox="0 0 20 20" fill="none">
              <path d="M12 15l-5-5 5-5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
            </svg>
          </button>
          <span className="text-xs text-gray-400 flex items-center gap-1.5">
            <svg width="13" height="13" viewBox="0 0 20 20" fill="none">
              <path d="M11 4H6a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V9" stroke="currentColor" strokeWidth="1.4"/>
              <path d="M14 4l2 2-6 6H8v-2l6-6z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round"/>
            </svg>
            + Create New
          </span>
        </div>
        <div className="flex items-center gap-2">
          {paper && (
            <>
              <button
                onClick={() => setShowAnswers(!showAnswers)}
                className={clsx(
                  "text-xs px-3.5 py-1.5 rounded-full border transition-colors",
                  showAnswers
                    ? "bg-brand-light text-brand border-brand-border"
                    : "border-gray-200 text-gray-600 hover:bg-gray-50"
                )}
              >
                {showAnswers ? "Hide Answers" : "Show Answer Key"}
              </button>
              <button
                onClick={downloadPDF}
                disabled={pdfLoading}
                className="btn btn-dark btn-sm disabled:opacity-60"
              >
                {pdfLoading ? (
                  <svg className="animate-spin" width="13" height="13" viewBox="0 0 24 24" fill="none">
                    <circle cx="12" cy="12" r="10" stroke="white" strokeWidth="3" opacity="0.25"/>
                    <path d="M12 2a10 10 0 0110 10" stroke="white" strokeWidth="3" strokeLinecap="round"/>
                  </svg>
                ) : (
                  <svg width="13" height="13" viewBox="0 0 20 20" fill="none">
                    <path d="M10 3v11M6 10l4 4 4-4M3 17h14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                  </svg>
                )}
                Download as PDF
              </button>
            </>
          )}
          <button className="relative p-2 text-gray-500 hover:bg-gray-100 rounded-lg transition-colors ml-1">
            <svg width="17" height="17" viewBox="0 0 20 20" fill="none">
              <path d="M10 2a6 6 0 016 6c0 3 .8 4 1.5 5H2.5C3.2 12 4 11 4 8a6 6 0 016-6zM8.5 17a1.5 1.5 0 003 0" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/>
            </svg>
            <span className="absolute top-[7px] right-[7px] w-1.5 h-1.5 bg-brand rounded-full ring-[1.5px] ring-white"/>
          </button>
          <button className="flex items-center gap-1.5 px-2 py-1.5 hover:bg-gray-100 rounded-lg transition-colors">
            <div className="w-6 h-6 rounded-full bg-gray-200 flex items-center justify-center">
              <svg width="12" height="12" viewBox="0 0 20 20" fill="none">
                <circle cx="10" cy="7" r="3" stroke="currentColor" strokeWidth="1.4"/>
                <path d="M3 18c0-3 3-5 7-5s7 2 7 5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/>
              </svg>
            </div>
            <span className="text-[13px] text-gray-700">John Doe</span>
            <svg width="12" height="12" viewBox="0 0 20 20" fill="none" className="text-gray-400">
              <path d="M5 8l5 5 5-5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
            </svg>
          </button>
        </div>
      </header>

      <div className="max-w-3xl mx-auto px-6 py-6">

        {/* Generating state */}
        {isGenerating && (
          <div className="card p-10 mb-5 animate-fade-in">
            <div className="flex flex-col items-center text-center">
              {/* Spinner */}
              <div className="relative w-16 h-16 mb-5">
                <div className="absolute inset-0 rounded-full border-4 border-gray-100"/>
                <div className="absolute inset-0 rounded-full border-4 border-brand border-t-transparent animate-spin-slow"/>
                <div className="absolute inset-0 flex items-center justify-center">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                    <path d="M9.663 17h4.673M12 3v1M6.343 6.343l-.707-.707M3 12H2M6.343 17.657l-.707.707M12 23v-1M17.657 17.657l.707.707M22 12h-1M17.657 6.343l.707-.707" stroke="#E85D26" strokeWidth="1.8" strokeLinecap="round"/>
                  </svg>
                </div>
              </div>

              <h3 className="text-[15px] font-semibold text-gray-900 mb-1.5">
                {job?.status === "queued" ? "Queued for generation" : "AI is crafting your paper…"}
              </h3>
              <p className="text-sm text-gray-500 mb-6 max-w-xs">
                {job?.message || "This usually takes 20–40 seconds"}
              </p>

              {/* Progress bar */}
              <div className="w-full max-w-xs bg-gray-100 rounded-full h-1.5 mb-4 overflow-hidden">
                <div
                  className="h-full bg-brand rounded-full transition-all duration-700"
                  style={{ width: `${job?.progress ?? 5}%` }}
                />
              </div>

              {/* Step indicators */}
              <div className="flex items-center gap-2">
                {steps.map((step, i) => (
                  <div key={step} className="flex items-center gap-1.5">
                    <div className={clsx(
                      "w-2 h-2 rounded-full transition-all duration-300",
                      i < stepIdx  ? "bg-brand"
                      : i === stepIdx ? "bg-brand animate-pulse-dot"
                      : "bg-gray-200"
                    )}/>
                    <span className={clsx("text-xs capitalize",
                      i <= stepIdx ? "text-gray-700 font-medium" : "text-gray-400"
                    )}>{step}</span>
                    {i < 2 && <div className={clsx("w-6 h-px ml-1", i < stepIdx ? "bg-brand" : "bg-gray-200")}/>}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Error state */}
        {job?.status === "error" && (
          <div className="card border-red-200 bg-red-50/80 p-5 mb-5 animate-fade-in">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center flex-shrink-0">
                <svg width="18" height="18" viewBox="0 0 20 20" fill="none">
                  <circle cx="10" cy="10" r="8" stroke="#ef4444" strokeWidth="1.4"/>
                  <path d="M10 6v5M10 13.5v.5" stroke="#ef4444" strokeWidth="1.4" strokeLinecap="round"/>
                </svg>
              </div>
              <div className="flex-1">
                <p className="text-sm font-semibold text-red-900">Generation failed</p>
                <p className="text-xs text-red-600 mt-0.5">{job.error || "Please try again"}</p>
              </div>
              <button onClick={() => router.push("/assignments/create")} className="btn btn-ghost btn-sm">
                Try Again
              </button>
            </div>
          </div>
        )}

        {/* ── Generated Paper ────────────────────────────────────────────── */}
        {paper && (
          <div className="animate-slide-up">
            {/* AI intro message — matches Figma */}
            <div className="card bg-gray-900 text-white p-5 mb-5">
              <p className="text-[13.5px] leading-relaxed">
                Certainly, {paper.schoolName.split(",")[0].trim()}! Here are customized Question Paper for your CBSE
                Grade {paper.className} {paper.subject} classes on the NCERT chapters:
              </p>
              <button
                onClick={downloadPDF} disabled={pdfLoading}
                className="mt-3 inline-flex items-center gap-1.5 bg-white/10 hover:bg-white/20 text-white text-xs px-3 py-1.5 rounded-lg border border-white/20 transition-colors"
              >
                <svg width="12" height="12" viewBox="0 0 20 20" fill="none">
                  <path d="M10 3v11M6 10l4 4 4-4M3 17h14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                </svg>
                Download as PDF
              </button>
            </div>

            {/* The paper */}
            <div className="card p-8">
              {/* School header */}
              <div className="text-center pb-5 mb-5 border-b border-gray-200">
                <h1 className="text-[16px] font-bold text-gray-900">{paper.schoolName}</h1>
                <p className="text-sm text-gray-700 mt-1.5">Subject: <strong>{paper.subject}</strong></p>
                <p className="text-sm text-gray-700">Class: <strong>{paper.className}</strong></p>
              </div>

              <div className="flex justify-between text-sm text-gray-700 mb-4">
                <span>Time Allowed: <strong>{paper.timeAllowed}</strong></span>
                <span>Maximum Marks: <strong>{paper.maxMarks}</strong></span>
              </div>

              <p className="text-sm italic text-gray-600 mb-5">
                All questions are compulsory unless stated otherwise.
              </p>

              {/* Student info */}
              <div className="space-y-2 mb-7 text-sm text-gray-700">
                <div className="flex items-end gap-2">
                  <span className="w-28 flex-shrink-0">Name:</span>
                  <div className="flex-1 border-b border-gray-400 pb-0.5 h-5"/>
                </div>
                <div className="flex items-end gap-2">
                  <span className="w-28 flex-shrink-0">Roll Number:</span>
                  <div className="w-44 border-b border-gray-400 pb-0.5 h-5"/>
                </div>
                <div className="flex items-end gap-5">
                  <div className="flex items-end gap-2">
                    <span>Class:</span>
                    <strong>{paper.className}</strong>
                  </div>
                  <div className="flex items-end gap-2">
                    <span>Section:</span>
                    <div className="w-24 border-b border-gray-400 pb-0.5 h-5"/>
                  </div>
                </div>
              </div>

              {/* Sections */}
              {paper.sections.map((sec, si) => (
                <div key={si} className="mb-8">
                  <h2 className="text-[14px] font-bold text-gray-900 mb-1">{sec.title}</h2>
                  {sec.instruction && (
                    <p className="text-xs italic text-gray-500 mb-3">{sec.instruction}</p>
                  )}

                  <div className="space-y-5">
                    {sec.questions.map((q) => (
                      <div key={q.number} className="flex gap-3 group">
                        <span className="text-sm font-bold text-gray-800 w-6 flex-shrink-0 mt-0.5">
                          {q.number}.
                        </span>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-3">
                            <p className="text-sm text-gray-800 leading-relaxed flex-1">{q.text}</p>
                            <div className="flex items-center gap-1.5 flex-shrink-0">
                              <DiffBadge d={q.difficulty}/>
                              <span className="text-[11px] text-gray-500 whitespace-nowrap">
                                [{q.marks} Mark{q.marks !== 1 ? "s" : ""}]
                              </span>
                            </div>
                          </div>

                          {/* MCQ options */}
                          {q.options && q.options.length > 0 && (
                            <div className="grid grid-cols-2 gap-x-4 gap-y-1 mt-2">
                              {q.options.map((opt, oi) => (
                                <p key={oi} className="text-xs text-gray-600">{opt}</p>
                              ))}
                            </div>
                          )}

                          {/* Answer key */}
                          {showAnswers && q.answer && (
                            <div className="mt-2 px-3 py-2 bg-green-50 border-l-2 border-green-400 rounded-r-lg">
                              <p className="text-[11px] font-bold text-green-800 mb-0.5">Answer:</p>
                              <p className="text-xs text-green-700 leading-relaxed">{q.answer}</p>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}

              <div className="pt-4 border-t border-gray-200 text-center">
                <p className="text-sm font-semibold text-gray-700">End of Question Paper</p>
              </div>

              {/* Full answer key section */}
              {showAnswers && (
                <div className="mt-8 pt-6 border-t-2 border-gray-200 animate-fade-in">
                  <h2 className="text-[14px] font-bold text-gray-900 mb-5">Answer Key:</h2>
                  <div className="space-y-3">
                    {paper.sections.flatMap((s) => s.questions).map((q) =>
                      q.answer ? (
                        <div key={q.number} className="flex gap-3 text-sm">
                          <span className="w-6 font-bold text-gray-800 flex-shrink-0">{q.number}.</span>
                          <p className="flex-1 text-gray-700 leading-relaxed">{q.answer}</p>
                        </div>
                      ) : null
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Action bar */}
            <div className="flex justify-center gap-3 mt-5">
              <button
                onClick={() => router.push("/assignments/create")}
                className="btn btn-ghost"
              >
                <svg width="13" height="13" viewBox="0 0 20 20" fill="none">
                  <path d="M4 10a6 6 0 1 1 12 0" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                  <path d="M4 10l-2-2 2-2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                </svg>
                Regenerate Paper
              </button>
              <button onClick={downloadPDF} disabled={pdfLoading} className="btn btn-dark disabled:opacity-60">
                <svg width="13" height="13" viewBox="0 0 20 20" fill="none">
                  <path d="M10 3v11M6 10l4 4 4-4M3 17h14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                </svg>
                Download as PDF
              </button>
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}

function DiffBadge({ d }: { d: string }) {
  return (
    <span className={clsx(
      d === "Easy"     && "badge-easy",
      d === "Moderate" && "badge-moderate",
      d === "Hard"     && "badge-hard",
    )}>
      {d}
    </span>
  );
}
