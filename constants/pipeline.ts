/**
 * Default Hiring Pipeline Configuration
 * 
 * Defines the standard 8-stage hiring pipeline used by default
 * for all new campaigns.
 */

import { HiringStage, StageAction } from '@/types/hiring-pipeline';

export const DEFAULT_PIPELINE_STAGES: HiringStage[] = [
  {
    id: 'applied',
    name: 'Applied',
    description: 'Candidate submitted application',
    order: 1,
    type: 'automatic',
    autoTransition: {
      enabled: true,
      condition: 'time',
      autoAdvanceAfterDays: 0  // Immediate to screening
    },
    actions: [StageAction.ADVANCE, StageAction.REJECT],
    requiresInterview: false,
    requiresReview: false
  },
  
  {
    id: 'ai-screening',
    name: 'AI Screening',
    description: 'Automated voice interview and scoring',
    order: 2,
    type: 'automatic',
    autoTransition: {
      enabled: true,
      condition: 'score',
      threshold: 70  // Auto-advance if score >= 70
    },
    actions: [StageAction.ADVANCE, StageAction.REJECT],
    requiresInterview: true,
    requiresReview: false,
    avgTimeInStage: 2,
    passRate: 45
  },
  
  {
    id: 'hr-review',
    name: 'HR Review',
    description: 'Manual review of top candidates',
    order: 3,
    type: 'manual',
    actions: [
      StageAction.ADVANCE,
      StageAction.REJECT,
      StageAction.REQUEST_REVIEW,
      StageAction.ADD_NOTE
    ],
    requiresInterview: false,
    requiresReview: true,
    minReviewers: 1,
    avgTimeInStage: 3,
    passRate: 60
  },
  
  {
    id: 'phone-screen',
    name: 'Phone Screen',
    description: 'Live phone interview with recruiter',
    order: 4,
    type: 'manual',
    actions: [
      StageAction.ADVANCE,
      StageAction.REJECT,
      StageAction.SCHEDULE_INTERVIEW
    ],
    requiresInterview: true,
    requiresReview: true,
    minReviewers: 1,
    avgTimeInStage: 5,
    passRate: 70
  },
  
  {
    id: 'technical',
    name: 'Technical Round',
    description: 'Technical interview with engineering team',
    order: 5,
    type: 'manual',
    actions: [
      StageAction.ADVANCE,
      StageAction.REJECT,
      StageAction.REQUEST_REVIEW
    ],
    requiresInterview: true,
    requiresReview: true,
    minReviewers: 2,  // At least 2 engineers
    avgTimeInStage: 7,
    passRate: 65
  },
  
  {
    id: 'cultural',
    name: 'Cultural Fit',
    description: 'Interview with team and leadership',
    order: 6,
    type: 'manual',
    actions: [
      StageAction.ADVANCE,
      StageAction.REJECT,
      StageAction.REQUEST_REVIEW
    ],
    requiresInterview: true,
    requiresReview: true,
    minReviewers: 2,
    avgTimeInStage: 5,
    passRate: 80
  },
  
  {
    id: 'offer',
    name: 'Offer',
    description: 'Offer extended to candidate',
    order: 7,
    type: 'manual',
    actions: [StageAction.ADVANCE, StageAction.REJECT],
    requiresInterview: false,
    requiresReview: false,
    avgTimeInStage: 10,
    passRate: 85
  },
  
  {
    id: 'hired',
    name: 'Hired',
    description: 'Candidate accepted offer',
    order: 8,
    type: 'automatic',
    actions: [],
    requiresInterview: false,
    requiresReview: false
  }
];

// Helper to get stage by ID
export function getStageById(stageId: string): HiringStage | undefined {
  return DEFAULT_PIPELINE_STAGES.find(stage => stage.id === stageId);
}

// Helper to get next stage
export function getNextStage(currentStageId: string): HiringStage | undefined {
  const currentStage = getStageById(currentStageId);
  if (!currentStage) return undefined;
  
  return DEFAULT_PIPELINE_STAGES.find(
    stage => stage.order === currentStage.order + 1
  );
}

// Helper to get previous stage
export function getPreviousStage(currentStageId: string): HiringStage | undefined {
  const currentStage = getStageById(currentStageId);
  if (!currentStage) return undefined;
  
  return DEFAULT_PIPELINE_STAGES.find(
    stage => stage.order === currentStage.order - 1
  );
}

// Review decision labels and colors
export const REVIEW_DECISIONS = {
  'strong-yes': { label: 'Strong Yes', icon: '🟢', color: 'green', score: 5 },
  'yes': { label: 'Yes', icon: '✅', color: 'lightgreen', score: 4 },
  'maybe': { label: 'Maybe', icon: '🤔', color: 'yellow', score: 3 },
  'no': { label: 'No', icon: '❌', color: 'orange', score: 2 },
  'strong-no': { label: 'Strong No', icon: '🔴', color: 'red', score: 1 }
} as const;

// Common strength suggestions
export const COMMON_STRENGTHS = [
  'Strong technical skills',
  'Excellent communication',
  'Team player',
  'Quick learner',
  'Leadership potential',
  'Problem-solving ability',
  'Relevant experience',
  'Cultural fit',
  'Passion for the role',
  'Adaptability'
];

// Common concern suggestions
export const COMMON_CONCERNS = [
  'Lacks experience',
  'Communication issues',
  'Cultural fit concerns',
  'Salary expectations',
  'Availability concerns',
  'Technical gaps',
  'Overqualified',
  'Job hopping history',
  'Remote work challenges',
  'Team fit concerns'
];

// Stage colors for UI
export const STAGE_COLORS: Record<string, string> = {
  'applied': '#94a3b8',
  'ai-screening': '#60a5fa',
  'hr-review': '#a78bfa',
  'phone-screen': '#f59e0b',
  'technical': '#10b981',
  'cultural': '#ec4899',
  'offer': '#8b5cf6',
  'hired': '#22c55e'
};
