"use client";

import { TrendingUp, TrendingDown, Minus } from "lucide-react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
} from "recharts";

interface DashboardAnalyticsProps {
  analyticsData: AnalyticsData;
}

export function DashboardAnalytics({ analyticsData }: DashboardAnalyticsProps) {
  const { stats, skillProgress, scoreHistory } = analyticsData;

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  };

  const radarData = skillProgress.slice(0, 5).map((skill) => ({
    skill: skill.skillName.split(" ")[0], // Shorten name for radar chart
    score: skill.averageScore,
    fullMark: 100,
  }));

  return (
    <div className="space-y-6">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Interviews"
          value={stats.totalInterviews}
          icon="📊"
          change={stats.lastMonthChange}
          changeLabel="vs last month"
        />
        <StatCard
          title="Completed"
          value={stats.completedInterviews}
          icon="✅"
          subtitle={`${Math.round(
            (stats.completedInterviews / stats.totalInterviews) * 100 || 0
          )}% completion rate`}
        />
        <StatCard
          title="Average Score"
          value={stats.averageScore}
          icon="🎯"
          suffix="/100"
          change={stats.improvementRate}
          changeLabel="improvement"
        />
        <StatCard
          title="This Month"
          value={stats.lastMonthInterviews}
          icon="📅"
          change={stats.lastMonthChange}
          changeLabel="vs last month"
        />
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Score Progress Chart */}
        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700 shadow-sm">
          <h3 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white">
            Score Progress
          </h3>
          {scoreHistory.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={scoreHistory}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis
                  dataKey="date"
                  tickFormatter={formatDate}
                  stroke="#9CA3AF"
                  tick={{ fill: "#9CA3AF" }}
                />
                <YAxis
                  domain={[0, 100]}
                  stroke="#9CA3AF"
                  tick={{ fill: "#9CA3AF" }}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#1F2937",
                    border: "1px solid #374151",
                    borderRadius: "8px",
                  }}
                  labelStyle={{ color: "#F9FAFB" }}
                  itemStyle={{ color: "#60A5FA" }}
                  labelFormatter={formatDate}
                />
                <Line
                  type="monotone"
                  dataKey="score"
                  stroke="#3B82F6"
                  strokeWidth={2}
                  dot={{ fill: "#3B82F6", r: 4 }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[300px] flex items-center justify-center text-gray-500">
              No score data available yet
            </div>
          )}
        </div>

        {/* Skill Radar Chart */}
        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700 shadow-sm">
          <h3 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white">
            Skill Overview
          </h3>
          {radarData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <RadarChart data={radarData}>
                <PolarGrid stroke="#374151" />
                <PolarAngleAxis
                  dataKey="skill"
                  tick={{ fill: "#9CA3AF", fontSize: 12 }}
                />
                <PolarRadiusAxis
                  angle={90}
                  domain={[0, 100]}
                  tick={{ fill: "#9CA3AF" }}
                />
                <Radar
                  name="Score"
                  dataKey="score"
                  stroke="#8B5CF6"
                  fill="#8B5CF6"
                  fillOpacity={0.6}
                />
              </RadarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[300px] flex items-center justify-center text-gray-500">
              No skill data available yet
            </div>
          )}
        </div>
      </div>

      {/* Skill Progress List */}
      <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700 shadow-sm">
        <h3 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white">
          Skill Breakdown
        </h3>
        {skillProgress.length > 0 ? (
          <div className="space-y-4">
            {skillProgress.map((skill) => (
              <SkillProgressBar key={skill.skillName} skill={skill} />
            ))}
          </div>
        ) : (
          <div className="text-center text-gray-500 py-8">
            Complete an interview to see your skill breakdown
          </div>
        )}
      </div>
    </div>
  );
}

interface StatCardProps {
  title: string;
  value: number;
  icon: string;
  suffix?: string;
  subtitle?: string;
  change?: number;
  changeLabel?: string;
}

function StatCard({
  title,
  value,
  icon,
  suffix,
  subtitle,
  change,
  changeLabel,
}: StatCardProps) {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700 shadow-sm">
      <div className="flex items-center justify-between mb-2">
        <span className="text-gray-600 dark:text-gray-400 text-sm font-medium">
          {title}
        </span>
        <span className="text-2xl">{icon}</span>
      </div>
      <div className="flex items-end justify-between">
        <div>
          <div className="text-3xl font-bold text-gray-900 dark:text-white">
            {value}
            {suffix && (
              <span className="text-lg text-gray-500 dark:text-gray-400">
                {suffix}
              </span>
            )}
          </div>
          {subtitle && (
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              {subtitle}
            </p>
          )}
        </div>
        {change !== undefined && (
          <div
            className={`flex items-center gap-1 text-sm font-medium ${
              change > 0
                ? "text-green-600 dark:text-green-400"
                : change < 0
                ? "text-red-600 dark:text-red-400"
                : "text-gray-600 dark:text-gray-400"
            }`}
          >
            {change > 0 ? (
              <TrendingUp className="w-4 h-4" />
            ) : change < 0 ? (
              <TrendingDown className="w-4 h-4" />
            ) : (
              <Minus className="w-4 h-4" />
            )}
            <span>
              {Math.abs(change)}%
              {changeLabel && (
                <span className="text-xs block">{changeLabel}</span>
              )}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

interface SkillProgressBarProps {
  skill: SkillProgress;
}

function SkillProgressBar({ skill }: SkillProgressBarProps) {
  const getTrendIcon = () => {
    switch (skill.trend) {
      case "up":
        return <TrendingUp className="w-4 h-4 text-green-600" />;
      case "down":
        return <TrendingDown className="w-4 h-4 text-red-600" />;
      default:
        return <Minus className="w-4 h-4 text-gray-600" />;
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return "bg-green-600";
    if (score >= 60) return "bg-blue-600";
    if (score >= 40) return "bg-yellow-600";
    return "bg-red-600";
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-gray-900 dark:text-white">
            {skill.skillName}
          </span>
          {getTrendIcon()}
        </div>
        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-500 dark:text-gray-400">
            {skill.interviews} interviews
          </span>
          <span className="text-sm font-semibold text-gray-900 dark:text-white">
            {skill.averageScore}/100
          </span>
        </div>
      </div>
      <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
        <div
          className={`h-2 rounded-full transition-all duration-300 ${getScoreColor(
            skill.averageScore
          )}`}
          style={{ width: `${skill.averageScore}%` }}
        />
      </div>
    </div>
  );
}
