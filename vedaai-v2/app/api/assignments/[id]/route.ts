import { NextRequest, NextResponse } from "next/server";
import { connectMongo } from "@/lib/mongodb";
import { AssignmentModel, GeneratedPaperModel } from "@/lib/models";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Ctx = { params: { id: string } };

// ── GET /api/assignments/:id ───────────────────────────────────────────────────
export async function GET(_req: NextRequest, { params }: Ctx) {
  try {
    await connectMongo();
    const doc = await AssignmentModel.findById(params.id).select("-fileText").lean();
    if (!doc) {
      return NextResponse.json({ success: false, error: "Not found" }, { status: 404 });
    }
    return NextResponse.json({
      success: true,
      data: {
        ...doc,
        _id:       doc._id.toString(),
        createdAt: (doc.createdAt as Date).toISOString(),
        updatedAt: (doc.updatedAt as Date).toISOString(),
      },
    });
  } catch (err) {
    console.error("[GET /api/assignments/:id]", err);
    return NextResponse.json({ success: false, error: "Server error" }, { status: 500 });
  }
}

// ── DELETE /api/assignments/:id ────────────────────────────────────────────────
export async function DELETE(_req: NextRequest, { params }: Ctx) {
  try {
    await connectMongo();
    await AssignmentModel.findByIdAndDelete(params.id);
    await GeneratedPaperModel.deleteOne({ assignmentId: params.id });
    return NextResponse.json({ success: true, data: { deleted: true } });
  } catch (err) {
    console.error("[DELETE /api/assignments/:id]", err);
    return NextResponse.json({ success: false, error: "Server error" }, { status: 500 });
  }
}
