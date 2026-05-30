"use client";
import { Paper } from "./types";

export async function generatePDF(paper: Paper): Promise<void> {
  // Dynamic imports — keeps bundle clean and avoids SSR issues
  const [{ pdf }, React, { PaperDocument }] = await Promise.all([
    import("@react-pdf/renderer"),
    import("react"),
    import("./PaperDocument"),
  ]);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const element = React.createElement(PaperDocument as any, { paper });
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const blob    = await (pdf as any)(element).toBlob();

  const url  = URL.createObjectURL(blob as Blob);
  const link = document.createElement("a");
  link.href  = url;
  link.download = `${paper.schoolName}_${paper.subject}_Class${paper.className}`
    .replace(/[^a-zA-Z0-9_-]/g, "_") + ".pdf";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
