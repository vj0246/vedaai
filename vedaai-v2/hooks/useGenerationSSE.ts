"use client";
import { useEffect, useRef } from "react";
import { useJobStore } from "@/store/jobStore";
import { SSEEvent } from "@/lib/types";

export function useGenerationSSE(assignmentId: string | null, enabled = true) {
  const { setJob } = useJobStore();
  const esRef      = useRef<EventSource | null>(null);
  const doneRef    = useRef(false);

  useEffect(() => {
    if (!assignmentId || !enabled || doneRef.current) return;

    function connect() {
      if (doneRef.current) return;

      const es = new EventSource(
        `/api/assignments/${assignmentId}/generate`
      );
      esRef.current = es;

      es.onmessage = (evt) => {
        try {
          const data = JSON.parse(evt.data) as SSEEvent;
          setJob(assignmentId!, {
            status:   data.status,
            message:  data.message,
            paperId:  data.paperId  ?? null,
            error:    data.error    ?? null,
            progress: data.progress ?? 0,
          });

          if (data.status === "complete" || data.status === "error") {
            doneRef.current = true;
            es.close();
          }
        } catch {
          /* ignore parse errors */
        }
      };

      es.onerror = () => {
        es.close();
        if (!doneRef.current) {
          // Retry after 3s if not finished
          setTimeout(connect, 3000);
        }
      };
    }

    connect();

    return () => {
      esRef.current?.close();
    };
  }, [assignmentId, enabled, setJob]);
}
