/**
 * Candidate Movement API
 * POST /api/candidates/[email]/move
 * 
 * Moves a candidate to a different stage in the pipeline
 */

import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/firebase/admin';
import { CandidatePipelineStatus, StageHistoryEntry } from '@/types/hiring-pipeline';

export async function POST(
  req: NextRequest,
  { params }: { params: { email: string } }
) {
  try {
    const candidateEmail = decodeURIComponent(params.email);
    const body = await req.json();
    const { campaignId, toStage, fromStage, reason, movedBy, movedByName } = body;

    if (!campaignId || !toStage) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Get or create pipeline status
    const pipelineId = `${campaignId}_${candidateEmail}`;
    const pipelineRef = db.collection('candidatePipelineStatus').doc(pipelineId);
    const pipelineDoc = await pipelineRef.get();

    const now = new Date().toISOString();
    let pipelineStatus: CandidatePipelineStatus;

    if (pipelineDoc.exists) {
      pipelineStatus = pipelineDoc.data() as CandidatePipelineStatus;
      
      // Add history entry for previous stage
      const historyEntry: StageHistoryEntry = {
        stage: pipelineStatus.currentStage,
        enteredAt: pipelineStatus.stageEnteredAt,
        exitedAt: now,
        duration: calculateDuration(pipelineStatus.stageEnteredAt, now),
        outcome: toStage === 'rejected' ? 'rejected' : 'advanced',
        movedBy,
        movedByName,
        reason
      };

      pipelineStatus.stageHistory.push(historyEntry);
      pipelineStatus.currentStage = toStage;
      pipelineStatus.stageEnteredAt = now;
      pipelineStatus.totalStagesCompleted += 1;
      pipelineStatus.daysInPipeline = calculateDaysInPipeline(
        pipelineStatus.createdAt,
        now
      );
      pipelineStatus.updatedAt = now;

    } else {
      // Create new pipeline status
      const candidateDoc = await db
        .collection('candidates')
        .where('email', '==', candidateEmail)
        .where('campaignId', '==', campaignId)
        .limit(1)
        .get();

      if (candidateDoc.empty) {
        return NextResponse.json(
          { error: 'Candidate not found' },
          { status: 404 }
        );
      }

      const candidate = candidateDoc.docs[0].data();

      pipelineStatus = {
        candidateEmail,
        candidateName: candidate.name || '',
        campaignId,
        companyId: candidate.companyId || '',
        currentStage: toStage,
        stageEnteredAt: now,
        stageHistory: [],
        reviews: [],
        pendingActions: [],
        daysInPipeline: 0,
        totalStagesCompleted: 0,
        overallScore: candidate.overallScore,
        createdAt: now,
        updatedAt: now
      };
    }

    // Save updated status
    await pipelineRef.set(pipelineStatus);

    // Log stage transition event
    await db.collection('stageTransitionEvents').add({
      candidateEmail,
      campaignId,
      companyId: pipelineStatus.companyId,
      fromStage: fromStage || pipelineStatus.stageHistory[pipelineStatus.stageHistory.length - 1]?.stage,
      toStage,
      outcome: toStage === 'rejected' ? 'rejected' : 'advanced',
      triggeredBy: 'manual',
      triggeredByUserId: movedBy,
      reason,
      timestamp: now
    });

    return NextResponse.json({
      success: true,
      pipelineStatus
    });

  } catch (error: any) {
    console.error('Error moving candidate:', error);
    return NextResponse.json(
      { error: 'Failed to move candidate', details: error.message },
      { status: 500 }
    );
  }
}

function calculateDuration(startTime: string, endTime: string): number {
  const start = new Date(startTime).getTime();
  const end = new Date(endTime).getTime();
  return Math.round((end - start) / (1000 * 60 * 60)); // hours
}

function calculateDaysInPipeline(createdAt: string, now: string): number {
  const created = new Date(createdAt).getTime();
  const current = new Date(now).getTime();
  return Math.floor((current - created) / (1000 * 60 * 60 * 24)); // days
}
