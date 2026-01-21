/**
 * Question Bank Type Definitions
 */

export type QuestionCategory = 
  | 'technical'
  | 'behavioral'
  | 'situational'
  | 'culture-fit'
  | 'problem-solving'
  | 'leadership';

export type QuestionDifficulty = 'junior' | 'mid' | 'senior' | 'all';

export type JobRole = 
  | 'software-engineer'
  | 'frontend-developer'
  | 'backend-developer'
  | 'full-stack-developer'
  | 'data-scientist'
  | 'product-manager'
  | 'designer'
  | 'sales'
  | 'marketing'
  | 'customer-success'
  | 'devops'
  | 'qa-engineer'
  | 'mobile-developer'
  | 'all';

export interface InterviewQuestion {
  id: string;
  text: string;
  category: QuestionCategory;
  difficulty: QuestionDifficulty;
  roles: JobRole[];
  skills: string[];
  timeLimit: number; // seconds
  expectedKeyPoints?: string[];
  followUpQuestions?: string[];
  evaluationCriteria?: {
    criterion: string;
    weight: number;
  }[];
  tags?: string[];
  createdBy?: 'system' | 'custom';
  isPublic?: boolean;
}

export interface QuestionFilter {
  category?: QuestionCategory;
  difficulty?: QuestionDifficulty;
  role?: JobRole;
  skill?: string;
  search?: string;
}

export interface QuestionSet {
  id: string;
  name: string;
  description: string;
  questions: InterviewQuestion[];
  role: JobRole;
  difficulty: QuestionDifficulty;
  estimatedDuration: number; // minutes
}
