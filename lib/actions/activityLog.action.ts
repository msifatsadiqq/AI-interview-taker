"use server";

import { db } from "@/firebase/admin";
import { ActivityLog, ActivityType, ActivityDetails } from "@/types";

// Log an activity
export async function logActivity(
  candidateEmail: string,
  campaignId: string,
  actionType: ActivityType,
  performedBy: string,
  performedByName: string,
  details: ActivityDetails,
  previousValue?: string | number | boolean | null,
  newValue?: string | number | boolean | null,
  performedByRole?: string
): Promise<{ success: boolean; error?: string; activityId?: string }> {
  try {
    const activityLog: Omit<ActivityLog, 'id'> = {
      candidateEmail,
      campaignId,
      actionType,
      performedBy,
      performedByName,
      performedByRole,
      details,
      previousValue,
      newValue,
      timestamp: new Date().toISOString(),
    };

    const docRef = await db.collection('activity-logs').add(activityLog);

    return { success: true, activityId: docRef.id };
  } catch (error: any) {
    console.error('Failed to log activity:', error);
    return {
      success: false,
      error: error.message || 'Failed to log activity',
    };
  }
}

// Get activity log for a candidate
export async function getActivityLog(
  candidateEmail: string,
  limit = 50,
  offset = 0
): Promise<{
  activities: ActivityLog[];
  total: number;
  success: boolean;
  error?: string;
}> {
  try {
    const snapshot = await db
      .collection('activity-logs')
      .where('candidateEmail', '==', candidateEmail)
      .orderBy('timestamp', 'desc')
      .limit(limit)
      .offset(offset)
      .get();

    const activities = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
    })) as ActivityLog[];

    // Get total count
    const countSnapshot = await db
      .collection('activity-logs')
      .where('candidateEmail', '==', candidateEmail)
      .get();

    return {
      activities,
      total: countSnapshot.size,
      success: true,
    };
  } catch (error: any) {
    console.error('Failed to get activity log:', error);
    return {
      activities: [],
      total: 0,
      success: false,
      error: error.message || 'Failed to fetch activity log',
    };
  }
}

// Get activity log for a campaign
export async function getCampaignActivityLog(
  campaignId: string,
  limit = 100
): Promise<{
  activities: ActivityLog[];
  success: boolean;
  error?: string;
}> {
  try {
    const snapshot = await db
      .collection('activity-logs')
      .where('campaignId', '==', campaignId)
      .orderBy('timestamp', 'desc')
      .limit(limit)
      .get();

    const activities = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
    })) as ActivityLog[];

    return { activities, success: true };
  } catch (error: any) {
    console.error('Failed to get campaign activity log:', error);
    return {
      activities: [],
      success: false,
      error: error.message || 'Failed to fetch activity log',
    };
  }
}

// Get recent activity across all candidates (for dashboard)
export async function getRecentActivity(
  companyId: string,
  limit = 20
): Promise<{
  activities: ActivityLog[];
  success: boolean;
  error?: string;
}> {
  try {
    // Note: This requires a composite index on companyId + timestamp
    // For now, we'll fetch from campaigns and filter
    const campaignsSnapshot = await db
      .collection('campaigns')
      .where('companyId', '==', companyId)
      .get();

    const campaignIds = campaignsSnapshot.docs.map(doc => doc.id);

    if (campaignIds.length === 0) {
      return { activities: [], success: true };
    }

    // Fetch activities for all campaigns (limited to first 10 campaigns for performance)
    const activitiesPromises = campaignIds.slice(0, 10).map(campaignId =>
      db
        .collection('activity-logs')
        .where('campaignId', '==', campaignId)
        .orderBy('timestamp', 'desc')
        .limit(10)
        .get()
    );

    const activitiesSnapshots = await Promise.all(activitiesPromises);

    const allActivities: ActivityLog[] = [];
    activitiesSnapshots.forEach(snapshot => {
      snapshot.docs.forEach(doc => {
        allActivities.push({ id: doc.id, ...doc.data() } as ActivityLog);
      });
    });

    // Sort by timestamp and limit
    allActivities.sort((a, b) => 
      new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    );

    return {
      activities: allActivities.slice(0, limit),
      success: true,
    };
  } catch (error: any) {
    console.error('Failed to get recent activity:', error);
    return {
      activities: [],
      success: false,
      error: error.message || 'Failed to fetch recent activity',
    };
  }
}

// Delete old activity logs (for maintenance)
export async function deleteOldActivityLogs(
  olderThanDays: number = 90
): Promise<{
  deleted: number;
  success: boolean;
  error?: string;
}> {
  try {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - olderThanDays);

    const snapshot = await db
      .collection('activity-logs')
      .where('timestamp', '<', cutoffDate.toISOString())
      .limit(500) // Delete in batches
      .get();

    if (snapshot.empty) {
      return { deleted: 0, success: true };
    }

    const batch = db.batch();
    snapshot.docs.forEach(doc => {
      batch.delete(doc.ref);
    });

    await batch.commit();

    return { deleted: snapshot.size, success: true };
  } catch (error: any) {
    console.error('Failed to delete old activity logs:', error);
    return {
      deleted: 0,
      success: false,
      error: error.message || 'Failed to delete old logs',
    };
  }
}
