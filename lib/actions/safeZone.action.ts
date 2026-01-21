"use server";

import { db } from "@/firebase/admin";
import { SafeZoneEntry, CandidateProfile, JobCampaign } from "@/types";

// Get all Safe Zone entries for a company
export async function getSafeZoneCandidates(
  companyId: string,
  campaignId?: string
): Promise<{
  candidates: SafeZoneEntry[];
  total: number;
  success: boolean;
  error?: string;
}> {
  try {
    // Get all candidates with safeZone = true
    let query = db
      .collection('candidate-profiles')
      .where('safeZone', '==', true);

    const profilesSnapshot = await query.get();

    if (profilesSnapshot.empty) {
      return { candidates: [], total: 0, success: true };
    }

    const entries: SafeZoneEntry[] = [];

    for (const profileDoc of profilesSnapshot.docs) {
      const profile = { id: profileDoc.id, ...profileDoc.data() } as CandidateProfile;

      // Filter by campaign if specified
      if (campaignId && profile.safeZoneCampaignId !== campaignId) {
        continue;
      }

      // Get campaign details
      if (profile.safeZoneCampaignId) {
        const campaignDoc = await db
          .collection('campaigns')
          .doc(profile.safeZoneCampaignId)
          .get();

        if (campaignDoc.exists) {
          const campaign = { id: campaignDoc.id, ...campaignDoc.data() } as JobCampaign;

          // Check if campaign belongs to the company
          if (campaign.companyId !== companyId) {
            continue;
          }

          const entry: SafeZoneEntry = {
            id: profile.id,
            candidateEmail: profile.email,
            candidateProfile: profile,
            campaignId: profile.safeZoneCampaignId,
            campaign,
            addedBy: profile.safeZoneAddedBy || 'unknown',
            addedByName: 'Unknown', // TODO: Fetch user name
            addedAt: profile.safeZoneAddedAt || new Date().toISOString(),
            reason: '',
            aiRecommended: profile.aiRecommendation === 'hire',
            score: profile.averageScore,
            ranking: 0, // Will be calculated
            notes: profile.notes || '',
            status: 'active',
          };

          entries.push(entry);
        }
      }
    }

    // Sort by score descending and assign rankings
    entries.sort((a, b) => b.score - a.score);
    entries.forEach((entry, index) => {
      entry.ranking = index + 1;
    });

    return { candidates: entries, total: entries.length, success: true };
  } catch (error: any) {
    console.error('Failed to get safe zone candidates:', error);
    return {
      candidates: [],
      total: 0,
      success: false,
      error: error.message || 'Failed to fetch safe zone candidates',
    };
  }
}

// Update Safe Zone entry status
export async function updateSafeZoneStatus(
  candidateEmail: string,
  status: 'active' | 'hired' | 'rejected' | 'on-hold',
  performedBy: string,
  performedByName: string,
  reason?: string
): Promise<{ success: boolean; error?: string }> {
  try {
    // Note: We don't have a separate safe-zone collection, status is managed in candidate-profiles
    // For now, we'll just log this action
    
    // Log activity
    await db.collection('activity-logs').add({
      candidateEmail,
      campaignId: 'safe-zone',
      actionType: 'hr_update',
      performedBy,
      performedByName,
      details: { statusChange: status, reason },
      timestamp: new Date().toISOString(),
    });

    return { success: true };
  } catch (error: any) {
    console.error('Failed to update safe zone status:', error);
    return {
      success: false,
      error: error.message || 'Failed to update status',
    };
  }
}

// Get Safe Zone statistics
export async function getSafeZoneStats(
  companyId: string
): Promise<{
  stats: {
    total: number;
    byCampaign: Record<string, number>;
    byStatus: Record<string, number>;
    avgScore: number;
    topPerformers: CandidateProfile[];
  };
  success: boolean;
  error?: string;
}> {
  try {
    const { candidates, success, error } = await getSafeZoneCandidates(companyId);

    if (!success) {
      return {
        stats: {
          total: 0,
          byCampaign: {},
          byStatus: {},
          avgScore: 0,
          topPerformers: [],
        },
        success: false,
        error,
      };
    }

    const byCampaign: Record<string, number> = {};
    const byStatus: Record<string, number> = {};
    let totalScore = 0;

    candidates.forEach((entry) => {
      // Count by campaign
      const campaignId = entry.campaignId;
      byCampaign[campaignId] = (byCampaign[campaignId] || 0) + 1;

      // Count by status
      byStatus[entry.status] = (byStatus[entry.status] || 0) + 1;

      // Sum scores
      totalScore += entry.score;
    });

    const avgScore = candidates.length > 0 ? totalScore / candidates.length : 0;

    // Get top 5 performers
    const topPerformers = candidates
      .slice(0, 5)
      .map((entry) => entry.candidateProfile);

    return {
      stats: {
        total: candidates.length,
        byCampaign,
        byStatus,
        avgScore,
        topPerformers,
      },
      success: true,
    };
  } catch (error: any) {
    console.error('Failed to get safe zone stats:', error);
    return {
      stats: {
        total: 0,
        byCampaign: {},
        byStatus: {},
        avgScore: 0,
        topPerformers: [],
      },
      success: false,
      error: error.message || 'Failed to fetch stats',
    };
  }
}

// Bulk add candidates to Safe Zone
export async function bulkAddToSafeZone(
  candidateEmails: string[],
  campaignId: string,
  performedBy: string,
  performedByName: string,
  reason?: string
): Promise<{
  success: boolean;
  added: number;
  failed: number;
  errors: Array<{ email: string; error: string }>;
}> {
  try {
    const results = {
      success: true,
      added: 0,
      failed: 0,
      errors: [] as Array<{ email: string; error: string }>,
    };

    const now = new Date().toISOString();
    const batch = db.batch();

    for (const email of candidateEmails) {
      try {
        const profileRef = db.collection('candidate-profiles').doc(email);
        const profileDoc = await profileRef.get();

        if (!profileDoc.exists) {
          results.failed++;
          results.errors.push({ email, error: 'Candidate not found' });
          continue;
        }

        batch.update(profileRef, {
          safeZone: true,
          safeZoneAddedAt: now,
          safeZoneAddedBy: performedBy,
          safeZoneCampaignId: campaignId,
          updatedAt: now,
        });

        // Log activity
        await db.collection('activity-logs').add({
          candidateEmail: email,
          campaignId,
          actionType: 'moved_to_safe_zone',
          performedBy,
          performedByName,
          details: { reason, bulk: true },
          previousValue: false,
          newValue: true,
          timestamp: now,
        });

        results.added++;
      } catch (error: any) {
        results.failed++;
        results.errors.push({ email, error: error.message || 'Update failed' });
      }
    }

    await batch.commit();

    return results;
  } catch (error: any) {
    console.error('Failed to bulk add to safe zone:', error);
    return {
      success: false,
      added: 0,
      failed: candidateEmails.length,
      errors: [{ email: 'all', error: error.message || 'Bulk operation failed' }],
    };
  }
}
