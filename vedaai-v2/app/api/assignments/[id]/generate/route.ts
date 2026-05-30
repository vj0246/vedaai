import { NextRequest } from "next/server";
import { connectMongo } from "@/lib/mongodb";
import { AssignmentModel, GeneratedPaperModel } from "@/lib/models";
import { generatePaper } from "@/lib/llm";
import { buildPrompt } from "@/lib/promptBuilder";
import { getCached, setCache, buildCacheKey } from "@/lib/cache";
import { GeneratedPaperData, SSEEvent } from "@/lib/types";

export const runtime     = "nodejs";
export const dynamic     = "force-dynamic";
export const maxDuration = 60;

type Ctx = { params: { id: string } };

export async function GET(_req: NextRequest, { params }: Ctx) {
  const { id } = params;
  const enc    = new TextEncoder();

  const stream = new TransformStream<Uint8Array, Uint8Array>();
  const writer = stream.writable.getWriter();

  async function send(event: SSEEvent) {
    try {
      await writer.write(enc.encode(`data: ${JSON.stringify(event)}\n\n`));
    } catch { /* client disconnected */ }
  }

  async function run() {
    try {
      await connectMongo();

      const doc = await AssignmentModel.findById(id);
      if (!doc) {
        await send({ status: "error", message: "Assignment not found", error: "Not found" });
        await writer.close();
        return;
      }

      // Already done — just return paperId
      if (doc.status === "complete" && doc.paperId) {
        await send({ status: "complete", message: "Paper ready", paperId: doc.paperId, progress: 100 });
        await writer.close();
        return;
      }

      // Mark processing
      await AssignmentModel.findByIdAndUpdate(id, { status: "processing" });
      await send({ status: "processing", message: "AI is generating your question paper…", progress: 10 });

      // Cache check
      const cacheKey = buildCacheKey({
        subject:       doc.subject,
        className:     doc.className,
        questionTypes: doc.questionTypes,
        extra:         doc.additionalInstructions ?? "",
        fileHash:      doc.fileText ? doc.fileText.slice(0, 80) : "",
      });

      let paperData = await getCached<GeneratedPaperData>(cacheKey);

      if (paperData) {
        await send({ status: "processing", message: "Loading from cache…", progress: 60 });
        paperData = { ...paperData, schoolName: doc.schoolName, subject: doc.subject, className: doc.className };
      } else {
        await send({ status: "processing", message: "Crafting your questions…", progress: 25 });

        const prompt = buildPrompt({
          subject:               doc.subject,
          className:             doc.className,
          schoolName:            doc.schoolName,
          questionTypes:         doc.questionTypes,
          additionalInstructions: doc.additionalInstructions,
          fileText:              doc.fileText,
        });

        paperData = await generatePaper(prompt);

        await send({ status: "processing", message: "Validating output…", progress: 75 });

        // Cache for 24h (identity-stripped)
        const { schoolName: _s, subject: _sub, className: _c, ...toCache } = paperData;
        await setCache(cacheKey, toCache, 86400);
      }

      await send({ status: "processing", message: "Saving paper…", progress: 88 });

      const paper = await GeneratedPaperModel.create({
        assignmentId: id,
        ...paperData,
        generatedAt: new Date(),
      });

      await AssignmentModel.findByIdAndUpdate(id, {
        status:  "complete",
        paperId: paper._id.toString(),
      });

      await send({
        status:   "complete",
        message:  "Your question paper is ready!",
        paperId:  paper._id.toString(),
        progress: 100,
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Unknown error";
      console.error("[SSE generate]", msg);
      await AssignmentModel.findByIdAndUpdate(id, { status: "error", errorMessage: msg }).catch(() => null);
      await send({ status: "error", message: "Generation failed. Please try again.", error: msg });
    } finally {
      await writer.close().catch(() => null);
    }
  }

  run();

  return new Response(stream.readable, {
    headers: {
      "Content-Type":      "text/event-stream",
      "Cache-Control":     "no-cache, no-transform",
      "Connection":        "keep-alive",
      "X-Accel-Buffering": "no",
    },
  });
}
