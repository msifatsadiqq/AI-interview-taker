import { NextRequest, NextResponse } from 'next/server';
import { sendInvitationEmail } from '@/lib/services/email.service';

/**
 * Test email sending endpoint
 * Visit: http://localhost:3000/api/test-email?to=your@email.com
 */
export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const testEmail = searchParams.get('to') || 'test@example.com';

  try {
    const result = await sendInvitationEmail({
      to: testEmail,
      candidateName: 'Test Candidate',
      campaignTitle: 'Software Engineer Interview Campaign',
      jobTitle: 'Senior Software Engineer',
      interviewLink: `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/interview/candidate/test-token-12345`,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(), // 7 days from now
      companyName: 'AI Interview Platform',
    });

    if (result.success) {
      return NextResponse.json({
        success: true,
        message: `✅ Test email sent successfully to ${testEmail}!`,
        messageId: result.messageId,
        note: 'Check your inbox (and spam folder) for the test email.',
      });
    } else {
      return NextResponse.json({
        success: false,
        error: result.error,
        troubleshooting: [
          '1. Make sure RESEND_API_KEY is set in .env.local',
          '2. Check that your API key is valid',
          '3. Using onboarding@resend.dev as sender (FREE tier)',
          '4. Get API key from: https://resend.com/api-keys',
        ],
      }, { status: 500 });
    }
  } catch (error: any) {
    return NextResponse.json({
      success: false,
      error: error.message,
      troubleshooting: [
        'Make sure you have installed: npm install resend',
        'Check .env.local file has RESEND_API_KEY',
        'Verify API key from https://resend.com',
      ],
    }, { status: 500 });
  }
}
