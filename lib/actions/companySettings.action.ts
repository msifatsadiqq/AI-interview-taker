"use server";

import { db } from '@/firebase/admin';
import { CompanySettings } from '@/types/multi-tenant';
import { requireCompanyPermission } from '@/lib/authorization/companyAuth';

export async function getCompanySettings(companyId: string): Promise<{ success: boolean; settings?: CompanySettings; error?: string }> {
  try {
    const doc = await db.collection('company-settings').doc(companyId).get();
    if (!doc.exists) {
      // Return default settings
      return {
        success: true,
        settings: {
          id: companyId,
          brandingEnabled: false,
          updatedAt: new Date().toISOString()
        }
      };
    }
    return { success: true, settings: { id: doc.id, ...doc.data() } as CompanySettings };
  } catch (error) {
    console.error('getCompanySettings error', error);
    return { success: false, error: 'Failed to fetch settings' };
  }
}

interface UpdateBrandingParams {
  companyId: string;
  userId: string;
  logoUrl?: string;
  primaryColor?: string;
  accentColor?: string;
  darkModePreferred?: boolean;
  emailFromName?: string;
  emailReplyTo?: string;
  brandingEnabled: boolean;
}

export async function updateCompanyBranding(params: UpdateBrandingParams): Promise<{ success: boolean; error?: string }> {
  try {
    const { companyId, userId, ...brandingData } = params;
    await requireCompanyPermission({ companyId, userId, permission: 'company.branding.update' });

    await db.collection('company-settings').doc(companyId).set({
      ...brandingData,
      updatedAt: new Date().toISOString()
    }, { merge: true });

    return { success: true };
  } catch (error) {
    console.error('updateCompanyBranding error', error);
    return { success: false, error: error instanceof Error ? error.message : 'Failed to update branding' };
  }
}

export async function getCompanyUsage(companyId: string, userId: string): Promise<{
  success: boolean;
  usage?: {
    interviewsUsed: number;
    campaignsActive: number;
    candidatesInvited: number;
    membersCount: number;
  };
  error?: string;
}> {
  try {
    await requireCompanyPermission({ companyId, userId, permission: 'analytics.read' });

    // Count campaigns
    const campaignsSnap = await db
      .collection('job-campaigns')
      .where('companyId', '==', companyId)
      .where('status', '==', 'active')
      .get();

    // Count total invitations
    const allCampaignsSnap = await db
      .collection('job-campaigns')
      .where('companyId', '==', companyId)
      .get();

    let totalInvitations = 0;
    let interviewsCompleted = 0;
    allCampaignsSnap.forEach(doc => {
      const data = doc.data();
      totalInvitations += data.totalInvitations || 0;
      interviewsCompleted += data.completedInterviews || 0;
    });

    // Count members
    const membersSnap = await db
      .collection('company-members')
      .where('companyId', '==', companyId)
      .get();

    return {
      success: true,
      usage: {
        interviewsUsed: interviewsCompleted,
        campaignsActive: campaignsSnap.size,
        candidatesInvited: totalInvitations,
        membersCount: membersSnap.size
      }
    };
  } catch (error) {
    console.error('getCompanyUsage error', error);
    return { success: false, error: error instanceof Error ? error.message : 'Failed to get usage' };
  }
}
