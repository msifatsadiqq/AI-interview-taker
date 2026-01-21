import { NextRequest, NextResponse } from "next/server";
import { db } from "@/firebase/admin";
import { sendEmail } from "@/lib/services/email.service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// This cron job runs daily at 8 AM to send daily digest emails
// to HR users with campaign statistics
export async function GET(request: NextRequest) {
  try {
    // Verify the request is from Vercel Cron or has the correct secret
    const authHeader = request.headers.get("authorization");
    if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const now = new Date();
    const yesterday = new Date(now.getTime() - 24 * 60 * 60 * 1000);

    console.log(`[Cron] Sending daily digests for activity between ${yesterday.toISOString()} and ${now.toISOString()}`);

    // Get all companies
    const companiesSnapshot = await db.collection("companies").get();

    let sentCount = 0;
    let errorCount = 0;

    for (const companyDoc of companiesSnapshot.docs) {
      const companyId = companyDoc.id;
      const company = companyDoc.data();

      try {
        // Get company users with HR or Owner role
        const usersSnapshot = await db
          .collection("users")
          .where("companyId", "==", companyId)
          .where("role", "in", ["owner", "hr"])
          .get();

        if (usersSnapshot.empty) {
          continue; // No HR users to notify
        }

        // Get yesterday's statistics
        const completedInterviewsSnapshot = await db
          .collection("invitations")
          .where("companyId", "==", companyId)
          .where("status", "==", "completed")
          .where("completedAt", ">=", yesterday.toISOString())
          .where("completedAt", "<=", now.toISOString())
          .get();

        const newCandidatesSnapshot = await db
          .collection("candidates")
          .where("companyId", "==", companyId)
          .where("createdAt", ">=", yesterday.toISOString())
          .where("createdAt", "<=", now.toISOString())
          .get();

        const activeCampaignsSnapshot = await db
          .collection("campaigns")
          .where("companyId", "==", companyId)
          .where("isActive", "==", true)
          .get();

        const stats = {
          completedInterviews: completedInterviewsSnapshot.size,
          newCandidates: newCandidatesSnapshot.size,
          activeCampaigns: activeCampaignsSnapshot.size,
        };

        // Only send digest if there's activity
        if (stats.completedInterviews === 0 && stats.newCandidates === 0) {
          console.log(`[Cron] No activity for company ${companyId}, skipping digest`);
          continue;
        }

        // Get top candidates from yesterday
        const topCandidates = newCandidatesSnapshot.docs
          .map(doc => doc.data())
          .filter(c => c.score !== undefined)
          .sort((a, b) => (b.score || 0) - (a.score || 0))
          .slice(0, 5);

        // Send digest to each HR user
        for (const userDoc of usersSnapshot.docs) {
          const user = userDoc.data();

          if (!user.email) continue;

          await sendEmail({
            to: user.email,
            subject: `Daily Digest: ${stats.completedInterviews} interviews completed at ${company.name}`,
            html: `
              <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                <h2 style="color: #7c3aed;">Daily Activity Digest 📊</h2>
                
                <p>Hi ${user.name},</p>
                
                <p>Here's your daily summary for <strong>${company.name}</strong>:</p>
                
                <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 15px; margin: 30px 0;">
                  <div style="background: #f3f4f6; padding: 20px; border-radius: 8px; text-align: center;">
                    <div style="font-size: 32px; font-weight: bold; color: #7c3aed;">${stats.completedInterviews}</div>
                    <div style="color: #6b7280; margin-top: 5px;">Interviews</div>
                  </div>
                  <div style="background: #f3f4f6; padding: 20px; border-radius: 8px; text-align: center;">
                    <div style="font-size: 32px; font-weight: bold; color: #10b981;">${stats.newCandidates}</div>
                    <div style="color: #6b7280; margin-top: 5px;">New Candidates</div>
                  </div>
                  <div style="background: #f3f4f6; padding: 20px; border-radius: 8px; text-align: center;">
                    <div style="font-size: 32px; font-weight: bold; color: #3b82f6;">${stats.activeCampaigns}</div>
                    <div style="color: #6b7280; margin-top: 5px;">Active Campaigns</div>
                  </div>
                </div>
                
                ${topCandidates.length > 0 ? `
                  <h3 style="color: #7c3aed; margin-top: 30px;">🌟 Top Performers Yesterday</h3>
                  <div style="background: #f9fafb; border-radius: 8px; padding: 15px;">
                    ${topCandidates.map((candidate, index) => `
                      <div style="display: flex; justify-content: space-between; align-items: center; padding: 10px 0; ${index < topCandidates.length - 1 ? 'border-bottom: 1px solid #e5e7eb;' : ''}">
                        <div>
                          <strong>${candidate.name}</strong><br/>
                          <span style="color: #6b7280; font-size: 14px;">${candidate.email}</span>
                        </div>
                        <div style="background: #10b981; color: white; padding: 5px 15px; border-radius: 20px; font-weight: bold;">
                          ${candidate.score}/100
                        </div>
                      </div>
                    `).join('')}
                  </div>
                ` : ''}
                
                <div style="text-align: center; margin: 30px 0;">
                  <a href="${process.env.NEXT_PUBLIC_APP_URL}/candidates" 
                     style="background: #7c3aed; color: white; padding: 15px 30px; text-decoration: none; border-radius: 8px; display: inline-block; font-weight: bold;">
                    View All Candidates
                  </a>
                </div>
                
                <p style="color: #6b7280; font-size: 14px; margin-top: 30px;">
                  You're receiving this digest because you're an admin at ${company.name}.<br/>
                  <a href="${process.env.NEXT_PUBLIC_APP_URL}/settings" style="color: #7c3aed;">Update your notification preferences</a>
                </p>
              </div>
            `,
          });

          sentCount++;
          console.log(`[Cron] Sent digest to ${user.email} (${company.name})`);
        }

      } catch (error) {
        console.error(`[Cron] Failed to send digest for company ${companyId}:`, error);
        errorCount++;
      }
    }

    console.log(`[Cron] Daily digest job complete: ${sentCount} sent, ${errorCount} errors`);

    return NextResponse.json({
      success: true,
      message: `Sent ${sentCount} daily digest emails`,
      sent: sentCount,
      errors: errorCount,
      timestamp: now.toISOString(),
    });

  } catch (error) {
    console.error("[Cron] Daily digest job failed:", error);
    return NextResponse.json(
      { 
        success: false, 
        error: "Failed to send daily digests",
        details: error instanceof Error ? error.message : "Unknown error"
      },
      { status: 500 }
    );
  }
}
