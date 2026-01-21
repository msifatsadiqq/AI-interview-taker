"use server";

import { db } from "@/firebase/admin";
import type { AuditLog, AdminAction } from "@/types/admin";

/**
 * Log an admin action to the audit trail
 */
export async function logAdminAction(
  adminId: string,
  adminEmail: string,
  action: AdminAction,
  targetType: 'company' | 'campaign' | 'user' | 'system',
  targetId: string,
  details: Record<string, any> = {},
  targetName?: string
): Promise<void> {
  try {
    const auditLog: Omit<AuditLog, 'id'> = {
      adminId,
      adminEmail,
      action,
      targetType,
      targetId,
      targetName,
      details,
      timestamp: new Date().toISOString(),
    };

    await db.collection("audit-logs").add(auditLog);
  } catch (error) {
    console.error("Error logging admin action:", error);
    // Don't throw - audit logging should not break the actual operation
  }
}

/**
 * Get audit logs with filters
 */
export async function getAuditLogs(
  filters?: {
    adminId?: string;
    targetType?: string;
    action?: string;
    dateFrom?: string;
    dateTo?: string;
    limit?: number;
  }
): Promise<{ success: boolean; logs?: AuditLog[]; error?: string }> {
  try {
    let query = db.collection("audit-logs").orderBy("timestamp", "desc");

    if (filters?.adminId) {
      query = query.where("adminId", "==", filters.adminId) as any;
    }

    if (filters?.targetType) {
      query = query.where("targetType", "==", filters.targetType) as any;
    }

    if (filters?.action) {
      query = query.where("action", "==", filters.action) as any;
    }

    if (filters?.limit) {
      query = query.limit(filters.limit) as any;
    }

    const snapshot = await query.get();

    const logs: AuditLog[] = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    } as AuditLog));

    return { success: true, logs };
  } catch (error) {
    console.error("Error fetching audit logs:", error);
    return { success: false, error: "Failed to fetch audit logs" };
  }
}
