/**
 * Candidate Reviews API
 * GET/POST /api/candidates/[email]/reviews
 * 
 * Manages candidate reviews from multiple reviewers
 */

import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/firebase/admin';
import { Review, ReviewSubmission } from '@/types/hiring-pipeline';

export async function GET(
  req: NextRequest,
  { params }: { params: { email: string } }
) {
  try {
    const candidateEmail = decodeURIComponent(params.email);
    const { searchParams } = new URL(req.url);
    const campaignId = searchParams.get('campaignId');

    if (!campaignId) {
      return NextResponse.json(
        { error: 'Campaign ID required' },
        { status: 400 }
      );
    }

    // Get all reviews for this candidate
    const reviewsQuery = await db
      .collection('candidateReviews')
      .where('candidateEmail', '==', candidateEmail)
      .where('campaignId', '==', campaignId)
      .orderBy('createdAt', 'desc')
      .get();

    const reviews = reviewsQuery.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    })) as Review[];

    return NextResponse.json({ reviews });

  } catch (error: any) {
    console.error('Error fetching reviews:', error);
    return NextResponse.json(
      { error: 'Failed to fetch reviews', details: error.message },
      { status: 500 }
    );
  }
}

export async function POST(
  req: NextRequest,
  { params }: { params: { email: string } }
) {
  try {
    const candidateEmail = decodeURIComponent(params.email);
    const body: ReviewSubmission = await req.json();
    
    const {
      campaignId,
      stage,
      decision,
      scores,
      strengths,
      concerns,
      comment,
      ranking,
      comparedToCandidates,
      interviewType
    } = body;

    // Validate required fields
    if (!campaignId || !stage || !decision || !comment) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Get reviewer info (TODO: from auth context)
    const reviewerId = 'current-user-id'; // Replace with actual auth
    const reviewerName = 'Current User'; // Replace with actual auth

    // Get campaign to get company ID
    const campaignDoc = await db.collection('campaigns').doc(campaignId).get();
    if (!campaignDoc.exists) {
      return NextResponse.json(
        { error: 'Campaign not found' },
        { status: 404 }
      );
    }
    const companyId = campaignDoc.data()?.companyId;

    // Get candidate name
    const candidateQuery = await db
      .collection('candidates')
      .where('email', '==', candidateEmail)
      .where('campaignId', '==', campaignId)
      .limit(1)
      .get();

    const candidateName = candidateQuery.empty 
      ? '' 
      : candidateQuery.docs[0].data().name || '';

    // Create review
    const now = new Date().toISOString();
    const review: Omit<Review, 'id'> = {
      candidateEmail,
      candidateName,
      campaignId,
      companyId,
      reviewerId,
      reviewerName,
      stage,
      decision,
      scores,
      strengths: strengths || [],
      concerns: concerns || [],
      comment,
      comparedToCandidates,
      ranking,
      interviewType,
      createdAt: now,
      updatedAt: now
    };

    // Save review
    const reviewRef = await db.collection('candidateReviews').add(review);
    const reviewId = reviewRef.id;

    // Update pipeline status with review
    const pipelineId = `${campaignId}_${candidateEmail}`;
    const pipelineRef = db.collection('candidatePipelineStatus').doc(pipelineId);
    const pipelineDoc = await pipelineRef.get();

    if (pipelineDoc.exists) {
      const pipelineStatus = pipelineDoc.data();
      const reviews = pipelineStatus?.reviews || [];
      reviews.push({ id: reviewId, ...review } as Review);
      
      await pipelineRef.update({
        reviews,
        updatedAt: now
      });
    }

    return NextResponse.json({
      success: true,
      review: { id: reviewId, ...review }
    });

  } catch (error: any) {
    console.error('Error creating review:', error);
    return NextResponse.json(
      { error: 'Failed to create review', details: error.message },
      { status: 500 }
    );
  }
}
