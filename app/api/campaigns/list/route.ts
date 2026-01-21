import { NextRequest, NextResponse } from "next/server";
import { getUserCampaigns } from "@/lib/actions/campaign.action";

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const companyId = searchParams.get("companyId");
    const status = searchParams.get("status") as CampaignStatus | null;
    const limit = searchParams.get("limit");
    const offset = searchParams.get("offset");

    if (!companyId) {
      return NextResponse.json(
        { error: "companyId is required" },
        { status: 400 }
      );
    }

    const filters: {
      status?: CampaignStatus;
      limit?: number;
      offset?: number;
    } = {};
    if (status) filters.status = status;
    if (limit) filters.limit = parseInt(limit);
    if (offset) filters.offset = parseInt(offset);

    const result = await getUserCampaigns(companyId, filters);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error },
        { status: 400 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        campaigns: result.campaigns,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error in list campaigns API:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
