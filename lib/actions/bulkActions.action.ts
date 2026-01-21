"use server";

import { db } from "@/firebase/admin";
import { BulkActionType, BulkActionResult, CandidateStatus, CandidateFlag } from "@/types";
import { logActivity } from "./activityLog.action";

// Bulk add to Safe Zone
export async function bulkAddToSafeZone(
  candidateEmails: string[],
  campaignId: string,
  performedBy: string,
  performedByName: string,
  reason?: string
): Promise<BulkActionResult> {
  const result: BulkActionResult = {
    success: true,
    totalRequested: candidateEmails.length,
    successful: 0,
    failed: 0,
    errors: [],
    activityLogIds: [],
  };

  const now = new Date().toISOString();

  for (const email of candidateEmails) {
    try {
      const profileRef = db.collection('candidate-profiles').doc(email);
      const profileDoc = await profileRef.get();

      if (!profileDoc.exists) {
        result.failed++;
        result.errors.push({ candidateEmail: email, error: 'Candidate not found' });
        continue;
      }

      await profileRef.update({
        safeZone: true,
        safeZoneAddedAt: now,
        safeZoneAddedBy: performedBy,
        safeZoneCampaignId: campaignId,
        updatedAt: now,
      });

      // Log activity
      const activityResult = await logActivity(
        email,
        campaignId,
        'moved_to_safe_zone',
        performedBy,
        performedByName,
        { type: 'safe_zone_added', reason, bulk: true } as any,
        false,
        true
      );

      if (activityResult.success && activityResult.activityId) {
        result.activityLogIds.push(activityResult.activityId);
      }

      result.successful++;
    } catch (error: any) {
      result.failed++;
      result.errors.push({ candidateEmail: email, error: error.message || 'Update failed' });
    }
  }

  return result;
}

// Bulk remove from Safe Zone
export async function bulkRemoveFromSafeZone(
  candidateEmails: string[],
  campaignId: string,
  performedBy: string,
  performedByName: string,
  reason?: string
): Promise<BulkActionResult> {
  const result: BulkActionResult = {
    success: true,
    totalRequested: candidateEmails.length,
    successful: 0,
    failed: 0,
    errors: [],
    activityLogIds: [],
  };

  const now = new Date().toISOString();

  for (const email of candidateEmails) {
    try {
      const profileRef = db.collection('candidate-profiles').doc(email);
      const profileDoc = await profileRef.get();

      if (!profileDoc.exists) {
        result.failed++;
        result.errors.push({ candidateEmail: email, error: 'Candidate not found' });
        continue;
      }

      await profileRef.update({
        safeZone: false,
        safeZoneAddedAt: null,
        safeZoneAddedBy: null,
        safeZoneCampaignId: null,
        updatedAt: now,
      });

      // Log activity
      const activityResult = await logActivity(
        email,
        campaignId,
        'removed_from_safe_zone',
        performedBy,
        performedByName,
        { type: 'safe_zone_removed', reason, bulk: true } as any,
        true,
        false
      );

      if (activityResult.success && activityResult.activityId) {
        result.activityLogIds.push(activityResult.activityId);
      }

      result.successful++;
    } catch (error: any) {
      result.failed++;
      result.errors.push({ candidateEmail: email, error: error.message || 'Update failed' });
    }
  }

  return result;
}

// Bulk reject candidates
export async function bulkRejectCandidates(
  candidateEmails: string[],
  campaignId: string,
  performedBy: string,
  performedByName: string,
  reason?: string
): Promise<BulkActionResult> {
  const result: BulkActionResult = {
    success: true,
    totalRequested: candidateEmails.length,
    successful: 0,
    failed: 0,
    errors: [],
    activityLogIds: [],
  };

  const now = new Date().toISOString();

  for (const email of candidateEmails) {
    try {
      const profileRef = db.collection('candidate-profiles').doc(email);
      const profileDoc = await profileRef.get();

      if (!profileDoc.exists) {
        result.failed++;
        result.errors.push({ candidateEmail: email, error: 'Candidate not found' });
        continue;
      }

      const previousStatus = profileDoc.data()?.status;

      await profileRef.update({
        status: 'rejected' as CandidateStatus,
        updatedAt: now,
      });

      // Log activity
      const activityResult = await logActivity(
        email,
        campaignId,
        'rejected',
        performedBy,
        performedByName,
        { type: 'rejected', reason, bulk: true } as any,
        previousStatus,
        'rejected'
      );

      if (activityResult.success && activityResult.activityId) {
        result.activityLogIds.push(activityResult.activityId);
      }

      result.successful++;
    } catch (error: any) {
      result.failed++;
      result.errors.push({ candidateEmail: email, error: error.message || 'Update failed' });
    }
  }

  return result;
}

// Bulk change status
export async function bulkChangeStatus(
  candidateEmails: string[],
  newStatus: CandidateStatus,
  campaignId: string,
  performedBy: string,
  performedByName: string,
  reason?: string
): Promise<BulkActionResult> {
  const result: BulkActionResult = {
    success: true,
    totalRequested: candidateEmails.length,
    successful: 0,
    failed: 0,
    errors: [],
    activityLogIds: [],
  };

  const now = new Date().toISOString();

  for (const email of candidateEmails) {
    try {
      const profileRef = db.collection('candidate-profiles').doc(email);
      const profileDoc = await profileRef.get();

      if (!profileDoc.exists) {
        result.failed++;
        result.errors.push({ candidateEmail: email, error: 'Candidate not found' });
        continue;
      }

      const previousStatus = profileDoc.data()?.status;

      await profileRef.update({
        status: newStatus,
        updatedAt: now,
      });

      // Log activity
      const activityResult = await logActivity(
        email,
        campaignId,
        'status_changed',
        performedBy,
        performedByName,
        { type: 'status_change', from: previousStatus, to: newStatus, reason, bulk: true } as any,
        previousStatus,
        newStatus
      );

      if (activityResult.success && activityResult.activityId) {
        result.activityLogIds.push(activityResult.activityId);
      }

      result.successful++;
    } catch (error: any) {
      result.failed++;
      result.errors.push({ candidateEmail: email, error: error.message || 'Update failed' });
    }
  }

  return result;
}

// Bulk add tags
export async function bulkAddTags(
  candidateEmails: string[],
  tags: string[],
  campaignId: string,
  performedBy: string,
  performedByName: string
): Promise<BulkActionResult> {
  const result: BulkActionResult = {
    success: true,
    totalRequested: candidateEmails.length,
    successful: 0,
    failed: 0,
    errors: [],
    activityLogIds: [],
  };

  const now = new Date().toISOString();

  for (const email of candidateEmails) {
    try {
      const profileRef = db.collection('candidate-profiles').doc(email);
      const profileDoc = await profileRef.get();

      if (!profileDoc.exists) {
        result.failed++;
        result.errors.push({ candidateEmail: email, error: 'Candidate not found' });
        continue;
      }

      const currentTags = profileDoc.data()?.tags || [];
      const newTags = [...new Set([...currentTags, ...tags])]; // Remove duplicates

      await profileRef.update({
        tags: newTags,
        updatedAt: now,
      });

      // Log activity
      const activityResult = await logActivity(
        email,
        campaignId,
        'tag_added',
        performedBy,
        performedByName,
        { type: 'generic', tags: tags.join(','), bulk: true } as any,
        currentTags,
        newTags
      );

      if (activityResult.success && activityResult.activityId) {
        result.activityLogIds.push(activityResult.activityId);
      }

      result.successful++;
    } catch (error: any) {
      result.failed++;
      result.errors.push({ candidateEmail: email, error: error.message || 'Update failed' });
    }
  }

  return result;
}

// Bulk remove tags
export async function bulkRemoveTags(
  candidateEmails: string[],
  tags: string[],
  campaignId: string,
  performedBy: string,
  performedByName: string
): Promise<BulkActionResult> {
  const result: BulkActionResult = {
    success: true,
    totalRequested: candidateEmails.length,
    successful: 0,
    failed: 0,
    errors: [],
    activityLogIds: [],
  };

  const now = new Date().toISOString();

  for (const email of candidateEmails) {
    try {
      const profileRef = db.collection('candidate-profiles').doc(email);
      const profileDoc = await profileRef.get();

      if (!profileDoc.exists) {
        result.failed++;
        result.errors.push({ candidateEmail: email, error: 'Candidate not found' });
        continue;
      }

      const currentTags = profileDoc.data()?.tags || [];
      const newTags = currentTags.filter((tag: string) => !tags.includes(tag));

      await profileRef.update({
        tags: newTags,
        updatedAt: now,
      });

      // Log activity
      const activityResult = await logActivity(
        email,
        campaignId,
        'tag_removed',
        performedBy,
        performedByName,
        { type: 'generic', tags: tags.join(','), bulk: true } as any,
        currentTags,
        newTags
      );

      if (activityResult.success && activityResult.activityId) {
        result.activityLogIds.push(activityResult.activityId);
      }

      result.successful++;
    } catch (error: any) {
      result.failed++;
      result.errors.push({ candidateEmail: email, error: error.message || 'Update failed' });
    }
  }

  return result;
}

// Bulk add flags
export async function bulkAddFlags(
  candidateEmails: string[],
  flags: CandidateFlag[],
  campaignId: string,
  performedBy: string,
  performedByName: string,
  reason?: string
): Promise<BulkActionResult> {
  const result: BulkActionResult = {
    success: true,
    totalRequested: candidateEmails.length,
    successful: 0,
    failed: 0,
    errors: [],
    activityLogIds: [],
  };

  const now = new Date().toISOString();

  for (const email of candidateEmails) {
    try {
      const profileRef = db.collection('candidate-profiles').doc(email);
      const profileDoc = await profileRef.get();

      if (!profileDoc.exists) {
        result.failed++;
        result.errors.push({ candidateEmail: email, error: 'Candidate not found' });
        continue;
      }

      const currentFlags = profileDoc.data()?.flags || [];
      const newFlags = [...new Set([...currentFlags, ...flags])];

      await profileRef.update({
        flags: newFlags,
        updatedAt: now,
      });

      // Log activity
      const activityResult = await logActivity(
        email,
        campaignId,
        'flag_added',
        performedBy,
        performedByName,
        { type: 'generic', flags: flags.join(','), reason, bulk: true } as any,
        currentFlags,
        newFlags
      );

      if (activityResult.success && activityResult.activityId) {
        result.activityLogIds.push(activityResult.activityId);
      }

      result.successful++;
    } catch (error: any) {
      result.failed++;
      result.errors.push({ candidateEmail: email, error: error.message || 'Update failed' });
    }
  }

  return result;
}

// Execute bulk action (main dispatcher)
export async function executeBulkAction(
  action: BulkActionType,
  candidateEmails: string[],
  campaignId: string,
  performedBy: string,
  performedByName: string,
  options?: {
    reason?: string;
    status?: CandidateStatus;
    tags?: string[];
    flags?: CandidateFlag[];
  }
): Promise<BulkActionResult> {
  try {
    switch (action) {
      case 'add-to-safe-zone':
        return await bulkAddToSafeZone(
          candidateEmails,
          campaignId,
          performedBy,
          performedByName,
          options?.reason
        );

      case 'remove-from-safe-zone':
        return await bulkRemoveFromSafeZone(
          candidateEmails,
          campaignId,
          performedBy,
          performedByName,
          options?.reason
        );

      case 'reject':
        return await bulkRejectCandidates(
          candidateEmails,
          campaignId,
          performedBy,
          performedByName,
          options?.reason
        );

      case 'change-status':
        if (!options?.status) {
          return {
            success: false,
            totalRequested: candidateEmails.length,
            successful: 0,
            failed: candidateEmails.length,
            errors: [{ candidateEmail: 'all', error: 'Status is required' }],
            activityLogIds: [],
          };
        }
        return await bulkChangeStatus(
          candidateEmails,
          options.status,
          campaignId,
          performedBy,
          performedByName,
          options?.reason
        );

      case 'add-tag':
        if (!options?.tags || options.tags.length === 0) {
          return {
            success: false,
            totalRequested: candidateEmails.length,
            successful: 0,
            failed: candidateEmails.length,
            errors: [{ candidateEmail: 'all', error: 'Tags are required' }],
            activityLogIds: [],
          };
        }
        return await bulkAddTags(
          candidateEmails,
          options.tags,
          campaignId,
          performedBy,
          performedByName
        );

      case 'remove-tag':
        if (!options?.tags || options.tags.length === 0) {
          return {
            success: false,
            totalRequested: candidateEmails.length,
            successful: 0,
            failed: candidateEmails.length,
            errors: [{ candidateEmail: 'all', error: 'Tags are required' }],
            activityLogIds: [],
          };
        }
        return await bulkRemoveTags(
          candidateEmails,
          options.tags,
          campaignId,
          performedBy,
          performedByName
        );

      default:
        return {
          success: false,
          totalRequested: candidateEmails.length,
          successful: 0,
          failed: candidateEmails.length,
          errors: [{ candidateEmail: 'all', error: `Action ${action} not yet implemented` }],
          activityLogIds: [],
        };
    }
  } catch (error: any) {
    return {
      success: false,
      totalRequested: candidateEmails.length,
      successful: 0,
      failed: candidateEmails.length,
      errors: [{ candidateEmail: 'all', error: error.message || 'Bulk action failed' }],
      activityLogIds: [],
    };
  }
}
