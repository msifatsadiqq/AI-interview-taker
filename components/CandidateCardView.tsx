"use client";

import { CandidateProfile } from "@/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Eye, Star, Mail, Calendar, TrendingUp } from "lucide-react";
import { useRouter } from "next/navigation";

interface Props {
  candidates: CandidateProfile[];
  selectedCandidates: Set<string>;
  onToggleSelect: (email: string) => void;
}

export default function CandidateCardView({
  candidates,
  selectedCandidates,
  onToggleSelect,
}: Props) {
  const router = useRouter();

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "bg-green-500/20 text-green-400 border-green-500/30";
      case "in-progress":
        return "bg-blue-500/20 text-blue-400 border-blue-500/30";
      case "new":
        return "bg-purple-500/20 text-purple-400 border-purple-500/30";
      case "rejected":
        return "bg-red-500/20 text-red-400 border-red-500/30";
      default:
        return "bg-gray-500/20 text-gray-400 border-gray-500/30";
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-green-400";
    if (score >= 60) return "text-yellow-400";
    return "text-red-400";
  };

  if (candidates.length === 0) {
    return (
      <div className="text-center py-12 text-gray-400">
        <p className="text-lg">No candidates found</p>
        <p className="text-sm mt-2">Try adjusting your filters</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {candidates.map((candidate) => (
        <div
          key={candidate.email}
          className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-lg p-4 hover:bg-white/10 transition-colors"
        >
          {/* Header with checkbox and status */}
          <div className="flex items-start justify-between mb-3">
            <div className="flex items-start gap-3 flex-1">
              <input
                type="checkbox"
                checked={selectedCandidates.has(candidate.email)}
                onChange={() => onToggleSelect(candidate.email)}
                className="w-5 h-5 rounded border-white/20 bg-white/5 text-purple-600 mt-0.5"
              />
              <div className="flex-1 min-w-0">
                <h3 className="text-white font-semibold text-lg truncate">
                  {candidate.name}
                </h3>
                <div className="flex items-center gap-1.5 text-sm text-gray-400 mt-0.5">
                  <Mail className="h-3.5 w-3.5" />
                  <span className="truncate">{candidate.email}</span>
                </div>
              </div>
            </div>
            <Badge
              className={`${getStatusColor(candidate.status)} border text-xs flex-shrink-0`}
            >
              {candidate.status}
            </Badge>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-2 gap-3 mb-3">
            {/* Score */}
            <div className="bg-white/5 rounded-lg p-3 border border-white/5">
              <div className="flex items-center gap-2 mb-1">
                <TrendingUp className="h-4 w-4 text-gray-400" />
                <span className="text-xs text-gray-400">Score</span>
              </div>
              {candidate.score !== undefined ? (
                <div className="flex items-baseline gap-1">
                  <span className={`text-2xl font-bold ${getScoreColor(candidate.score)}`}>
                    {candidate.score}
                  </span>
                  <span className="text-sm text-gray-500">/100</span>
                </div>
              ) : (
                <span className="text-sm text-gray-500">Not graded</span>
              )}
            </div>

            {/* Interviews Count */}
            <div className="bg-white/5 rounded-lg p-3 border border-white/5">
              <div className="flex items-center gap-2 mb-1">
                <Calendar className="h-4 w-4 text-gray-400" />
                <span className="text-xs text-gray-400">Interviews</span>
              </div>
              <div className="text-2xl font-bold text-white">
                {candidate.interviewCount || 0}
              </div>
            </div>
          </div>

          {/* Tags */}
          {candidate.tags && candidate.tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mb-3">
              {candidate.tags.slice(0, 3).map((tag, index) => (
                <Badge
                  key={index}
                  variant="outline"
                  className="bg-white/5 border-white/10 text-white/70 text-xs"
                >
                  {tag}
                </Badge>
              ))}
              {candidate.tags.length > 3 && (
                <Badge
                  variant="outline"
                  className="bg-white/5 border-white/10 text-white/70 text-xs"
                >
                  +{candidate.tags.length - 3}
                </Badge>
              )}
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => router.push(`/candidates/${candidate.email}`)}
              className="flex-1 border-white/10 bg-white/5 hover:bg-white/10 text-white"
            >
              <Eye className="h-4 w-4 mr-1.5" />
              View Details
            </Button>
            {candidate.score !== undefined && candidate.score >= 70 && (
              <Button
                size="sm"
                variant="outline"
                className="border-yellow-500/30 bg-yellow-500/10 hover:bg-yellow-500/20 text-yellow-400"
              >
                <Star className="h-4 w-4" />
              </Button>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
