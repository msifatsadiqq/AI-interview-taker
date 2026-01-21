"use client";

import { useState } from "react";
import { CandidateProfile, ExtendedCandidateInvitation, ActivityLog } from "@/types";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  ArrowLeft,
  Star,
  Mail,
  Phone,
  MapPin,
  Briefcase,
  Calendar,
  TrendingUp,
  AlertTriangle,
  CheckCircle2,
  Flag,
  Tag,
  FileText,
  Activity,
  BarChart3,
  ExternalLink,
  Linkedin,
  Globe,
  ChevronDown,
  ChevronUp
} from "lucide-react";
import { useRouter } from "next/navigation";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CircularProgress } from "@/components/CircularProgress";
import { SkillRadarChart } from "@/components/SkillRadarChart";
import { CategoryBreakdown } from "@/components/CategoryBreakdown";
import { motion } from "framer-motion";
import { BackgroundGradient } from "@/components/ui/background-gradient";

interface Props {
  candidate: CandidateProfile;
  invitations: ExtendedCandidateInvitation[];
  activities: ActivityLog[];
  companyId: string;
  userId: string;
  userName: string;
}

export default function CandidateDetailClient({
  candidate,
  invitations,
  activities,
}: Props) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState("overview");
  const [expandedFeedbackId, setExpandedFeedbackId] = useState<string | null>(null);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-green-500/20 text-green-400 border-green-500/30';
      case 'in-progress':
        return 'bg-blue-500/20 text-blue-400 border-blue-500/30';
      case 'new':
        return 'bg-purple-500/20 text-purple-400 border-purple-500/30';
      case 'rejected':
        return 'bg-red-500/20 text-red-400 border-red-500/30';
      default:
        return 'bg-gray-500/20 text-gray-400 border-gray-500/30';
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-400';
    if (score >= 60) return 'text-yellow-400';
    return 'text-red-400';
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900/20 to-gray-900">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-6">
          <Button
            variant="ghost"
            onClick={() => router.back()}
            className="text-gray-400 hover:text-white mb-4"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>

          <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-lg p-6">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-3">
                  <h1 className="text-3xl font-bold text-white">{candidate.name}</h1>
                  {candidate.safeZone && (
                    <Badge className="bg-green-500/20 text-green-400 border-green-500/30">
                      <Star className="w-3 h-3 mr-1 fill-green-400" />
                      Safe Zone
                    </Badge>
                  )}
                  <Badge className={getStatusColor(candidate.status)}>
                    {candidate.status === 'completed' && <CheckCircle2 className="w-3 h-3 mr-1" />}
                    {candidate.status}
                  </Badge>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-4">
                  <div className="flex items-center gap-2 text-gray-300">
                    <Mail className="w-4 h-4 text-gray-400" />
                    <span>{candidate.email}</span>
                  </div>
                  {candidate.phone && (
                    <div className="flex items-center gap-2 text-gray-300">
                      <Phone className="w-4 h-4 text-gray-400" />
                      <span>{candidate.phone}</span>
                    </div>
                  )}
                  {candidate.location && (
                    <div className="flex items-center gap-2 text-gray-300">
                      <MapPin className="w-4 h-4 text-gray-400" />
                      <span>{candidate.location}</span>
                    </div>
                  )}
                  {candidate.currentRole && (
                    <div className="flex items-center gap-2 text-gray-300">
                      <Briefcase className="w-4 h-4 text-gray-400" />
                      <span>{candidate.currentRole}</span>
                    </div>
                  )}
                  {candidate.experience && (
                    <div className="flex items-center gap-2 text-gray-300">
                      <Calendar className="w-4 h-4 text-gray-400" />
                      <span>{candidate.experience} experience</span>
                    </div>
                  )}
                </div>

                {/* External Links */}
                <div className="flex gap-2">
                  {candidate.linkedinUrl && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => window.open(candidate.linkedinUrl, '_blank')}
                      className="bg-white/5 border-white/10 text-white hover:bg-white/10"
                    >
                      <Linkedin className="w-4 h-4 mr-1" />
                      LinkedIn
                    </Button>
                  )}
                  {candidate.portfolioUrl && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => window.open(candidate.portfolioUrl, '_blank')}
                      className="bg-white/5 border-white/10 text-white hover:bg-white/10"
                    >
                      <Globe className="w-4 h-4 mr-1" />
                      Portfolio
                    </Button>
                  )}
                  {candidate.resumeUrl && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => window.open(candidate.resumeUrl, '_blank')}
                      className="bg-white/5 border-white/10 text-white hover:bg-white/10"
                    >
                      <FileText className="w-4 h-4 mr-1" />
                      Resume
                    </Button>
                  )}
                </div>
              </div>

              {/* Score Card */}
              <div className="bg-gradient-to-br from-purple-500/20 to-primary-500/20 border border-purple-500/30 rounded-lg p-6 text-center min-w-[150px]">
                <div className="text-gray-300 text-sm mb-2">Average Score</div>
                <div className={`text-5xl font-bold ${getScoreColor(candidate.averageScore)}`}>
                  {Math.round(candidate.averageScore)}
                </div>
                <div className="text-gray-400 text-xs mt-2">
                  High: {Math.round(candidate.highestScore)}
                </div>
              </div>
            </div>

            {/* Tags */}
            {candidate.tags.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-4 pt-4 border-t border-white/10">
                {candidate.tags.map((tag) => (
                  <Badge
                    key={tag}
                    variant="outline"
                    className="bg-purple-500/10 text-purple-300 border-purple-500/30"
                  >
                    <Tag className="w-3 h-3 mr-1" />
                    {tag}
                  </Badge>
                ))}
              </div>
            )}

            {/* Flags */}
            {candidate.flags.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-3">
                {candidate.flags.map((flag) => (
                  <Badge
                    key={flag}
                    variant="outline"
                    className="bg-red-500/10 text-red-400 border-red-500/30"
                  >
                    <Flag className="w-3 h-3 mr-1" />
                    {flag}
                  </Badge>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-lg p-4">
            <div className="flex items-center gap-2 text-gray-400 text-sm mb-2">
              <BarChart3 className="w-4 h-4" />
              <span>Total Interviews</span>
            </div>
            <div className="text-2xl font-bold text-white">{candidate.totalInterviews}</div>
          </div>

          <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-lg p-4">
            <div className="flex items-center gap-2 text-gray-400 text-sm mb-2">
              <CheckCircle2 className="w-4 h-4" />
              <span>Completed</span>
            </div>
            <div className="text-2xl font-bold text-green-400">{candidate.completedInterviews}</div>
          </div>

          <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-lg p-4">
            <div className="flex items-center gap-2 text-gray-400 text-sm mb-2">
              <TrendingUp className="w-4 h-4" />
              <span>Campaigns</span>
            </div>
            <div className="text-2xl font-bold text-blue-400">{candidate.campaigns.length}</div>
          </div>

          <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-lg p-4">
            <div className="flex items-center gap-2 text-gray-400 text-sm mb-2">
              <AlertTriangle className="w-4 h-4" />
              <span>Risk Score</span>
            </div>
            <div className={`text-2xl font-bold ${
              candidate.riskScore < 30 ? 'text-green-400' :
              candidate.riskScore < 70 ? 'text-yellow-400' : 'text-red-400'
            }`}>
              {candidate.riskScore}
            </div>
          </div>
        </div>

        {/* AI Recommendation */}
        {candidate.aiRecommendation && (
          <div className={`mb-6 rounded-lg p-4 border ${
            candidate.aiRecommendation === 'hire'
              ? 'bg-green-500/10 border-green-500/30'
              : candidate.aiRecommendation === 'reject'
              ? 'bg-red-500/10 border-red-500/30'
              : 'bg-yellow-500/10 border-yellow-500/30'
          }`}>
            <div className="flex items-start gap-3">
              {candidate.aiRecommendation === 'hire' ? (
                <CheckCircle2 className="w-6 h-6 text-green-400 flex-shrink-0 mt-1" />
              ) : (
                <AlertTriangle className={`w-6 h-6 flex-shrink-0 mt-1 ${
                  candidate.aiRecommendation === 'reject' ? 'text-red-400' : 'text-yellow-400'
                }`} />
              )}
              <div>
                <div className={`font-semibold mb-1 ${
                  candidate.aiRecommendation === 'hire'
                    ? 'text-green-400'
                    : candidate.aiRecommendation === 'reject'
                    ? 'text-red-400'
                    : 'text-yellow-400'
                }`}>
                  AI Recommendation: {candidate.aiRecommendation.toUpperCase()}
                </div>
                {candidate.aiRecommendationReason && (
                  <div className="text-gray-300 text-sm">
                    {candidate.aiRecommendationReason}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
          <TabsList className="bg-white/5 border border-white/10">
            <TabsTrigger value="overview" className="data-[state=active]:bg-purple-600">
              Overview
            </TabsTrigger>
            <TabsTrigger value="interviews" className="data-[state=active]:bg-purple-600">
              Interviews ({invitations.length})
            </TabsTrigger>
            <TabsTrigger value="timeline" className="data-[state=active]:bg-purple-600">
              <Activity className="w-4 h-4 mr-2" />
              Timeline ({activities.length})
            </TabsTrigger>
            <TabsTrigger value="notes" className="data-[state=active]:bg-purple-600">
              <FileText className="w-4 h-4 mr-2" />
              Notes
            </TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-4">
            <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-lg p-6">
              <h3 className="text-xl font-semibold text-white mb-4">Candidate Information</h3>
              <div className="space-y-3 text-gray-300">
                <p><strong className="text-white">Email:</strong> {candidate.email}</p>
                {candidate.phone && <p><strong className="text-white">Phone:</strong> {candidate.phone}</p>}
                {candidate.location && <p><strong className="text-white">Location:</strong> {candidate.location}</p>}
                {candidate.currentRole && <p><strong className="text-white">Current Role:</strong> {candidate.currentRole}</p>}
                {candidate.experience && <p><strong className="text-white">Experience:</strong> {candidate.experience}</p>}
                {candidate.notes && (
                  <div>
                    <strong className="text-white">Notes:</strong>
                    <p className="mt-1">{candidate.notes}</p>
                  </div>
                )}
              </div>
            </div>
          </TabsContent>

          {/* Interviews Tab */}
          <TabsContent value="interviews" className="space-y-4">
            {invitations.length === 0 ? (
              <div className="bg-white/5 border border-white/10 rounded-lg p-12 text-center">
                <div className="text-gray-400">No interviews found for this candidate</div>
              </div>
            ) : (
              invitations.map((invitation) => (
                <div
                  key={invitation.id}
                  className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-lg p-6 hover:bg-white/10 transition-colors"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h4 className="text-lg font-semibold text-white">
                          {(invitation as any).campaignTitle || 'Interview'}
                        </h4>
                        <Badge className={getStatusColor(invitation.status)}>
                          {invitation.status}
                        </Badge>
                      </div>
                      <p className="text-sm text-gray-400">ID: {invitation.id.slice(0, 12)}</p>
                    </div>
                    {invitation.interviewId && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => router.push(`/interview/${invitation.interviewId}/feedback`)}
                        className="bg-white/5 border-white/10 text-white hover:bg-white/10"
                      >
                        <ExternalLink className="w-4 h-4 mr-1" />
                        View Full Feedback
                      </Button>
                    )}
                  </div>
                  
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm mb-4">
                    {invitation.sentAt && (
                      <div>
                        <span className="text-gray-400">Invited:</span>
                        <span className="text-white ml-2 block">
                          {new Date(invitation.sentAt).toLocaleDateString()}
                        </span>
                      </div>
                    )}
                    {invitation.interviewStartedAt && (
                      <div>
                        <span className="text-gray-400">Started:</span>
                        <span className="text-white ml-2 block">
                          {new Date(invitation.interviewStartedAt).toLocaleDateString()}
                        </span>
                      </div>
                    )}
                    {invitation.interviewCompletedAt && (
                      <div>
                        <span className="text-gray-400">Completed:</span>
                        <span className="text-white ml-2 block">
                          {new Date(invitation.interviewCompletedAt).toLocaleDateString()}
                        </span>
                      </div>
                    )}
                    {invitation.score !== undefined && (
                      <div>
                        <span className="text-gray-400">Score:</span>
                        <span className={`ml-2 text-xl font-bold block ${getScoreColor(invitation.score)}`}>
                          {Math.round(invitation.score)}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* AI Feedback Summary */}
                  {(invitation as any).feedback && (
                    <div className="mt-4 space-y-3">
                      <div className="border-t border-white/10 pt-4">
                        <div className="flex items-center justify-between mb-3">
                          <h5 className="text-sm font-semibold text-white">AI Evaluation Summary</h5>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => setExpandedFeedbackId(
                              expandedFeedbackId === invitation.id ? null : invitation.id
                            )}
                            className="text-purple-400 hover:text-purple-300"
                          >
                            {expandedFeedbackId === invitation.id ? (
                              <>
                                <ChevronUp className="w-4 h-4 mr-1" />
                                Hide Full Feedback
                              </>
                            ) : (
                              <>
                                <ChevronDown className="w-4 h-4 mr-1" />
                                Show Full Feedback
                              </>
                            )}
                          </Button>
                        </div>
                        
                        {/* Compact Summary */}
                        {expandedFeedbackId !== invitation.id && (
                          <>
                            {/* Category Scores */}
                            {(invitation as any).feedback.categoryScores && (
                              <div className="space-y-2 mb-4">
                                {(invitation as any).feedback.categoryScores.map((category: any) => (
                                  <div key={category.category} className="flex items-center gap-3">
                                    <span className="text-sm text-gray-300 w-48">{category.category}</span>
                                    <div className="flex-1 h-2 bg-white/10 rounded-full overflow-hidden">
                                      <div 
                                        className={`h-full rounded-full ${
                                          category.score >= 80 ? 'bg-green-400' :
                                          category.score >= 60 ? 'bg-yellow-400' : 'bg-red-400'
                                        }`}
                                        style={{ width: `${category.score}%` }}
                                      />
                                    </div>
                                    <span className={`text-sm font-semibold w-12 text-right ${
                                      category.score >= 80 ? 'text-green-400' :
                                      category.score >= 60 ? 'text-yellow-400' : 'text-red-400'
                                    }`}>
                                      {category.score}
                                    </span>
                                  </div>
                                ))}
                              </div>
                            )}

                            {/* Quick Summary */}
                            <div className="grid grid-cols-2 gap-3">
                              {(invitation as any).feedback.strengths && (invitation as any).feedback.strengths.length > 0 && (
                                <div className="bg-green-500/10 rounded-lg p-3 border border-green-500/20">
                                  <h6 className="text-xs font-semibold text-green-400 mb-2">✓ Top Strength</h6>
                                  <p className="text-sm text-gray-300">{(invitation as any).feedback.strengths[0]}</p>
                                </div>
                              )}
                              {(invitation as any).feedback.areasForImprovement && (invitation as any).feedback.areasForImprovement.length > 0 && (
                                <div className="bg-yellow-500/10 rounded-lg p-3 border border-yellow-500/20">
                                  <h6 className="text-xs font-semibold text-yellow-400 mb-2">⚠ Key Area to Improve</h6>
                                  <p className="text-sm text-gray-300">{(invitation as any).feedback.areasForImprovement[0]}</p>
                                </div>
                              )}
                            </div>
                          </>
                        )}

                        {/* Full Feedback View */}
                        {expandedFeedbackId === invitation.id && (invitation as any).feedback && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: "auto" }}
                            exit={{ opacity: 0, height: 0 }}
                            transition={{ duration: 0.3 }}
                            className="space-y-6"
                          >
                            {/* Overall Score */}
                            <div className="flex justify-center py-6">
                              <CircularProgress 
                                score={(invitation as any).feedback.totalScore}
                                size={180}
                                strokeWidth={12}
                                label="Overall Score"
                              />
                            </div>

                            {/* Skills Radar & Breakdown Grid */}
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                              {/* Radar Chart */}
                              <div className="bg-white/5 rounded-xl p-6 border border-white/10">
                                <h3 className="text-lg font-semibold text-white mb-4">Skills Overview</h3>
                                <SkillRadarChart categoryScores={(invitation as any).feedback.categoryScores} />
                              </div>

                              {/* Category Breakdown */}
                              <div className="bg-white/5 rounded-xl p-6 border border-white/10">
                                <h3 className="text-lg font-semibold text-white mb-4">Performance Breakdown</h3>
                                <CategoryBreakdown categoryScores={(invitation as any).feedback.categoryScores} />
                              </div>
                            </div>

                            {/* Strengths & Improvements */}
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                              {/* Strengths */}
                              <div className="bg-white/5 rounded-xl p-6 border border-white/10">
                                <div className="flex items-center gap-3 mb-4">
                                  <div className="bg-green-500/20 rounded-full p-2">
                                    <CheckCircle2 className="w-5 h-5 text-green-400" />
                                  </div>
                                  <h3 className="text-lg font-semibold text-white">Strengths</h3>
                                </div>
                                <ul className="space-y-3">
                                  {(invitation as any).feedback.strengths.map((strength: string, idx: number) => (
                                    <li key={idx} className="flex items-start gap-3 text-gray-300">
                                      <span className="text-green-400 mt-1">✓</span>
                                      <span>{strength}</span>
                                    </li>
                                  ))}
                                </ul>
                              </div>

                              {/* Areas for Improvement */}
                              <div className="bg-white/5 rounded-xl p-6 border border-white/10">
                                <div className="flex items-center gap-3 mb-4">
                                  <div className="bg-amber-500/20 rounded-full p-2">
                                    <AlertTriangle className="w-5 h-5 text-amber-400" />
                                  </div>
                                  <h3 className="text-lg font-semibold text-white">Areas to Improve</h3>
                                </div>
                                <ul className="space-y-3">
                                  {(invitation as any).feedback.areasForImprovement.map((area: string, idx: number) => (
                                    <li key={idx} className="flex items-start gap-3 text-gray-300">
                                      <span className="text-amber-400 mt-1">→</span>
                                      <span>{area}</span>
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            </div>

                            {/* Final Assessment */}
                            <BackgroundGradient className="rounded-xl p-1">
                              <div className="bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 rounded-xl p-6">
                                <div className="flex items-center gap-3 mb-4">
                                  <div className="bg-blue-500/20 rounded-full p-2">
                                    <FileText className="w-5 h-5 text-blue-400" />
                                  </div>
                                  <h3 className="text-lg font-semibold text-white">Final Assessment</h3>
                                </div>
                                <p className="text-gray-300 leading-relaxed">
                                  {(invitation as any).feedback.finalAssessment}
                                </p>
                              </div>
                            </BackgroundGradient>
                          </motion.div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              ))
            )}
          </TabsContent>

          {/* Timeline Tab */}
          <TabsContent value="timeline" className="space-y-4">
            {activities.length === 0 ? (
              <div className="bg-white/5 border border-white/10 rounded-lg p-12 text-center">
                <div className="text-gray-400">No activity recorded yet</div>
              </div>
            ) : (
              <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-lg p-6">
                <div className="space-y-4">
                  {activities.map((activity) => (
                    <div
                      key={activity.id}
                      className="flex gap-4 pb-4 border-b border-white/10 last:border-0"
                    >
                      <div className="flex-shrink-0">
                        <div className="w-10 h-10 rounded-full bg-purple-500/20 flex items-center justify-center">
                          <Activity className="w-5 h-5 text-purple-400" />
                        </div>
                      </div>
                      <div className="flex-1">
                        <div className="text-white font-medium mb-1">
                          {activity.actionType.replace(/_/g, ' ')}
                        </div>
                        <div className="text-gray-400 text-sm mb-2">
                          by {activity.performedByName} •{' '}
                          {new Date(activity.timestamp).toLocaleString()}
                        </div>
                        {activity.details && Object.keys(activity.details).length > 0 && (
                          <div className="text-gray-300 text-sm">
                            {JSON.stringify(activity.details, null, 2)}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </TabsContent>

          {/* Notes Tab */}
          <TabsContent value="notes" className="space-y-4">
            <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-lg p-6">
              <div className="text-gray-400 text-center py-8">
                HR Notes feature coming soon...
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
