"use server";

import { db } from "@/firebase/admin";
import crypto from "crypto";
import { FieldValue } from "firebase-admin/firestore";
import { sendInvitationEmail } from "@/lib/services/email.service";
import { upsertCandidateProfile } from "@/lib/services/candidateProfile.service";
import type {
  CandidateInvitation,
  JobCampaign,
  InvitationStatus,
  BulkInviteParams,
  VerifyInvitationTokenParams,
  ScheduleInterviewParams,
  InterviewSlot,
} from "@/types";

/**
 * Generate a unique, secure token for interview invitations
 */
function generateUniqueToken(): string {
  return crypto.randomBytes(32).toString("hex");
}

/**
 * Generate interview link for a candidate
 */
function generateInterviewLink(token: string): string {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  return `${baseUrl}/interview/candidate/${token}`;
}

/**
 * Calculate expiry date based on campaign settings
 */
function calculateExpiryDate(hours: number): string {
  const expiryDate = new Date();
  expiryDate.setHours(expiryDate.getHours() + hours);
  return expiryDate.toISOString();
}

/**
 * Send bulk invitations to candidates
 */
export async function bulkInviteCandidates(
  params: BulkInviteParams
): Promise<{
  success: boolean;
  invitationIds?: string[];
  failedEmails?: string[];
  error?: string;
}> {
  try {
    const { campaignId, userId, candidates, sendImmediately = true } = params;

    // Verify campaign exists and user has access
    const campaignDoc = await db
      .collection("job-campaigns")
      .doc(campaignId)
      .get();

    if (!campaignDoc.exists) {
      return { success: false, error: "Campaign not found" };
    }

    const campaign = campaignDoc.data() as Omit<JobCampaign, "id">;

    // Verify user has permission to invite candidates for this company's campaign
    const { requireCompanyPermission } = await import('@/lib/authorization/companyAuth');
    await requireCompanyPermission({ companyId: campaign.companyId, userId, permission: 'campaign.update' });

    // Check if campaign has reached max candidates
    if (
      campaign.maxCandidates &&
      campaign.totalInvitations + candidates.length > campaign.maxCandidates
    ) {
      return {
        success: false,
        error: `Campaign has reached maximum candidates limit (${campaign.maxCandidates})`,
      };
    }

    const invitationIds: string[] = [];
    const failedEmails: string[] = [];

    console.log('📧 Processing bulk invitations for candidates:', JSON.stringify(candidates.map(c => ({ email: c.email, name: c.name })), null, 2));

    // Create invitation records for each candidate
    for (const candidate of candidates) {
      try {
        console.log(`📨 Processing invitation for: ${candidate.email}`);
        
        // Check if candidate already invited to this campaign
        const existingInvite = await db
          .collection("candidate-invitations")
          .where("campaignId", "==", campaignId)
          .where("candidateEmail", "==", candidate.email)
          .get();

        if (!existingInvite.empty) {
          console.log(
            `Candidate ${candidate.email} already invited to this campaign`
          );
          failedEmails.push(candidate.email);
          continue;
        }

        const token = generateUniqueToken();
        const interviewLink = generateInterviewLink(token);
        const expiresAt = calculateExpiryDate(campaign.interviewLinkExpiryHours);

        const invitation: any = {
          campaignId,
          candidateEmail: candidate.email,
          candidateName: candidate.name || null,
          candidatePhone: candidate.phone || null,
          uniqueToken: token,
          interviewLink,
          expiresAt,
          attemptsUsed: 0,
          status: sendImmediately ? "sent" : "pending",
          reminderCount: 0,
          shortlisted: false,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };

        // Only add optional fields if they have values (not undefined)
        if (candidate.resumeUrl) invitation.resumeUrl = candidate.resumeUrl;
        if (candidate.additionalInfo) invitation.additionalInfo = candidate.additionalInfo;
        if (sendImmediately) invitation.sentAt = new Date().toISOString();

        const invitationRef = await db
          .collection("candidate-invitations")
          .add(invitation);

        invitationIds.push(invitationRef.id);

        // Create candidate profile immediately when invitation is sent
        try {
          await upsertCandidateProfile(candidate.email, campaignId, {
            name: candidate.name,
            phone: candidate.phone,
          });
          console.log(`✅ Created/updated candidate profile for: ${candidate.email}`);
        } catch (profileError) {
          console.error(`❌ Error creating candidate profile for ${candidate.email}:`, profileError);
          // Don't fail the invitation if profile creation fails
        }

        // Send email if required
        if (sendImmediately && campaign.sendInvitationEmail) {
          console.log(`📧 Attempting to send email to: ${candidate.email}`);
          console.log(`📧 Email params:`, {
            to: candidate.email,
            candidateName: candidate.name || candidate.email,
            campaignTitle: campaign.title || campaign.jobTitle,
            jobTitle: campaign.jobTitle,
            interviewLink: interviewLink,
          });
          
          try {
            const emailResult = await sendInvitationEmail({
              to: candidate.email,
              candidateName: candidate.name || candidate.email,
              campaignTitle: campaign.title || campaign.jobTitle,
              jobTitle: campaign.jobTitle,
              interviewLink: interviewLink,
              expiresAt: expiresAt,
              companyName: "AI Interview Platform", // You can add this to campaign schema later
            });

            if (emailResult.success) {
              console.log(`✅ Email sent successfully to ${candidate.email} with messageId:`, emailResult.messageId);
            } else {
              console.error(`❌ Failed to send email to ${candidate.email}:`, emailResult.error);
            }
          } catch (emailError) {
            console.error(`❌ Error sending email to ${candidate.email}:`, emailError);
            // Don't fail the invitation creation if email fails
          }
        } else {
          console.log(`⏭️ Skipping email for ${candidate.email}. sendImmediately=${sendImmediately}, campaign.sendInvitationEmail=${campaign.sendInvitationEmail}`);
        }
      } catch (error) {
        console.error(
          `Error creating invitation for ${candidate.email}:`,
          error
        );
        failedEmails.push(candidate.email);
      }
    }

    // Update campaign total invitations count
    await db
      .collection("job-campaigns")
      .doc(campaignId)
      .update({
        totalInvitations: FieldValue.increment(invitationIds.length),
        updatedAt: new Date().toISOString(),
      });

    return {
      success: true,
      invitationIds,
      failedEmails: failedEmails.length > 0 ? failedEmails : undefined,
    };
  } catch (error) {
    console.error("Error sending bulk invitations:", error);
    return { success: false, error: "Failed to send invitations" };
  }
}

/**
 * Verify invitation token and get invitation details
 */
export async function verifyInvitationToken(
  params: VerifyInvitationTokenParams
): Promise<{
  success: boolean;
  invitation?: CandidateInvitation;
  campaign?: JobCampaign;
  error?: string;
  expired?: boolean;
}> {
  try {
    const { token } = params;

    // Find invitation by token
    const invitationSnapshot = await db
      .collection("candidate-invitations")
      .where("uniqueToken", "==", token)
      .limit(1)
      .get();

    if (invitationSnapshot.empty) {
      return { success: false, error: "Invalid invitation token" };
    }

    const invitationDoc = invitationSnapshot.docs[0];
    const invitation = {
      id: invitationDoc.id,
      ...(invitationDoc.data() as Omit<CandidateInvitation, "id">),
    };

    // Check if invitation has expired
    const now = new Date();
    const expiryDate = new Date(invitation.expiresAt);

    if (now > expiryDate) {
      // Update status to expired
      await db.collection("candidate-invitations").doc(invitation.id).update({
        status: "expired",
        updatedAt: new Date().toISOString(),
      });

      return {
        success: false,
        error: "Invitation link has expired",
        expired: true,
      };
    }

    // Check if invitation has been cancelled
    if (invitation.status === "cancelled") {
      return { success: false, error: "Invitation has been cancelled" };
    }

    // Get campaign details
    const campaignDoc = await db
      .collection("job-campaigns")
      .doc(invitation.campaignId)
      .get();

    if (!campaignDoc.exists) {
      return { success: false, error: "Associated campaign not found" };
    }

    const campaign = {
      id: campaignDoc.id,
      ...(campaignDoc.data() as Omit<JobCampaign, "id">),
    };

    // Check if campaign is active
    if (campaign.status !== "active") {
      return {
        success: false,
        error: "Campaign is no longer active",
      };
    }

    return { success: true, invitation, campaign };
  } catch (error) {
    console.error("Error verifying invitation token:", error);
    return { success: false, error: "Failed to verify invitation" };
  }
}

/**
 * Get all invitations for a campaign
 */
export async function getCampaignInvitations(
  campaignId: string,
  userId: string,
  filters?: {
    status?: InvitationStatus;
    limit?: number;
    offset?: number;
  }
): Promise<{
  success: boolean;
  invitations?: CandidateInvitation[];
  error?: string;
}> {
  try {
    // Verify campaign ownership
    const campaignDoc = await db
      .collection("job-campaigns")
      .doc(campaignId)
      .get();

    if (!campaignDoc.exists) {
      return { success: false, error: "Campaign not found" };
    }

    const campaign = campaignDoc.data() as Omit<JobCampaign, "id">;

    // Verify user has permission to view invitations for this company's campaign
    const { requireCompanyPermission } = await import('@/lib/authorization/companyAuth');
    await requireCompanyPermission({ companyId: campaign.companyId, userId, permission: 'campaign.read' });

    // Build query - simplified to avoid Firestore index requirements
    console.log("Building query for campaignId:", campaignId);
    console.log("Filters:", filters);
    
    let query: any = db
      .collection("candidate-invitations")
      .where("campaignId", "==", campaignId);

    // Apply filters - keeping it simple
    if (filters?.status) {
      query = query.where("status", "==", filters.status);
    }

    if (filters?.limit) {
      query = query.limit(filters.limit);
    }

    console.log("About to execute query...");
    const snapshot = await query.get();
    console.log("Query executed successfully, docs count:", snapshot.docs.length);

    let invitations: CandidateInvitation[] = snapshot.docs.map((doc: any) => ({
      id: doc.id,
      ...(doc.data() as Omit<CandidateInvitation, "id">),
    }));

    // Sort in-memory by creation date (newest first)
    invitations.sort((a, b) => {
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });

    // Apply offset if specified (after sorting)
    if (filters?.offset) {
      invitations = invitations.slice(filters.offset);
    }

    console.log("Returning invitations:", invitations.length);
    return { success: true, invitations };
  } catch (error: any) {
    console.error("Error fetching campaign invitations:", error);
    const errorMessage = error?.message || "Failed to fetch invitations";
    console.error("Detailed error:", errorMessage);
    return { success: false, error: errorMessage };
  }
}

/**
 * Schedule interview for a candidate
 */
export async function scheduleInterview(
  params: ScheduleInterviewParams
): Promise<{ success: boolean; error?: string }> {
  try {
    const { invitationId, slotId, candidateEmail } = params;

    // Get invitation
    const invitationDoc = await db
      .collection("candidate-invitations")
      .doc(invitationId)
      .get();

    if (!invitationDoc.exists) {
      return { success: false, error: "Invitation not found" };
    }

    const invitation = invitationDoc.data() as Omit<
      CandidateInvitation,
      "id"
    >;

    // Verify email matches
    if (invitation.candidateEmail !== candidateEmail) {
      return { success: false, error: "Email mismatch" };
    }

    // Get slot
    const slotDoc = await db.collection("interview-slots").doc(slotId).get();

    if (!slotDoc.exists) {
      return { success: false, error: "Slot not found" };
    }

    const slot = slotDoc.data() as Omit<InterviewSlot, "id">;

    // Check if slot is available
    if (slot.status !== "available") {
      return { success: false, error: "Slot is not available" };
    }

    // Check if slot belongs to the same campaign
    if (slot.campaignId !== invitation.campaignId) {
      return { success: false, error: "Slot does not belong to this campaign" };
    }

    // Update slot
    await db.collection("interview-slots").doc(slotId).update({
      status: "booked",
      candidateInvitationId: invitationId,
      currentBookings: FieldValue.increment(1),
      updatedAt: new Date().toISOString(),
    });

    // Update invitation
    await db.collection("candidate-invitations").doc(invitationId).update({
      scheduledSlotId: slotId,
      scheduledStartTime: slot.startTime,
      scheduledEndTime: slot.endTime,
      status: "scheduled",
      updatedAt: new Date().toISOString(),
    });

    return { success: true };
  } catch (error) {
    console.error("Error scheduling interview:", error);
    return { success: false, error: "Failed to schedule interview" };
  }
}

/**
 * Cancel invitation
 */
export async function cancelInvitation(
  invitationId: string,
  userId: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const invitationDoc = await db
      .collection("candidate-invitations")
      .doc(invitationId)
      .get();

    if (!invitationDoc.exists) {
      return { success: false, error: "Invitation not found" };
    }

    const invitation = invitationDoc.data() as Omit<
      CandidateInvitation,
      "id"
    >;

    // Verify campaign ownership
    const campaignDoc = await db
      .collection("job-campaigns")
      .doc(invitation.campaignId)
      .get();

    if (!campaignDoc.exists) {
      return { success: false, error: "Campaign not found" };
    }

    const campaign = campaignDoc.data() as Omit<JobCampaign, "id">;

    // Verify user has permission to cancel invitation for this company's campaign
    const { requireCompanyPermission } = await import('@/lib/authorization/companyAuth');
    await requireCompanyPermission({ companyId: campaign.companyId, userId, permission: 'campaign.update' });

    // If scheduled, release the slot
    if (invitation.scheduledSlotId) {
      await db
        .collection("interview-slots")
        .doc(invitation.scheduledSlotId)
        .update({
          status: "available",
          candidateInvitationId: FieldValue.delete(),
          currentBookings: FieldValue.increment(-1),
          updatedAt: new Date().toISOString(),
        });
    }

    // Update invitation
    await db.collection("candidate-invitations").doc(invitationId).update({
      status: "cancelled",
      updatedAt: new Date().toISOString(),
    });

    return { success: true };
  } catch (error) {
    console.error("Error cancelling invitation:", error);
    return { success: false, error: "Failed to cancel invitation" };
  }
}

/**
 * Resend invitation email
 */
export async function resendInvitation(
  invitationId: string,
  userId: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const invitationDoc = await db
      .collection("candidate-invitations")
      .doc(invitationId)
      .get();

    if (!invitationDoc.exists) {
      return { success: false, error: "Invitation not found" };
    }

    const invitation = invitationDoc.data() as Omit<
      CandidateInvitation,
      "id"
    >;

    // Verify campaign ownership
    const campaignDoc = await db
      .collection("job-campaigns")
      .doc(invitation.campaignId)
      .get();

    if (!campaignDoc.exists) {
      return { success: false, error: "Campaign not found" };
    }

    const campaign = campaignDoc.data() as Omit<JobCampaign, "id">;

    // Verify user has permission to resend invitation for this company's campaign
    const { requireCompanyPermission } = await import('@/lib/authorization/companyAuth');
    await requireCompanyPermission({ companyId: campaign.companyId, userId, permission: 'campaign.update' });

    // Check if invitation is expired
    const now = new Date();
    const expiryDate = new Date(invitation.expiresAt);

    if (now > expiryDate) {
      return { success: false, error: "Invitation has expired" };
    }

    // Update invitation
    await db.collection("candidate-invitations").doc(invitationId).update({
      status: "sent",
      sentAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });

    // Send email notification
    if (campaign.sendInvitationEmail) {
      const { sendInvitationEmail } = await import('@/lib/services/email.service');
      
      // Build interview link
      const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
      const interviewLink = `${baseUrl}/interview/${invitation.uniqueToken}`;
      
      try {
        const emailResult = await sendInvitationEmail({
          to: invitation.candidateEmail,
          candidateName: invitation.candidateName || invitation.candidateEmail,
          campaignTitle: campaign.title || campaign.jobTitle,
          jobTitle: campaign.jobTitle,
          interviewLink: interviewLink,
          expiresAt: invitation.expiresAt,
          companyName: "AI Interview Platform",
        });
        
        if (!emailResult.success) {
          console.error('Failed to send email:', emailResult.error);
        }
      } catch (emailError) {
        console.error('Error sending invitation email:', emailError);
        // Don't fail the whole operation if email fails
      }
    }

    return { success: true };
  } catch (error) {
    console.error("Error resending invitation:", error);
    return { success: false, error: "Failed to resend invitation" };
  }
}

/**
 * Update invitation after interview completion
 */
export async function updateInvitationAfterInterview(
  invitationId: string,
  interviewId: string,
  feedbackId: string,
  score: number
): Promise<{ success: boolean; error?: string }> {
  try {
    const invitationDoc = await db
      .collection("candidate-invitations")
      .doc(invitationId)
      .get();

    if (!invitationDoc.exists) {
      return { success: false, error: "Invitation not found" };
    }

    const invitation = invitationDoc.data() as Omit<
      CandidateInvitation,
      "id"
    >;

    // Get campaign to check auto-shortlist settings
    const campaignDoc = await db
      .collection("job-campaigns")
      .doc(invitation.campaignId)
      .get();

    if (!campaignDoc.exists) {
      return { success: false, error: "Campaign not found" };
    }

    const campaign = campaignDoc.data() as Omit<JobCampaign, "id">;

    // Determine if candidate should be shortlisted
    const shortlisted =
      campaign.autoShortlist && score >= campaign.screeningThreshold;

    // Update invitation
    await db.collection("candidate-invitations").doc(invitationId).update({
      interviewId,
      feedbackId,
      score,
      shortlisted,
      status: "completed",
      interviewCompletedAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });

    // Update campaign stats
    const updates: any = {
      completedInterviews: FieldValue.increment(1),
      updatedAt: new Date().toISOString(),
    };

    if (shortlisted) {
      updates.shortlistedCount = FieldValue.increment(1);
    }

    await db.collection("job-campaigns").doc(invitation.campaignId).update(updates);

    // Create or update candidate profile
    try {
      await upsertCandidateProfile(invitation.candidateEmail, invitation.campaignId, {
        name: invitation.candidateName || undefined,
        phone: invitation.candidatePhone || undefined,
        interviewScore: score,
        feedbackId,
        interviewId,
      });
    } catch (profileError) {
      console.error("Error creating/updating candidate profile:", profileError);
      // Don't fail the entire operation if profile creation fails
    }

    return { success: true };
  } catch (error) {
    console.error("Error updating invitation after interview:", error);
    return {
      success: false,
      error: "Failed to update invitation after interview",
    };
  }
}

/**
 * Mark interview as started
 */
export async function markInterviewStarted(
  invitationId: string
): Promise<{ success: boolean; error?: string }> {
  try {
    await db.collection("candidate-invitations").doc(invitationId).update({
      interviewStartedAt: new Date().toISOString(),
      attemptsUsed: FieldValue.increment(1),
      updatedAt: new Date().toISOString(),
    });

    return { success: true };
  } catch (error) {
    console.error("Error marking interview as started:", error);
    return { success: false, error: "Failed to mark interview as started" };
  }
}
