"use server";

/**
 * Email Service using Resend
 * FREE tier: 3,000 emails/month
 * Perfect for interview invitations and reminders
 */

import { Resend } from 'resend';

// Initialize Resend with API key from environment variable
const resend = new Resend(process.env.RESEND_API_KEY);

// Email sender - Use onboarding@resend.dev for testing (FREE)
// For production, verify your domain and use your@domain.com
const FROM_EMAIL = process.env.RESEND_FROM_EMAIL || 'onboarding@resend.dev';

/**
 * Generic email send function
 */
export async function sendEmail(params: {
  to: string;
  subject: string;
  html: string;
  from?: string;
}): Promise<{ success: boolean; error?: string; messageId?: string }> {
  try {
    const result = await resend.emails.send({
      from: params.from || FROM_EMAIL,
      to: params.to,
      subject: params.subject,
      html: params.html,
    });

    if (result.error) {
      console.error('Resend API error:', result.error);
      return {
        success: false,
        error: result.error.message || 'Failed to send email',
      };
    }

    return {
      success: true,
      messageId: result.data?.id,
    };
  } catch (error: any) {
    console.error('Failed to send email:', error);
    return {
      success: false,
      error: error.message || 'Unknown error occurred',
    };
  }
}

interface SendInvitationEmailParams {
  to: string;
  candidateName?: string;
  campaignTitle: string;
  jobTitle: string;
  interviewLink: string;
  expiresAt: string;
  companyName?: string;
}

interface SendReminderEmailParams {
  to: string;
  candidateName?: string;
  campaignTitle: string;
  jobTitle: string;
  scheduledTime: string;
  interviewLink: string;
  companyName?: string;
}

interface SendSchedulingConfirmationParams {
  to: string;
  candidateName?: string;
  campaignTitle: string;
  jobTitle: string;
  scheduledTime: string;
  timezone: string;
  interviewLink: string;
  companyName?: string;
}

/**
 * Send interview invitation email using Resend
 */
export async function sendInvitationEmail(
  params: SendInvitationEmailParams
): Promise<{ success: boolean; error?: string; messageId?: string }> {
  try {
    const {
      to,
      candidateName,
      campaignTitle,
      jobTitle,
      interviewLink,
      expiresAt,
      companyName = "AI Interview Platform",
    } = params;

    console.log(`📧 [EMAIL SERVICE] Sending invitation email:`);
    console.log(`   To: ${to}`);
    console.log(`   Name: ${candidateName}`);
    console.log(`   Job: ${jobTitle}`);
    console.log(`   From: ${FROM_EMAIL}`);
    console.log(`   API Key present: ${!!process.env.RESEND_API_KEY}`);

    const expiryDate = new Date(expiresAt).toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });

    const { data, error } = await resend.emails.send({
      from: FROM_EMAIL,
      to: [to],
      subject: `Interview Invitation: ${jobTitle}`,
      html: `
        <!DOCTYPE html>
        <html>
          <head>
            <style>
              body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; }
              .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
              .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
              .button { display: inline-block; background: #667eea; color: white !important; padding: 15px 30px; text-decoration: none; border-radius: 5px; margin: 20px 0; font-weight: bold; }
              .info-box { background: white; padding: 15px; border-left: 4px solid #667eea; margin: 20px 0; }
              .warning { color: #e74c3c; font-weight: bold; }
              .footer { text-align: center; margin-top: 20px; color: #666; font-size: 12px; padding: 20px; }
            </style>
          </head>
          <body>
            <div class="header">
              <h1>🎯 You're Invited to Interview!</h1>
            </div>
            <div class="content">
              <p>Hi <strong>${candidateName || 'there'}</strong>,</p>
              
              <p>You have been invited to complete an AI-powered interview for the position:</p>
              
              <div class="info-box">
                <h2 style="margin: 0; color: #667eea;">${jobTitle}</h2>
                <p style="margin: 5px 0 0 0;"><strong>Campaign:</strong> ${campaignTitle}</p>
                ${companyName !== "AI Interview Platform" ? `<p style="margin: 5px 0 0 0;"><strong>Company:</strong> ${companyName}</p>` : ''}
              </div>

              <p><strong>What to expect:</strong></p>
              <ul>
                <li>🎤 AI-powered voice interview</li>
                <li>⏱️ Duration: Approximately 20-30 minutes</li>
                <li>🎧 You'll need a working microphone and stable internet</li>
                <li>🏠 Find a quiet environment for the interview</li>
              </ul>

              <div style="text-align: center;">
                <a href="${interviewLink}" class="button">Start Interview Now</a>
              </div>

              <p class="warning">⚠️ This link expires on ${expiryDate}</p>

              <p>If you have any questions or need assistance, please reply to this email.</p>

              <p><strong>Good luck with your interview!</strong></p>
            </div>
            <div class="footer">
              <p>This is an automated email from ${companyName}.</p>
              <p>© ${new Date().getFullYear()} All rights reserved.</p>
            </div>
          </body>
        </html>
      `,
    });

    if (error) {
      console.error('❌ [EMAIL SERVICE] Resend API Error:', error);
      return { success: false, error: error.message };
    }

    console.log('✅ [EMAIL SERVICE] Email sent successfully to', to, '- Message ID:', data?.id);
    return { success: true, messageId: data?.id };
  } catch (error: any) {
    console.error('❌ [EMAIL SERVICE] Error sending invitation email:', error);
    return { success: false, error: error.message || 'Failed to send email' };
  }
}

/**
 * Send interview reminder email using Resend
 */
export async function sendReminderEmail(
  params: SendReminderEmailParams
): Promise<{ success: boolean; error?: string; messageId?: string }> {
  try {
    const {
      to,
      candidateName,
      campaignTitle,
      jobTitle,
      scheduledTime,
      interviewLink,
      companyName = "AI Interview Platform",
    } = params;

    const interviewDate = new Date(scheduledTime).toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });

    const { data, error } = await resend.emails.send({
      from: FROM_EMAIL,
      to: [to],
      subject: `⏰ Reminder: Interview for ${jobTitle}`,
      html: `
        <!DOCTYPE html>
        <html>
          <head>
            <style>
              body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; }
              .header { background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
              .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
              .button { display: inline-block; background: #f5576c; color: white !important; padding: 15px 30px; text-decoration: none; border-radius: 5px; margin: 20px 0; font-weight: bold; }
              .info-box { background: white; padding: 15px; border-left: 4px solid #f5576c; margin: 20px 0; }
              .footer { text-align: center; margin-top: 20px; color: #666; font-size: 12px; padding: 20px; }
            </style>
          </head>
          <body>
            <div class="header">
              <h1>⏰ Interview Reminder</h1>
            </div>
            <div class="content">
              <p>Hi <strong>${candidateName || 'there'}</strong>,</p>
              
              <p>This is a friendly reminder about your pending interview for:</p>
              
              <div class="info-box">
                <h2 style="margin: 0; color: #f5576c;">${jobTitle}</h2>
                <p style="margin: 5px 0 0 0;"><strong>Campaign:</strong> ${campaignTitle}</p>
                <p style="margin: 5px 0 0 0;"><strong>Scheduled:</strong> ${interviewDate}</p>
              </div>

              <p>Don't forget to complete your interview!</p>

              <div style="text-align: center;">
                <a href="${interviewLink}" class="button">Complete Interview</a>
              </div>

              <p>We look forward to speaking with you!</p>
            </div>
            <div class="footer">
              <p>© ${new Date().getFullYear()} ${companyName}. All rights reserved.</p>
            </div>
          </body>
        </html>
      `,
    });

    if (error) {
      console.error('Resend error:', error);
      return { success: false, error: error.message };
    }

    console.log('✅ Reminder email sent to:', to);
    return { success: true, messageId: data?.id };
  } catch (error) {
    console.error("Error sending reminder email:", error);
    return { success: false, error: "Failed to send reminder email" };
  }
}

/**
 * Send scheduling confirmation email using Resend
 */
export async function sendSchedulingConfirmationEmail(
  params: SendSchedulingConfirmationParams
): Promise<{ success: boolean; error?: string; messageId?: string }> {
  try {
    const {
      to,
      candidateName,
      campaignTitle,
      jobTitle,
      scheduledTime,
      timezone,
      interviewLink,
      companyName = "AI Interview Platform",
    } = params;

    const interviewDate = new Date(scheduledTime).toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });

    const { data, error } = await resend.emails.send({
      from: FROM_EMAIL,
      to: [to],
      subject: `✅ Interview Scheduled: ${jobTitle}`,
      html: `
        <!DOCTYPE html>
        <html>
          <head>
            <style>
              body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; }
              .header { background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
              .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
              .button { display: inline-block; background: #38f9d7; color: #333 !important; padding: 15px 30px; text-decoration: none; border-radius: 5px; margin: 20px 0; font-weight: bold; }
              .info-box { background: white; padding: 15px; border-left: 4px solid #43e97b; margin: 20px 0; }
              .footer { text-align: center; margin-top: 20px; color: #666; font-size: 12px; padding: 20px; }
            </style>
          </head>
          <body>
            <div class="header">
              <h1>✅ Interview Scheduled!</h1>
            </div>
            <div class="content">
              <p>Hi <strong>${candidateName || 'there'}</strong>,</p>
              
              <p>Your interview has been successfully scheduled!</p>
              
              <div class="info-box">
                <h2 style="margin: 0; color: #43e97b;">${jobTitle}</h2>
                <p style="margin: 5px 0 0 0;"><strong>Campaign:</strong> ${campaignTitle}</p>
                <p style="margin: 5px 0 0 0;"><strong>Scheduled:</strong> ${interviewDate}</p>
                <p style="margin: 5px 0 0 0;"><strong>Timezone:</strong> ${timezone}</p>
              </div>

              <p><strong>Preparation tips:</strong></p>
              <ul>
                <li>🎧 Test your microphone beforehand</li>
                <li>🏠 Find a quiet environment</li>
                <li>💻 Ensure stable internet connection</li>
                <li>⏰ Join a few minutes early</li>
              </ul>

              <div style="text-align: center;">
                <a href="${interviewLink}" class="button">Interview Link</a>
              </div>

              <p>We look forward to speaking with you!</p>
            </div>
            <div class="footer">
              <p>© ${new Date().getFullYear()} ${companyName}. All rights reserved.</p>
            </div>
          </body>
        </html>
      `,
    });

    if (error) {
      console.error('Resend error:', error);
      return { success: false, error: error.message };
    }

    console.log('✅ Confirmation email sent to:', to);
    return { success: true, messageId: data?.id };
  } catch (error) {
    console.error("Error sending confirmation email:", error);
    return { success: false, error: "Failed to send confirmation email" };
  }
}

/**
 * Send bulk invitations (batched)
 */
export async function sendBulkInvitations(
  invitations: SendInvitationEmailParams[]
): Promise<{
  success: boolean;
  sent: number;
  failed: number;
  errors?: string[];
}> {
  let sent = 0;
  let failed = 0;
  const errors: string[] = [];

  for (const invitation of invitations) {
    const result = await sendInvitationEmail(invitation);
    if (result.success) {
      sent++;
    } else {
      failed++;
      errors.push(`${invitation.to}: ${result.error}`);
    }
  }

  return {
    success: failed === 0,
    sent,
    failed,
    errors: errors.length > 0 ? errors : undefined,
  };
}

/**
 * Send interview completion confirmation
 */
export async function sendCompletionEmail(params: {
  to: string;
  candidateName?: string;
  campaignTitle: string;
  jobTitle: string;
  score?: number;
  companyName?: string;
}): Promise<{ success: boolean; error?: string; messageId?: string }> {
  try {
    const { to, candidateName, campaignTitle, jobTitle, score, companyName = "AI Interview Platform" } = params;

    const { data, error } = await resend.emails.send({
      from: FROM_EMAIL,
      to: [to],
      subject: `🎉 Interview Completed: ${jobTitle}`,
      html: `
        <!DOCTYPE html>
        <html>
          <head>
            <style>
              body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; }
              .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
              .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
              .score-box { background: white; padding: 20px; border-left: 4px solid #43e97b; margin: 20px 0; text-align: center; }
              .footer { text-align: center; margin-top: 20px; color: #666; font-size: 12px; padding: 20px; }
            </style>
          </head>
          <body>
            <div class="header">
              <h1>🎉 Thank You!</h1>
            </div>
            <div class="content">
              <p>Hi <strong>${candidateName || 'there'}</strong>,</p>
              
              <p>You have successfully completed the interview for <strong>${jobTitle}</strong>.</p>
              <p><strong>Campaign:</strong> ${campaignTitle}</p>
              
              ${score ? `
                <div class="score-box">
                  <h2 style="margin: 0; color: #43e97b;">Your Score: ${score}%</h2>
                </div>
              ` : ''}
              
              <p>The hiring team will review your responses and get back to you soon.</p>
              
              <p>Thank you for your time and interest in this opportunity!</p>
            </div>
            <div class="footer">
              <p>© ${new Date().getFullYear()} ${companyName}. All rights reserved.</p>
            </div>
          </body>
        </html>
      `,
    });

    if (error) {
      console.error('Resend error:', error);
      return { success: false, error: error.message };
    }

    console.log('✅ Completion email sent to:', to);
    return { success: true, messageId: data?.id };
  } catch (error) {
    console.error("Error sending completion email:", error);
    return { success: false, error: "Failed to send completion email" };
  }
}

/**
 * Send team invitation email
 */
export async function sendTeamInvitationEmail(params: {
  to: string;
  inviteeName?: string;
  companyName: string;
  inviterName: string;
  role: string;
  invitationLink: string;
  expiresAt: string;
}): Promise<{ success: boolean; messageId?: string; error?: string }> {
  try {
    const { to, inviteeName, companyName, inviterName, role, invitationLink, expiresAt } = params;

    const expiryDate = new Date(expiresAt).toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric'
    });

    const roleDisplay = role === 'owner' ? 'Owner' : 'HR Team Member';

    const htmlContent = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <style>
            body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 40px 20px; text-align: center; border-radius: 10px 10px 0 0; }
            .content { background: white; padding: 40px 30px; border: 1px solid #e0e0e0; border-top: none; }
            .button { display: inline-block; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; text-decoration: none; padding: 14px 35px; border-radius: 8px; font-weight: 600; margin: 25px 0; }
            .footer { text-align: center; color: #666; font-size: 14px; margin-top: 30px; padding-top: 20px; border-top: 1px solid #e0e0e0; }
            .info-box { background: #f8f9fa; border-left: 4px solid #667eea; padding: 15px; margin: 20px 0; border-radius: 4px; }
            .warning { background: #fff3cd; border-left-color: #ffc107; color: #856404; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1 style="margin: 0; font-size: 28px;">🎉 You're Invited!</h1>
              <p style="margin: 10px 0 0 0; opacity: 0.95;">Join the team at ${companyName}</p>
            </div>
            
            <div class="content">
              <p style="font-size: 16px;">Hello${inviteeName ? ` ${inviteeName}` : ''},</p>
              
              <p style="font-size: 16px; line-height: 1.8;">
                <strong>${inviterName}</strong> has invited you to join <strong>${companyName}</strong> as a <strong>${roleDisplay}</strong>.
              </p>

              <div class="info-box">
                <p style="margin: 0; font-size: 15px;"><strong>Your Role:</strong> ${roleDisplay}</p>
                <p style="margin: 10px 0 0 0; font-size: 14px; color: #666;">
                  ${role === 'owner' 
                    ? 'As an Owner, you\'ll have full access to all company features including team management, campaigns, and settings.' 
                    : 'As an HR Team Member, you\'ll have full access to campaigns, candidates, interviews, and company data.'}
                </p>
              </div>

              <div style="text-align: center;">
                <a href="${invitationLink}" class="button">Accept Invitation</a>
              </div>

              <p style="font-size: 14px; color: #666; text-align: center;">
                Or copy and paste this link into your browser:<br>
                <span style="color: #667eea; word-break: break-all;">${invitationLink}</span>
              </p>

              <div class="info-box warning">
                <p style="margin: 0; font-size: 14px;">
                  ⏰ This invitation expires on <strong>${expiryDate}</strong>
                </p>
              </div>

              <p style="font-size: 14px; color: #666; margin-top: 30px;">
                If you weren't expecting this invitation, you can safely ignore this email.
              </p>
            </div>

            <div class="footer">
              <p>This is an automated email from ${companyName}</p>
              <p style="font-size: 12px; color: #999;">Powered by AI Voice Interview Platform</p>
            </div>
          </div>
        </body>
      </html>
    `;

    const { data, error } = await resend.emails.send({
      from: FROM_EMAIL,
      to,
      subject: `🎉 You're invited to join ${companyName}!`,
      html: htmlContent,
    });

    if (error) {
      console.error('❌ Error sending team invitation email:', error);
      return { success: false, error: error.message };
    }

    console.log('✅ Team invitation email sent to:', to);
    return { success: true, messageId: data?.id };
  } catch (error: any) {
    console.error('Error sending team invitation email:', error);
    return { success: false, error: error.message || 'Failed to send invitation email' };
  }
}
