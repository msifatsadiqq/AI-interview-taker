"use client";

import { useState } from "react";
import { Calendar, Clock, Award, ChevronRight, Filter } from "lucide-react";
import Link from "next/link";
import DisplayTechIcons from "./DisplayTechIcons";

interface InterviewHistoryProps {
  initialInterviews: InterviewHistoryItem[];
  initialTotal: number;
}

export function InterviewHistory({
  initialInterviews,
  initialTotal,
}: InterviewHistoryProps) {
  const [interviews] = useState<InterviewHistoryItem[]>(initialInterviews);
  const [filter, setFilter] = useState<"all" | "completed" | "pending">("all");
  const [sortBy, setSortBy] = useState<"date" | "score">("date");

  const filteredInterviews = interviews.filter((interview) => {
    if (filter === "all") return true;
    return interview.status === filter;
  });

  const sortedInterviews = [...filteredInterviews].sort((a, b) => {
    if (sortBy === "date") {
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    } else {
      const scoreA = a.feedback?.totalScore || 0;
      const scoreB = b.feedback?.totalScore || 0;
      return scoreB - scoreA;
    }
  });

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-green-600 bg-green-100 dark:bg-green-900/30";
    if (score >= 60) return "text-blue-600 bg-blue-100 dark:bg-blue-900/30";
    if (score >= 40)
      return "text-yellow-600 bg-yellow-100 dark:bg-yellow-900/30";
    return "text-red-600 bg-red-100 dark:bg-red-900/30";
  };

  return (
    <div className="space-y-4">
      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-gray-500" />
          <div className="flex gap-2">
            <button
              onClick={() => setFilter("all")}
              className={`px-3 py-1 rounded-lg text-sm font-medium transition-colors ${
                filter === "all"
                  ? "bg-blue-600 text-white"
                  : "bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600"
              }`}
            >
              All ({initialTotal})
            </button>
            <button
              onClick={() => setFilter("completed")}
              className={`px-3 py-1 rounded-lg text-sm font-medium transition-colors ${
                filter === "completed"
                  ? "bg-blue-600 text-white"
                  : "bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600"
              }`}
            >
              Completed (
              {interviews.filter((i) => i.status === "completed").length})
            </button>
            <button
              onClick={() => setFilter("pending")}
              className={`px-3 py-1 rounded-lg text-sm font-medium transition-colors ${
                filter === "pending"
                  ? "bg-blue-600 text-white"
                  : "bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600"
              }`}
            >
              Pending ({interviews.filter((i) => i.status === "pending").length}
              )
            </button>
          </div>
        </div>

        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as "date" | "score")}
          className="px-3 py-2 rounded-lg bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 text-sm font-medium text-gray-700 dark:text-gray-300"
        >
          <option value="date">Sort by Date</option>
          <option value="score">Sort by Score</option>
        </select>
      </div>

      {/* Interview List */}
      {sortedInterviews.length > 0 ? (
        <div className="space-y-3">
          {sortedInterviews.map((interview) => (
            <InterviewHistoryCard
              key={interview.id}
              interview={interview}
              formatDate={formatDate}
              getScoreColor={getScoreColor}
            />
          ))}
        </div>
      ) : (
        <div className="bg-white dark:bg-gray-800 rounded-xl p-12 border border-gray-200 dark:border-gray-700 text-center">
          <p className="text-gray-500 dark:text-gray-400">
            No interviews found for this filter
          </p>
        </div>
      )}
    </div>
  );
}

interface InterviewHistoryCardProps {
  interview: InterviewHistoryItem;
  formatDate: (date: string) => string;
  getScoreColor: (score: number) => string;
}

function InterviewHistoryCard({
  interview,
  formatDate,
  getScoreColor,
}: InterviewHistoryCardProps) {
  const score = interview.feedback?.totalScore || 0;

  return (
    <Link
      href={
        interview.status === "completed"
          ? `/interview/${interview.id}/feedback`
          : `/interview/${interview.id}`
      }
      className="block bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700 hover:border-blue-500 dark:hover:border-blue-500 transition-all shadow-sm hover:shadow-md group"
    >
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        {/* Left Section */}
        <div className="flex-1 space-y-3">
          <div className="flex items-start justify-between">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                {interview.role}
              </h3>
              <div className="flex items-center gap-2 mt-1">
                <span className="text-sm text-gray-600 dark:text-gray-400 capitalize">
                  {interview.level} Level
                </span>
                <span className="text-gray-400">•</span>
                <span className="text-sm text-gray-600 dark:text-gray-400 capitalize">
                  {interview.type}
                </span>
              </div>
            </div>
            <StatusBadge status={interview.status} />
          </div>

          {/* Tech Stack */}
          <div className="flex items-center gap-2">
            <DisplayTechIcons techStack={interview.techstack.slice(0, 5)} />
            {interview.techstack.length > 5 && (
              <span className="text-sm text-gray-500">
                +{interview.techstack.length - 5} more
              </span>
            )}
          </div>

          {/* Metadata */}
          <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600 dark:text-gray-400">
            <div className="flex items-center gap-1">
              <Calendar className="w-4 h-4" />
              <span>{formatDate(interview.createdAt)}</span>
            </div>
            {interview.questions && (
              <div className="flex items-center gap-1">
                <Clock className="w-4 h-4" />
                <span>{interview.questions.length} questions</span>
              </div>
            )}
          </div>
        </div>

        {/* Right Section - Score */}
        <div className="flex items-center gap-4">
          {interview.status === "completed" && interview.feedback && (
            <div className="flex items-center gap-3">
              <div className="text-right">
                <div className="text-sm text-gray-600 dark:text-gray-400 mb-1">
                  Score
                </div>
                <div
                  className={`text-2xl font-bold px-4 py-2 rounded-lg ${getScoreColor(
                    score
                  )}`}
                >
                  {score}/100
                </div>
              </div>
              <Award className="w-8 h-8 text-yellow-500" />
            </div>
          )}
          <ChevronRight className="w-5 h-5 text-gray-400 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors" />
        </div>
      </div>

      {/* Strengths Preview (for completed interviews) */}
      {interview.status === "completed" &&
        interview.feedback &&
        interview.feedback.strengths.length > 0 && (
          <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
            <div className="text-sm text-gray-600 dark:text-gray-400 mb-2">
              Top Strength:
            </div>
            <p className="text-sm text-gray-900 dark:text-white">
              {interview.feedback.strengths[0]}
            </p>
          </div>
        )}
    </Link>
  );
}

function StatusBadge({
  status,
}: {
  status: "completed" | "pending" | "in-progress";
}) {
  const styles = {
    completed: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
    pending: "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400",
    "in-progress": "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
  };

  return (
    <span
      className={`px-3 py-1 rounded-full text-xs font-medium ${styles[status]}`}
    >
      {status === "in-progress" ? "In Progress" : status.charAt(0).toUpperCase() + status.slice(1)}
    </span>
  );
}
