import { NextRequest, NextResponse } from "next/server";
import {
  assignTagToCandidate,
  removeTagFromCandidate,
} from "@/lib/actions/tags.action";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { candidateEmail, tagId, campaignId, performedBy, performedByName } = body;

    if (!candidateEmail || !tagId || !campaignId || !performedBy || !performedByName) {
      return NextResponse.json(
        { success: false, error: "Missing required fields" },
        { status: 400 }
      );
    }

    await assignTagToCandidate(
      candidateEmail,
      tagId,
      campaignId,
      performedBy,
      performedByName
    );

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("Error assigning tag:", error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const body = await req.json();
    const { candidateEmail, tagId, campaignId, performedBy, performedByName } = body;

    if (!candidateEmail || !tagId || !campaignId || !performedBy || !performedByName) {
      return NextResponse.json(
        { success: false, error: "Missing required fields" },
        { status: 400 }
      );
    }

    await removeTagFromCandidate(
      candidateEmail,
      tagId,
      campaignId,
      performedBy,
      performedByName
    );

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("Error removing tag:", error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
