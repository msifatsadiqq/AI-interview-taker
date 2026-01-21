/**
 * Pipeline Management API
 * GET /api/campaigns/[id]/pipeline
 * 
 * Retrieves the pipeline configuration for a campaign
 */

import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/firebase/admin';
import { DEFAULT_PIPELINE_STAGES } from '@/constants/pipeline';
import { HiringStage, DefaultPipeline } from '@/types/hiring-pipeline';

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const campaignId = params.id;

    // Get campaign to verify access
    const campaignDoc = await db.collection('job-campaigns').doc(campaignId).get();
    
    if (!campaignDoc.exists) {
      return NextResponse.json(
        { error: 'Campaign not found' },
        { status: 404 }
      );
    }

    const campaign = campaignDoc.data();
    const companyId = campaign?.companyId;

    // Check if custom pipeline exists for this campaign
    const pipelineDoc = await db
      .collection('pipelines')
      .doc(`${companyId}_${campaignId}`)
      .get();

    if (pipelineDoc.exists) {
      const pipeline = pipelineDoc.data() as DefaultPipeline;
      return NextResponse.json({ pipeline });
    }

    // Check if company has default pipeline
    const companyPipelineQuery = await db
      .collection('pipelines')
      .where('companyId', '==', companyId)
      .where('isDefault', '==', true)
      .limit(1)
      .get();

    if (!companyPipelineQuery.empty) {
      const pipeline = companyPipelineQuery.docs[0].data() as DefaultPipeline;
      return NextResponse.json({ pipeline });
    }

    // Return system default pipeline
    const defaultPipeline: DefaultPipeline = {
      id: 'default',
      name: 'Default Hiring Pipeline',
      description: 'Standard 8-stage hiring process',
      stages: DEFAULT_PIPELINE_STAGES,
      isDefault: true,
      companyId: companyId || '',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    return NextResponse.json({ pipeline: defaultPipeline });

  } catch (error: any) {
    console.error('Error fetching pipeline:', error);
    return NextResponse.json(
      { error: 'Failed to fetch pipeline', details: error.message },
      { status: 500 }
    );
  }
}

export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const campaignId = params.id;
    const body = await req.json();
    const { stages, name, description } = body;

    // Get campaign to verify access
    const campaignDoc = await db.collection('job-campaigns').doc(campaignId).get();
    
    if (!campaignDoc.exists) {
      return NextResponse.json(
        { error: 'Campaign not found' },
        { status: 404 }
      );
    }

    const campaign = campaignDoc.data();
    const companyId = campaign?.companyId;

    // Validate stages
    if (!stages || !Array.isArray(stages)) {
      return NextResponse.json(
        { error: 'Invalid stages configuration' },
        { status: 400 }
      );
    }

    // Create or update pipeline
    const pipelineId = `${companyId}_${campaignId}`;
    const pipelineData: DefaultPipeline = {
      id: pipelineId,
      name: name || 'Custom Pipeline',
      description: description || '',
      stages: stages as HiringStage[],
      isDefault: false,
      companyId: companyId || '',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    await db.collection('pipelines').doc(pipelineId).set(pipelineData);

    return NextResponse.json({ 
      success: true,
      pipeline: pipelineData 
    });

  } catch (error: any) {
    console.error('Error updating pipeline:', error);
    return NextResponse.json(
      { error: 'Failed to update pipeline', details: error.message },
      { status: 500 }
    );
  }
}
