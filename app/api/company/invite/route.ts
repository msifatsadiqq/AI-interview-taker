import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { auth } from "@/firebase/admin";
import { inviteCompanyMember } from "@/lib/actions/company.action";

export async function POST(request: NextRequest) {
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

    // Get request body
    const body = await request.json();
    const { companyId, email, name, role } = body;

    if (!companyId || !email) {
      return NextResponse.json(
        { error: "Company ID and email are required" },
        { status: 400 }
      );
    }

    // Invite member
    const result = await inviteCompanyMember({
      companyId,
      email,
      userId, // inviter
      roles: [role || "hr"],
    });

    if (!result.success) {
      return NextResponse.json(
        { error: result.error || "Failed to send invitation" },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      invitationId: result.invitationId,
    });
  } catch (error: any) {
    console.error("Error inviting company member:", error);
    return NextResponse.json(
      { error: error.message || "Failed to send invitation" },
      { status: 500 }
    );
  }
}
