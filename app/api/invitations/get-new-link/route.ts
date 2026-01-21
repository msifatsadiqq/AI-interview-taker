import { NextRequest, NextResponse } from "next/server";
import { db } from "@/firebase/admin";

/**
 * API to get the new candidate link format for an existing invitation
 * This helps convert old interview IDs to new token-based links
 */
export async function POST(request: NextRequest) {
  try {
    const { interviewId } = await request.json();

    if (!interviewId) {
      return NextResponse.json(
        { error: "Interview ID is required" },
        { status: 400 }
      );
    }

    // Find invitation by interview ID
    const invitationsSnapshot = await db
      .collection("candidate-invitations")
      .where("interviewId", "==", interviewId)
      .limit(1)
      .get();

    if (invitationsSnapshot.empty) {
      return NextResponse.json(
        { error: "No invitation found for this interview ID" },
        { status: 404 }
      );
    }

    const invitationDoc = invitationsSnapshot.docs[0];
    const invitation = invitationDoc.data();
    const token = invitation.uniqueToken;

    if (!token) {
      return NextResponse.json(
        { error: "This invitation doesn't have a token. Please create a new invitation." },
        { status: 400 }
      );
    }

    // Generate new link
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000";
    const newLink = `${baseUrl}/interview/candidate/${token}`;

    // Update the invitation with the new link
    await db
      .collection("candidate-invitations")
      .doc(invitationDoc.id)
      .update({
        interviewLink: newLink,
        updatedAt: new Date().toISOString(),
      });

    return NextResponse.json({
      success: true,
      newLink,
      token,
      invitationId: invitationDoc.id,
    });
  } catch (error) {
    console.error("Error getting new link:", error);
    return NextResponse.json(
      { error: "Failed to get new link" },
      { status: 500 }
    );
  }
}
