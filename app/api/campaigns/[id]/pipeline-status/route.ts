/**
 * Pipeline Status API
 * GET /api/campaigns/[id]/pipeline-status
 * 
 * Gets all candidates' pipeline status for a campaign
 */

import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/firebase/admin';
import { CandidatePipelineStatus } from '@/types/hiring-pipeline';

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const campaignId = params.id;
    const { searchParams } = new URL(req.url);
    const stage = searchParams.get('stage'); // Filter by stage if provided

    // Try to get from candidatePipelineStatus collection first
    let query = db
      .collection('candidatePipelineStatus')
      .where('campaignId', '==', campaignId);

    if (stage) {
      query = query.where('currentStage', '==', stage);
    }

    let statusDocs = await query.get();

    // If no pipeline status found, fall back to candidate-profiles
    if (statusDocs.empty) {
      const candidatesSnapshot = await db
        .collection('candidate-profiles')
        .where('campaignId', '==', campaignId)
        .get();

      // Get campaign to get companyId
      const campaignDoc = await db.collection('job-campaigns').doc(campaignId).get();
      const companyId = campaignDoc.exists ? campaignDoc.data()?.companyId : '';

      const statuses: CandidatePipelineStatus[] = candidatesSnapshot.docs.map(doc => {
        const data = doc.data();
        const createdAt = data.createdAt || new Date().toISOString();
        return {
          candidateEmail: data.email,
          candidateName: data.name || data.email,
          currentStage: data.pipelineStage || 'applied',
          campaignId: campaignId,
          companyId: companyId,
          stageEnteredAt: data.updatedAt || createdAt,
          stageHistory: [],
          reviews: [],
          pendingActions: [],
          daysInPipeline: Math.floor((Date.now() - new Date(createdAt).getTime()) / (1000 * 60 * 60 * 24)),
          totalStagesCompleted: 0,
          overallScore: data.overallScore || 0,
          updatedAt: data.updatedAt || createdAt,
          createdAt: createdAt,
        } as CandidatePipelineStatus;
      });

      // Filter by stage if provided
      const filteredStatuses = stage 
        ? statuses.filter(s => s.currentStage === stage)
        : statuses;

      // Group by stage
      const byStage: Record<string, CandidatePipelineStatus[]> = {};
      filteredStatuses.forEach(status => {
        if (!byStage[status.currentStage]) {
          byStage[status.currentStage] = [];
        }
        byStage[status.currentStage].push(status);
      });

      return NextResponse.json({
        statuses: filteredStatuses,
        byStage,
        total: filteredStatuses.length
      });
    }

    const statuses: CandidatePipelineStatus[] = statusDocs.docs.map(doc => ({
      ...doc.data()
    } as CandidatePipelineStatus));

    // Group by stage
    const byStage: Record<string, CandidatePipelineStatus[]> = {};
    statuses.forEach(status => {
      if (!byStage[status.currentStage]) {
        byStage[status.currentStage] = [];
      }
      byStage[status.currentStage].push(status);
    });

    return NextResponse.json({
      statuses,
      byStage,
      total: statuses.length
    });

  } catch (error: any) {
    console.error('Error fetching pipeline status:', error);
    return NextResponse.json(
      { error: 'Failed to fetch pipeline status', details: error.message },
      { status: 500 }
    );
  }
}
