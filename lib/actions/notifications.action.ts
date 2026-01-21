"use server";

import { db } from "@/firebase/admin";
import { Notification, NotificationType } from "@/types";

// Create notification
export async function createNotification(
  userId: string,
  companyId: string,
  type: NotificationType,
  title: string,
  message: string,
  priority: 'low' | 'medium' | 'high' | 'urgent' = 'medium',
  actionUrl?: string,
  actionLabel?: string,
  metadata?: Record<string, any>
): Promise<{ success: boolean; error?: string; notificationId?: string }> {
  try {
    const notification: Omit<Notification, 'id'> = {
      userId,
      companyId,
      type,
      title,
      message,
      read: false,
      archived: false,
      actionUrl,
      actionLabel,
      metadata: metadata || {},
      priority,
      createdAt: new Date().toISOString(),
    };

    const docRef = await db.collection('notifications').add(notification);

    return { success: true, notificationId: docRef.id };
  } catch (error: any) {
    console.error('Failed to create notification:', error);
    return {
      success: false,
      error: error.message || 'Failed to create notification',
    };
  }
}

// Get user notifications
export async function getUserNotifications(
  userId: string,
  limit: number = 50,
  unreadOnly: boolean = false
): Promise<{ success: boolean; error?: string; notifications?: Notification[] }> {
  try {
    let query = db
      .collection('notifications')
      .where('userId', '==', userId);

    if (unreadOnly) {
      query = query.where('read', '==', false);
    }

    const snapshot = await query
      .orderBy('createdAt', 'desc')
      .limit(limit)
      .get();

    const notifications = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
    })) as Notification[];

    return { success: true, notifications };
  } catch (error: any) {
    console.error('Failed to get notifications:', error);
    return {
      success: false,
      error: error.message || 'Failed to fetch notifications',
    };
  }
}

// Get unread count
export async function getUnreadCount(
  userId: string
): Promise<{ success: boolean; error?: string; count?: number }> {
  try {
    const snapshot = await db
      .collection('notifications')
      .where('userId', '==', userId)
      .where('read', '==', false)
      .get();

    return { success: true, count: snapshot.docs.length };
  } catch (error: any) {
    console.error('Failed to get unread count:', error);
    return {
      success: false,
      error: error.message || 'Failed to get unread count',
    };
  }
}

// Mark notification as read
export async function markAsRead(
  notificationId: string
): Promise<{ success: boolean; error?: string }> {
  try {
    await db.collection('notifications').doc(notificationId).update({
      read: true,
      readAt: new Date().toISOString(),
    });

    return { success: true };
  } catch (error: any) {
    console.error('Failed to mark notification as read:', error);
    return {
      success: false,
      error: error.message || 'Failed to mark notification as read',
    };
  }
}

// Mark all as read
export async function markAllAsRead(
  userId: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const snapshot = await db
      .collection('notifications')
      .where('userId', '==', userId)
      .where('read', '==', false)
      .get();

    const batch = db.batch();
    const readAt = new Date().toISOString();

    snapshot.docs.forEach(doc => {
      batch.update(doc.ref, { read: true, readAt });
    });

    await batch.commit();

    return { success: true };
  } catch (error: any) {
    console.error('Failed to mark all as read:', error);
    return {
      success: false,
      error: error.message || 'Failed to mark all as read',
    };
  }
}

// Delete notification
export async function deleteNotification(
  notificationId: string
): Promise<{ success: boolean; error?: string }> {
  try {
    await db.collection('notifications').doc(notificationId).delete();

    return { success: true };
  } catch (error: any) {
    console.error('Failed to delete notification:', error);
    return {
      success: false,
      error: error.message || 'Failed to delete notification',
    };
  }
}

// Delete all notifications for a user
export async function deleteAllNotifications(
  userId: string
): Promise<{ success: boolean; error?: string; deletedCount?: number }> {
  try {
    const snapshot = await db
      .collection('notifications')
      .where('userId', '==', userId)
      .get();

    const batch = db.batch();
    snapshot.docs.forEach(doc => {
      batch.delete(doc.ref);
    });

    await batch.commit();

    return { success: true, deletedCount: snapshot.docs.length };
  } catch (error: any) {
    console.error('Failed to delete all notifications:', error);
    return {
      success: false,
      error: error.message || 'Failed to delete all notifications',
    };
  }
}

// Delete old notifications (cleanup function)
export async function deleteOldNotifications(
  daysOld: number = 30
): Promise<{ success: boolean; error?: string; deletedCount?: number }> {
  try {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - daysOld);

    const snapshot = await db
      .collection('notifications')
      .where('createdAt', '<', cutoffDate.toISOString())
      .get();

    const batch = db.batch();
    snapshot.docs.forEach(doc => {
      batch.delete(doc.ref);
    });

    await batch.commit();

    return { success: true, deletedCount: snapshot.docs.length };
  } catch (error: any) {
    console.error('Failed to delete old notifications:', error);
    return {
      success: false,
      error: error.message || 'Failed to delete old notifications',
    };
  }
}

// Helper: Create campaign notification for all team members
export async function notifyCampaignTeam(
  companyId: string,
  campaignId: string,
  type: NotificationType,
  title: string,
  message: string,
  link?: string,
  excludeUserId?: string
): Promise<{ success: boolean; error?: string }> {
  try {
    // Get all team members for this company
    const membersSnapshot = await db
      .collection('company-members')
      .where('companyId', '==', companyId)
      .where('status', '==', 'active')
      .get();

    const batch = db.batch();
    const notificationsRef = db.collection('notifications');

    membersSnapshot.docs.forEach(doc => {
      const member = doc.data();
      
      // Skip if this is the user who triggered the action
      if (excludeUserId && member.userId === excludeUserId) {
        return;
      }

      const notification: Omit<Notification, 'id'> = {
        userId: member.userId,
        companyId,
        type,
        title,
        message,
        read: false,
        archived: false,
        actionUrl: link,
        metadata: { campaignId, companyId },
        priority: 'medium',
        createdAt: new Date().toISOString(),
      };

      const newDocRef = notificationsRef.doc();
      batch.set(newDocRef, notification);
    });

    await batch.commit();

    return { success: true };
  } catch (error: any) {
    console.error('Failed to notify campaign team:', error);
    return {
      success: false,
      error: error.message || 'Failed to notify campaign team',
    };
  }
}
