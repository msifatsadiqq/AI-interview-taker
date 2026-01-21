import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { auth } from "@/firebase/admin";
import { listCompanyMembers } from "@/lib/actions/company.action";

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // Get current user from session
    const cookieStore = await cookies();
    const sessionCookie = cookieStore.get("session")?.value;

    if (!sessionCookie) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const decodedClaims = await auth.verifySessionCookie(sessionCookie, true);
    const userId = decodedClaims.uid;

    const companyId = params.id;

    // List company members
    const result = await listCompanyMembers({
      companyId,
      userId,
    });

    if (!result.success) {
      return NextResponse.json(
        { error: result.error || "Failed to fetch members" },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      members: result.members || [],
    });
  } catch (error: any) {
    console.error("Error fetching company members:", error);
    return NextResponse.json(
      { error: error.message || "Failed to fetch members" },
      { status: 500 }
    );
  }
}
