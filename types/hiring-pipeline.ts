/**
 * Hiring Pipeline Types
 * 
 * Defines the structure for multi-stage hiring pipelines,
 * candidate progression, and collaborative reviews.
 */

export enum StageAction {
  ADVANCE = 'advance',
  REJECT = 'reject',
  SEND_TO_STAGE = 'send_to_stage',
  REQUEST_REVIEW = 'request_review',
  SCHEDULE_INTERVIEW = 'schedule_interview',
  SEND_ASSESSMENT = 'send_assessment',
  ADD_NOTE = 'add_note',
  FLAG = 'flag'
}

export type StageType = 'automatic' | 'manual' | 'hybrid';

export interface AutoTransitionConfig {
  enabled: boolean;
  condition: 'score' | 'approval' | 'time';
  threshold?: number;
  requiredApprovals?: number;
  autoAdvanceAfterDays?: number;
}

export interface HiringStage {
  id: string;
  name: string;
  description: string;
  order: number;
  type: StageType;
  
  // Transition rules
  autoTransition?: AutoTransitionConfig;
  
  // Actions available
  actions: StageAction[];
  
  // Requirements
  requiresInterview: boolean;
  requiresReview: boolean;
  minReviewers?: number;
  
  // Metadata
  avgTimeInStage?: number;  // days
  passRate?: number;         // %
}

export interface StageHistoryEntry {
  stage: string;
  stageName?: string;
  enteredAt: string;
  exitedAt?: string;
  duration?: number;  // hours
  outcome?: 'advanced' | 'rejected' | 'moved';
  movedBy?: string;
  movedByName?: string;
  reason?: string;
}

export interface PendingAction {
  type: string;
  assignedTo: string;
  assignedToName?: string;
  dueDate?: string;
  createdAt: string;
}

export interface CandidatePipelineStatus {
  candidateEmail: string;
  candidateName?: string;
  campaignId: string;
  companyId: string;
  
  // Current state
  currentStage: string;
  currentStageName?: string;
  stageEnteredAt: string;
  
  // History
  stageHistory: StageHistoryEntry[];
  
  // Reviews
  reviews: Review[];
  
  // Actions needed
  pendingActions: PendingAction[];
  
  // Metadata
  daysInPipeline: number;
  totalStagesCompleted: number;
  overallScore?: number;
  
  updatedAt: string;
  createdAt: string;
}

export type ReviewDecision = 'strong-yes' | 'yes' | 'maybe' | 'no' | 'strong-no';

export interface ReviewScores {
  technical?: number;
  cultural?: number;
  communication?: number;
  overall: number;
}

export interface Review {
  id: string;
  candidateEmail: string;
  candidateName?: string;
  campaignId: string;
  companyId: string;
  reviewerId: string;
  reviewerName: string;
  reviewerEmail?: string;
  
  // Review content
  stage: string;
  stageName?: string;
  decision: ReviewDecision;
  scores?: ReviewScores;
  
  // Feedback
  strengths: string[];
  concerns: string[];
  comment: string;
  
  // Comparison
  comparedToCandidates?: string[];  // emails
  ranking?: number;
  
  // Metadata
  interviewType?: 'ai' | 'phone' | 'technical' | 'cultural' | 'final';
  timeSpent?: number;  // minutes
  
  createdAt: string;
  updatedAt: string;
}

export interface DefaultPipeline {
  id: string;
  name: string;
  description?: string;
  stages: HiringStage[];
  isDefault: boolean;
  companyId: string;
  createdAt: string;
  updatedAt: string;
}

export interface ReviewerCalibration {
  reviewerId: string;
  reviewerName: string;
  avgScore: number;
  consensus: number;  // % agreement with other reviewers
  harshness: number;  // -1 (lenient) to +1 (harsh)
  totalReviews: number;
  avgTimeSpent?: number;  // minutes
}

export interface PipelineAnalytics {
  campaignId: string;
  companyId: string;
  
  // Funnel data
  stages: Array<{
    stageId: string;
    stageName: string;
    candidateCount: number;
    passRate: number;
    avgTimeInStage: number;  // days
  }>;
  
  // Overall metrics
  totalCandidates: number;
  avgTimeToHire: number;  // days
  currentConversionRate: number;  // %
  bottleneckStage?: string;
  
  // Time periods
  periodStart: string;
  periodEnd: string;
  
  updatedAt: string;
}

export interface CandidateMoveRequest {
  candidateEmail: string;
  fromStage: string;
  toStage: string;
  reason?: string;
  movedBy: string;
  notify?: boolean;
}

export interface ReviewSubmission {
  candidateEmail: string;
  campaignId: string;
  stage: string;
  decision: ReviewDecision;
  scores?: ReviewScores;
  strengths: string[];
  concerns: string[];
  comment: string;
  ranking?: number;
  comparedToCandidates?: string[];
  interviewType?: 'ai' | 'phone' | 'technical' | 'cultural' | 'final';
}

export interface StageTransitionEvent {
  candidateEmail: string;
  campaignId: string;
  companyId: string;
  fromStage: string;
  toStage: string;
  outcome: 'advanced' | 'rejected' | 'moved';
  triggeredBy: 'auto' | 'manual' | 'review';
  triggeredByUserId?: string;
  reason?: string;
  timestamp: string;
}
