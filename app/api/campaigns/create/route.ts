import { NextRequest, NextResponse } from "next/server";
import { createCampaign } from "@/lib/actions/campaign.action";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const result = await createCampaign(body);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error },
        { status: 400 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        campaignId: result.campaignId,
        message: "Campaign created successfully",
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error in create campaign API:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
