interface Feedback {
  id: string;
  interviewId: string;
  totalScore: number;
  categoryScores: Array<{
    name: string;
    score: number;
    comment: string;
  }>;
  strengths: string[];
  areasForImprovement: string[];
  finalAssessment: string;
  createdAt: string;
}

interface Interview {
  id: string;
  role: string;
  level: string;
  questions: string[];
  techstack: string[];
  createdAt: string;
  userId: string;
  type: string;
  finalized: boolean;
  coverImage?: string;
}

interface CreateFeedbackParams {
  interviewId: string;
  userId: string;
  transcript: { role: string; content: string }[];
  feedbackId?: string;
}

interface User {
  name: string;
  email: string;
  id: string;
}

interface InterviewCardProps {
  id?: string;
  userId?: string;
  role: string;
  type: string;
  techstack: string[];
  createdAt?: string;
  finalized?: boolean;
  coverImage?: string;
}

interface AgentProps {
  userName: string;
  userId?: string;
  interviewId?: string;
  feedbackId?: string;
  type: "generate" | "interview";
  questions?: string[];
  isCandidateInterview?: boolean;
}

interface RouteParams {
  params: Promise<Record<string, string>>;
  searchParams: Promise<Record<string, string>>;
}

interface GetFeedbackByInterviewIdParams {
  interviewId: string;
  userId: string;
}

interface GetLatestInterviewsParams {
  userId: string;
  limit?: number;
}

interface SignInParams {
  email: string;
  idToken: string;
}

interface SignUpParams {
  uid: string;
  name: string;
  email: string;
  password: string;
}

type FormType = "sign-in" | "sign-up";

interface InterviewFormProps {
  interviewId: string;
  role: string;
  level: string;
  type: string;
  techstack: string[];
  amount: number;
}

interface TechIconProps {
  techStack: string[];
}

// Subscription Types
type SubscriptionTier = "free" | "pro" | "enterprise";

interface SubscriptionPlan {
  id: SubscriptionTier;
  name: string;
  price: number;
  interval: "month" | "year";
  features: string[];
  interviewLimit: number;
  aiCredits: number;
  supportLevel: "community" | "email" | "priority";
  customBranding: boolean;
}

interface UserSubscription {
  id: string;
  userId: string;
  tier: SubscriptionTier;
  status: "active" | "inactive" | "cancelled" | "expired";
  startDate: string;
  endDate?: string;
  interviewsUsed: number;
  interviewLimit: number;
  aiCreditsUsed: number;
  aiCreditsLimit: number;
  createdAt: string;
  updatedAt: string;
}

interface SubscriptionUsage {
  interviewsUsed: number;
  interviewLimit: number;
  aiCreditsUsed: number;
  aiCreditsLimit: number;
  percentageUsed: number;
}

// Analytics Types
interface DashboardStats {
  totalInterviews: number;
  completedInterviews: number;
  averageScore: number;
  improvementRate: number;
  lastMonthInterviews: number;
  lastMonthChange: number;
}

interface SkillProgress {
  skillName: string;
  averageScore: number;
  trend: "up" | "down" | "stable";
  interviews: number;
}

interface InterviewHistoryItem extends Interview {
  feedback?: Feedback;
  duration?: number;
  status: "completed" | "pending" | "in-progress";
}

interface AnalyticsData {
  stats: DashboardStats;
  skillProgress: SkillProgress[];
  recentInterviews: InterviewHistoryItem[];
  scoreHistory: Array<{
    date: string;
    score: number;
  }>;
}

interface GetInterviewHistoryParams {
  userId: string;
  limit?: number;
  offset?: number;
  status?: "completed" | "pending" | "in-progress";
  sortBy?: "date" | "score";
  sortOrder?: "asc" | "desc";
}

// Bulk Interview Management Types
type CampaignStatus = "draft" | "active" | "paused" | "completed" | "archived";
type InvitationStatus = "pending" | "sent" | "scheduled" | "completed" | "expired" | "cancelled";
type InterviewSlotStatus = "available" | "booked" | "completed" | "cancelled";

interface JobCampaign {
  id: string;
  companyId: string;
  userId: string; // Creator/owner of the campaign
  title: string;
  jobTitle: string;
  department: string;
  level: string;
  description: string;
  requiredSkills: string[];
  interviewTemplateId?: string;
  interviewQuestions?: string[];
  
  // Screening settings
  screeningThreshold: number; // Minimum score to pass (0-100)
  autoShortlist: boolean; // Automatically shortlist candidates above threshold
  maxCandidates?: number; // Maximum number of candidates to process
  
  // Interview settings
  interviewDuration: number; // Duration in minutes
  allowRescheduling: boolean;
  requiresScheduling: boolean; // If true, candidates must book a slot
  
  // Time settings
  campaignStartDate: string;
  campaignEndDate: string;
  interviewLinkExpiryHours: number; // Hours until link expires
  
  // Slot configuration (if requiresScheduling is true)
  availableSlots?: InterviewSlot[];
  slotDuration?: number; // Duration of each slot in minutes
  bufferTime?: number; // Buffer between slots in minutes
  timezone?: string;
  
  // Notifications
  sendInvitationEmail: boolean;
  sendReminderEmail: boolean;
  reminderHoursBefore: number; // Hours before interview to send reminder
  
  // Status and metadata
  status: CampaignStatus;
  totalInvitations: number;
  completedInterviews: number;
  shortlistedCount: number;
  createdAt: string;
  updatedAt: string;
}

interface InterviewSlot {
  id: string;
  campaignId: string;
  startTime: string; // ISO datetime
  endTime: string; // ISO datetime
  status: InterviewSlotStatus;
  candidateInvitationId?: string; // If booked
  maxConcurrentInterviews?: number; // For scalability
  currentBookings?: number;
  createdAt: string;
  updatedAt: string;
}

interface CandidateInvitation {
  id: string;
  campaignId: string;
  
  // Candidate information
  candidateEmail: string;
  candidateName?: string;
  candidatePhone?: string;
  resumeUrl?: string;
  additionalInfo?: Record<string, any>;
  
  // Link and access
  uniqueToken: string; // Unique token for the interview link
  interviewLink: string; // Full URL to access interview
  expiresAt: string; // When the link expires
  maxAttempts?: number; // Maximum number of interview attempts
  attemptsUsed: number;
  
  // Scheduling
  scheduledSlotId?: string; // If scheduled
  scheduledStartTime?: string;
  scheduledEndTime?: string;
  
  // Status and tracking
  status: InvitationStatus;
  sentAt?: string;
  lastReminderSentAt?: string;
  reminderCount: number;
  
  // Interview data
  interviewId?: string; // Once interview is created
  interviewStartedAt?: string;
  interviewCompletedAt?: string;
  feedbackId?: string;
  
  // Results
  score?: number;
  ranking?: number;
  shortlisted: boolean;
  
  // Metadata
  createdAt: string;
  updatedAt: string;
}

interface CreateCampaignParams {
  companyId: string;
  userId: string;
  title: string;
  jobTitle: string;
  department: string;
  level: string;
  description: string;
  requiredSkills: string[];
  interviewQuestions: string[];
  screeningThreshold: number;
  autoShortlist: boolean;
  maxCandidates?: number;
  interviewDuration: number;
  allowRescheduling: boolean;
  requiresScheduling: boolean;
  campaignStartDate: string;
  campaignEndDate: string;
  interviewLinkExpiryHours: number;
  sendInvitationEmail: boolean;
  sendReminderEmail: boolean;
  reminderHoursBefore: number;
  timezone?: string;
}

interface UpdateCampaignParams {
  campaignId: string;
  userId: string;
  updates: Partial<Omit<JobCampaign, 'id' | 'companyId' | 'userId' | 'createdAt'>>;
}

interface BulkInviteParams {
  campaignId: string;
  userId: string;
  candidates: Array<{
    email: string;
    name?: string;
    phone?: string;
    resumeUrl?: string;
    additionalInfo?: Record<string, any>;
  }>;
  sendImmediately?: boolean;
}

interface CreateInterviewSlotsParams {
  campaignId: string;
  userId: string;
  slots: Array<{
    startTime: string;
    endTime: string;
    maxConcurrentInterviews?: number;
  }>;
}

interface ScheduleInterviewParams {
  invitationId: string;
  slotId: string;
  candidateEmail: string;
}

interface VerifyInvitationTokenParams {
  token: string;
}

interface CampaignAnalytics {
  campaignId: string;
  totalInvitations: number;
  invitationsSent: number;
  interviewsScheduled: number;
  interviewsCompleted: number;
  interviewsInProgress: number;
  averageScore: number;
  shortlistedCount: number;
  completionRate: number;
  averageCompletionTime: number; // in minutes
  topCandidates: Array<{
    invitationId: string;
    candidateName?: string;
    candidateEmail: string;
    score: number;
    ranking: number;
    completedAt?: string;
  }>;
  scoreDistribution: Array<{
    range: string;
    count: number;
  }>;
}

// ==================== PROCTORING TYPES ====================

// Proctoring Configuration
export interface ProctoringConfig {
  enableWebcam: boolean;
  enableRecording: boolean;
  enableFaceDetection: boolean;
  requireFullscreen: boolean;
  blockCopyPaste: boolean;
  detectTabSwitch: boolean;
  maxViolations: number;
  autoTerminateOnViolations: boolean;
}

// Violation Types
export type ViolationType = 
  | 'tab_switch'
  | 'fullscreen_exit'
  | 'copy_attempt'
  | 'paste_attempt'
  | 'multiple_faces'
  | 'no_face_detected'
  | 'hardware_change'
  | 'phone_detected'
  | 'suspicious_movement';

// Violation Severity
export type ViolationSeverity = 'low' | 'medium' | 'high' | 'critical';

// Violation Record
export interface ProctoringViolation {
  id: string;
  interviewId: string;
  candidateEmail: string;
  type: ViolationType;
  severity: ViolationSeverity;
  timestamp: string;
  duration?: number; // in seconds
  description: string;
  evidenceUrl?: string; // screenshot/frame URL
  metadata?: Record<string, any>;
}

// Proctoring Session
export interface ProctoringSession {
  id: string;
  interviewId: string;
  candidateEmail: string;
  startedAt: string;
  endedAt?: string;
  violations: ProctoringViolation[];
  recordingUrl?: string;
  webcamEnabled: boolean;
  deviceFingerprint: string;
  suspicionScore: number; // 0-100
  flagged: boolean;
  reviewedBy?: string;
  reviewedAt?: string;
  reviewNotes?: string;
}

// Browser Fingerprint
export interface BrowserFingerprint {
  userAgent: string;
  screenResolution: string;
  timezone: string;
  language: string;
  platform: string;
  hardwareConcurrency: number;
  deviceMemory?: number;
  audioDevices: string[];
  videoDevices: string[];
}

// ==================== HR MANAGEMENT TYPES ====================

// Candidate Status Types
export type CandidateStatus = 'new' | 'in-progress' | 'completed' | 'rejected' | 'needs-review';
export type CandidateFlag = 'incomplete' | 'ai-issue' | 'needs-review' | 'low-audio' | 'dropped-off' | 'technical-issue';

// Candidate Profile
export interface CandidateProfile {
  id: string; // candidateEmail as doc ID
  email: string;
  name: string;
  phone?: string;
  companyId: string; // Company this candidate belongs to (for multi-tenant)
  campaigns: string[]; // campaignIds
  totalInterviews: number;
  completedInterviews: number;
  averageScore: number;
  highestScore: number;
  // Aliases for backwards compatibility
  score?: number; // Alias for averageScore
  interviewCount?: number; // Alias for totalInterviews
  tags: string[];
  safeZone: boolean;
  safeZoneAddedAt?: string;
  safeZoneAddedBy?: string; // userId
  safeZoneCampaignId?: string; // which campaign they're shortlisted for
  status: CandidateStatus;
  flags: CandidateFlag[];
  location?: string;
  experience?: string;
  currentRole?: string;
  resumeUrl?: string;
  linkedinUrl?: string;
  portfolioUrl?: string;
  lastInterviewAt?: string;
  firstInterviewAt?: string;
  notes?: string; // Quick notes field
  aiRecommendation?: 'hire' | 'review' | 'reject';
  aiRecommendationReason?: string;
  riskScore: number; // 0-100
  createdAt: string;
  updatedAt: string;
}

// Activity Log Types
export type ActivityType = 
  | 'interview_sent'
  | 'interview_started'
  | 'interview_completed'
  | 'interview_dropped'
  | 'moved_to_safe_zone'
  | 'removed_from_safe_zone'
  | 'rejected'
  | 'tag_added'
  | 'tag_removed'
  | 'note_added'
  | 'note_updated'
  | 'hr_update'
  | 'status_changed'
  | 'flag_added'
  | 'flag_removed'
  | 'bulk_action'
  | 'exported'
  | 'shared';

// Type-safe activity details based on action type
export type ActivityDetails = 
  | { type: 'status_change'; from: CandidateStatus; to: CandidateStatus }
  | { type: 'tag_added'; tagId: string; tagName: string }
  | { type: 'tag_removed'; tagId: string; tagName: string }
  | { type: 'note_added'; noteId: string; preview: string; isPrivate: boolean }
  | { type: 'note_updated'; noteId: string; preview: string }
  | { type: 'interview_sent'; invitationId: string; scheduledFor?: string }
  | { type: 'safe_zone_added'; reason: string }
  | { type: 'safe_zone_removed'; reason?: string }
  | { type: 'campaign_moved'; fromCampaignId: string; toCampaignId: string }
  | { type: 'bulk_action'; action: string; count: number; targetEmails?: string[] }
  | { type: 'exported'; format: 'csv' | 'pdf' | 'json'; recordCount: number }
  | { type: 'rejected'; reason?: string }
  | { type: 'flag_added'; flagType: string; reason: string }
  | { type: 'flag_removed'; flagType: string }
  | { type: 'generic'; [key: string]: string | number | boolean | null | undefined };

export interface ActivityLog {
  id: string;
  candidateEmail: string;
  candidateId?: string;
  campaignId: string;
  actionType: ActivityType;
  performedBy: string; // userId or 'system' or 'ai'
  performedByName: string;
  performedByRole?: string; // HR role
  details: ActivityDetails;
  previousValue?: string | number | boolean | null;
  newValue?: string | number | boolean | null;
  ipAddress?: string;
  userAgent?: string;
  timestamp: string;
}

// HR Notes
export interface HRNote {
  id: string;
  candidateEmail: string;
  candidateId?: string;
  campaignId?: string;
  note: string;
  isPrivate: boolean; // visible only to creator
  pinned: boolean;
  category?: 'general' | 'strength' | 'concern' | 'follow-up' | 'feedback';
  createdBy: string; // userId
  createdByName: string;
  createdByRole?: string;
  lastEditedBy?: string;
  lastEditedAt?: string;
  createdAt: string;
  updatedAt: string;
}

// Candidate Tags
export type TagCategory = 'skill' | 'quality' | 'issue' | 'status' | 'custom';

export interface CandidateTag {
  id: string;
  name: string; // e.g., "Good English", "Strong Sales"
  slug: string; // normalized name for querying
  color: string; // hex color
  category: TagCategory;
  description?: string;
  autoGenerated: boolean; // true if AI-generated
  usageCount: number;
  companyId: string; // Company-specific tags
  createdBy: string;
  createdByName: string;
  createdAt: string;
  updatedAt: string;
}

// Tag Assignment
export interface TagAssignment {
  id: string;
  candidateEmail: string;
  candidateId?: string;
  tagId: string;
  tagName: string;
  campaignId?: string;
  assignedBy: string; // userId or 'ai'
  assignedByName: string;
  confidence?: number; // 0-1 for AI-assigned tags
  createdAt: string;
}

// Safe Zone (Shortlist)
export interface SafeZoneEntry {
  id: string;
  candidateEmail: string;
  candidateProfile: CandidateProfile;
  campaignId: string;
  campaign: JobCampaign;
  addedBy: string;
  addedByName: string;
  addedAt: string;
  reason?: string; // Why they were shortlisted
  aiRecommended: boolean;
  score: number;
  ranking: number;
  notes?: string;
  status: 'active' | 'hired' | 'rejected' | 'on-hold';
  statusUpdatedAt?: string;
  statusUpdatedBy?: string;
}

// Notifications
export type NotificationType = 
  | 'interview_complete'
  | 'interview_dropout'
  | 'campaign_expiry'
  | 'new_candidate'
  | 'candidate_flagged'
  | 'safe_zone_full'
  | 'low_completion_rate'
  | 'high_score_candidate'
  | 'system_alert';

export interface Notification {
  id: string;
  userId: string; // recipient
  companyId: string;
  type: NotificationType;
  title: string;
  message: string;
  read: boolean;
  archived: boolean;
  actionUrl?: string;
  actionLabel?: string;
  metadata: Record<string, any>;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  expiresAt?: string;
  createdAt: string;
  readAt?: string;
}

// Export Records
export type ExportType = 'csv' | 'pdf' | 'excel' | 'json';
export type ExportStatus = 'pending' | 'processing' | 'completed' | 'failed';

export interface ExportRecord {
  id: string;
  companyId: string;
  campaignId?: string;
  exportType: ExportType;
  format: 'candidates' | 'safe-zone' | 'analytics' | 'violations' | 'full-report';
  candidateEmails: string[];
  filters?: Record<string, any>;
  shareToken?: string; // for shareable links
  sharePassword?: string; // optional password protection
  shareEnabled: boolean;
  expiresAt?: string;
  status: ExportStatus;
  fileUrl?: string;
  fileSize?: number;
  errorMessage?: string;
  downloadCount: number;
  lastDownloadedAt?: string;
  createdBy: string;
  createdByName: string;
  createdAt: string;
  completedAt?: string;
}

// User Preferences
export interface UserPreferences {
  id: string; // userId as doc ID
  userId: string;
  companyId: string;
  
  // Display preferences
  theme: 'light' | 'dark' | 'system';
  density: 'comfortable' | 'compact' | 'spacious';
  
  // Table preferences
  candidateTableColumns: string[]; // visible columns
  defaultCandidateView: 'cards' | 'table' | 'list';
  candidatesPerPage: number;
  
  // Filters & sorting
  defaultFilters: Record<string, any>;
  savedFilterPresets: Array<{
    name: string;
    filters: Record<string, any>;
  }>;
  defaultSort: {
    field: string;
    order: 'asc' | 'desc';
  };
  
  // Auto-archive rules
  autoArchiveRules: {
    enabled: boolean;
    archiveAfterDays: number;
    archiveRejected: boolean;
    archiveExpired: boolean;
  };
  
  // Scoring & evaluation
  customScoringCriteria: Record<string, number>; // role -> weight multiplier
  scoringWeights: {
    technical: number;
    communication: number;
    cultural: number;
    experience: number;
  };
  
  // Notifications
  notificationPreferences: {
    email: boolean;
    inApp: boolean;
    push: boolean;
    digest: 'realtime' | 'hourly' | 'daily' | 'weekly';
    types: NotificationType[];
    quietHoursStart?: string; // HH:mm
    quietHoursEnd?: string; // HH:mm
  };
  
  // Dashboard
  dashboardWidgets: string[]; // enabled widgets
  dashboardLayout?: Record<string, any>;
  
  createdAt: string;
  updatedAt: string;
}

// Bulk Action Types
export type BulkActionType = 
  | 'add-to-safe-zone'
  | 'remove-from-safe-zone'
  | 'reject'
  | 'delete'
  | 'move-campaign'
  | 're-invite'
  | 'add-tag'
  | 'remove-tag'
  | 'change-status'
  | 'export'
  | 'archive';

export interface BulkActionRequest {
  action: BulkActionType;
  candidateEmails: string[];
  targetCampaignId?: string; // for move-campaign
  tagIds?: string[]; // for add-tag/remove-tag
  status?: CandidateStatus; // for change-status
  reason?: string;
  performedBy: string;
  performedByName: string;
}

export interface BulkActionResult {
  success: boolean;
  totalRequested: number;
  successful: number;
  failed: number;
  errors: Array<{
    candidateEmail: string;
    error: string;
  }>;
  activityLogIds: string[];
}

// Interview Queue (for bulk orchestration)
export type QueueStatus = 'pending' | 'processing' | 'completed' | 'failed' | 'paused';

export interface InterviewQueue {
  id: string;
  campaignId: string;
  companyId: string;
  totalCandidates: number;
  processedCandidates: number;
  failedCandidates: number;
  status: QueueStatus;
  priority: number; // 1-10, higher = more priority
  maxConcurrent: number; // max parallel interviews
  currentConcurrent: number;
  retryAttempts: number;
  maxRetries: number;
  startedAt?: string;
  completedAt?: string;
  pausedAt?: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface QueueItem {
  id: string;
  queueId: string;
  invitationId: string;
  candidateEmail: string;
  status: 'pending' | 'processing' | 'completed' | 'failed' | 'retrying';
  attempts: number;
  lastAttemptAt?: string;
  errorMessage?: string;
  processingStartedAt?: string;
  processingCompletedAt?: string;
  createdAt: string;
}

// AI Recommendations
export type RecommendationType = 'hire' | 'review' | 'reject' | 're-interview';
export type RiskLevel = 'none' | 'low' | 'medium' | 'high' | 'critical';

export interface AIRecommendation {
  id: string;
  candidateEmail: string;
  candidateId?: string;
  interviewId: string;
  campaignId: string;
  
  recommendation: RecommendationType;
  confidence: number; // 0-1
  reasoning: string[];
  
  riskLevel: RiskLevel;
  riskFactors: string[];
  
  strengths: string[];
  weaknesses: string[];
  
  skillCluster?: string; // e.g., "senior-fullstack", "junior-frontend"
  similarCandidates?: string[]; // candidateIds
  
  sentimentScore: number; // -1 to 1
  communicationQuality: number; // 0-100
  toneAnalysis: {
    confident: number;
    nervous: number;
    enthusiastic: number;
    monotone: number;
  };
  
  redFlags: string[];
  greenFlags: string[];
  
  suggestedTags: string[];
  suggestedNextSteps: string[];
  
  generatedAt: string;
  modelVersion: string;
}

// Campaign Analytics (Enhanced)
export interface EnhancedCampaignAnalytics extends CampaignAnalytics {
  // Funnel metrics
  funnelMetrics: {
    invited: number;
    emailOpened: number;
    linkClicked: number;
    started: number;
    completed: number;
    shortlisted: number;
    conversion: {
      inviteToStart: number; // percentage
      startToComplete: number;
      completeToShortlist: number;
      overallConversion: number;
    };
  };
  
  // Time metrics
  timeMetrics: {
    averageTimeToStart: number; // hours from invite to start
    averageInterviewDuration: number; // minutes
    averageTimeToComplete: number; // hours from start to completion
    peakInterviewHours: number[]; // 0-23
  };
  
  // Quality metrics
  qualityMetrics: {
    averageScore: number;
    medianScore: number;
    scoreStdDev: number;
    passRate: number; // % above threshold
    dropoutRate: number;
    violationRate: number; // % with proctoring violations
  };
  
  // Skill distribution
  skillMetrics: Record<string, {
    averageScore: number;
    passRate: number;
    topPerformers: string[]; // candidateEmails
  }>;
  
  // Demographics (if collected)
  demographics?: {
    locationDistribution: Record<string, number>;
    experienceDistribution: Record<string, number>;
    roleDistribution: Record<string, number>;
  };
}

// Multi-Campaign Overview
export interface MultiCampaignOverview {
  companyId: string;
  dateRange: {
    start: string;
    end: string;
  };
  
  // Global metrics
  totalCampaigns: number;
  activeCampaigns: number;
  totalCandidates: number;
  totalInterviews: number;
  completedInterviews: number;
  avgCompletionRate: number;
  avgScore: number;
  totalShortlisted: number;
  
  // Today's snapshot
  todayStats: {
    interviewsCompleted: number;
    newCandidates: number;
    candidatesShortlisted: number;
    avgScore: number;
  };
  
  // Trends
  trends: {
    interviewsOverTime: Array<{
      date: string;
      count: number;
    }>;
    scoresOverTime: Array<{
      date: string;
      avgScore: number;
    }>;
    completionRateOverTime: Array<{
      date: string;
      rate: number;
    }>;
  };
  
  // Campaign comparison
  campaignComparison: Array<{
    campaignId: string;
    campaignTitle: string;
    totalCandidates: number;
    completionRate: number;
    avgScore: number;
    shortlistedCount: number;
    status: CampaignStatus;
  }>;
  
  // Candidate pool insights
  candidatePool: {
    totalUnique: number;
    avgExperience?: number;
    topLocations: Array<{ location: string; count: number }>;
    topSkills: Array<{ skill: string; count: number; avgScore: number }>;
    topSources?: Array<{ source: string; count: number }>;
  };
  
  generatedAt: string;
}

// Candidate Timeline Event
export type TimelineEventType = 
  | 'invited'
  | 'reminder_sent'
  | 'interview_scheduled'
  | 'interview_started'
  | 'interview_paused'
  | 'interview_resumed'
  | 'interview_completed'
  | 'interview_dropped'
  | 'evaluation_completed'
  | 'shortlisted'
  | 'rejected'
  | 'note_added'
  | 'tag_added'
  | 'status_changed'
  | 'violation_detected';

export interface TimelineEvent {
  id: string;
  type: TimelineEventType;
  title: string;
  description?: string;
  timestamp: string;
  performedBy?: string; // userId or 'system' or 'ai'
  performedByName?: string;
  metadata?: Record<string, any>;
  icon?: string;
  color?: string;
}

// Extended Invitation (with HR features)
export interface ExtendedCandidateInvitation extends CandidateInvitation {
  // Safe Zone
  safeZone: boolean;
  safeZoneAddedAt?: string;
  safeZoneAddedBy?: string;
  
  // Tags
  tags: string[];
  
  // Flags
  flags: CandidateFlag[];
  
  // HR Notes (quick note)
  hrNotes: string;
  
  // AI Analysis
  aiRecommendation?: RecommendationType;
  aiRecommendationReason?: string;
  riskScore: number; // 0-100
  
  // Dropout tracking
  dropoffTimestamp?: string;
  dropoffReason?: string;
  
  // Completion tracking
  completionPercentage: number; // 0-100
  questionsAnswered?: number;
  totalQuestions?: number;
  
  // Timeline
  timeline: TimelineEvent[];
}
