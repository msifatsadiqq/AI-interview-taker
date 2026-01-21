import { NextRequest, NextResponse } from "next/server";
import { db } from "@/firebase/admin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// This cron job runs daily at 2 AM to expire old invitations
// and clean up outdated records
export async function GET(request: NextRequest) {
  try {
    // Verify the request is from Vercel Cron or has the correct secret
    const authHeader = request.headers.get("authorization");
    if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const now = new Date();
    console.log(`[Cron] Expiring invitations older than ${now.toISOString()}`);

    // Get all pending invitations with expired expiryAt dates
    const expiredInvitationsSnapshot = await db
      .collection("invitations")
      .where("status", "==", "pending")
      .where("expiryAt", "<=", now)
      .get();

    let expiredCount = 0;
    let errorCount = 0;

    const batch = db.batch();

    for (const doc of expiredInvitationsSnapshot.docs) {
      try {
        const invitationRef = db.collection("invitations").doc(doc.id);
        
        batch.update(invitationRef, {
          status: "expired",
          expiredAt: now.toISOString(),
          updatedAt: now.toISOString(),
        });

        expiredCount++;
        console.log(`[Cron] Marked invitation ${doc.id} as expired`);
      } catch (error) {
        console.error(`[Cron] Failed to expire invitation ${doc.id}:`, error);
        errorCount++;
      }
    }

    // Commit the batch update
    if (expiredCount > 0) {
      await batch.commit();
    }

    // Also get campaigns that should be marked as inactive
    const expiredCampaignsSnapshot = await db
      .collection("campaigns")
      .where("isActive", "==", true)
      .where("expiryDate", "<=", now.toISOString())
      .get();

    let campaignsDeactivated = 0;
    const campaignBatch = db.batch();

    for (const doc of expiredCampaignsSnapshot.docs) {
      try {
        const campaignRef = db.collection("campaigns").doc(doc.id);
        
        campaignBatch.update(campaignRef, {
          isActive: false,
          deactivatedAt: now.toISOString(),
          deactivationReason: "expired",
          updatedAt: now.toISOString(),
        });

        campaignsDeactivated++;
        console.log(`[Cron] Deactivated campaign ${doc.id}`);
      } catch (error) {
        console.error(`[Cron] Failed to deactivate campaign ${doc.id}:`, error);
      }
    }

    if (campaignsDeactivated > 0) {
      await campaignBatch.commit();
    }

    // Clean up old audit logs (older than 90 days)
    const ninetyDaysAgo = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
    const oldAuditLogsSnapshot = await db
      .collection("auditLogs")
      .where("timestamp", "<=", ninetyDaysAgo.toISOString())
      .limit(500) // Process in batches to avoid timeout
      .get();

    let auditLogsDeleted = 0;
    const auditLogBatch = db.batch();

    for (const doc of oldAuditLogsSnapshot.docs) {
      auditLogBatch.delete(doc.ref);
      auditLogsDeleted++;
    }

    if (auditLogsDeleted > 0) {
      await auditLogBatch.commit();
      console.log(`[Cron] Deleted ${auditLogsDeleted} old audit logs`);
    }

    console.log(`[Cron] Cleanup job complete: ${expiredCount} invitations expired, ${campaignsDeactivated} campaigns deactivated, ${auditLogsDeleted} audit logs cleaned`);

    return NextResponse.json({
      success: true,
      message: "Cleanup completed successfully",
      invitationsExpired: expiredCount,
      campaignsDeactivated: campaignsDeactivated,
      auditLogsCleaned: auditLogsDeleted,
      errors: errorCount,
      timestamp: now.toISOString(),
    });

  } catch (error) {
    console.error("[Cron] Cleanup job failed:", error);
    return NextResponse.json(
      { 
        success: false, 
        error: "Failed to run cleanup job",
        details: error instanceof Error ? error.message : "Unknown error"
      },
      { status: 500 }
    );
  }
}
