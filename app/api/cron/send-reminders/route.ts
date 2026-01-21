import { NextRequest, NextResponse } from "next/server";
import { db } from "@/firebase/admin";
import { sendEmail } from "@/lib/services/email.service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// This cron job runs daily at 9 AM to send reminder emails
// for interviews scheduled within the next 24 hours
export async function GET(request: NextRequest) {
  try {
    // Verify the request is from Vercel Cron or has the correct secret
    const authHeader = request.headers.get("authorization");
    if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const now = new Date();
    const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000);

    console.log(`[Cron] Sending reminders for interviews between ${now.toISOString()} and ${tomorrow.toISOString()}`);

    // Get all pending invitations with interviews scheduled for tomorrow
    const invitationsSnapshot = await db
      .collection("invitations")
      .where("status", "==", "pending")
      .where("scheduledAt", ">=", now)
      .where("scheduledAt", "<=", tomorrow)
      .get();

    let sentCount = 0;
    let errorCount = 0;

    for (const doc of invitationsSnapshot.docs) {
      const invitation = doc.data();
      
      try {
        // Get campaign details
        const campaignDoc = await db
          .collection("campaigns")
          .doc(invitation.campaignId)
          .get();
        
        if (!campaignDoc.exists) {
          console.error(`[Cron] Campaign ${invitation.campaignId} not found`);
          continue;
        }

        const campaign = campaignDoc.data();

        // Get company details
        const companyDoc = await db
          .collection("companies")
          .doc(invitation.companyId)
          .get();

        if (!companyDoc.exists) {
          console.error(`[Cron] Company ${invitation.companyId} not found`);
          continue;
        }

        const company = companyDoc.data();

        // Calculate time until interview
        const scheduledTime = new Date(invitation.scheduledAt);
        const hoursUntil = Math.floor((scheduledTime.getTime() - now.getTime()) / (1000 * 60 * 60));

        // Send reminder email
        await sendEmail({
          to: invitation.email,
          subject: `Reminder: Interview with ${company?.name || "Our Team"} in ${hoursUntil} hours`,
          html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
              <h2 style="color: #7c3aed;">Interview Reminder 📅</h2>
              
              <p>Hi ${invitation.candidateName},</p>
              
              <p>This is a friendly reminder that your interview with <strong>${company?.name || "our team"}</strong> is scheduled for:</p>
              
              <div style="background: #f3f4f6; padding: 20px; border-radius: 8px; margin: 20px 0;">
                <p style="margin: 0; font-size: 18px;"><strong>📅 ${scheduledTime.toLocaleDateString()}</strong></p>
                <p style="margin: 5px 0 0 0; font-size: 18px;"><strong>🕐 ${scheduledTime.toLocaleTimeString()}</strong></p>
                <p style="margin: 10px 0 0 0; color: #6b7280;">Campaign: ${campaign?.name || "Interview"}</p>
              </div>
              
              <div style="background: #fef3c7; border-left: 4px solid #f59e0b; padding: 15px; margin: 20px 0;">
                <p style="margin: 0; color: #92400e;">
                  <strong>⏰ Your interview starts in approximately ${hoursUntil} hours</strong>
                </p>
              </div>
              
              <h3 style="color: #7c3aed;">Before You Start:</h3>
              <ul style="line-height: 1.8;">
                <li>Find a quiet place with good internet connection</li>
                <li>Test your microphone and camera beforehand</li>
                <li>Have your resume and notes ready</li>
                <li>Allow microphone access when prompted</li>
              </ul>
              
              <div style="text-align: center; margin: 30px 0;">
                <a href="${process.env.NEXT_PUBLIC_APP_URL}/interview/${invitation.id}" 
                   style="background: #7c3aed; color: white; padding: 15px 30px; text-decoration: none; border-radius: 8px; display: inline-block; font-weight: bold;">
                  Join Interview
                </a>
              </div>
              
              <p style="color: #6b7280; font-size: 14px; margin-top: 30px;">
                Good luck! 🍀<br/>
                The ${company?.name || "InterviewAI"} Team
              </p>
            </div>
          `,
        });

        sentCount++;
        console.log(`[Cron] Sent reminder to ${invitation.email}`);

        // Update invitation with reminder sent timestamp
        await db
          .collection("invitations")
          .doc(doc.id)
          .update({
            reminderSentAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          });

      } catch (error) {
        console.error(`[Cron] Failed to send reminder to ${invitation.email}:`, error);
        errorCount++;
      }
    }

    console.log(`[Cron] Reminder job complete: ${sentCount} sent, ${errorCount} errors`);

    return NextResponse.json({
      success: true,
      message: `Sent ${sentCount} reminder emails`,
      sent: sentCount,
      errors: errorCount,
      timestamp: new Date().toISOString(),
    });

  } catch (error) {
    console.error("[Cron] Reminder job failed:", error);
    return NextResponse.json(
      { 
        success: false, 
        error: "Failed to send reminders",
        details: error instanceof Error ? error.message : "Unknown error"
      },
      { status: 500 }
    );
  }
}
