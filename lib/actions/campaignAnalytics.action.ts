"use server";

import { db } from "@/firebase/admin";
import { CandidateProfile, CandidateStatus } from "@/types";

// Campaign Analytics Types
interface CampaignAnalytics {
  campaignId: string;
  campaignName?: string;
  
  // Overview metrics
  totalCandidates: number;
  completedInterviews: number;
  pendingInterviews: number;
  droppedOff: number;
  
  // Funnel metrics
  invited: number;
  started: number;
  completed: number;
  shortlisted: number;
  rejected: number;
  
  // Conversion rates
  startRate: number;
  completionRate: number;
  shortlistRate: number;
  
  // Quality metrics
  averageScore: number;
  highestScore: number;
  lowestScore: number;
  scoreDistribution: {
    excellent: number;
    good: number;
    average: number;
    poor: number;
  };
  
  // Status breakdown
  statusBreakdown: Record<CandidateStatus, number>;
  
  // Flags and issues
  flaggedCandidates: number;
  technicalIssues: number;
  audioIssues: number;
  
  // Tags analysis
  topTags: Array<{ tag: string; count: number }>;
  
  // Risk analysis
  averageRiskScore: number;
  highRiskCandidates: number;
  
  // Trend data
  dailyCompletions: Array<{ date: string; count: number }>;
  weeklyCompletions: Array<{ week: string; count: number }>;
}

// Get campaign analytics
export async function getCampaignAnalytics(
  campaignId: string,
  companyId: string
): Promise<{ success: boolean; error?: string; analytics?: CampaignAnalytics }> {
  try {
    const candidatesSnapshot = await db
      .collection('candidate-profiles')
      .where('campaigns', 'array-contains', campaignId)
      .get();

    const candidates = candidatesSnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
    })) as CandidateProfile[];

    if (candidates.length === 0) {
      return {
        success: true,
        analytics: getEmptyAnalytics(campaignId),
      };
    }

    const analytics = calculateAnalytics(campaignId, candidates);
    return { success: true, analytics };
  } catch (error: any) {
    console.error('Failed to get campaign analytics:', error);
    return {
      success: false,
      error: error.message || 'Failed to fetch analytics',
    };
  }
}

// Get multi-campaign comparison
export async function getMultiCampaignAnalytics(
  campaignIds: string[],
  companyId: string
): Promise<{ success: boolean; error?: string; analytics?: CampaignAnalytics[] }> {
  try {
    const analyticsPromises = campaignIds.map(campaignId =>
      getCampaignAnalytics(campaignId, companyId)
    );

    const results = await Promise.all(analyticsPromises);
    const analytics = results
      .filter(r => r.success && r.analytics)
      .map(r => r.analytics!);

    return { success: true, analytics };
  } catch (error: any) {
    console.error('Failed to get multi-campaign analytics:', error);
    return {
      success: false,
      error: error.message || 'Failed to fetch analytics',
    };
  }
}

// Calculate analytics from candidates
function calculateAnalytics(
  campaignId: string,
  candidates: CandidateProfile[]
): CampaignAnalytics {
  const totalCandidates = candidates.length;
  
  const statusBreakdown: Record<CandidateStatus, number> = {
    'new': 0,
    'in-progress': 0,
    completed: 0,
    rejected: 0,
    'needs-review': 0,
  };

  candidates.forEach(c => {
    statusBreakdown[c.status]++;
  });

  const invited = totalCandidates;
  const started = candidates.filter(c => c.totalInterviews > 0).length;
  const completed = candidates.filter(c => c.completedInterviews > 0).length;
  const shortlisted = candidates.filter(c => c.safeZone).length;
  const rejected = statusBreakdown.rejected;

  const startRate = invited > 0 ? (started / invited) * 100 : 0;
  const completionRate = started > 0 ? (completed / started) * 100 : 0;
  const shortlistRate = completed > 0 ? (shortlisted / completed) * 100 : 0;

  const scores = candidates
    .filter(c => c.averageScore > 0)
    .map(c => c.averageScore);
  
  const averageScore = scores.length > 0
    ? scores.reduce((sum, s) => sum + s, 0) / scores.length
    : 0;
  
  const highestScore = scores.length > 0 ? Math.max(...scores) : 0;
  const lowestScore = scores.length > 0 ? Math.min(...scores) : 0;

  const scoreDistribution = {
    excellent: scores.filter(s => s >= 80).length,
    good: scores.filter(s => s >= 60 && s < 80).length,
    average: scores.filter(s => s >= 40 && s < 60).length,
    poor: scores.filter(s => s < 40).length,
  };

  const flaggedCandidates = candidates.filter(c => c.flags.length > 0).length;
  const technicalIssues = candidates.filter(c =>
    c.flags.includes('technical-issue')
  ).length;
  const audioIssues = candidates.filter(c =>
    c.flags.includes('low-audio')
  ).length;

  const tagCounts: Record<string, number> = {};
  candidates.forEach(c => {
    c.tags.forEach(tag => {
      tagCounts[tag] = (tagCounts[tag] || 0) + 1;
    });
  });

  const topTags = Object.entries(tagCounts)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 10)
    .map(([tag, count]) => ({ tag, count }));

  const riskScores = candidates.map(c => c.riskScore || 0);
  const averageRiskScore = riskScores.length > 0
    ? riskScores.reduce((sum, s) => sum + s, 0) / riskScores.length
    : 0;
  const highRiskCandidates = candidates.filter(c => c.riskScore > 70).length;

  const dailyCompletions = calculateDailyCompletions(candidates);
  const weeklyCompletions = calculateWeeklyCompletions(candidates);

  return {
    campaignId,
    totalCandidates,
    completedInterviews: completed,
    pendingInterviews: invited - completed,
    droppedOff: candidates.filter(c => c.flags.includes('dropped-off')).length,
    invited,
    started,
    completed,
    shortlisted,
    rejected,
    startRate,
    completionRate,
    shortlistRate,
    averageScore,
    highestScore,
    lowestScore,
    scoreDistribution,
    statusBreakdown,
    flaggedCandidates,
    technicalIssues,
    audioIssues,
    topTags,
    averageRiskScore,
    highRiskCandidates,
    dailyCompletions,
    weeklyCompletions,
  };
}

function calculateDailyCompletions(
  candidates: CandidateProfile[]
): Array<{ date: string; count: number }> {
  const dailyCounts: Record<string, number> = {};
  const last30Days: string[] = [];

  for (let i = 29; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    const dateStr = date.toISOString().split('T')[0];
    last30Days.push(dateStr);
    dailyCounts[dateStr] = 0;
  }

  candidates.forEach(c => {
    if (c.lastInterviewAt) {
      const dateStr = c.lastInterviewAt.split('T')[0];
      if (dailyCounts.hasOwnProperty(dateStr)) {
        dailyCounts[dateStr]++;
      }
    }
  });

  return last30Days.map(date => ({
    date,
    count: dailyCounts[date],
  }));
}

function calculateWeeklyCompletions(
  candidates: CandidateProfile[]
): Array<{ week: string; count: number }> {
  const weeklyCounts: Record<string, number> = {};
  const last12Weeks: string[] = [];

  for (let i = 11; i >= 0; i--) {
    const weekStr = `Week ${12 - i}`;
    last12Weeks.push(weekStr);
    weeklyCounts[weekStr] = 0;
  }

  candidates.forEach(c => {
    if (c.lastInterviewAt) {
      const date = new Date(c.lastInterviewAt);
      const weekIndex = Math.floor(
        (new Date().getTime() - date.getTime()) / (7 * 24 * 60 * 60 * 1000)
      );
      if (weekIndex >= 0 && weekIndex < 12) {
        const weekStr = `Week ${12 - weekIndex}`;
        if (weeklyCounts.hasOwnProperty(weekStr)) {
          weeklyCounts[weekStr]++;
        }
      }
    }
  });

  return last12Weeks.map(week => ({
    week,
    count: weeklyCounts[week],
  }));
}

function getEmptyAnalytics(campaignId: string): CampaignAnalytics {
  return {
    campaignId,
    totalCandidates: 0,
    completedInterviews: 0,
    pendingInterviews: 0,
    droppedOff: 0,
    invited: 0,
    started: 0,
    completed: 0,
    shortlisted: 0,
    rejected: 0,
    startRate: 0,
    completionRate: 0,
    shortlistRate: 0,
    averageScore: 0,
    highestScore: 0,
    lowestScore: 0,
    scoreDistribution: { excellent: 0, good: 0, average: 0, poor: 0 },
    statusBreakdown: {
      'new': 0,
      'in-progress': 0,
      completed: 0,
      rejected: 0,
      'needs-review': 0,
    },
    flaggedCandidates: 0,
    technicalIssues: 0,
    audioIssues: 0,
    topTags: [],
    averageRiskScore: 0,
    highRiskCandidates: 0,
    dailyCompletions: [],
    weeklyCompletions: [],
  };
}

export async function getCompanyAnalytics(
  companyId: string
): Promise<{ success: boolean; error?: string; analytics?: any }> {
  try {
    const campaignsSnapshot = await db
      .collection('campaigns')
      .where('companyId', '==', companyId)
      .get();

    const campaignIds = campaignsSnapshot.docs.map(doc => doc.id);

    const { success, analytics } = await getMultiCampaignAnalytics(
      campaignIds,
      companyId
    );

    if (!success || !analytics) {
      return { success: false, error: 'Failed to fetch company analytics' };
    }

    const companyAnalytics = {
      totalCampaigns: campaignIds.length,
      totalCandidates: analytics.reduce((sum, a) => sum + a.totalCandidates, 0),
      totalCompleted: analytics.reduce((sum, a) => sum + a.completed, 0),
      totalShortlisted: analytics.reduce((sum, a) => sum + a.shortlisted, 0),
      averageScore: analytics.length > 0
        ? analytics.reduce((sum, a) => sum + a.averageScore, 0) / analytics.length
        : 0,
      averageCompletionRate: analytics.length > 0
        ? analytics.reduce((sum, a) => sum + a.completionRate, 0) / analytics.length
        : 0,
      campaigns: analytics,
    };

    return { success: true, analytics: companyAnalytics };
  } catch (error: any) {
    console.error('Failed to get company analytics:', error);
    return {
      success: false,
      error: error.message || 'Failed to fetch company analytics',
    };
  }
}
