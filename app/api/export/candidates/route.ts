import { NextRequest, NextResponse } from "next/server";
import { exportCandidatesToCSV } from "@/lib/actions/export.action";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { companyId, filters, userId, userName } = body;

    if (!companyId || !userId || !userName) {
      return NextResponse.json(
        { success: false, error: "Missing required fields" },
        { status: 400 }
      );
    }

    const result = await exportCandidatesToCSV(
      companyId,
      filters || {},
      userId,
      userName
    );

    if (!result.success) {
      return NextResponse.json(
        { success: false, error: result.error },
        { status: 400 }
      );
    }

    // Return CSV data
    return new NextResponse(result.csvData, {
      status: 200,
      headers: {
        "Content-Type": "text/csv",
        "Content-Disposition": `attachment; filename="${result.filename}"`,
      },
    });
  } catch (error: any) {
    console.error("Error exporting candidates:", error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
