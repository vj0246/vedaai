"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { clsx } from "clsx";
import toast from "react-hot-toast";
import { AppLayout } from "@/components/layout/AppLayout";
import { TopBar } from "@/components/layout/TopBar";
import { useAssignmentStore, type FormState } from "@/store/assignmentStore";
import { getAssignments, deleteAssignment } from "@/lib/apiClient";
import { Assignment } from "@/lib/types";

export default function AssignmentsPage() {
  const { assignments, setAssignments, removeAssignment } = useAssignmentStore();
  const [loading,  setLoading]  = useState(true);
  const [search,   setSearch]   = useState("");
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    getAssignments()
      .then((data) => setAssignments(data as Assignment[]))
      .catch(() => toast.error("Failed to load assignments"))
      .finally(() => setLoading(false));
  }, [setAssignments]);

  // Close menu on outside click
  useEffect(() => {
    const h = () => setOpenMenu(null);
    document.addEventListener("click", h);
    return () => document.removeEventListener("click", h);
  }, []);

  const filtered = assignments.filter((a) =>
    `${a.title} ${a.subject} ${a.className}`.toLowerCase().includes(search.toLowerCase())
  );

  async function handleDelete(id: string) {
    const prev = assignments;
    removeAssignment(id);
    try {
      await deleteAssignment(id);
      toast.success("Assignment deleted");
    } catch {
      setAssignments(prev);
      toast.error("Delete failed");
    }
  }

  function handleView(a: Assignment) {
    if (a.status === "complete") {
      router.push(`/assignments/${a._id}/output`);
    } else if (a.status === "queued" || a.status === "processing") {
      router.push(`/assignments/${a._id}/output`);
    } else {
      toast.error("Generation failed — please recreate");
    }
  }

  if (loading) return (
    <AppLayout>
      <TopBar title="Assignment" />
      <div className="p-6">
        <div className="grid grid-cols-2 gap-4">
          {[0,1,2,3].map((i) => (
            <div key={i} className="card p-5 space-y-3">
              <div className="skeleton h-4 w-3/4" />
              <div className="skeleton h-3 w-1/2" />
              <div className="skeleton h-3 w-full" />
            </div>
          ))}
        </div>
      </div>
    </AppLayout>
  );

  if (assignments.length === 0) return (
    <AppLayout>
      <TopBar title="Assignment" />
      <EmptyState />
    </AppLayout>
  );

  return (
    <AppLayout>
      <TopBar title="Assignment" />
      <div className="p-6 pb-24 animate-fade-in">
        {/* Page heading */}
        <div className="mb-5">
          <div className="flex items-center gap-2 mb-1">
            <span className="w-2 h-2 rounded-full bg-green-500 inline-block animate-pulse-dot" />
            <h1 className="text-[15px] font-semibold text-gray-900">Assignments</h1>
          </div>
          <p className="text-sm text-gray-500">Manage and create assignments for your classes.</p>
        </div>

        {/* Filter + Search row */}
        <div className="flex items-center gap-3 mb-5">
          <button className="flex items-center gap-2 px-3.5 py-2 text-[13px] text-gray-600 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
            <svg width="13" height="13" viewBox="0 0 20 20" fill="none">
              <path d="M3 5h14M6 10h8M9 15h2" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/>
            </svg>
            Filter By
          </button>
          <div className="flex-1 relative">
            <svg className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" width="13" height="13" viewBox="0 0 20 20" fill="none">
              <circle cx="9" cy="9" r="5.5" stroke="currentColor" strokeWidth="1.4"/>
              <path d="M14.5 14.5l3 3" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/>
            </svg>
            <input
              type="text"
              placeholder="Search Assignment"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="input pl-8 py-2"
            />
          </div>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-2 gap-4">
          {filtered.map((a) => (
            <AssignmentCard
              key={a._id}
              assignment={a}
              menuOpen={openMenu === a._id}
              onMenuToggle={(e) => { e.stopPropagation(); setOpenMenu(openMenu === a._id ? null : a._id); }}
              onView={() => handleView(a)}
              onDelete={() => handleDelete(a._id)}
            />
          ))}
        </div>
      </div>

      {/* Sticky FAB */}
      <div className="fixed bottom-6 left-1/2 -translate-x-1/2 translate-x-[112px]">
        <Link href="/assignments/create"
          className="btn btn-dark shadow-modal px-6 py-3">
          + Create Assignment
        </Link>
      </div>
    </AppLayout>
  );
}

/* ── Assignment Card ──────────────────────────────────────────────────────── */
function AssignmentCard({
  assignment: a, menuOpen, onMenuToggle, onView, onDelete,
}: {
  assignment:    Assignment;
  menuOpen:      boolean;
  onMenuToggle:  (e: React.MouseEvent) => void;
  onView:        () => void;
  onDelete:      () => void;
}) {
  const statusCls = {
    queued:     "bg-amber-50 text-amber-700",
    processing: "bg-blue-50 text-blue-700",
    complete:   "bg-green-50 text-green-700",
    error:      "bg-red-50 text-red-700",
  }[a.status];

  return (
    <div
      onClick={onView}
      className="card p-5 cursor-pointer hover:shadow-card-hover transition-all duration-200 relative animate-slide-up"
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1 min-w-0 pr-2">
          <h3 className="text-[13.5px] font-semibold text-gray-900 truncate">{a.title}</h3>
          <p className="text-xs text-gray-500 mt-0.5 truncate">{a.subject} · Class {a.className}</p>
        </div>
        <div className="flex items-center gap-1.5 flex-shrink-0">
          <span className={clsx("text-[10px] px-2 py-0.5 rounded-full font-semibold capitalize tracking-wide", statusCls)}>
            {a.status}
          </span>
          <button
            onClick={onMenuToggle}
            className="p-1 rounded-md text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors"
          >
            <svg width="14" height="14" viewBox="0 0 20 20" fill="none">
              <circle cx="10" cy="4.5" r="1.5" fill="currentColor"/>
              <circle cx="10" cy="10" r="1.5" fill="currentColor"/>
              <circle cx="10" cy="15.5" r="1.5" fill="currentColor"/>
            </svg>
          </button>
        </div>
      </div>

      <div className="flex items-center gap-3 text-xs text-gray-500">
        <span>
          Assigned on :{" "}
          <span className="text-gray-700 font-medium">
            {new Date(a.createdAt).toLocaleDateString("en-GB").replace(/\//g, "-")}
          </span>
        </span>
        <span>
          Due : <span className="text-gray-700 font-medium">{a.dueDate}</span>
        </span>
      </div>

      {/* 3-dot menu */}
      {menuOpen && (
        <div
          onClick={(e) => e.stopPropagation()}
          className="absolute right-4 top-12 z-50 bg-white border border-gray-200 rounded-xl shadow-modal py-1 min-w-[155px] animate-fade-in"
        >
          <button
            onClick={(e) => { e.stopPropagation(); onView(); }}
            className="w-full px-4 py-2.5 text-[13px] text-gray-700 hover:bg-gray-50 text-left transition-colors"
          >
            View Assignment
          </button>
          <div className="h-px bg-gray-100 mx-3" />
          <button
            onClick={(e) => { e.stopPropagation(); onDelete(); }}
            className="w-full px-4 py-2.5 text-[13px] text-red-600 hover:bg-red-50 text-left transition-colors"
          >
            Delete
          </button>
        </div>
      )}
    </div>
  );
}

/* ── Empty state ─────────────────────────────────────────────────────────── */
function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[calc(100vh-56px)] text-center px-6 animate-fade-in">
      {/* Illustration */}
      <div className="relative w-32 h-32 mb-7">
        <div className="absolute inset-0 bg-gray-100 rounded-full" />
        <svg className="relative w-full h-full p-4" viewBox="0 0 80 80" fill="none">
          <rect x="10" y="6" width="42" height="54" rx="5" fill="#f3f4f6" stroke="#d1d5db" strokeWidth="1.5"/>
          <rect x="18" y="16" width="26" height="3" rx="1.5" fill="#d1d5db"/>
          <rect x="18" y="23" width="18" height="3" rx="1.5" fill="#e5e7eb"/>
          <rect x="18" y="30" width="22" height="3" rx="1.5" fill="#e5e7eb"/>
          <rect x="18" y="37" width="14" height="3" rx="1.5" fill="#e5e7eb"/>
          <circle cx="55" cy="52" r="17" fill="white" stroke="#e5e7eb" strokeWidth="1.5"/>
          <circle cx="55" cy="52" r="11" fill="#fef2f2" stroke="#fca5a5" strokeWidth="1"/>
          <path d="M50 47l10 10M60 47L50 57" stroke="#ef4444" strokeWidth="2.5" strokeLinecap="round"/>
        </svg>
      </div>

      <h2 className="text-[15px] font-semibold text-gray-900 mb-2">No assignments yet</h2>
      <p className="text-sm text-gray-500 max-w-[300px] leading-relaxed mb-7">
        Create your first assignment to start collecting and grading student submissions.
        You can set up rubrics, define marking criteria, and let AI assist with grading.
      </p>
      <Link href="/assignments/create" className="btn btn-dark px-7 py-3">
        + Create Your First Assignment
      </Link>
    </div>
  );
}
