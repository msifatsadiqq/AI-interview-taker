/**
 * Behavioral Interview Questions
 * Category: Behavioral & Soft Skills
 * Total: 50 Questions
 */

import { InterviewQuestion } from '@/types/questions.d';

export const BEHAVIORAL_QUESTIONS: InterviewQuestion[] = [
  {
    id: 'beh-001',
    text: 'Tell me about a time when you had to deal with a difficult team member. How did you handle it?',
    category: 'behavioral',
    difficulty: 'all',
    roles: ['all'],
    skills: ['teamwork', 'conflict-resolution', 'communication'],
    timeLimit: 300,
    expectedKeyPoints: [
      'Specific situation described',
      'Actions taken to address the issue',
      'Outcome and what was learned',
      'Professional approach maintained',
      'Focus on resolution, not blame'
    ],
    tags: ['teamwork', 'conflict-resolution', 'star-method']
  },
  {
    id: 'beh-002',
    text: 'Describe a situation where you had to meet a tight deadline. How did you manage your time?',
    category: 'behavioral',
    difficulty: 'all',
    roles: ['all'],
    skills: ['time-management', 'prioritization', 'stress-management'],
    timeLimit: 300,
    expectedKeyPoints: [
      'Clear timeline and pressure points',
      'Prioritization strategy',
      'Communication with stakeholders',
      'Successfully met deadline',
      'Lessons learned'
    ],
    tags: ['time-management', 'deadline', 'star-method']
  },
  {
    id: 'beh-003',
    text: 'Give an example of a time when you failed. What did you learn from it?',
    category: 'behavioral',
    difficulty: 'all',
    roles: ['all'],
    skills: ['self-awareness', 'learning', 'resilience'],
    timeLimit: 300,
    expectedKeyPoints: [
      'Honest admission of failure',
      'Clear explanation of what went wrong',
      'Personal responsibility taken',
      'Specific lessons learned',
      'How behavior changed afterward'
    ],
    tags: ['failure', 'learning', 'growth-mindset']
  },
  {
    id: 'beh-004',
    text: 'Tell me about a time when you had to learn a new skill quickly. How did you approach it?',
    category: 'behavioral',
    difficulty: 'all',
    roles: ['all'],
    skills: ['learning-agility', 'adaptability', 'self-motivation'],
    timeLimit: 300,
    expectedKeyPoints: [
      'Specific skill and why it was needed',
      'Learning strategy employed',
      'Resources utilized',
      'Application of the skill',
      'Results achieved'
    ],
    tags: ['learning', 'adaptability', 'growth']
  },
  {
    id: 'beh-005',
    text: 'Describe a situation where you had to give difficult feedback to a colleague.',
    category: 'behavioral',
    difficulty: 'all',
    roles: ['all'],
    skills: ['communication', 'empathy', 'leadership'],
    timeLimit: 300,
    expectedKeyPoints: [
      'Context and necessity of feedback',
      'Approach taken (constructive, private)',
      'How feedback was framed',
      'Colleague\'s reaction and outcome',
      'Relationship maintained or improved'
    ],
    tags: ['feedback', 'communication', 'leadership']
  },
  {
    id: 'beh-006',
    text: 'Tell me about a time when you disagreed with your manager. How did you handle it?',
    category: 'behavioral',
    difficulty: 'all',
    roles: ['all'],
    skills: ['communication', 'professionalism', 'critical-thinking'],
    timeLimit: 300,
    expectedKeyPoints: [
      'Nature of disagreement',
      'Respectful communication approach',
      'Data or reasoning provided',
      'Resolution reached',
      'Professional relationship maintained'
    ],
    tags: ['disagreement', 'management', 'communication']
  },
  {
    id: 'beh-007',
    text: 'Describe a project where you had to collaborate with people from different departments.',
    category: 'behavioral',
    difficulty: 'all',
    roles: ['all'],
    skills: ['collaboration', 'cross-functional', 'communication'],
    timeLimit: 300,
    expectedKeyPoints: [
      'Project scope and departments involved',
      'Communication strategies used',
      'Challenges faced and overcome',
      'Role in facilitating collaboration',
      'Successful outcome'
    ],
    tags: ['collaboration', 'cross-functional', 'teamwork']
  },
  {
    id: 'beh-008',
    text: 'Tell me about a time when you took initiative on a project without being asked.',
    category: 'behavioral',
    difficulty: 'all',
    roles: ['all'],
    skills: ['initiative', 'proactivity', 'ownership'],
    timeLimit: 300,
    expectedKeyPoints: [
      'Identified opportunity or problem',
      'Decision to take action',
      'Steps taken independently',
      'Impact on team or organization',
      'Recognition or outcomes'
    ],
    tags: ['initiative', 'proactivity', 'leadership']
  },
  {
    id: 'beh-009',
    text: 'Describe a situation where you had to adapt to significant changes at work.',
    category: 'behavioral',
    difficulty: 'all',
    roles: ['all'],
    skills: ['adaptability', 'flexibility', 'resilience'],
    timeLimit: 300,
    expectedKeyPoints: [
      'Nature of changes',
      'Initial reaction',
      'Adaptation strategy',
      'How you helped others adapt',
      'Positive outcome despite change'
    ],
    tags: ['adaptability', 'change-management', 'resilience']
  },
  {
    id: 'beh-010',
    text: 'Tell me about a time when you mentored or helped a junior team member grow.',
    category: 'behavioral',
    difficulty: 'mid',
    roles: ['all'],
    skills: ['mentorship', 'leadership', 'teaching'],
    timeLimit: 300,
    expectedKeyPoints: [
      'Junior member\'s situation',
      'Approach to mentoring',
      'Specific guidance provided',
      'Growth or improvement seen',
      'Satisfaction from helping others'
    ],
    tags: ['mentorship', 'leadership', 'teaching']
  },
  {
    id: 'beh-leadership-001',
    text: 'Describe your leadership style. Give an example of when you led a team.',
    category: 'leadership',
    difficulty: 'mid',
    roles: ['software-engineer', 'product-manager', 'all'],
    skills: ['leadership', 'team-management'],
    timeLimit: 360,
    expectedKeyPoints: [
      'Clear articulation of leadership philosophy',
      'Specific project or situation',
      'How you motivated team',
      'Challenges faced as leader',
      'Results achieved'
    ],
    tags: ['leadership', 'management', 'team']
  },
  {
    id: 'beh-leadership-002',
    text: 'Tell me about a time when you had to make an unpopular decision.',
    category: 'leadership',
    difficulty: 'senior',
    roles: ['software-engineer', 'product-manager', 'all'],
    skills: ['decision-making', 'leadership', 'courage'],
    timeLimit: 300,
    expectedKeyPoints: [
      'Context and stakes of decision',
      'Reasoning behind decision',
      'How you communicated it',
      'Handling of pushback',
      'Long-term outcome'
    ],
    tags: ['decision-making', 'leadership', 'difficult-decisions']
  },
  {
    id: 'beh-problem-001',
    text: 'Describe a complex problem you solved. Walk me through your thought process.',
    category: 'problem-solving',
    difficulty: 'mid',
    roles: ['all'],
    skills: ['problem-solving', 'analytical-thinking', 'creativity'],
    timeLimit: 360,
    expectedKeyPoints: [
      'Problem clearly defined',
      'Analysis approach',
      'Options considered',
      'Solution selected and why',
      'Implementation and results'
    ],
    tags: ['problem-solving', 'analytical-thinking']
  },
  {
    id: 'beh-problem-002',
    text: 'Tell me about a time when you had to solve a problem with limited resources.',
    category: 'problem-solving',
    difficulty: 'mid',
    roles: ['all'],
    skills: ['resourcefulness', 'creativity', 'problem-solving'],
    timeLimit: 300,
    expectedKeyPoints: [
      'Constraints faced',
      'Creative solutions explored',
      'How resources were optimized',
      'Results despite limitations',
      'Lessons about efficiency'
    ],
    tags: ['problem-solving', 'resourcefulness', 'constraints']
  },
  {
    id: 'beh-culture-001',
    text: 'What type of work environment do you thrive in?',
    category: 'culture-fit',
    difficulty: 'all',
    roles: ['all'],
    skills: ['self-awareness', 'culture-fit'],
    timeLimit: 180,
    expectedKeyPoints: [
      'Specific environment preferences',
      'Examples from past experiences',
      'What motivates you',
      'What drains your energy',
      'How you adapt to different cultures'
    ],
    tags: ['culture-fit', 'work-environment', 'self-awareness']
  },
  {
    id: 'beh-culture-002',
    text: 'How do you handle stress and pressure at work?',
    category: 'culture-fit',
    difficulty: 'all',
    roles: ['all'],
    skills: ['stress-management', 'resilience', 'self-care'],
    timeLimit: 240,
    expectedKeyPoints: [
      'Recognition of stress triggers',
      'Healthy coping mechanisms',
      'Examples of handling pressure',
      'Self-care practices',
      'Maintaining work-life balance'
    ],
    tags: ['stress-management', 'resilience', 'wellbeing']
  },
  {
    id: 'beh-culture-003',
    text: 'What motivates you in your work?',
    category: 'culture-fit',
    difficulty: 'all',
    roles: ['all'],
    skills: ['motivation', 'self-awareness'],
    timeLimit: 240,
    expectedKeyPoints: [
      'Intrinsic motivators identified',
      'Examples of motivated work',
      'What drives long-term engagement',
      'Alignment with career goals',
      'Values and purpose'
    ],
    tags: ['motivation', 'values', 'career-goals']
  },
  {
    id: 'beh-comm-001',
    text: 'Describe a time when you had to explain a complex technical concept to a non-technical audience.',
    category: 'behavioral',
    difficulty: 'mid',
    roles: ['software-engineer', 'product-manager', 'data-scientist'],
    skills: ['communication', 'simplification', 'teaching'],
    timeLimit: 300,
    expectedKeyPoints: [
      'Technical concept identified',
      'Audience and their level',
      'Simplification strategies used',
      'Analogies or examples provided',
      'Audience understanding achieved'
    ],
    tags: ['communication', 'technical-communication', 'teaching']
  },
  {
    id: 'beh-comm-002',
    text: 'Tell me about a time when there was a miscommunication in your team. How did you resolve it?',
    category: 'behavioral',
    difficulty: 'all',
    roles: ['all'],
    skills: ['communication', 'problem-solving', 'conflict-resolution'],
    timeLimit: 300,
    expectedKeyPoints: [
      'Nature of miscommunication',
      'Impact it had',
      'Steps to clarify',
      'Prevention strategies implemented',
      'Improved communication outcome'
    ],
    tags: ['communication', 'clarity', 'conflict-resolution']
  },
  {
    id: 'beh-growth-001',
    text: 'Where do you see yourself in 5 years?',
    category: 'culture-fit',
    difficulty: 'all',
    roles: ['all'],
    skills: ['career-planning', 'ambition', 'self-awareness'],
    timeLimit: 240,
    expectedKeyPoints: [
      'Clear career aspirations',
      'Growth areas identified',
      'Realistic timeline',
      'Alignment with role',
      'Commitment to continuous learning'
    ],
    tags: ['career-goals', 'growth', 'ambition']
  }
];
