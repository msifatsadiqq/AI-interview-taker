import { NextRequest, NextResponse } from "next/server";
import {
  getCampaignAnalytics,
  getMultiCampaignAnalytics,
  getCompanyAnalytics,
} from "@/lib/actions/campaignAnalytics.action";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const campaignId = searchParams.get("campaignId");
    const companyId = searchParams.get("companyId");
    const campaignIds = searchParams.get("campaignIds");
    const type = searchParams.get("type"); // 'single' | 'multi' | 'company'

    if (!companyId) {
      return NextResponse.json(
        { success: false, error: "Company ID required" },
        { status: 400 }
      );
    }

    if (type === 'company') {
      const result = await getCompanyAnalytics(companyId);
      if (!result.success) {
        return NextResponse.json(
          { success: false, error: result.error },
          { status: 400 }
        );
      }
      return NextResponse.json({ success: true, analytics: result.analytics });
    }

    if (type === 'multi' && campaignIds) {
      const ids = campaignIds.split(',');
      const result = await getMultiCampaignAnalytics(ids, companyId);
      if (!result.success) {
        return NextResponse.json(
          { success: false, error: result.error },
          { status: 400 }
        );
      }
      return NextResponse.json({ success: true, analytics: result.analytics });
    }

    if (campaignId) {
      const result = await getCampaignAnalytics(campaignId, companyId);
      if (!result.success) {
        return NextResponse.json(
          { success: false, error: result.error },
          { status: 400 }
        );
      }
      return NextResponse.json({ success: true, analytics: result.analytics });
    }

    return NextResponse.json(
      { success: false, error: "Invalid request parameters" },
      { status: 400 }
    );
  } catch (error: any) {
    console.error("Error fetching analytics:", error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
