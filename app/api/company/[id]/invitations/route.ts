import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { auth, db } from "@/firebase/admin";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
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

    const { id: companyId } = await params;

    // Verify user has access to this company
    const memberSnapshot = await db
      .collection("company-members")
      .where("companyId", "==", companyId)
      .where("userId", "==", userId)
      .limit(1)
      .get();

    if (memberSnapshot.empty) {
      return NextResponse.json(
        { error: "Unauthorized - not a company member" },
        { status: 403 }
      );
    }

    // Get pending invitations for this company
    const invitationsSnapshot = await db
      .collection("company-invitations")
      .where("companyId", "==", companyId)
      .where("status", "==", "pending")
      .get();

    const invitations = invitationsSnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));

    return NextResponse.json({
      success: true,
      invitations,
    });
  } catch (error: any) {
    console.error("Error fetching invitations:", error);
    return NextResponse.json(
      { error: error.message || "Failed to fetch invitations" },
      { status: 500 }
    );
  }
}
