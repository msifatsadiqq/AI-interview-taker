"use client";

import { CandidateProfile } from "@/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  Mail, 
  Phone, 
  MapPin, 
  Briefcase, 
  Star, 
  CheckCircle2,
  AlertTriangle,
  Eye,
  Flag
} from "lucide-react";
import { useRouter } from "next/navigation";

interface Props {
  candidate: CandidateProfile;
  isSelected: boolean;
  onToggleSelect: () => void;
  companyId: string;
  userId: string;
  userName: string;
}

export default function CandidateCard({
  candidate,
  isSelected,
  onToggleSelect,
}: Props) {
  const router = useRouter();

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
    <div
      className={`relative bg-white/5 backdrop-blur-sm border ${
        isSelected ? 'border-purple-500 ring-2 ring-purple-500/50' : 'border-white/10'
      } rounded-lg p-5 hover:bg-white/10 transition-all cursor-pointer group`}
      onClick={() => router.push(`/candidates/${candidate.email}`)}
    >
      {/* Selection Checkbox */}
      <div
        className="absolute top-3 left-3 z-10"
        onClick={(e) => {
          e.stopPropagation();
          onToggleSelect();
        }}
      >
        <input
          type="checkbox"
          checked={isSelected}
          onChange={() => {}}
          className="w-5 h-5 rounded border-white/20 bg-white/5 text-purple-600 focus:ring-purple-500"
        />
      </div>

      {/* Safe Zone Badge */}
      {candidate.safeZone && (
        <div className="absolute top-3 right-3">
          <Badge className="bg-green-500/20 text-green-400 border-green-500/30">
            <Star className="w-3 h-3 mr-1 fill-green-400" />
            Safe Zone
          </Badge>
        </div>
      )}

      {/* Header */}
      <div className="mt-8 mb-4">
        <h3 className="text-xl font-semibold text-white mb-1">{candidate.name}</h3>
        <div className="flex items-center gap-2 text-sm text-gray-400 mb-2">
          <Mail className="w-4 h-4" />
          <span className="truncate">{candidate.email}</span>
        </div>
        {candidate.phone && (
          <div className="flex items-center gap-2 text-sm text-gray-400">
            <Phone className="w-4 h-4" />
            <span>{candidate.phone}</span>
          </div>
        )}
      </div>

      {/* Current Role */}
      {candidate.currentRole && (
        <div className="flex items-center gap-2 text-sm text-gray-300 mb-3">
          <Briefcase className="w-4 h-4" />
          <span>{candidate.currentRole}</span>
        </div>
      )}

      {/* Location */}
      {candidate.location && (
        <div className="flex items-center gap-2 text-sm text-gray-400 mb-3">
          <MapPin className="w-4 h-4" />
          <span>{candidate.location}</span>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-3 gap-2 mb-4 py-3 border-y border-white/10">
        <div className="text-center">
          <div className={`text-2xl font-bold ${getScoreColor(candidate.averageScore)}`}>
            {Math.round(candidate.averageScore)}
          </div>
          <div className="text-xs text-gray-400">Avg Score</div>
        </div>
        <div className="text-center border-x border-white/10">
          <div className="text-2xl font-bold text-white">{candidate.completedInterviews}</div>
          <div className="text-xs text-gray-400">Completed</div>
        </div>
        <div className="text-center">
          <div className="text-2xl font-bold text-white">{candidate.totalInterviews}</div>
          <div className="text-xs text-gray-400">Total</div>
        </div>
      </div>

      {/* Status & Flags */}
      <div className="flex flex-wrap gap-2 mb-4">
        <Badge className={getStatusColor(candidate.status)}>
          {candidate.status === 'completed' && <CheckCircle2 className="w-3 h-3 mr-1" />}
          {candidate.status}
        </Badge>
        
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

      {/* Tags */}
      {candidate.tags.length > 0 && (
        <div className="flex flex-wrap gap-1 mb-4">
          {candidate.tags.slice(0, 3).map((tag) => (
            <Badge
              key={tag}
              variant="outline"
              className="bg-purple-500/10 text-purple-300 border-purple-500/30 text-xs"
            >
              {tag}
            </Badge>
          ))}
          {candidate.tags.length > 3 && (
            <Badge
              variant="outline"
              className="bg-white/5 text-gray-400 border-white/10 text-xs"
            >
              +{candidate.tags.length - 3} more
            </Badge>
          )}
        </div>
      )}

      {/* AI Recommendation */}
      {candidate.aiRecommendation && (
        <div
          className={`flex items-center gap-2 p-2 rounded-lg mb-3 ${
            candidate.aiRecommendation === 'hire'
              ? 'bg-green-500/10 border border-green-500/30'
              : candidate.aiRecommendation === 'reject'
              ? 'bg-red-500/10 border border-red-500/30'
              : 'bg-yellow-500/10 border border-yellow-500/30'
          }`}
        >
          {candidate.aiRecommendation === 'hire' ? (
            <CheckCircle2 className="w-4 h-4 text-green-400" />
          ) : candidate.aiRecommendation === 'reject' ? (
            <AlertTriangle className="w-4 h-4 text-red-400" />
          ) : (
            <AlertTriangle className="w-4 h-4 text-yellow-400" />
          )}
          <span
            className={`text-sm font-medium ${
              candidate.aiRecommendation === 'hire'
                ? 'text-green-400'
                : candidate.aiRecommendation === 'reject'
                ? 'text-red-400'
                : 'text-yellow-400'
            }`}
          >
            AI: {candidate.aiRecommendation.toUpperCase()}
          </span>
        </div>
      )}

      {/* Action Button */}
      <Button
        size="sm"
        variant="outline"
        className="w-full bg-white/5 border-white/10 text-white hover:bg-white/10"
        onClick={(e) => {
          e.stopPropagation();
          router.push(`/candidates/${candidate.email}`);
        }}
      >
        <Eye className="w-4 h-4 mr-2" />
        View Details
      </Button>

      {/* Last Interview Date */}
      {candidate.lastInterviewAt && (
        <div className="mt-3 text-xs text-gray-500 text-center">
          Last interview: {new Date(candidate.lastInterviewAt).toLocaleDateString()}
        </div>
      )}
    </div>
  );
}
