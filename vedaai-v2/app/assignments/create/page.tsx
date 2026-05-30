"use client";
import { useState, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import { clsx } from "clsx";
import toast from "react-hot-toast";
import { AppLayout } from "@/components/layout/AppLayout";
import { TopBar } from "@/components/layout/TopBar";
import { useAssignmentStore } from "@/store/assignmentStore";
import { createAssignment } from "@/lib/apiClient";
import { Assignment, QUESTION_TYPES } from "@/lib/types";

export default function CreatePage() {
  const router = useRouter();
  const {
    form, setField, addQType, removeQType, updateQType,
    upsertAssignment, resetForm,
  } = useAssignmentStore();

  const [errors,     setErrors]     = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [dragging,   setDragging]   = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const totalQ = form.questionTypes.reduce((s, q) => s + q.count, 0);
  const totalM = form.questionTypes.reduce((s, q) => s + q.count * q.marks, 0);

  function validate() {
    const e: Record<string, string> = {};
    if (!form.title.trim())     e.title     = "Required";
    if (!form.subject.trim())   e.subject   = "Required";
    if (!form.className.trim()) e.className = "Required";
    if (!form.dueDate)          e.dueDate   = "Required";
    form.questionTypes.forEach((qt, i) => {
      if (qt.count < 1)  e[`c${i}`] = "Min 1";
      if (qt.marks < 1)  e[`m${i}`] = "Min 1";
    });
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function submit() {
    if (!validate()) { toast.error("Please fix the errors"); return; }
    setSubmitting(true);
    try {
      const fd = new FormData();
      const { file, ...rest } = form;
      fd.append("data", JSON.stringify(rest));
      if (file) fd.append("file", file);

      const created = await createAssignment(fd);
      upsertAssignment(created as Assignment);
      resetForm();
      toast.success("Assignment created — generating paper…");
      router.push(`/assignments/${created._id}/output`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed");
    } finally {
      setSubmitting(false);
    }
  }

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const f = e.dataTransfer.files[0];
    if (f) setField("file", f);
  }, [setField]);

  return (
    <AppLayout>
      <TopBar title="Assignment" showBack backHref="/assignments" />

      <div className="max-w-2xl mx-auto px-6 py-6 animate-slide-up">
        {/* Page header */}
        <div className="mb-5">
          <div className="flex items-center gap-2 mb-0.5">
            <span className="w-2 h-2 rounded-full bg-green-500 inline-block" />
            <h1 className="text-[15px] font-semibold text-gray-900">Create Assignment</h1>
          </div>
          <p className="text-sm text-gray-500">Set up a new assignment for your students</p>
        </div>

        {/* Step bar */}
        <div className="w-full h-[3px] bg-gray-200 rounded-full mb-6 overflow-hidden">
          <div className="h-full w-1/2 bg-gray-900 rounded-full transition-all duration-500" />
        </div>

        <div className="card p-6 space-y-5">
          {/* Section title */}
          <div>
            <h2 className="text-[13.5px] font-semibold text-gray-900">Assignment Details</h2>
            <p className="text-xs text-gray-500 mt-0.5">Basic information about your assignment</p>
          </div>

          {/* File upload zone */}
          <div>
            <div
              onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
              onDragLeave={() => setDragging(false)}
              onDrop={onDrop}
              onClick={() => fileInputRef.current?.click()}
              className={clsx(
                "border-2 border-dashed rounded-xl p-7 text-center cursor-pointer transition-all duration-200",
                dragging
                  ? "border-brand bg-brand-light scale-[1.005]"
                  : form.file
                  ? "border-green-300 bg-green-50"
                  : "border-gray-200 hover:border-gray-300 hover:bg-gray-50/80"
              )}
            >
              <input
                ref={fileInputRef} type="file" accept=".pdf,.jpg,.jpeg,.png"
                className="hidden"
                onChange={(e) => { const f = e.target.files?.[0]; if (f) setField("file", f); }}
              />
              {form.file ? (
                <div className="flex items-center justify-center gap-3">
                  <div className="w-9 h-9 bg-green-100 rounded-lg flex items-center justify-center flex-shrink-0">
                    <svg width="16" height="16" viewBox="0 0 20 20" fill="none">
                      <path d="M4 4a2 2 0 012-2h5l5 5v9a2 2 0 01-2 2H6a2 2 0 01-2-2V4z" stroke="#16a34a" strokeWidth="1.4"/>
                    </svg>
                  </div>
                  <div className="text-left min-w-0">
                    <p className="text-sm font-medium text-green-700 truncate max-w-[200px]">{form.file.name}</p>
                    <p className="text-xs text-green-500">{(form.file.size / 1024).toFixed(0)} KB · Click to replace</p>
                  </div>
                  <button
                    onClick={(e) => { e.stopPropagation(); setField("file", null); }}
                    className="ml-auto p-1 text-gray-400 hover:text-red-500 transition-colors flex-shrink-0"
                  >
                    <svg width="14" height="14" viewBox="0 0 20 20" fill="none">
                      <path d="M5 5l10 10M15 5L5 15" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                    </svg>
                  </button>
                </div>
              ) : (
                <>
                  <div className="w-11 h-11 bg-gray-100 rounded-xl mx-auto mb-3 flex items-center justify-center">
                    <svg width="21" height="21" viewBox="0 0 24 24" fill="none">
                      <path d="M12 16V4M7 9l5-5 5 5" stroke="#9ca3af" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
                      <path d="M3 17v1a3 3 0 003 3h12a3 3 0 003-3v-1" stroke="#9ca3af" strokeWidth="1.6" strokeLinecap="round"/>
                    </svg>
                  </div>
                  <p className="text-sm font-medium text-gray-600">Choose a file or drag &amp; drop it here</p>
                  <p className="text-xs text-gray-400 mt-1">JPEG, PNG, upto 10MB</p>
                  <span className="inline-block mt-3 px-4 py-1.5 text-xs font-medium border border-gray-200 rounded-lg text-gray-600 hover:bg-gray-100 transition-colors">
                    Browse Files
                  </span>
                </>
              )}
            </div>
          </div>

          {/* Due date */}
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1.5">Due Date *</label>
            <div className="relative">
              <input
                type="date"
                value={form.dueDate}
                min={new Date().toISOString().split("T")[0]}
                onChange={(e) => setField("dueDate", e.target.value)}
                placeholder="DD-MM-YYYY"
                className={clsx("input pr-10", errors.dueDate && "input-error")}
              />
              <svg className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" width="15" height="15" viewBox="0 0 20 20" fill="none">
                <rect x="2" y="4" width="16" height="13" rx="2" stroke="currentColor" strokeWidth="1.4"/>
                <path d="M7 2v4M13 2v4M2 9h16" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/>
              </svg>
            </div>
            {errors.dueDate && <p className="text-xs text-red-500 mt-1">{errors.dueDate}</p>}
          </div>

          {/* Text fields */}
          <div className="grid grid-cols-2 gap-3">
            {([ 
              { key: "title",      label: "Assignment Title *", placeholder: "e.g. Science Quiz on Electricity", col: 2 },
              { key: "subject",    label: "Subject *",          placeholder: "e.g. Science",                   col: 1 },
              { key: "className",  label: "Class *",            placeholder: "e.g. 8th",                       col: 1 },
              { key: "schoolName", label: "School Name",        placeholder: "e.g. Delhi Public School, Bokaro", col: 2 },
            ] as const).map(({ key, label, placeholder, col }) => (
              <div key={key} className={col === 2 ? "col-span-2" : ""}>
                <label className="block text-xs font-semibold text-gray-700 mb-1.5">{label}</label>
                <input
                  type="text"
                  placeholder={placeholder}
                  value={form[key] as string}
                  onChange={(e) => setField(key, e.target.value)}
                  className={clsx("input", errors[key] && "input-error")}
                />
                {errors[key] && <p className="text-xs text-red-500 mt-0.5">{errors[key]}</p>}
              </div>
            ))}
          </div>

          {/* Question types */}
          <div>
            {/* Header row */}
            <div className="flex items-center mb-2.5">
              <span className="flex-1 text-xs font-semibold text-gray-700">Question Type</span>
              <span className="w-[100px] text-xs text-gray-500 text-center">No. of Questions</span>
              <span className="w-[80px] text-xs text-gray-500 text-center">Marks</span>
            </div>

            <div className="space-y-2">
              {form.questionTypes.map((qt, i) => (
                <div key={i} className="flex items-center gap-2 bg-gray-50/80 rounded-xl px-3 py-2.5 border border-gray-100">
                  {/* Type select + remove */}
                  <div className="flex items-center gap-1.5 flex-1 min-w-0">
                    <select
                      value={qt.type}
                      onChange={(e) => updateQType(i, "type", e.target.value)}
                      className="input bg-white py-1.5 text-xs flex-1"
                    >
                      {QUESTION_TYPES.map((t) => (
                        <option key={t} value={t}>{t}</option>
                      ))}
                    </select>
                    <button
                      onClick={() => removeQType(i)}
                      disabled={form.questionTypes.length === 1}
                      className="p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors disabled:opacity-20 flex-shrink-0"
                    >
                      <svg width="13" height="13" viewBox="0 0 20 20" fill="none">
                        <path d="M5 5l10 10M15 5L5 15" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                      </svg>
                    </button>
                  </div>

                  {/* Count */}
                  <div className="stepper w-[90px] justify-center">
                    <button className="stepper-btn" onClick={() => updateQType(i, "count", Math.max(1, qt.count - 1))}>−</button>
                    <input
                      type="number" className="stepper-input" value={qt.count} min={1} max={50}
                      onChange={(e) => updateQType(i, "count", Math.max(1, parseInt(e.target.value) || 1))}
                    />
                    <button className="stepper-btn" onClick={() => updateQType(i, "count", Math.min(50, qt.count + 1))}>+</button>
                  </div>

                  {/* Marks */}
                  <div className="stepper w-[80px] justify-center">
                    <button className="stepper-btn" onClick={() => updateQType(i, "marks", Math.max(1, qt.marks - 1))}>−</button>
                    <input
                      type="number" className="stepper-input" value={qt.marks} min={1} max={20}
                      onChange={(e) => updateQType(i, "marks", Math.max(1, parseInt(e.target.value) || 1))}
                    />
                    <button className="stepper-btn" onClick={() => updateQType(i, "marks", Math.min(20, qt.marks + 1))}>+</button>
                  </div>
                </div>
              ))}
            </div>

            {/* Add row */}
            <button
              onClick={addQType}
              disabled={form.questionTypes.length >= 6}
              className="mt-3 flex items-center gap-2 text-[13px] text-gray-500 hover:text-gray-900 transition-colors disabled:opacity-30"
            >
              <div className="w-5 h-5 rounded-full border-[1.5px] border-gray-300 flex items-center justify-center text-gray-400 text-sm font-medium">
                +
              </div>
              Add Question Type
            </button>

            {/* Totals */}
            <div className="mt-4 flex justify-end gap-5 text-sm text-gray-600 border-t border-gray-100 pt-3">
              <span>Total Questions : <strong className="text-gray-900 font-semibold">{totalQ}</strong></span>
              <span>Total Marks : <strong className="text-gray-900 font-semibold">{totalM}</strong></span>
            </div>
          </div>

          {/* Additional instructions */}
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1.5">
              Additional Information
              <span className="text-gray-400 font-normal ml-1">(For better output)</span>
            </label>
            <div className="relative">
              <textarea
                rows={3}
                value={form.additionalInstructions}
                onChange={(e) => setField("additionalInstructions", e.target.value)}
                placeholder="e.g. Generate a question paper for 3 hour exam duration..."
                className="input resize-none pr-10"
              />
              <button className="absolute right-3 bottom-3 text-gray-400 hover:text-brand transition-colors">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none">
                  <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.5"/>
                  <path d="M12 8v5M12 15.5v.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                </svg>
              </button>
            </div>
          </div>
        </div>

        {/* Nav buttons */}
        <div className="flex items-center justify-between mt-5">
          <button onClick={() => router.push("/assignments")} className="btn btn-ghost">
            <svg width="13" height="13" viewBox="0 0 20 20" fill="none">
              <path d="M12 15l-5-5 5-5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
            </svg>
            Previous
          </button>
          <button onClick={submit} disabled={submitting} className="btn btn-dark">
            {submitting ? (
              <>
                <svg className="animate-spin" width="14" height="14" viewBox="0 0 24 24" fill="none">
                  <circle cx="12" cy="12" r="10" stroke="white" strokeWidth="3" opacity="0.25"/>
                  <path d="M12 2a10 10 0 0110 10" stroke="white" strokeWidth="3" strokeLinecap="round"/>
                </svg>
                Creating...
              </>
            ) : "Next →"}
          </button>
        </div>
      </div>
    </AppLayout>
  );
}
