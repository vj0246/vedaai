import { Assignment, Paper } from "./types";

async function req<T>(url: string, init?: RequestInit): Promise<T> {
  const res  = await fetch(url, init);
  const json = (await res.json()) as { success: boolean; data?: T; error?: string };
  if (!json.success) throw new Error(json.error ?? "Request failed");
  return json.data as T;
}

export const getAssignments   = ()         => req<Assignment[]>("/api/assignments");
export const getAssignment    = (id: string) => req<Assignment>(`/api/assignments/${id}`);
export const deleteAssignment = (id: string) =>
  req<{ deleted: boolean }>(`/api/assignments/${id}`, { method: "DELETE" });
export const getPaper         = (id: string) => req<Paper>(`/api/assignments/${id}/paper`);

export async function createAssignment(formData: FormData): Promise<Assignment> {
  const res  = await fetch("/api/assignments", { method: "POST", body: formData });
  const json = (await res.json()) as { success: boolean; data?: Assignment; error?: string };
  if (!json.success) throw new Error(json.error ?? "Failed to create assignment");
  return json.data as Assignment;
}
