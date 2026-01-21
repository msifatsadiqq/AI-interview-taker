"use client";

import { useState } from "react";
import { SafeZoneEntry, CandidateProfile } from "@/types";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Star, 
  Trophy,
  TrendingUp,
  Eye,
  Mail,
  Phone,
  Download,
  Filter
} from "lucide-react";
import { useRouter } from "next/navigation";

interface Props {
  candidates: SafeZoneEntry[];
  totalCount: number;
  stats?: {
    total: number;
    byCampaign: Record<string, number>;
    byStatus: Record<string, number>;
    avgScore: number;
    topPerformers: CandidateProfile[];
  };
  companyId: string;
  userId: string;
  userName: string;
}

export default function SafeZoneClient({
  candidates,
  totalCount,
  stats,
}: Props) {
  const router = useRouter();
  const [selectedCandidates, setSelectedCandidates] = useState<Set<string>>(new Set());

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-400';
    if (score >= 60) return 'text-yellow-400';
    return 'text-red-400';
  };

  const toggleSelectCandidate = (email: string) => {
    const newSelected = new Set(selectedCandidates);
    if (newSelected.has(email)) {
      newSelected.delete(email);
    } else {
      newSelected.add(email);
    }
    setSelectedCandidates(newSelected);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-green-900/20 to-gray-900">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <div className="bg-green-500/20 p-3 rounded-xl">
                <Star className="w-8 h-8 text-green-400 fill-green-400" />
              </div>
              <h1 className="text-4xl font-bold text-white">Safe Zone</h1>
            </div>
            <p className="text-gray-400">
              Your shortlisted candidates for hiring consideration
            </p>
          </div>
          <div className="flex gap-3">
            <Button
              variant="outline"
              onClick={() => router.push('/candidates')}
              className="bg-white/5 border-white/10 text-white hover:bg-white/10"
            >
              View All Candidates
            </Button>
            {selectedCandidates.size > 0 && (
              <Button
                className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700"
              >
                <Download className="w-4 h-4 mr-2" />
                Export ({selectedCandidates.size})
              </Button>
            )}
          </div>
        </div>

        {/* Stats Overview */}
        {stats && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <div className="bg-gradient-to-br from-green-500/20 to-emerald-500/20 backdrop-blur-sm border border-green-500/30 rounded-lg p-6">
              <div className="flex items-center gap-3 mb-2">
                <Star className="w-5 h-5 text-green-400" />
                <div className="text-gray-300 text-sm">Total Shortlisted</div>
              </div>
              <div className="text-3xl font-bold text-white">{stats.total}</div>
            </div>
            
            <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-lg p-6">
              <div className="flex items-center gap-3 mb-2">
                <TrendingUp className="w-5 h-5 text-blue-400" />
                <div className="text-gray-300 text-sm">Average Score</div>
              </div>
              <div className="text-3xl font-bold text-blue-400">
                {Math.round(stats.avgScore)}
              </div>
            </div>

            <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-lg p-6">
              <div className="flex items-center gap-3 mb-2">
                <Trophy className="w-5 h-5 text-yellow-400" />
                <div className="text-gray-300 text-sm">Top Score</div>
              </div>
              <div className="text-3xl font-bold text-yellow-400">
                {candidates.length > 0 ? Math.round(candidates[0].score) : 0}
              </div>
            </div>

            <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-lg p-6">
              <div className="flex items-center gap-3 mb-2">
                <Filter className="w-5 h-5 text-purple-400" />
                <div className="text-gray-300 text-sm">Campaigns</div>
              </div>
              <div className="text-3xl font-bold text-purple-400">
                {Object.keys(stats.byCampaign).length}
              </div>
            </div>
          </div>
        )}

        {/* Empty State */}
        {candidates.length === 0 ? (
          <div className="bg-white/5 border border-white/10 rounded-lg p-12 text-center">
            <Star className="w-16 h-16 text-gray-600 mx-auto mb-4" />
            <div className="text-gray-400 text-lg mb-4">No candidates in Safe Zone yet</div>
            <p className="text-gray-500 mb-6">
              Start by reviewing candidates and adding top performers to your shortlist
            </p>
            <Button
              onClick={() => router.push('/candidates')}
              className="bg-gradient-to-r from-green-600 to-emerald-600"
            >
              Browse Candidates
            </Button>
          </div>
        ) : (
          <>
            {/* Candidates List */}
            <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-lg overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-white/5 border-b border-white/10">
                    <tr>
                      <th className="px-4 py-3 text-left">
                        <input
                          type="checkbox"
                          checked={selectedCandidates.size === candidates.length}
                          onChange={() => {
                            if (selectedCandidates.size === candidates.length) {
                              setSelectedCandidates(new Set());
                            } else {
                              setSelectedCandidates(new Set(candidates.map(c => c.candidateEmail)));
                            }
                          }}
                          className="w-5 h-5 rounded border-white/20 bg-white/5 text-green-600"
                        />
                      </th>
                      <th className="px-4 py-3 text-center text-sm font-semibold text-gray-300">
                        Rank
                      </th>
                      <th className="px-4 py-3 text-left text-sm font-semibold text-gray-300">
                        Candidate
                      </th>
                      <th className="px-4 py-3 text-left text-sm font-semibold text-gray-300">
                        Campaign
                      </th>
                      <th className="px-4 py-3 text-center text-sm font-semibold text-gray-300">
                        Score
                      </th>
                      <th className="px-4 py-3 text-center text-sm font-semibold text-gray-300">
                        Interviews
                      </th>
                      <th className="px-4 py-3 text-left text-sm font-semibold text-gray-300">
                        Added Date
                      </th>
                      <th className="px-4 py-3 text-center text-sm font-semibold text-gray-300">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {candidates.map((entry) => (
                      <tr
                        key={entry.candidateEmail}
                        className="border-b border-white/5 hover:bg-white/5 transition-colors"
                      >
                        <td className="px-4 py-4">
                          <input
                            type="checkbox"
                            checked={selectedCandidates.has(entry.candidateEmail)}
                            onChange={() => toggleSelectCandidate(entry.candidateEmail)}
                            className="w-5 h-5 rounded border-white/20 bg-white/5 text-green-600"
                          />
                        </td>
                        <td className="px-4 py-4 text-center">
                          <div className="flex items-center justify-center">
                            {entry.ranking <= 3 ? (
                              <div className={`
                                w-8 h-8 rounded-full flex items-center justify-center font-bold
                                ${entry.ranking === 1 ? 'bg-yellow-500/20 text-yellow-400' : ''}
                                ${entry.ranking === 2 ? 'bg-gray-400/20 text-gray-300' : ''}
                                ${entry.ranking === 3 ? 'bg-orange-500/20 text-orange-400' : ''}
                              `}>
                                {entry.ranking}
                              </div>
                            ) : (
                              <div className="text-gray-400 font-medium">#{entry.ranking}</div>
                            )}
                          </div>
                        </td>
                        <td className="px-4 py-4">
                          <div className="flex items-start gap-3">
                            {entry.aiRecommended && (
                              <Badge className="bg-purple-500/20 text-purple-400 border-purple-500/30 text-xs">
                                AI
                              </Badge>
                            )}
                            <div>
                              <div className="font-medium text-white">
                                {entry.candidateProfile.name}
                              </div>
                              <div className="flex items-center gap-2 text-sm text-gray-400 mt-1">
                                <Mail className="w-3 h-3" />
                                <span>{entry.candidateEmail}</span>
                              </div>
                              {entry.candidateProfile.phone && (
                                <div className="flex items-center gap-2 text-sm text-gray-400 mt-1">
                                  <Phone className="w-3 h-3" />
                                  <span>{entry.candidateProfile.phone}</span>
                                </div>
                              )}
                              {entry.candidateProfile.currentRole && (
                                <div className="text-xs text-gray-500 mt-1">
                                  {entry.candidateProfile.currentRole}
                                </div>
                              )}
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-4">
                          <div className="text-sm text-white">
                            {entry.campaign.jobTitle}
                          </div>
                          <div className="text-xs text-gray-400 mt-1">
                            {entry.campaign.department} • {entry.campaign.level}
                          </div>
                        </td>
                        <td className="px-4 py-4 text-center">
                          <div className={`text-2xl font-bold ${getScoreColor(entry.score)}`}>
                            {Math.round(entry.score)}
                          </div>
                          <div className="text-xs text-gray-400 mt-1">
                            High: {Math.round(entry.candidateProfile.highestScore)}
                          </div>
                        </td>
                        <td className="px-4 py-4 text-center">
                          <div className="text-lg font-semibold text-white">
                            {entry.candidateProfile.completedInterviews}
                          </div>
                          <div className="text-xs text-gray-400">
                            of {entry.candidateProfile.totalInterviews}
                          </div>
                        </td>
                        <td className="px-4 py-4">
                          <div className="text-sm text-gray-300">
                            {new Date(entry.addedAt).toLocaleDateString('en-US', {
                              month: 'short',
                              day: 'numeric',
                              year: 'numeric',
                            })}
                          </div>
                          <div className="text-xs text-gray-500 mt-1">
                            {new Date(entry.addedAt).toLocaleTimeString('en-US', {
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </div>
                        </td>
                        <td className="px-4 py-4 text-center">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => router.push(`/candidates/${entry.candidateEmail}`)}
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
          </>
        )}
      </div>
    </div>
  );
}
