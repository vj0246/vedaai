import { NextRequest, NextResponse } from "next/server";
import { connectMongo } from "@/lib/mongodb";
import { AssignmentModel } from "@/lib/models";
import { CreateAssignmentSchema } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// ── GET /api/assignments ───────────────────────────────────────────────────────
export async function GET() {
  try {
    await connectMongo();
    const docs = await AssignmentModel.find()
      .sort({ createdAt: -1 })
      .select("-fileText")
      .lean();

    const data = docs.map((d) => ({
      ...d,
      _id:       d._id.toString(),
      createdAt: (d.createdAt as Date).toISOString(),
      updatedAt: (d.updatedAt as Date).toISOString(),
    }));

    return NextResponse.json({ success: true, data });
  } catch (err) {
    console.error("[GET /api/assignments]", err);
    return NextResponse.json({ success: false, error: "Server error" }, { status: 500 });
  }
}

// ── POST /api/assignments ──────────────────────────────────────────────────────
export async function POST(req: NextRequest) {
  try {
    await connectMongo();

    const contentType = req.headers.get("content-type") ?? "";
    let body: Record<string, unknown>;
    let fileText: string | undefined;

    if (contentType.includes("multipart/form-data")) {
      const fd   = await req.formData();
      const raw  = fd.get("data");
      body       = raw ? (JSON.parse(raw as string) as Record<string, unknown>) : {};

      const file = fd.get("file") as File | null;
      if (file && file.size > 0) {
        try {
          const buf = Buffer.from(await file.arrayBuffer());
          if (file.type === "application/pdf") {
            // Lazy-require pdf-parse to avoid issues when not available
            const pdfParse = (await import("pdf-parse")).default;
            const result   = await pdfParse(buf);
            fileText       = result.text.slice(0, 3000);
          }
          // For image files, we note it was uploaded
          // (Claude vision would need the image in the prompt — simple note here)
        } catch {
          console.warn("[POST /api/assignments] File parse skipped");
        }
      }
    } else {
      body = (await req.json()) as Record<string, unknown>;
    }

    const parsed = CreateAssignmentSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: parsed.error.errors.map((e) => e.message).join(", ") },
        { status: 400 }
      );
    }

    const doc = await AssignmentModel.create({
      ...parsed.data,
      fileText,
      status: "queued",
    });

    return NextResponse.json(
      {
        success: true,
        data: {
          _id:           doc._id.toString(),
          title:         doc.title,
          subject:       doc.subject,
          className:     doc.className,
          schoolName:    doc.schoolName,
          dueDate:       doc.dueDate,
          questionTypes: doc.questionTypes,
          status:        doc.status,
          createdAt:     doc.createdAt.toISOString(),
          updatedAt:     doc.updatedAt.toISOString(),
        },
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("[POST /api/assignments]", err);
    return NextResponse.json({ success: false, error: "Server error" }, { status: 500 });
  }
}
