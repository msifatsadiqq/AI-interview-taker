import { NextRequest, NextResponse } from "next/server";
import { getCampaignInvitations } from "@/lib/actions/invitation.action";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: campaignId } = await params;
    const searchParams = request.nextUrl.searchParams;
    const userId = searchParams.get("userId");
    const status = searchParams.get("status") as InvitationStatus | null;
    const limit = searchParams.get("limit");
    const offset = searchParams.get("offset");

    if (!userId) {
      return NextResponse.json({ error: "userId is required" }, { status: 400 });
    }

    const filters: any = {};
    if (status) filters.status = status;
    if (limit) filters.limit = parseInt(limit);
    if (offset) filters.offset = parseInt(offset);

    const result = await getCampaignInvitations(campaignId, userId, filters);

    if (!result.success) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }

    return NextResponse.json(
      {
        success: true,
        invitations: result.invitations,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error fetching campaign invitations:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
