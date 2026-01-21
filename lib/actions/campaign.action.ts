"use server";

import { db } from "@/firebase/admin";
import { requireCompanyPermission } from "@/lib/authorization/companyAuth";

// Type imports
type JobCampaign = import("@/types/index.d").JobCampaign;
type CreateCampaignParams = import("@/types/index.d").CreateCampaignParams;
type UpdateCampaignParams = import("@/types/index.d").UpdateCampaignParams;
type CampaignStatus = import("@/types/index.d").CampaignStatus;
type CampaignAnalytics = import("@/types/index.d").CampaignAnalytics;
type CandidateInvitation = import("@/types/index.d").CandidateInvitation;

/**
 * Create a new job campaign for bulk interviews
 */
export async function createCampaign(
  params: CreateCampaignParams
): Promise<{ success: boolean; campaignId?: string; error?: string }> {
  try {
    const {
      companyId,
      userId,
      title,
      jobTitle,
      department,
      level,
      description,
      requiredSkills,
      interviewQuestions,
      screeningThreshold,
      autoShortlist,
      maxCandidates,
      interviewDuration,
      allowRescheduling,
      requiresScheduling,
      campaignStartDate,
      campaignEndDate,
      interviewLinkExpiryHours,
      sendInvitationEmail,
      sendReminderEmail,
      reminderHoursBefore,
      timezone,
    } = params;

    // Validation
    if (!companyId || !userId || !title || !jobTitle) {
      return { success: false, error: "Missing required fields" };
    }

    // Authorization check
    await requireCompanyPermission({ companyId, userId, permission: 'campaign.create' });

    if (screeningThreshold < 0 || screeningThreshold > 100) {
      return {
        success: false,
        error: "Screening threshold must be between 0 and 100",
      };
    }

    const campaign: Omit<JobCampaign, "id"> = {
      companyId,
      userId,
      title,
      jobTitle,
      department,
      level,
      description,
      requiredSkills,
      interviewQuestions,
      screeningThreshold,
      autoShortlist,
      maxCandidates,
      interviewDuration,
      allowRescheduling,
      requiresScheduling,
      campaignStartDate,
      campaignEndDate,
      interviewLinkExpiryHours,
      sendInvitationEmail,
      sendReminderEmail,
      reminderHoursBefore,
      timezone: timezone || "UTC",
      status: "draft",
      totalInvitations: 0,
      completedInterviews: 0,
      shortlistedCount: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const campaignRef = await db.collection("job-campaigns").add(campaign);

    return { success: true, campaignId: campaignRef.id };
  } catch (error) {
    console.error("Error creating campaign:", error);
    return { success: false, error: "Failed to create campaign" };
  }
}

/**
 * Get campaign by ID
 */
export async function getCampaignById(
  campaignId: string,
  userId: string
): Promise<{ success: boolean; campaign?: JobCampaign; error?: string }> {
  try {
    const campaignDoc = await db
      .collection("job-campaigns")
      .doc(campaignId)
      .get();

    if (!campaignDoc.exists) {
      console.error("Campaign not found:", campaignId);
      return { success: false, error: "Campaign not found" };
    }

    const campaign = campaignDoc.data() as Omit<JobCampaign, "id">;

    // Verify user has permission to access this company's campaign
    await requireCompanyPermission({ companyId: campaign.companyId, userId, permission: 'campaign.read' });

    return {
      success: true,
      campaign: { id: campaignDoc.id, ...campaign },
    };
  } catch (error) {
    console.error("Error fetching campaign:", error);
    return { success: false, error: "Failed to fetch campaign" };
  }
}

/**
 * Get all campaigns for a company (multi-tenant isolation)
 */
export async function getUserCampaigns(
  companyId: string,
  filters?: {
    status?: CampaignStatus;
    limit?: number;
    offset?: number;
  }
): Promise<{ success: boolean; campaigns?: JobCampaign[]; error?: string }> {
  try {
    // Filter by companyId for true multi-tenant data isolation
    let query = db
      .collection("job-campaigns")
      .where("companyId", "==", companyId)
      .orderBy("createdAt", "desc");

    if (filters?.status) {
      query = query.where("status", "==", filters.status);
    }

    if (filters?.limit) {
      query = query.limit(filters.limit);
    }

    if (filters?.offset) {
      query = query.offset(filters.offset);
    }

    const snapshot = await query.get();

    const campaigns: JobCampaign[] = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...(doc.data() as Omit<JobCampaign, "id">),
    }));

    return { success: true, campaigns };
  } catch (error) {
    console.error("Error fetching campaigns:", error);
    return { success: false, error: "Failed to fetch campaigns" };
  }
}

/**
 * Update campaign
 */
export async function updateCampaign(
  params: UpdateCampaignParams
): Promise<{ success: boolean; error?: string }> {
  try {
    const { campaignId, userId, updates } = params;

    // First, verify ownership
    const campaignDoc = await db
      .collection("job-campaigns")
      .doc(campaignId)
      .get();

    if (!campaignDoc.exists) {
      return { success: false, error: "Campaign not found" };
    }

    const campaign = campaignDoc.data() as Omit<JobCampaign, "id">;

    // Verify user has permission to update this company's campaign
    await requireCompanyPermission({ companyId: campaign.companyId, userId, permission: 'campaign.update' });

    // Update campaign
    await db
      .collection("job-campaigns")
      .doc(campaignId)
      .update({
        ...updates,
        updatedAt: new Date().toISOString(),
      });

    return { success: true };
  } catch (error) {
    console.error("Error updating campaign:", error);
    return { success: false, error: "Failed to update campaign" };
  }
}

/**
 * Delete campaign (soft delete by archiving)
 */
export async function deleteCampaign(
  campaignId: string,
  userId: string
): Promise<{ success: boolean; error?: string }> {
  try {
    // Verify ownership
    const campaignDoc = await db
      .collection("job-campaigns")
      .doc(campaignId)
      .get();

    if (!campaignDoc.exists) {
      return { success: false, error: "Campaign not found" };
    }

    const campaignData = campaignDoc.data() as Omit<JobCampaign, "id">;

    // Verify user has permission to delete this company's campaign (uses update permission)
    await requireCompanyPermission({ companyId: campaignData.companyId, userId, permission: 'campaign.update' });

    // Soft delete by archiving
    await db.collection("job-campaigns").doc(campaignId).update({
      status: "archived",
      updatedAt: new Date().toISOString(),
    });

    return { success: true };
  } catch (error) {
    console.error("Error deleting campaign:", error);
    return { success: false, error: "Failed to delete campaign" };
  }
}

/**
 * Activate a campaign (change status from draft to active)
 */
export async function activateCampaign(
  campaignId: string,
  userId: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const campaignDoc = await db
      .collection("job-campaigns")
      .doc(campaignId)
      .get();

    if (!campaignDoc.exists) {
      return { success: false, error: "Campaign not found" };
    }

    const campaign = campaignDoc.data() as Omit<JobCampaign, "id">;

    // Verify user has permission to activate this company's campaign
    await requireCompanyPermission({ companyId: campaign.companyId, userId, permission: 'campaign.update' });

    if (campaign.status === "active") {
      return { success: false, error: "Campaign is already active" };
    }

    await db.collection("job-campaigns").doc(campaignId).update({
      status: "active",
      updatedAt: new Date().toISOString(),
    });

    return { success: true };
  } catch (error) {
    console.error("Error activating campaign:", error);
    return { success: false, error: "Failed to activate campaign" };
  }
}

/**
 * Pause a campaign
 */
export async function pauseCampaign(
  campaignId: string,
  userId: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const campaignDoc = await db
      .collection("job-campaigns")
      .doc(campaignId)
      .get();

    if (!campaignDoc.exists) {
      return { success: false, error: "Campaign not found" };
    }

    const campaign = campaignDoc.data() as Omit<JobCampaign, "id">;

    // Verify user has permission to pause this company's campaign
    await requireCompanyPermission({ companyId: campaign.companyId, userId, permission: 'campaign.pause' });

    await db.collection("job-campaigns").doc(campaignId).update({
      status: "paused",
      updatedAt: new Date().toISOString(),
    });

    return { success: true };
  } catch (error) {
    console.error("Error pausing campaign:", error);
    return { success: false, error: "Failed to pause campaign" };
  }
}

/**
 * Get campaign analytics
 */
export async function getCampaignAnalytics(
  campaignId: string,
  userId: string
): Promise<{
  success: boolean;
  analytics?: CampaignAnalytics;
  error?: string;
}> {
  try {
    // Verify ownership
    const campaignDoc = await db
      .collection("job-campaigns")
      .doc(campaignId)
      .get();

    if (!campaignDoc.exists) {
      return { success: false, error: "Campaign not found" };
    }

    const campaign = campaignDoc.data() as Omit<JobCampaign, "id">;

    // Verify user has permission to view analytics for this company's campaign
    await requireCompanyPermission({ companyId: campaign.companyId, userId, permission: 'campaign.read' });

    // Get all invitations for this campaign
    const invitationsSnapshot = await db
      .collection("candidate-invitations")
      .where("campaignId", "==", campaignId)
      .get();

    const invitations: CandidateInvitation[] = invitationsSnapshot.docs.map(
      (doc) => ({
        id: doc.id,
        ...(doc.data() as Omit<CandidateInvitation, "id">),
      })
    );

    const totalInvitations = invitations.length;
    const invitationsSent = invitations.filter(
      (inv) => inv.status !== "pending"
    ).length;
    const interviewsScheduled = invitations.filter(
      (inv) => inv.status === "scheduled"
    ).length;
    const interviewsCompleted = invitations.filter(
      (inv) => inv.status === "completed"
    ).length;
    const interviewsInProgress = invitations.filter(
      (inv) => inv.interviewStartedAt && !inv.interviewCompletedAt
    ).length;

    // Calculate average score
    const completedWithScores = invitations.filter(
      (inv) => inv.status === "completed" && inv.score !== undefined
    );
    const averageScore =
      completedWithScores.length > 0
        ? completedWithScores.reduce((sum, inv) => sum + (inv.score || 0), 0) /
          completedWithScores.length
        : 0;

    const shortlistedCount = invitations.filter((inv) => inv.shortlisted).length;

    const completionRate =
      totalInvitations > 0 ? (interviewsCompleted / totalInvitations) * 100 : 0;

    // Calculate average completion time
    const completedInvitations = invitations.filter(
      (inv) => inv.interviewStartedAt && inv.interviewCompletedAt
    );
    const averageCompletionTime =
      completedInvitations.length > 0
        ? completedInvitations.reduce((sum, inv) => {
            const start = new Date(inv.interviewStartedAt!).getTime();
            const end = new Date(inv.interviewCompletedAt!).getTime();
            return sum + (end - start) / (1000 * 60); // Convert to minutes
          }, 0) / completedInvitations.length
        : 0;

    // Get top candidates
    const topCandidates = invitations
      .filter((inv) => inv.status === "completed" && inv.score !== undefined)
      .sort((a, b) => (b.score || 0) - (a.score || 0))
      .slice(0, 10)
      .map((inv) => ({
        invitationId: inv.id,
        candidateName: inv.candidateName,
        candidateEmail: inv.candidateEmail,
        score: inv.score || 0,
        ranking: inv.ranking || 0,
        completedAt: inv.interviewCompletedAt,
      }));

    // Score distribution
    const scoreRanges = [
      { range: "0-20", count: 0 },
      { range: "21-40", count: 0 },
      { range: "41-60", count: 0 },
      { range: "61-80", count: 0 },
      { range: "81-100", count: 0 },
    ];

    completedWithScores.forEach((inv) => {
      const score = inv.score || 0;
      if (score <= 20) scoreRanges[0].count++;
      else if (score <= 40) scoreRanges[1].count++;
      else if (score <= 60) scoreRanges[2].count++;
      else if (score <= 80) scoreRanges[3].count++;
      else scoreRanges[4].count++;
    });

    const analytics: CampaignAnalytics = {
      campaignId,
      totalInvitations,
      invitationsSent,
      interviewsScheduled,
      interviewsCompleted,
      interviewsInProgress,
      averageScore,
      shortlistedCount,
      completionRate,
      averageCompletionTime,
      topCandidates,
      scoreDistribution: scoreRanges,
    };

    return { success: true, analytics };
  } catch (error) {
    console.error("Error fetching campaign analytics:", error);
    return { success: false, error: "Failed to fetch campaign analytics" };
  }
}
