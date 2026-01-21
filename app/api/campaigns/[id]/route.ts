import { NextRequest, NextResponse } from "next/server";
import {
  getCampaignById,
  updateCampaign,
  deleteCampaign,
  getCampaignAnalytics,
} from "@/lib/actions/campaign.action";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const searchParams = request.nextUrl.searchParams;
    const userId = searchParams.get("userId");
    const analytics = searchParams.get("analytics") === "true";

    if (!userId) {
      return NextResponse.json({ error: "userId is required" }, { status: 400 });
    }

    if (analytics) {
      // Get campaign analytics
      const result = await getCampaignAnalytics(id, userId);

      if (!result.success) {
        return NextResponse.json({ error: result.error }, { status: 400 });
      }

      return NextResponse.json(
        {
          success: true,
          analytics: result.analytics,
        },
        { status: 200 }
      );
    } else {
      // Get campaign details
      const result = await getCampaignById(id, userId);

      if (!result.success) {
        return NextResponse.json({ error: result.error }, { status: 400 });
      }

      return NextResponse.json(
        {
          success: true,
          campaign: result.campaign,
        },
        { status: 200 }
      );
    }
  } catch (error) {
    console.error("Error in get campaign API:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { userId, updates } = body;

    if (!userId) {
      return NextResponse.json({ error: "userId is required" }, { status: 400 });
    }

    const result = await updateCampaign({
      campaignId: id,
      userId,
      updates,
    });

    if (!result.success) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }

    return NextResponse.json(
      {
        success: true,
        message: "Campaign updated successfully",
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error in update campaign API:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const searchParams = request.nextUrl.searchParams;
    const userId = searchParams.get("userId");

    if (!userId) {
      return NextResponse.json({ error: "userId is required" }, { status: 400 });
    }

    const result = await deleteCampaign(id, userId);

    if (!result.success) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }

    return NextResponse.json(
      {
        success: true,
        message: "Campaign deleted successfully",
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error in delete campaign API:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
