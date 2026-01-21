/**
 * Candidate Pipeline Status Component
 * 
 * Shows the candidate's current position in the pipeline,
 * stage history, and reviews
 */

'use client';

import { useState, useEffect } from 'react';
import { CandidatePipelineStatus, Review } from '@/types/hiring-pipeline';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import ReviewModal from './ReviewModal';
import { REVIEW_DECISIONS } from '@/constants/pipeline';
import { 
  Plus, 
  Clock, 
  CheckCircle, 
  ArrowRight,
  Calendar,
  MessageSquare
} from 'lucide-react';

interface CandidatePipelineStatusProps {
  candidateEmail: string;
  candidateName: string;
  campaignId: string;
}

export default function CandidatePipelineStatusComponent({
  candidateEmail,
  candidateName,
  campaignId
}: CandidatePipelineStatusProps) {
  const [pipelineStatus, setPipelineStatus] = useState<CandidatePipelineStatus | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [showReviewModal, setShowReviewModal] = useState(false);

  useEffect(() => {
    loadPipelineData();
  }, [candidateEmail, campaignId]);

  const loadPipelineData = async () => {
    try {
      setLoading(true);

      // Load pipeline status
      const statusRes = await fetch(
        `/api/campaigns/${campaignId}/pipeline-status?stage=all`
      );
      const statusData = await statusRes.json();
      const status = statusData.statuses.find(
        (s: CandidatePipelineStatus) => s.candidateEmail === candidateEmail
      );
      setPipelineStatus(status || null);

      // Load reviews
      const reviewsRes = await fetch(
        `/api/candidates/${encodeURIComponent(candidateEmail)}/reviews?campaignId=${campaignId}`
      );
      const reviewsData = await reviewsRes.json();
      setReviews(reviewsData.reviews || []);

    } catch (error) {
      console.error('Error loading pipeline data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitReview = async (review: any) => {
    try {
      const response = await fetch(
        `/api/candidates/${encodeURIComponent(candidateEmail)}/reviews`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(review)
        }
      );

      if (response.ok) {
        await loadPipelineData();
        setShowReviewModal(false);
      }
    } catch (error) {
      console.error('Error submitting review:', error);
      throw error;
    }
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-32 bg-gray-800 rounded-lg animate-pulse" />
        <div className="h-64 bg-gray-800 rounded-lg animate-pulse" />
      </div>
    );
  }

  if (!pipelineStatus) {
    return (
      <div className="bg-gray-900/50 rounded-lg p-6 text-center">
        <p className="text-gray-400">No pipeline data available</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Current Stage Badge */}
      <div className="bg-gradient-to-r from-purple-900/50 to-blue-900/50 rounded-lg p-6">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-sm text-gray-400 mb-1">Current Stage</div>
            <h3 className="text-2xl font-bold">{pipelineStatus.currentStageName || pipelineStatus.currentStage}</h3>
            <div className="flex items-center gap-4 mt-2 text-sm text-gray-400">
              <span className="flex items-center gap-1">
                <Clock className="h-4 w-4" />
                {calculateDaysInStage(pipelineStatus.stageEnteredAt)} days in stage
              </span>
              <span className="flex items-center gap-1">
                <CheckCircle className="h-4 w-4" />
                {pipelineStatus.totalStagesCompleted} stages completed
              </span>
            </div>
          </div>
          <Button onClick={() => setShowReviewModal(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Add Review
          </Button>
        </div>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="timeline" className="w-full">
        <TabsList>
          <TabsTrigger value="timeline">Timeline</TabsTrigger>
          <TabsTrigger value="reviews">
            Reviews ({reviews.length})
          </TabsTrigger>
        </TabsList>

        {/* Timeline Tab */}
        <TabsContent value="timeline">
          <div className="bg-gray-900/50 rounded-lg p-6">
            <h4 className="font-semibold mb-4">Stage History</h4>
            <div className="space-y-4">
              {pipelineStatus.stageHistory.length === 0 ? (
                <p className="text-gray-400 text-sm">No stage history yet</p>
              ) : (
                pipelineStatus.stageHistory.map((entry, index) => (
                  <div key={index} className="flex items-start gap-4 pb-4 border-b border-gray-800 last:border-0">
                    <div className="mt-1">
                      {entry.outcome === 'advanced' ? (
                        <CheckCircle className="h-5 w-5 text-green-500" />
                      ) : entry.outcome === 'rejected' ? (
                        <div className="h-5 w-5 rounded-full bg-red-500" />
                      ) : (
                        <ArrowRight className="h-5 w-5 text-blue-500" />
                      )}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <h5 className="font-medium">{entry.stageName || entry.stage}</h5>
                        <span className="text-xs text-gray-500">
                          {formatDate(entry.enteredAt)}
                        </span>
                      </div>
                      {entry.duration && (
                        <p className="text-sm text-gray-400 mt-1">
                          Duration: {Math.floor(entry.duration / 24)} days {entry.duration % 24} hours
                        </p>
                      )}
                      {entry.movedByName && (
                        <p className="text-sm text-gray-400 mt-1">
                          Moved by: {entry.movedByName}
                        </p>
                      )}
                      {entry.reason && (
                        <p className="text-sm text-gray-400 mt-1">
                          Reason: {entry.reason}
                        </p>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </TabsContent>

        {/* Reviews Tab */}
        <TabsContent value="reviews">
          <div className="space-y-4">
            {reviews.length === 0 ? (
              <div className="bg-gray-900/50 rounded-lg p-12 text-center">
                <MessageSquare className="h-12 w-12 text-gray-600 mx-auto mb-4" />
                <p className="text-gray-400 mb-4">No reviews yet</p>
                <Button onClick={() => setShowReviewModal(true)}>
                  <Plus className="mr-2 h-4 w-4" />
                  Add First Review
                </Button>
              </div>
            ) : (
              reviews.map(review => (
                <ReviewCard key={review.id} review={review} />
              ))
            )}
          </div>
        </TabsContent>
      </Tabs>

      {/* Review Modal */}
      {showReviewModal && (
        <ReviewModal
          candidateEmail={candidateEmail}
          candidateName={candidateName}
          campaignId={campaignId}
          currentStage={pipelineStatus.currentStage}
          onClose={() => setShowReviewModal(false)}
          onSubmit={handleSubmitReview}
        />
      )}
    </div>
  );
}

function ReviewCard({ review }: { review: Review }) {
  const decisionInfo = REVIEW_DECISIONS[review.decision];

  return (
    <div className="bg-gray-900/50 rounded-lg p-6">
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <h5 className="font-medium">{review.reviewerName}</h5>
            <Badge variant="outline" className="text-xs">
              {review.stageName || review.stage}
            </Badge>
          </div>
          <p className="text-sm text-gray-400">{formatDate(review.createdAt)}</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-2xl">{decisionInfo.icon}</span>
          <Badge variant="default">{decisionInfo.label}</Badge>
        </div>
      </div>

      {/* Scores */}
      {review.scores && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-4 p-4 bg-gray-800/50 rounded">
          {review.scores.technical !== undefined && (
            <div>
              <div className="text-xs text-gray-400">Technical</div>
              <div className="text-lg font-semibold">{review.scores.technical}%</div>
            </div>
          )}
          {review.scores.cultural !== undefined && (
            <div>
              <div className="text-xs text-gray-400">Cultural</div>
              <div className="text-lg font-semibold">{review.scores.cultural}%</div>
            </div>
          )}
          {review.scores.communication !== undefined && (
            <div>
              <div className="text-xs text-gray-400">Communication</div>
              <div className="text-lg font-semibold">{review.scores.communication}%</div>
            </div>
          )}
          <div>
            <div className="text-xs text-gray-400">Overall</div>
            <div className="text-lg font-semibold">{review.scores.overall}%</div>
          </div>
        </div>
      )}

      {/* Strengths */}
      {review.strengths.length > 0 && (
        <div className="mb-4">
          <div className="text-sm font-medium text-green-400 mb-2">Strengths</div>
          <div className="flex flex-wrap gap-2">
            {review.strengths.map((strength, index) => (
              <Badge key={index} variant="outline" className="bg-green-900/20">
                {strength}
              </Badge>
            ))}
          </div>
        </div>
      )}

      {/* Concerns */}
      {review.concerns.length > 0 && (
        <div className="mb-4">
          <div className="text-sm font-medium text-red-400 mb-2">Concerns</div>
          <div className="flex flex-wrap gap-2">
            {review.concerns.map((concern, index) => (
              <Badge key={index} variant="outline" className="bg-red-900/20">
                {concern}
              </Badge>
            ))}
          </div>
        </div>
      )}

      {/* Comment */}
      <div>
        <div className="text-sm font-medium mb-2">Comment</div>
        <p className="text-gray-300 whitespace-pre-wrap">{review.comment}</p>
      </div>
    </div>
  );
}

function calculateDaysInStage(enteredAt: string): number {
  const entered = new Date(enteredAt).getTime();
  const now = Date.now();
  return Math.floor((now - entered) / (1000 * 60 * 60 * 24));
}

function formatDate(dateString: string): string {
  const date = new Date(dateString);
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  }).format(date);
}
