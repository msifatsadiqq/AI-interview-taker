/**
 * Candidate Profile Service
 * 
 * Handles creation and updates of candidate-profiles collection
 */

"use server";

import { db } from "@/firebase/admin";
import { CandidateProfile, CandidateInvitation } from "@/types";

/**
 * Create or update candidate profile from invitation data
 * Called when interview is completed or candidate is first invited
 */
export async function upsertCandidateProfile(
  candidateEmail: string,
  campaignId: string,
  data?: Partial<{
    name: string;
    phone: string;
    interviewScore: number;
    feedbackId: string;
    interviewId: string;
  }>
): Promise<{ success: boolean; created?: boolean; error?: string }> {
  try {
    const profileRef = db.collection('candidate-profiles').doc(candidateEmail);
    const profileDoc = await profileRef.get();
    
    // Get invitation data
    const invitationSnap = await db
      .collection('candidate-invitations')
      .where('candidateEmail', '==', candidateEmail)
      .where('campaignId', '==', campaignId)
      .limit(1)
      .get();

    if (invitationSnap.empty) {
      return { success: false, error: 'Invitation not found' };
    }

    const invitation = invitationSnap.docs[0].data() as CandidateInvitation;
    const invitationId = invitationSnap.docs[0].id;

    // Get campaign data (try job-campaigns collection)
    let campaignDoc = await db.collection('job-campaigns').doc(campaignId).get();
    if (!campaignDoc.exists) {
      // Fallback to old campaigns collection
      campaignDoc = await db.collection('campaigns').doc(campaignId).get();
      if (!campaignDoc.exists) {
        return { success: false, error: 'Campaign not found' };
      }
    }

    const campaign = campaignDoc.data();
    const companyId = campaign?.companyId;
    
    if (!companyId) {
      console.error('Campaign missing companyId:', campaignId);
      return { success: false, error: 'Campaign missing companyId' };
    }
    
    const now = new Date().toISOString();

    if (profileDoc.exists) {
      // UPDATE existing profile
      const existingProfile = profileDoc.data() as CandidateProfile;
      
      // Update campaigns array if not already included
      const campaigns = existingProfile.campaigns || [];
      if (!campaigns.includes(campaignId)) {
        campaigns.push(campaignId);
      }

      // Calculate interview stats
      let totalInterviews = existingProfile.totalInterviews || 0;
      let completedInterviews = existingProfile.completedInterviews || 0;
      let averageScore = existingProfile.averageScore || 0;
      let highestScore = existingProfile.highestScore || 0;

      if (data?.interviewScore !== undefined) {
        // This is a completed interview
        completedInterviews += 1;
        
        // Calculate new average score
        const totalScore = (existingProfile.averageScore || 0) * (existingProfile.completedInterviews || 0);
        averageScore = (totalScore + data.interviewScore) / completedInterviews;
        
        // Update highest score
        highestScore = Math.max(highestScore, data.interviewScore);
        
        // Update status based on score
        let status = existingProfile.status;
        if (data.interviewScore >= 70) {
          status = 'completed';
        } else if (data.interviewScore >= 50) {
          status = 'in-progress';
        }

        await profileRef.update({
          name: data?.name || existingProfile.name,
          phone: data?.phone || existingProfile.phone,
          companyId: companyId,
          campaigns,
          totalInterviews,
          completedInterviews,
          averageScore,
          highestScore,
          status,
          lastInterviewAt: now,
          firstInterviewAt: existingProfile.firstInterviewAt || now,
          updatedAt: now,
        });
      } else {
        // Just updating basic info (invitation sent)
        await profileRef.update({
          name: data?.name || existingProfile.name,
          phone: data?.phone || existingProfile.phone,
          companyId: companyId,
          campaigns,
          lastInterviewAt: now,
          updatedAt: now,
        });
      }

    } else {
      // CREATE new profile
      const newProfile: Partial<CandidateProfile> = {
        email: candidateEmail,
        name: data?.name || invitation.candidateName || '',
        phone: data?.phone || invitation.candidatePhone || '',
        companyId: companyId, // Critical: Set companyId so it appears in Candidates page
        campaigns: [campaignId],
        
        // Status and flags
        status: 'new',
        flags: [],
        tags: [],
        
        // Interview data
        averageScore: data?.interviewScore || 0,
        lastInterviewAt: now,
        totalInterviews: 1,
        completedInterviews: data?.interviewScore ? 1 : 0,
        highestScore: data?.interviewScore || 0,
        riskScore: 0,
        
        // Safe Zone
        safeZone: false,
        
        // Additional fields
        currentRole: '',
        location: '',
        notes: '',
        
        // Timestamps
        createdAt: now,
        updatedAt: now,
      };

      await profileRef.set(newProfile);
      return { success: true, created: true };
    }

    return { success: true, created: false };

  } catch (error: any) {
    console.error('Error upserting candidate profile:', error);
    return {
      success: false,
      created: false,
      error: error.message || 'Failed to create/update candidate profile',
    };
  }
}

/**
 * Bulk create profiles for candidates
 * Useful for migrating existing data
 */
export async function bulkCreateCandidateProfiles(
  candidates: Array<{
    email: string;
    invitations: any[];
  }>
): Promise<{ 
  success: boolean; 
  created: number; 
  updated: number; 
  failed: number; 
  skipped: number;
  errors: Array<{ email: string; error: string }>;
  error?: string;
}> {
  try {
    let created = 0;
    let updated = 0;
    let failed = 0;
    let skipped = 0;
    const errors: Array<{ email: string; error: string }> = [];

    for (const candidate of candidates) {
      try {
        // Skip if no invitations
        if (!candidate.invitations || candidate.invitations.length === 0) {
          skipped++;
          continue;
        }

        // Get the most recent completed invitation
        const completedInvitations = candidate.invitations
          .filter((inv: any) => inv.status === 'completed' && inv.score)
          .sort((a: any, b: any) => 
            new Date(b.interviewCompletedAt || b.updatedAt).getTime() - 
            new Date(a.interviewCompletedAt || a.updatedAt).getTime()
          );

        if (completedInvitations.length === 0) {
          skipped++;
          continue;
        }

        const latestInvitation = completedInvitations[0];
        
        const result = await upsertCandidateProfile(
          candidate.email,
          latestInvitation.campaignId,
          {
            name: latestInvitation.candidateName,
            phone: latestInvitation.candidatePhone,
            interviewScore: latestInvitation.score,
            feedbackId: latestInvitation.feedbackId,
            interviewId: latestInvitation.interviewId,
          }
        );

        if (result.success) {
          if (result.created) {
            created++;
          } else {
            updated++;
          }
        } else {
          failed++;
          errors.push({ email: candidate.email, error: result.error || 'Unknown error' });
        }
      } catch (error: any) {
        failed++;
        errors.push({ 
          email: candidate.email, 
          error: error.message || 'Failed to process candidate' 
        });
      }
    }

    return {
      success: true,
      created,
      updated,
      failed,
      skipped,
      errors,
    };
  } catch (error: any) {
    console.error('Error bulk creating candidate profiles:', error);
    return {
      success: false,
      created: 0,
      updated: 0,
      failed: 0,
      skipped: 0,
      errors: [],
      error: error.message || 'Failed to bulk create profiles',
    };
  }
}
