"use server";

import { db } from "@/firebase/admin";
import { 
  CandidateProfile, 
  CandidateStatus, 
  CandidateFlag, 
  ActivityLog,
  ActivityType,
  ActivityDetails,
  ExtendedCandidateInvitation,
  CandidateInvitation 
} from "@/types";

// Helper function to log activity
async function logActivity(
  candidateEmail: string,
  campaignId: string,
  actionType: ActivityType,
  performedBy: string,
  performedByName: string,
  details: ActivityDetails,
  previousValue?: string | number | boolean | null,
  newValue?: string | number | boolean | null
): Promise<void> {
  try {
    const activityLog: Omit<ActivityLog, 'id'> = {
      candidateEmail,
      campaignId,
      actionType,
      performedBy,
      performedByName,
      details,
      previousValue,
      newValue,
      timestamp: new Date().toISOString(),
    };

    await db.collection('activity-logs').add(activityLog);
  } catch (error) {
    console.error('Failed to log activity:', error);
    // Don't throw - logging failure shouldn't break the main operation
  }
}

// Get all candidates with filters
export async function getAllCandidates(params: {
  companyId: string;
  campaignId?: string;
  status?: CandidateStatus[];
  flags?: CandidateFlag[];
  tags?: string[];
  safeZone?: boolean;
  searchQuery?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  limit?: number;
  offset?: number;
}): Promise<{
  candidates: CandidateProfile[];
  total: number;
  success: boolean;
  error?: string;
}> {
  try {
    const {
      companyId,
      campaignId,
      status,
      flags,
      tags,
      safeZone,
      searchQuery,
      sortBy = 'updatedAt',
      sortOrder = 'desc',
      limit = 50,
      offset = 0,
    } = params;

    // If campaignId is provided, filter by campaign
    // Otherwise, get all campaigns for this company first
    let invitationsSnapshot;
    
    if (campaignId) {
      // Direct campaign filter
      const query = db
        .collection('candidate-invitations')
        .where('campaignId', '==', campaignId);
      
      invitationsSnapshot = await query.get();
    } else {
      // Get all campaigns for this company first
      const campaignsSnapshot = await db
        .collection('job-campaigns')
        .where('companyId', '==', companyId)
        .get();
      
      if (campaignsSnapshot.empty) {
        return { candidates: [], total: 0, success: true };
      }
      
      const campaignIds = campaignsSnapshot.docs.map(doc => doc.id);
      
      // Get invitations for all these campaigns
      // Note: Firestore 'in' queries are limited to 10 items
      const invitationPromises = [];
      for (let i = 0; i < campaignIds.length; i += 10) {
        const batch = campaignIds.slice(i, i + 10);
        const query = db
          .collection('candidate-invitations')
          .where('campaignId', 'in', batch);
        invitationPromises.push(query.get());
      }
      
      const invitationSnapshots = await Promise.all(invitationPromises);
      const allDocs = invitationSnapshots.flatMap(snapshot => snapshot.docs);
      
      invitationsSnapshot = { docs: allDocs, empty: allDocs.length === 0 };
    }
    
    if (invitationsSnapshot.empty) {
      return { candidates: [], total: 0, success: true };
    }

    // Get unique candidate emails
    const candidateEmails = new Set<string>();
    invitationsSnapshot.docs.forEach(doc => {
      const data = doc.data() as CandidateInvitation;
      candidateEmails.add(data.candidateEmail);
    });

    // Fetch candidate profiles
    const profilesPromises = Array.from(candidateEmails).map(email =>
      db.collection('candidate-profiles').doc(email).get()
    );
    
    const profileSnapshots = await Promise.all(profilesPromises);
    let candidates: CandidateProfile[] = profileSnapshots
      .filter(snap => snap.exists)
      .map(snap => ({ id: snap.id, ...snap.data() } as CandidateProfile));

    // Apply filters
    if (status && status.length > 0) {
      candidates = candidates.filter(c => status.includes(c.status));
    }

    if (flags && flags.length > 0) {
      candidates = candidates.filter(c => 
        c.flags.some(flag => flags.includes(flag))
      );
    }

    if (tags && tags.length > 0) {
      candidates = candidates.filter(c => 
        tags.some(tag => c.tags.includes(tag))
      );
    }

    if (typeof safeZone === 'boolean') {
      candidates = candidates.filter(c => c.safeZone === safeZone);
    }

    // Apply search query
    if (searchQuery && searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      candidates = candidates.filter(c =>
        c.email.toLowerCase().includes(query) ||
        c.name.toLowerCase().includes(query) ||
        c.phone?.toLowerCase().includes(query) ||
        c.currentRole?.toLowerCase().includes(query)
      );
    }

    // Apply sorting
    candidates.sort((a, b) => {
      let aVal = a[sortBy as keyof CandidateProfile];
      let bVal = b[sortBy as keyof CandidateProfile];

      if (typeof aVal === 'string') aVal = aVal.toLowerCase();
      if (typeof bVal === 'string') bVal = bVal.toLowerCase();

      if (aVal < bVal) return sortOrder === 'asc' ? -1 : 1;
      if (aVal > bVal) return sortOrder === 'asc' ? 1 : -1;
      return 0;
    });

    const total = candidates.length;
    
    // Apply pagination
    candidates = candidates.slice(offset, offset + limit);

    return { candidates, total, success: true };
  } catch (error: any) {
    console.error('Failed to get candidates:', error);
    return {
      candidates: [],
      total: 0,
      success: false,
      error: error.message || 'Failed to fetch candidates',
    };
  }
}

// Get single candidate by ID (email)
export async function getCandidateById(
  candidateEmail: string,
  companyId: string
): Promise<{
  candidate: CandidateProfile | null;
  invitations: ExtendedCandidateInvitation[];
  success: boolean;
  error?: string;
}> {
  try {
    // Get candidate profile
    const profileDoc = await db
      .collection('candidate-profiles')
      .doc(candidateEmail)
      .get();

    if (!profileDoc.exists) {
      return {
        candidate: null,
        invitations: [],
        success: false,
        error: 'Candidate not found',
      };
    }

    const candidate = {
      id: profileDoc.id,
      ...profileDoc.data(),
    } as CandidateProfile;

    // Get all invitations for this candidate
    const invitationsSnapshot = await db
      .collection('candidate-invitations')
      .where('candidateEmail', '==', candidateEmail)
      .get();

    // Filter by company through campaign lookup and enrich with feedback
    const invitationsWithData = await Promise.all(
      invitationsSnapshot.docs.map(async (doc) => {
        const invitationData = doc.data();
        
        // Get campaign to verify companyId
        const campaignDoc = await db.collection('job-campaigns').doc(invitationData.campaignId).get();
        const campaign = campaignDoc.data();
        
        // Skip if not from this company
        if (campaign?.companyId !== companyId) {
          return null;
        }
        
        // Get feedback if interview was completed
        let feedback = null;
        if (invitationData.interviewId) {
          const feedbackSnapshot = await db
            .collection('feedback')
            .where('interviewId', '==', invitationData.interviewId)
            .limit(1)
            .get();
          
          if (!feedbackSnapshot.empty) {
            feedback = { id: feedbackSnapshot.docs[0].id, ...feedbackSnapshot.docs[0].data() };
          }
        }
        
        return {
          id: doc.id,
          ...invitationData,
          campaignTitle: campaign?.title || campaign?.jobTitle || 'Unknown Campaign',
          feedback,
        };
      })
    );

    const invitations = invitationsWithData.filter(inv => inv !== null) as any[];

    return { candidate, invitations, success: true };
  } catch (error: any) {
    console.error('Failed to get candidate:', error);
    return {
      candidate: null,
      invitations: [],
      success: false,
      error: error.message || 'Failed to fetch candidate',
    };
  }
}

// Update candidate status
export async function updateCandidateStatus(
  candidateEmail: string,
  status: CandidateStatus,
  performedBy: string,
  performedByName: string,
  reason?: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const profileRef = db.collection('candidate-profiles').doc(candidateEmail);
    const profileDoc = await profileRef.get();

    if (!profileDoc.exists) {
      return { success: false, error: 'Candidate not found' };
    }

    const previousStatus = profileDoc.data()?.status;

    await profileRef.update({
      status,
      updatedAt: new Date().toISOString(),
    });

    // Log activity
    const campaignId = profileDoc.data()?.campaigns?.[0] || 'unknown';
    await logActivity(
      candidateEmail,
      campaignId,
      'status_changed',
      performedBy,
      performedByName,
      { type: 'status_change', from: previousStatus, to: status, reason } as any,
      previousStatus,
      status
    );

    return { success: true };
  } catch (error: any) {
    console.error('Failed to update candidate status:', error);
    return {
      success: false,
      error: error.message || 'Failed to update status',
    };
  }
}

// Add candidate to Safe Zone
export async function addToSafeZone(
  candidateEmail: string,
  campaignId: string,
  performedBy: string,
  performedByName: string,
  reason?: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const profileRef = db.collection('candidate-profiles').doc(candidateEmail);
    const profileDoc = await profileRef.get();

    if (!profileDoc.exists) {
      return { success: false, error: 'Candidate not found' };
    }

    const now = new Date().toISOString();

    // Update profile
    await profileRef.update({
      safeZone: true,
      safeZoneAddedAt: now,
      safeZoneAddedBy: performedBy,
      safeZoneCampaignId: campaignId,
      updatedAt: now,
    });

    // Update all related invitations
    const invitationsSnapshot = await db
      .collection('candidate-invitations')
      .where('candidateEmail', '==', candidateEmail)
      .where('campaignId', '==', campaignId)
      .get();

    const batch = db.batch();
    invitationsSnapshot.docs.forEach(doc => {
      batch.update(doc.ref, {
        safeZone: true,
        safeZoneAddedAt: now,
        safeZoneAddedBy: performedBy,
      });
    });
    await batch.commit();

    // Log activity
    await logActivity(
      candidateEmail,
      campaignId,
      'moved_to_safe_zone',
      performedBy,
      performedByName,
      { type: 'safe_zone_added', reason } as any,
      false,
      true
    );

    return { success: true };
  } catch (error: any) {
    console.error('Failed to add to safe zone:', error);
    return {
      success: false,
      error: error.message || 'Failed to add to safe zone',
    };
  }
}

// Remove candidate from Safe Zone
export async function removeFromSafeZone(
  candidateEmail: string,
  campaignId: string,
  performedBy: string,
  performedByName: string,
  reason?: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const profileRef = db.collection('candidate-profiles').doc(candidateEmail);
    const profileDoc = await profileRef.get();

    if (!profileDoc.exists) {
      return { success: false, error: 'Candidate not found' };
    }

    const now = new Date().toISOString();

    // Update profile
    await profileRef.update({
      safeZone: false,
      safeZoneAddedAt: null,
      safeZoneAddedBy: null,
      safeZoneCampaignId: null,
      updatedAt: now,
    });

    // Update all related invitations
    const invitationsSnapshot = await db
      .collection('candidate-invitations')
      .where('candidateEmail', '==', candidateEmail)
      .where('campaignId', '==', campaignId)
      .get();

    const batch = db.batch();
    invitationsSnapshot.docs.forEach(doc => {
      batch.update(doc.ref, {
        safeZone: false,
        safeZoneAddedAt: null,
        safeZoneAddedBy: null,
      });
    });
    await batch.commit();

    // Log activity
    await logActivity(
      candidateEmail,
      campaignId,
      'removed_from_safe_zone',
      performedBy,
      performedByName,
      { type: 'safe_zone_removed', reason } as any,
      true,
      false
    );

    return { success: true };
  } catch (error: any) {
    console.error('Failed to remove from safe zone:', error);
    return {
      success: false,
      error: error.message || 'Failed to remove from safe zone',
    };
  }
}

// Add tag to candidate
export async function addCandidateTag(
  candidateEmail: string,
  tagId: string,
  tagName: string,
  campaignId: string,
  performedBy: string,
  performedByName: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const profileRef = db.collection('candidate-profiles').doc(candidateEmail);
    const profileDoc = await profileRef.get();

    if (!profileDoc.exists) {
      return { success: false, error: 'Candidate not found' };
    }

    const currentTags = profileDoc.data()?.tags || [];
    
    if (currentTags.includes(tagName)) {
      return { success: true }; // Already has the tag
    }

    // Update profile
    await profileRef.update({
      tags: [...currentTags, tagName],
      updatedAt: new Date().toISOString(),
    });

    // Update invitations
    const invitationsSnapshot = await db
      .collection('candidate-invitations')
      .where('candidateEmail', '==', candidateEmail)
      .get();

    const batch = db.batch();
    invitationsSnapshot.docs.forEach(doc => {
      const invitationTags = doc.data().tags || [];
      if (!invitationTags.includes(tagName)) {
        batch.update(doc.ref, {
          tags: [...invitationTags, tagName],
        });
      }
    });
    await batch.commit();

    // Log activity
    await logActivity(
      candidateEmail,
      campaignId,
      'tag_added',
      performedBy,
      performedByName,
      { type: 'tag_added', tagId, tagName } as any
    );

    // Increment tag usage count
    await db.collection('candidate-tags').doc(tagId).update({
      usageCount: (await db.collection('candidate-tags').doc(tagId).get()).data()?.usageCount + 1 || 1,
    });

    return { success: true };
  } catch (error: any) {
    console.error('Failed to add tag:', error);
    return {
      success: false,
      error: error.message || 'Failed to add tag',
    };
  }
}

// Remove tag from candidate
export async function removeCandidateTag(
  candidateEmail: string,
  tagId: string,
  tagName: string,
  campaignId: string,
  performedBy: string,
  performedByName: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const profileRef = db.collection('candidate-profiles').doc(candidateEmail);
    const profileDoc = await profileRef.get();

    if (!profileDoc.exists) {
      return { success: false, error: 'Candidate not found' };
    }

    const currentTags = profileDoc.data()?.tags || [];
    const updatedTags = currentTags.filter((t: string) => t !== tagName);

    // Update profile
    await profileRef.update({
      tags: updatedTags,
      updatedAt: new Date().toISOString(),
    });

    // Update invitations
    const invitationsSnapshot = await db
      .collection('candidate-invitations')
      .where('candidateEmail', '==', candidateEmail)
      .get();

    const batch = db.batch();
    invitationsSnapshot.docs.forEach(doc => {
      const invitationTags = doc.data().tags || [];
      batch.update(doc.ref, {
        tags: invitationTags.filter((t: string) => t !== tagName),
      });
    });
    await batch.commit();

    // Log activity
    await logActivity(
      candidateEmail,
      campaignId,
      'tag_removed',
      performedBy,
      performedByName,
      { type: 'tag_removed', tagId, tagName } as any
    );

    // Decrement tag usage count
    const tagDoc = await db.collection('candidate-tags').doc(tagId).get();
    if (tagDoc.exists) {
      const currentCount = tagDoc.data()?.usageCount || 1;
      await tagDoc.ref.update({
        usageCount: Math.max(0, currentCount - 1),
      });
    }

    return { success: true };
  } catch (error: any) {
    console.error('Failed to remove tag:', error);
    return {
      success: false,
      error: error.message || 'Failed to remove tag',
    };
  }
}

// Add flag to candidate
export async function addCandidateFlag(
  candidateEmail: string,
  flag: CandidateFlag,
  campaignId: string,
  performedBy: string,
  performedByName: string,
  reason?: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const profileRef = db.collection('candidate-profiles').doc(candidateEmail);
    const profileDoc = await profileRef.get();

    if (!profileDoc.exists) {
      return { success: false, error: 'Candidate not found' };
    }

    const currentFlags = profileDoc.data()?.flags || [];
    
    if (currentFlags.includes(flag)) {
      return { success: true }; // Already has the flag
    }

    await profileRef.update({
      flags: [...currentFlags, flag],
      updatedAt: new Date().toISOString(),
    });

    // Update invitations
    const invitationsSnapshot = await db
      .collection('candidate-invitations')
      .where('candidateEmail', '==', candidateEmail)
      .get();

    const batch = db.batch();
    invitationsSnapshot.docs.forEach(doc => {
      const invitationFlags = doc.data().flags || [];
      if (!invitationFlags.includes(flag)) {
        batch.update(doc.ref, {
          flags: [...invitationFlags, flag],
        });
      }
    });
    await batch.commit();

    // Log activity
    await logActivity(
      candidateEmail,
      campaignId,
      'flag_added',
      performedBy,
      performedByName,
      { type: 'flag_added', flagType: flag, reason } as any
    );

    return { success: true };
  } catch (error: any) {
    console.error('Failed to add flag:', error);
    return {
      success: false,
      error: error.message || 'Failed to add flag',
    };
  }
}

// Remove flag from candidate
export async function removeCandidateFlag(
  candidateEmail: string,
  flag: CandidateFlag,
  campaignId: string,
  performedBy: string,
  performedByName: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const profileRef = db.collection('candidate-profiles').doc(candidateEmail);
    const profileDoc = await profileRef.get();

    if (!profileDoc.exists) {
      return { success: false, error: 'Candidate not found' };
    }

    const currentFlags = profileDoc.data()?.flags || [];
    const updatedFlags = currentFlags.filter((f: string) => f !== flag);

    await profileRef.update({
      flags: updatedFlags,
      updatedAt: new Date().toISOString(),
    });

    // Update invitations
    const invitationsSnapshot = await db
      .collection('candidate-invitations')
      .where('candidateEmail', '==', candidateEmail)
      .get();

    const batch = db.batch();
    invitationsSnapshot.docs.forEach(doc => {
      const invitationFlags = doc.data().flags || [];
      batch.update(doc.ref, {
        flags: invitationFlags.filter((f: string) => f !== flag),
      });
    });
    await batch.commit();

    // Log activity
    await logActivity(
      candidateEmail,
      campaignId,
      'flag_removed',
      performedBy,
      performedByName,
      { flag }
    );

    return { success: true };
  } catch (error: any) {
    console.error('Failed to remove flag:', error);
    return {
      success: false,
      error: error.message || 'Failed to remove flag',
    };
  }
}

// Bulk update candidates
export async function bulkUpdateCandidates(
  candidateEmails: string[],
  updates: Partial<CandidateProfile>,
  performedBy: string,
  performedByName: string
): Promise<{
  success: boolean;
  updated: number;
  failed: number;
  errors: Array<{ email: string; error: string }>;
}> {
  try {
    const results = {
      success: true,
      updated: 0,
      failed: 0,
      errors: [] as Array<{ email: string; error: string }>,
    };

    for (const email of candidateEmails) {
      try {
        const profileRef = db.collection('candidate-profiles').doc(email);
        const profileDoc = await profileRef.get();

        if (!profileDoc.exists) {
          results.failed++;
          results.errors.push({ email, error: 'Candidate not found' });
          continue;
        }

        await profileRef.update({
          ...updates,
          updatedAt: new Date().toISOString(),
        });

        results.updated++;
      } catch (error: any) {
        results.failed++;
        results.errors.push({ email, error: error.message || 'Update failed' });
      }
    }

    return results;
  } catch (error: any) {
    console.error('Failed to bulk update candidates:', error);
    return {
      success: false,
      updated: 0,
      failed: candidateEmails.length,
      errors: [{ email: 'all', error: error.message || 'Bulk update failed' }],
    };
  }
}

// Get candidate activity timeline
export async function getCandidateTimeline(
  candidateEmail: string,
  limit = 50
): Promise<{
  activities: ActivityLog[];
  success: boolean;
  error?: string;
}> {
  try {
    const activitiesSnapshot = await db
      .collection('activity-logs')
      .where('candidateEmail', '==', candidateEmail)
      .orderBy('timestamp', 'desc')
      .limit(limit)
      .get();

    const activities = activitiesSnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
    })) as ActivityLog[];

    return { activities, success: true };
  } catch (error: any) {
    console.error('Failed to get candidate timeline:', error);
    return {
      activities: [],
      success: false,
      error: error.message || 'Failed to fetch timeline',
    };
  }
}
