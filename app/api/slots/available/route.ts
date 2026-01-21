import { NextRequest, NextResponse } from "next/server";
import { getAvailableSlots } from "@/lib/actions/slots.action";

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const campaignId = searchParams.get("campaignId");
    const startDate = searchParams.get("startDate");
    const endDate = searchParams.get("endDate");

    if (!campaignId) {
      return NextResponse.json(
        { error: "campaignId is required" },
        { status: 400 }
      );
    }

    const result = await getAvailableSlots(
      campaignId,
      startDate || undefined,
      endDate || undefined
    );

    if (!result.success) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }

    return NextResponse.json(
      {
        success: true,
        slots: result.slots,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error in get available slots API:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
