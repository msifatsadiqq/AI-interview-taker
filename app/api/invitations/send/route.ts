import { NextRequest, NextResponse } from "next/server";
import { bulkInviteCandidates } from "@/lib/actions/invitation.action";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const result = await bulkInviteCandidates(body);

    if (!result.success) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }

    return NextResponse.json(
      {
        success: true,
        invitationIds: result.invitationIds,
        failedEmails: result.failedEmails,
        message: `Successfully sent ${result.invitationIds?.length} invitations`,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error in send invitations API:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
