"use client";

import { CandidateProfile } from "@/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Star, Eye, CheckCircle2, Flag } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import CandidateCardView from "./CandidateCardView";

interface Props {
  candidates: CandidateProfile[];
  selectedCandidates: Set<string>;
  onToggleSelect: (email: string) => void;
  onToggleSelectAll: () => void;
  companyId: string;
  userId: string;
  userName: string;
}

export default function CandidateTable({
  candidates,
  selectedCandidates,
  onToggleSelect,
  onToggleSelectAll,
}: Props) {
  const router = useRouter();
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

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

  // Render mobile card view on small screens
  if (isMobile) {
    return (
      <CandidateCardView
        candidates={candidates}
        selectedCandidates={selectedCandidates}
        onToggleSelect={onToggleSelect}
      />
    );
  }

  return (
    <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-lg overflow-hidden mb-6">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-white/5 border-b border-white/10">
            <tr>
              <th className="px-4 py-3 text-left">
                <input
                  type="checkbox"
                  checked={selectedCandidates.size === candidates.length && candidates.length > 0}
                  onChange={onToggleSelectAll}
                  className="w-5 h-5 rounded border-white/20 bg-white/5 text-purple-600"
                />
              </th>
              <th className="px-4 py-3 text-left text-sm font-semibold text-gray-300">
                Candidate
              </th>
              <th className="px-4 py-3 text-left text-sm font-semibold text-gray-300">
                Status
              </th>
              <th className="px-4 py-3 text-center text-sm font-semibold text-gray-300">
                Score
              </th>
              <th className="px-4 py-3 text-center text-sm font-semibold text-gray-300">
                Interviews
              </th>
              <th className="px-4 py-3 text-left text-sm font-semibold text-gray-300">
                Tags
              </th>
              <th className="px-4 py-3 text-center text-sm font-semibold text-gray-300">
                Actions
              </th>
            </tr>
          </thead>
          <tbody>
            {candidates.map((candidate) => (
              <tr
                key={candidate.email}
                className="border-b border-white/5 hover:bg-white/5 transition-colors cursor-pointer"
                onClick={() => router.push(`/candidates/${candidate.email}`)}
              >
                <td className="px-4 py-4">
                  <input
                    type="checkbox"
                    checked={selectedCandidates.has(candidate.email)}
                    onChange={() => onToggleSelect(candidate.email)}
                    onClick={(e) => e.stopPropagation()}
                    className="w-5 h-5 rounded border-white/20 bg-white/5 text-purple-600"
                  />
                </td>
                <td className="px-4 py-4">
                  <div className="flex items-center gap-3">
                    {candidate.safeZone && (
                      <Star className="w-4 h-4 text-green-400 fill-green-400 flex-shrink-0" />
                    )}
                    <div>
                      <div className="font-medium text-white">{candidate.name}</div>
                      <div className="text-sm text-gray-400">{candidate.email}</div>
                      {candidate.currentRole && (
                        <div className="text-xs text-gray-500">{candidate.currentRole}</div>
                      )}
                    </div>
                  </div>
                </td>
                <td className="px-4 py-4">
                  <Badge className={getStatusColor(candidate.status)}>
                    {candidate.status === 'completed' && (
                      <CheckCircle2 className="w-3 h-3 mr-1" />
                    )}
                    {candidate.status}
                  </Badge>
                  {candidate.flags.length > 0 && (
                    <div className="mt-1">
                      <Badge
                        variant="outline"
                        className="bg-red-500/10 text-red-400 border-red-500/30"
                      >
                        <Flag className="w-3 h-3 mr-1" />
                        {candidate.flags.length} flag{candidate.flags.length > 1 ? 's' : ''}
                      </Badge>
                    </div>
                  )}
                </td>
                <td className="px-4 py-4 text-center">
                  <div className={`text-2xl font-bold ${getScoreColor(candidate.averageScore)}`}>
                    {Math.round(candidate.averageScore)}
                  </div>
                  <div className="text-xs text-gray-400">
                    High: {Math.round(candidate.highestScore)}
                  </div>
                </td>
                <td className="px-4 py-4 text-center">
                  <div className="text-lg font-semibold text-white">
                    {candidate.completedInterviews} / {candidate.totalInterviews}
                  </div>
                </td>
                <td className="px-4 py-4">
                  <div className="flex flex-wrap gap-1">
                    {candidate.tags.slice(0, 2).map((tag) => (
                      <Badge
                        key={tag}
                        variant="outline"
                        className="bg-purple-500/10 text-purple-300 border-purple-500/30"
                      >
                        {tag}
                      </Badge>
                    ))}
                    {candidate.tags.length > 2 && (
                      <Badge
                        variant="outline"
                        className="bg-white/5 text-gray-400 border-white/10"
                      >
                        +{candidate.tags.length - 2}
                      </Badge>
                    )}
                  </div>
                </td>
                <td className="px-4 py-4 text-center">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={(e) => {
                      e.stopPropagation();
                      router.push(`/candidates/${candidate.email}`);
                    }}
                    className="bg-white/5 border-white/10 text-white hover:bg-white/10"
                  >
                    <Eye className="w-4 h-4 mr-1" />
                    View
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
