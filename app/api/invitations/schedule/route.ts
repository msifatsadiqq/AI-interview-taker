import { NextRequest, NextResponse } from "next/server";
import { scheduleInterview } from "@/lib/actions/invitation.action";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { invitationId, slotId, candidateEmail } = body;

    if (!invitationId || !slotId || !candidateEmail) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    const result = await scheduleInterview({
      invitationId,
      slotId,
      candidateEmail,
    });

    if (!result.success) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }

    return NextResponse.json(
      {
        success: true,
        message: "Interview scheduled successfully",
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error in schedule interview API:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
