import { NextRequest, NextResponse } from "next/server";
import { verifyInvitationToken } from "@/lib/actions/invitation.action";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { token } = body;

    if (!token) {
      return NextResponse.json({ error: "Token is required" }, { status: 400 });
    }

    const result = await verifyInvitationToken({ token });

    if (!result.success) {
      return NextResponse.json(
        {
          error: result.error,
          expired: result.expired,
        },
        { status: result.expired ? 410 : 400 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        invitation: result.invitation,
        campaign: result.campaign,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error in verify invitation API:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
