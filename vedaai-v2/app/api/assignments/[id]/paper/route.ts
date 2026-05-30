import { NextRequest, NextResponse } from "next/server";
import { connectMongo } from "@/lib/mongodb";
import { GeneratedPaperModel } from "@/lib/models";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Ctx = { params: { id: string } };

export async function GET(_req: NextRequest, { params }: Ctx) {
  try {
    await connectMongo();
    const paper = await GeneratedPaperModel.findOne({
      assignmentId: params.id,
    }).lean();

    if (!paper) {
      return NextResponse.json({ success: false, error: "Paper not found" }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      data: {
        ...paper,
        _id:         paper._id.toString(),
        generatedAt: (paper.generatedAt as Date).toISOString(),
      },
    });
  } catch (err) {
    console.error("[GET /api/assignments/:id/paper]", err);
    return NextResponse.json({ success: false, error: "Server error" }, { status: 500 });
  }
}
