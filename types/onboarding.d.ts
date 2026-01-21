/**
 * Onboarding Type Definitions
 */

export interface OnboardingState {
  userId: string;
  completedSteps: string[];
  currentStep: number;
  isComplete: boolean;
  accountType?: 'individual' | 'company' | 'agency';
  role?: string;
  companySize?: string;
  firstCampaignId?: string;
  startedAt: string;
  completedAt?: string;
}

export interface OnboardingStep {
  id: string;
  title: string;
  description: string;
  completed: boolean;
}

export const ONBOARDING_STEPS: OnboardingStep[] = [
  {
    id: 'welcome',
    title: 'Welcome',
    description: 'Learn about the platform',
    completed: false
  },
  {
    id: 'role',
    title: 'Your Role',
    description: 'Tell us about yourself',
    completed: false
  },
  {
    id: 'campaign',
    title: 'First Campaign',
    description: 'Create your first interview campaign',
    completed: false
  },
  {
    id: 'tour',
    title: 'Platform Tour',
    description: 'Explore key features',
    completed: false
  }
];
