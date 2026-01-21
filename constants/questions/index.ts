/**
 * Question Bank - Central Export
 * Import all question categories and provide utility functions
 */

import { SOFTWARE_ENGINEERING_QUESTIONS } from './software-engineering';
import { BEHAVIORAL_QUESTIONS } from './behavioral';
import { InterviewQuestion, QuestionFilter, JobRole, QuestionCategory } from '@/types/questions.d';

// Combine all questions
export const ALL_QUESTIONS: InterviewQuestion[] = [
  ...SOFTWARE_ENGINEERING_QUESTIONS,
  ...BEHAVIORAL_QUESTIONS,
];

// Export by category
export { SOFTWARE_ENGINEERING_QUESTIONS } from './software-engineering';
export { BEHAVIORAL_QUESTIONS } from './behavioral';

/**
 * Get questions filtered by criteria
 */
export function getFilteredQuestions(filter: QuestionFilter): InterviewQuestion[] {
  let filtered = ALL_QUESTIONS;

  if (filter.category) {
    filtered = filtered.filter(q => q.category === filter.category);
  }

  if (filter.difficulty) {
    filtered = filtered.filter(q => 
      q.difficulty === filter.difficulty || q.difficulty === 'all'
    );
  }

  if (filter.role) {
    filtered = filtered.filter(q => 
      q.roles.includes(filter.role) || q.roles.includes('all')
    );
  }

  if (filter.skill) {
    filtered = filtered.filter(q => 
      q.skills.some(s => s.toLowerCase().includes(filter.skill!.toLowerCase()))
    );
  }

  if (filter.search) {
    const searchLower = filter.search.toLowerCase();
    filtered = filtered.filter(q => 
      q.text.toLowerCase().includes(searchLower) ||
      q.tags?.some(t => t.toLowerCase().includes(searchLower)) ||
      q.skills.some(s => s.toLowerCase().includes(searchLower))
    );
  }

  return filtered;
}

/**
 * Get questions by IDs
 */
export function getQuestionsByIds(ids: string[]): InterviewQuestion[] {
  return ALL_QUESTIONS.filter(q => ids.includes(q.id));
}

/**
 * Get random questions
 */
export function getRandomQuestions(
  count: number, 
  filter?: QuestionFilter
): InterviewQuestion[] {
  const pool = filter ? getFilteredQuestions(filter) : ALL_QUESTIONS;
  const shuffled = [...pool].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, Math.min(count, shuffled.length));
}

/**
 * Get questions by role with balanced mix
 */
export function getQuestionSetForRole(
  role: JobRole,
  count: number = 10
): InterviewQuestion[] {
  // Get 70% technical, 30% behavioral
  const technicalCount = Math.floor(count * 0.7);
  const behavioralCount = count - technicalCount;

  const technical = getRandomQuestions(technicalCount, {
    category: 'technical',
    role
  });

  const behavioral = getRandomQuestions(behavioralCount, {
    category: 'behavioral'
  });

  return [...technical, ...behavioral];
}

/**
 * Get question statistics
 */
export function getQuestionStats() {
  const stats = {
    total: ALL_QUESTIONS.length,
    byCategory: {} as Record<QuestionCategory, number>,
    byDifficulty: {
      junior: 0,
      mid: 0,
      senior: 0,
      all: 0
    },
    byRole: {} as Record<string, number>
  };

  ALL_QUESTIONS.forEach(q => {
    // Count by category
    stats.byCategory[q.category] = (stats.byCategory[q.category] || 0) + 1;

    // Count by difficulty
    stats.byDifficulty[q.difficulty]++;

    // Count by role
    q.roles.forEach(role => {
      stats.byRole[role] = (stats.byRole[role] || 0) + 1;
    });
  });

  return stats;
}

/**
 * Validate question structure
 */
export function validateQuestion(question: InterviewQuestion): string[] {
  const errors: string[] = [];

  if (!question.id) errors.push('Missing id');
  if (!question.text || question.text.length < 10) errors.push('Invalid text');
  if (!question.category) errors.push('Missing category');
  if (!question.difficulty) errors.push('Missing difficulty');
  if (!question.roles || question.roles.length === 0) errors.push('Missing roles');
  if (!question.skills || question.skills.length === 0) errors.push('Missing skills');
  if (!question.timeLimit || question.timeLimit < 30) errors.push('Invalid timeLimit');

  return errors;
}

// Export question stats on module load
export const QUESTION_STATS = getQuestionStats();

console.log(`✅ Question Bank Loaded: ${QUESTION_STATS.total} questions`);
console.log(`   Technical: ${QUESTION_STATS.byCategory.technical || 0}`);
console.log(`   Behavioral: ${QUESTION_STATS.byCategory.behavioral || 0}`);
console.log(`   Leadership: ${QUESTION_STATS.byCategory.leadership || 0}`);
