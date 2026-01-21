"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  BarChart3,
  TrendingUp,
  TrendingDown,
  Users,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Star,
} from "lucide-react";
import { toast } from "sonner";

interface CampaignAnalytics {
  campaignId: string;
  campaignName?: string;
  totalCandidates: number;
  completedInterviews: number;
  pendingInterviews: number;
  droppedOff: number;
  invited: number;
  started: number;
  completed: number;
  shortlisted: number;
  rejected: number;
  startRate: number;
  completionRate: number;
  shortlistRate: number;
  averageScore: number;
  highestScore: number;
  lowestScore: number;
  scoreDistribution: {
    excellent: number;
    good: number;
    average: number;
    poor: number;
  };
  statusBreakdown: Record<string, number>;
  flaggedCandidates: number;
  technicalIssues: number;
  audioIssues: number;
  topTags: Array<{ tag: string; count: number }>;
  averageRiskScore: number;
  highRiskCandidates: number;
  dailyCompletions: Array<{ date: string; count: number }>;
  weeklyCompletions: Array<{ week: string; count: number }>;
}

interface Props {
  campaignId: string;
  companyId: string;
}

export default function CampaignAnalyticsClient({ campaignId, companyId }: Props) {
  const [analytics, setAnalytics] = useState<CampaignAnalytics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    
    const fetchAnalytics = async () => {
      setLoading(true);
      try {
        const response = await fetch(
          `/api/analytics/campaign?campaignId=${campaignId}&companyId=${companyId}`
        );
        const data = await response.json();

        if (isMounted && data.success) {
          setAnalytics(data.analytics);
        } else if (isMounted) {
          toast.error(data.error || "Failed to fetch analytics");
        }
      } catch (error) {
        if (isMounted) {
          console.error("Failed to fetch analytics:", error);
          toast.error("Failed to load analytics");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchAnalytics();

    return () => {
      isMounted = false;
    };
  }, [campaignId, companyId]);

  if (loading) {
    return (
      <div className="p-8 text-center">
        <div className="animate-spin w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full mx-auto mb-4" />
        <p className="text-gray-400">Loading analytics...</p>
      </div>
    );
  }

  if (!analytics) {
    return (
      <div className="p-8 text-center text-gray-400">
        <BarChart3 className="w-12 h-12 mx-auto mb-3 opacity-50" />
        <p>No analytics data available</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white">Campaign Analytics</h2>
          <p className="text-gray-400 mt-1">
            Comprehensive insights into campaign performance
          </p>
        </div>
        <Button
          onClick={fetchAnalytics}
          variant="outline"
          className="bg-white/5 border-white/10 text-white hover:bg-white/10"
        >
          Refresh
        </Button>
      </div>

      {/* Overview Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="Total Candidates"
          value={analytics.totalCandidates}
          icon={<Users className="w-5 h-5" />}
          color="blue"
        />
        <MetricCard
          title="Completed"
          value={analytics.completed}
          subtitle={`${analytics.completionRate.toFixed(1)}% completion rate`}
          icon={<CheckCircle className="w-5 h-5" />}
          color="green"
        />
        <MetricCard
          title="Shortlisted"
          value={analytics.shortlisted}
          subtitle={`${analytics.shortlistRate.toFixed(1)}% of completed`}
          icon={<Star className="w-5 h-5" />}
          color="yellow"
        />
        <MetricCard
          title="Average Score"
          value={analytics.averageScore.toFixed(1)}
          subtitle={`Range: ${analytics.lowestScore.toFixed(0)}-${analytics.highestScore.toFixed(0)}`}
          icon={<TrendingUp className="w-5 h-5" />}
          color="purple"
        />
      </div>

      {/* Funnel Visualization */}
      <div className="bg-white/5 border border-white/10 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
          <BarChart3 className="w-5 h-5" />
          Candidate Funnel
        </h3>
        <div className="space-y-3">
          <FunnelStage
            label="Invited"
            count={analytics.invited}
            total={analytics.invited}
            color="blue"
          />
          <FunnelStage
            label="Started"
            count={analytics.started}
            total={analytics.invited}
            percentage={analytics.startRate}
            color="cyan"
          />
          <FunnelStage
            label="Completed"
            count={analytics.completed}
            total={analytics.invited}
            percentage={analytics.completionRate}
            color="green"
          />
          <FunnelStage
            label="Shortlisted"
            count={analytics.shortlisted}
            total={analytics.invited}
            percentage={analytics.shortlistRate}
            color="yellow"
          />
          <FunnelStage
            label="Rejected"
            count={analytics.rejected}
            total={analytics.invited}
            color="red"
          />
        </div>
      </div>

      {/* Score Distribution */}
      <div className="bg-white/5 border border-white/10 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-white mb-4">Score Distribution</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <ScoreCard
            label="Excellent (80-100)"
            count={analytics.scoreDistribution.excellent}
            color="green"
          />
          <ScoreCard
            label="Good (60-79)"
            count={analytics.scoreDistribution.good}
            color="blue"
          />
          <ScoreCard
            label="Average (40-59)"
            count={analytics.scoreDistribution.average}
            color="yellow"
          />
          <ScoreCard
            label="Poor (0-39)"
            count={analytics.scoreDistribution.poor}
            color="red"
          />
        </div>
      </div>

      {/* Issues & Flags */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white/5 border border-white/10 rounded-lg p-6">
          <div className="flex items-center gap-3 mb-2">
            <AlertTriangle className="w-5 h-5 text-yellow-500" />
            <h4 className="font-semibold text-white">Flagged Candidates</h4>
          </div>
          <p className="text-3xl font-bold text-white">{analytics.flaggedCandidates}</p>
          <p className="text-sm text-gray-400 mt-1">
            {((analytics.flaggedCandidates / analytics.totalCandidates) * 100).toFixed(1)}% of total
          </p>
        </div>

        <div className="bg-white/5 border border-white/10 rounded-lg p-6">
          <div className="flex items-center gap-3 mb-2">
            <XCircle className="w-5 h-5 text-red-500" />
            <h4 className="font-semibold text-white">Technical Issues</h4>
          </div>
          <p className="text-3xl font-bold text-white">{analytics.technicalIssues}</p>
          <p className="text-sm text-gray-400 mt-1">System or connectivity problems</p>
        </div>

        <div className="bg-white/5 border border-white/10 rounded-lg p-6">
          <div className="flex items-center gap-3 mb-2">
            <AlertTriangle className="w-5 h-5 text-orange-500" />
            <h4 className="font-semibold text-white">Audio Issues</h4>
          </div>
          <p className="text-3xl font-bold text-white">{analytics.audioIssues}</p>
          <p className="text-sm text-gray-400 mt-1">Low audio quality detected</p>
        </div>
      </div>

      {/* Top Tags */}
      {analytics.topTags.length > 0 && (
        <div className="bg-white/5 border border-white/10 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-white mb-4">Most Common Tags</h3>
          <div className="flex flex-wrap gap-2">
            {analytics.topTags.map((tag, index) => (
              <div
                key={index}
                className="bg-white/10 px-4 py-2 rounded-full flex items-center gap-2"
              >
                <span className="text-white font-medium">{tag.tag}</span>
                <span className="bg-white/20 px-2 py-0.5 rounded-full text-xs text-white">
                  {tag.count}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Risk Analysis */}
      <div className="bg-white/5 border border-white/10 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-white mb-4">Risk Analysis</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <p className="text-gray-400 mb-2">Average Risk Score</p>
            <div className="flex items-end gap-2">
              <p className="text-4xl font-bold text-white">
                {analytics.averageRiskScore.toFixed(1)}
              </p>
              <p className="text-gray-400 mb-2">/ 100</p>
            </div>
            <div className="w-full bg-white/10 rounded-full h-2 mt-3">
              <div
                className={`h-2 rounded-full ${
                  analytics.averageRiskScore > 70
                    ? "bg-red-500"
                    : analytics.averageRiskScore > 40
                    ? "bg-yellow-500"
                    : "bg-green-500"
                }`}
                style={{ width: `${analytics.averageRiskScore}%` }}
              />
            </div>
          </div>
          <div>
            <p className="text-gray-400 mb-2">High Risk Candidates</p>
            <p className="text-4xl font-bold text-white">{analytics.highRiskCandidates}</p>
            <p className="text-sm text-gray-400 mt-2">
              {((analytics.highRiskCandidates / analytics.totalCandidates) * 100).toFixed(1)}% require attention
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

// Helper Components
function MetricCard({
  title,
  value,
  subtitle,
  icon,
  color,
}: {
  title: string;
  value: number | string;
  subtitle?: string;
  icon: React.ReactNode;
  color: string;
}) {
  const colorClasses = {
    blue: "bg-blue-500/20 text-blue-400",
    green: "bg-green-500/20 text-green-400",
    yellow: "bg-yellow-500/20 text-yellow-400",
    purple: "bg-purple-500/20 text-purple-400",
    red: "bg-red-500/20 text-red-400",
  };

  return (
    <div className="bg-white/5 border border-white/10 rounded-lg p-6">
      <div className="flex items-center justify-between mb-3">
        <p className="text-gray-400 text-sm">{title}</p>
        <div className={`p-2 rounded-lg ${colorClasses[color as keyof typeof colorClasses]}`}>
          {icon}
        </div>
      </div>
      <p className="text-3xl font-bold text-white">{value}</p>
      {subtitle && <p className="text-sm text-gray-400 mt-1">{subtitle}</p>}
    </div>
  );
}

function FunnelStage({
  label,
  count,
  total,
  percentage,
  color,
}: {
  label: string;
  count: number;
  total: number;
  percentage?: number;
  color: string;
}) {
  const width = (count / total) * 100;

  const colorClasses = {
    blue: "bg-blue-500",
    cyan: "bg-cyan-500",
    green: "bg-green-500",
    yellow: "bg-yellow-500",
    red: "bg-red-500",
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <span className="text-white font-medium">{label}</span>
        <span className="text-gray-400">
          {count} {percentage !== undefined && `(${percentage.toFixed(1)}%)`}
        </span>
      </div>
      <div className="w-full bg-white/10 rounded-full h-3 overflow-hidden">
        <div
          className={`h-3 rounded-full ${colorClasses[color as keyof typeof colorClasses]}`}
          style={{ width: `${width}%` }}
        />
      </div>
    </div>
  );
}

function ScoreCard({
  label,
  count,
  color,
}: {
  label: string;
  count: number;
  color: string;
}) {
  const colorClasses = {
    green: "bg-green-500/20 border-green-500/50 text-green-400",
    blue: "bg-blue-500/20 border-blue-500/50 text-blue-400",
    yellow: "bg-yellow-500/20 border-yellow-500/50 text-yellow-400",
    red: "bg-red-500/20 border-red-500/50 text-red-400",
  };

  return (
    <div className={`p-4 rounded-lg border ${colorClasses[color as keyof typeof colorClasses]}`}>
      <p className="text-sm mb-2">{label}</p>
      <p className="text-2xl font-bold">{count}</p>
    </div>
  );
}
