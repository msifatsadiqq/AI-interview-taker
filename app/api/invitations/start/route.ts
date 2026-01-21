import { NextRequest, NextResponse } from "next/server";
import { db } from "@/firebase/admin";

export async function POST(request: NextRequest) {
  try {
    const { invitationId, campaignId } = await request.json();

    if (!invitationId || !campaignId) {
      return NextResponse.json(
        { error: "Invitation ID and Campaign ID are required" },
        { status: 400 }
      );
    }

    // Get the invitation
    const invitationDoc = await db
      .collection("candidate-invitations")
      .doc(invitationId)
      .get();

    if (!invitationDoc.exists) {
      return NextResponse.json(
        { error: "Invitation not found" },
        { status: 404 }
      );
    }

    const invitation = invitationDoc.data();

    // Check if already completed
    if (invitation?.status === "completed") {
      return NextResponse.json(
        { error: "Interview already completed" },
        { status: 400 }
      );
    }

    // Get the campaign
    const campaignDoc = await db
      .collection("job-campaigns")
      .doc(campaignId)
      .get();

    if (!campaignDoc.exists) {
      return NextResponse.json(
        { error: "Campaign not found" },
        { status: 404 }
      );
    }

    const campaign = campaignDoc.data();

    // Create interview record
    const interview = {
      userId: campaign?.userId || "candidate-user",
      role: campaign?.jobTitle || "Interview",
      type: "campaign",
      techstack: campaign?.requiredSkills || [],
      questions: campaign?.interviewQuestions || [],
      coverImage: "/covers/default.png",
      campaignId,
      invitationId,
      candidateEmail: invitation?.candidateEmail,
      candidateName: invitation?.candidateName,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const interviewRef = await db.collection("interviews").add(interview);

    // Update invitation status to in-progress
    await db
      .collection("candidate-invitations")
      .doc(invitationId)
      .update({
        status: "in-progress",
        interviewId: interviewRef.id,
        interviewStartedAt: new Date().toISOString(),
        attemptsUsed: (invitation?.attemptsUsed || 0) + 1,
        updatedAt: new Date().toISOString(),
      });

    return NextResponse.json({
      success: true,
      interviewId: interviewRef.id,
      interview: {
        id: interviewRef.id,
        ...interview,
      },
      message: "Interview started successfully",
    });
  } catch (error) {
    console.error("Error starting interview:", error);
    return NextResponse.json(
      { error: "Failed to start interview" },
      { status: 500 }
    );
  }
}
