import { NextRequest, NextResponse } from "next/server";
import { db } from "@/firebase/admin";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const token = searchParams.get("token");

    if (!token) {
      return NextResponse.json(
        { success: false, error: "Token is required" },
        { status: 400 }
      );
    }

    // Find invitation by token
    const snapshot = await db
      .collection("company-invitations")
      .where("token", "==", token)
      .limit(1)
      .get();

    if (snapshot.empty) {
      return NextResponse.json(
        { success: false, error: "Invalid invitation token" },
        { status: 404 }
      );
    }

    const invitationDoc = snapshot.docs[0];
    const invitation = invitationDoc.data();

    // Check if already accepted
    if (invitation.status !== "pending") {
      return NextResponse.json(
        { success: false, error: "This invitation has already been used" },
        { status: 400 }
      );
    }

    // Check if expired
    if (new Date(invitation.expiresAt) < new Date()) {
      return NextResponse.json(
        { success: false, error: "This invitation has expired" },
        { status: 400 }
      );
    }

    // Get company details
    const companyDoc = await db.collection("companies").doc(invitation.companyId).get();
    const companyData = companyDoc.exists ? companyDoc.data() : null;

    return NextResponse.json({
      success: true,
      invitation: {
        email: invitation.email,
        role: invitation.roles?.[0] || "hr",
        companyName: companyData?.name || "Unknown Company",
        expiresAt: invitation.expiresAt,
      },
    });
  } catch (error: any) {
    console.error("Error verifying invitation:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to verify invitation" },
      { status: 500 }
    );
  }
}
