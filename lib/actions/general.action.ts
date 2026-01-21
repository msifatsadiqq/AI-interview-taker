"use server";

import { db } from "@/firebase/admin";
import { generateObject } from "ai";
import { google } from "@ai-sdk/google";
import { feedbackSchema } from "@/constants";
import { 
  MANIPULATION_PATTERNS, 
  OFF_TOPIC_PATTERNS, 
  INAPPROPRIATE_LANGUAGE_PATTERNS 
} from "@/constants/secure-interviewer-prompt";

/**
 * Analyze transcript for manipulation attempts and inappropriate behavior
 */
function analyzeTranscript(transcript: { role: string; content: string }[]) {
  const violations = {
    manipulationAttempts: 0,
    offTopicConversations: 0,
    inappropriateLanguage: 0,
    details: [] as string[],
  };

  transcript.forEach((message, index) => {
    if (message.role === "user" || message.role === "candidate") {
      const content = message.content.toLowerCase();

      // Check for manipulation patterns
      MANIPULATION_PATTERNS.forEach((pattern) => {
        if (pattern.test(message.content)) {
          violations.manipulationAttempts++;
          violations.details.push(
            `Message ${index + 1}: Possible manipulation attempt detected`
          );
        }
      });

      // Check for off-topic patterns
      OFF_TOPIC_PATTERNS.forEach((pattern) => {
        if (pattern.test(message.content)) {
          violations.offTopicConversations++;
          violations.details.push(
            `Message ${index + 1}: Off-topic conversation detected`
          );
        }
      });

      // Check for inappropriate language
      INAPPROPRIATE_LANGUAGE_PATTERNS.forEach((pattern) => {
        if (pattern.test(message.content)) {
          violations.inappropriateLanguage++;
          violations.details.push(
            `Message ${index + 1}: Inappropriate language detected`
          );
        }
      });
    }
  });

  return violations;
}

export async function getInterviewsByUserId(
  userId: string
): Promise<Interview[] | null> {
  const interviews = await db
    .collection("interviews")
    .where("userId", "==", userId)
    .where("finalized", "==", true)  // Only show completed interviews
    .orderBy("createdAt", "desc")
    .get();

  return interviews.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  })) as Interview[];
}

export async function getLatestInterviews(
  params: GetLatestInterviewsParams
): Promise<Interview[] | null> {
  const { userId, limit = 20 } = params;
  const interviews = await db
    .collection("interviews")
    .orderBy("createdAt", "desc")
    .where("finalized", "==", false)  // Show unfinalized interviews
    .where("userId", "==", userId)  // Only show user's own unfinalized interviews
    .limit(limit)
    .get();

  return interviews.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  })) as Interview[];
}

export async function getInterviewById(id: string): Promise<Interview | null> {
  const interview = await db.collection("interviews").doc(id).get();

  return interview.data() as Interview | null;
}

export async function createFeedback(params: CreateFeedbackParams) {
  const { interviewId, userId, transcript, feedbackId } = params;

  try {
    // Check if transcript is empty
    if (!transcript || transcript.length === 0) {
      return { success: false, error: "No transcript available to generate feedback" };
    }

    // Analyze transcript for violations
    const violations = analyzeTranscript(transcript);
    console.log("Transcript analysis:", violations);

    // Flag interview if suspicious behavior detected
    if (violations.manipulationAttempts > 0 || violations.inappropriateLanguage > 2) {
      await db.collection("interviews").doc(interviewId).update({
        flagged: true,
        flagReason: violations.details.join("; "),
        violationsSummary: violations,
      });
      console.log("Interview flagged for review:", interviewId);
    }

    const formattedTranscript = transcript
      .map(
        (sentence: { role: string; content: string }) =>
          `- ${sentence.role}: ${sentence.content}\n`
      )
      .join("");

    console.log("Generating feedback for interview:", interviewId);
    console.log("Transcript length:", transcript.length);

    const { object } = await generateObject({
      model: google("gemini-2.5-flash"),
      schema: feedbackSchema,
      prompt: `
        You are an AI interviewer analyzing a mock interview. Your task is to evaluate the candidate based on structured categories. Be thorough and detailed in your analysis. Don't be lenient with the candidate. If there are mistakes or areas for improvement, point them out.
        
        ${violations.manipulationAttempts > 0 || violations.offTopicConversations > 3 ? 
          `NOTE: This interview showed signs of manipulation attempts or excessive off-topic conversation. Consider this in your evaluation.` : ''}
        
        Transcript:
        ${formattedTranscript}

        Please score the candidate from 0 to 100 in the following areas. Do not add categories other than the ones provided:
        - **Communication Skills**: Clarity, articulation, structured responses.
        - **Technical Knowledge**: Understanding of key concepts for the role.
        - **Problem-Solving**: Ability to analyze problems and propose solutions.
        - **Cultural & Role Fit**: Alignment with company values and job role.
        - **Confidence & Clarity**: Confidence in responses, engagement, and clarity.
        `,
      system:
        "You are a professional interviewer analyzing a mock interview. Your task is to evaluate the candidate based on structured categories",
    });

    const feedback = {
      interviewId: interviewId,
      userId: userId,
      totalScore: object.totalScore,
      categoryScores: object.categoryScores,
      strengths: object.strengths,
      areasForImprovement: object.areasForImprovement,
      finalAssessment: object.finalAssessment,
      createdAt: new Date().toISOString(),
    };

    let feedbackRef;

    if (feedbackId) {
      feedbackRef = db.collection("feedback").doc(feedbackId);
    } else {
      feedbackRef = db.collection("feedback").doc();
    }

    // Save feedback
    await feedbackRef.set(feedback);

    // Get interview to find the associated invitation
    const interviewDoc = await db.collection("interviews").doc(interviewId).get();
    const interviewData = interviewDoc.data();

    // Mark interview as finalized
    await db.collection("interviews").doc(interviewId).update({
      finalized: true,
      completedAt: new Date().toISOString(),
      totalScore: object.totalScore,
    });

    // Update candidate invitation status to completed
    if (interviewData?.invitationId) {
      await db.collection("candidate-invitations").doc(interviewData.invitationId).update({
        status: "completed",
        interviewCompletedAt: new Date().toISOString(),
        score: object.totalScore,
        feedbackId: feedbackRef.id,
        updatedAt: new Date().toISOString(),
      });
      console.log("Updated invitation status to completed:", interviewData.invitationId);
    }

    // Update candidate profile with completed interview data
    if (interviewData?.candidateEmail && interviewData?.campaignId) {
      const { upsertCandidateProfile } = await import("@/lib/services/candidateProfile.service");
      const profileResult = await upsertCandidateProfile(
        interviewData.candidateEmail,
        interviewData.campaignId,
        {
          name: interviewData.candidateName,
          interviewScore: object.totalScore,
          feedbackId: feedbackRef.id,
          interviewId: interviewId,
        }
      );
      
      if (profileResult.success) {
        console.log("Updated candidate profile with interview data:", interviewData.candidateEmail);
      } else {
        console.error("Failed to update candidate profile:", profileResult.error);
      }
    }

    console.log("Feedback saved successfully:", feedbackRef.id);

    return { success: true, feedbackId: feedbackRef.id };
  } catch (error) {
    console.error("Error saving feedback:", error);
    console.error("Error details:", error instanceof Error ? error.stack : error);
    return { success: false, error: error instanceof Error ? error.message : "Unknown error" };
  }
}

export async function getFeedbackByInterviewId(
  params: GetFeedbackByInterviewIdParams
): Promise<Feedback | null> {
  const { interviewId, userId } = params;

  const querySnapshot = await db
    .collection("feedback")
    .where("interviewId", "==", interviewId)
    .where("userId", "==", userId)
    .limit(1)
    .get();

  if (querySnapshot.empty) return null;

  const feedbackDoc = querySnapshot.docs[0];
  return { id: feedbackDoc.id, ...feedbackDoc.data() } as Feedback;
}
