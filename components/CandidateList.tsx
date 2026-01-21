"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";

interface CandidateListProps {
  invitations: CandidateInvitation[];
  campaignId: string;
  onRefresh?: () => void;
}

export default function CandidateList({
  invitations,
  campaignId,
  onRefresh,
}: CandidateListProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [sortBy, setSortBy] = useState<"date" | "score" | "name">("date");

  // Filter and sort invitations
  const filteredInvitations = invitations
    .filter((invitation) => {
      const matchesSearch =
        invitation.candidateEmail.toLowerCase().includes(searchTerm.toLowerCase()) ||
        invitation.candidateName?.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesStatus =
        statusFilter === "all" || invitation.status === statusFilter;

      return matchesSearch && matchesStatus;
    })
    .sort((a, b) => {
      if (sortBy === "date") {
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      } else if (sortBy === "score") {
        return (b.score || 0) - (a.score || 0);
      } else {
        return (a.candidateName || a.candidateEmail).localeCompare(
          b.candidateName || b.candidateEmail
        );
      }
    });

  // Status badge
  const StatusBadge = ({ status }: { status: InvitationStatus }) => {
    const colors = {
      pending: "bg-gray-700 text-gray-300 border border-gray-600",
      sent: "bg-primary-200/20 text-primary-200 border border-primary-200/50",
      scheduled: "bg-purple-500/20 text-purple-400 border border-purple-500/50",
      completed: "bg-success-100/20 text-success-100 border border-success-100/50",
      expired: "bg-destructive-100/20 text-destructive-100 border border-destructive-100/50",
      cancelled: "bg-orange-500/20 text-orange-400 border border-orange-500/50",
    };

    return (
      <span
        className={`px-2 py-1 rounded-full text-xs font-medium ${colors[status]}`}
      >
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    );
  };

  // Copy link to clipboard
  const copyLink = (link: string, email: string) => {
    navigator.clipboard.writeText(link);
    toast.success(`Link copied for ${email}`);
  };

  // Export candidates to CSV
  const exportToCSV = () => {
    const headers = ["Email", "Name", "Phone", "Status", "Score", "Sent At", "Completed At"];
    const rows = filteredInvitations.map((inv) => [
      inv.candidateEmail,
      inv.candidateName || "",
      inv.candidatePhone || "",
      inv.status,
      inv.score?.toString() || "",
      inv.sentAt ? new Date(inv.sentAt).toLocaleDateString() : "",
      inv.interviewCompletedAt
        ? new Date(inv.interviewCompletedAt).toLocaleDateString()
        : "",
    ]);

    const csv = [headers, ...rows].map((row) => row.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `campaign_${campaignId}_candidates.csv`;
    a.click();
    toast.success("Candidates exported to CSV");
  };

  // Statistics
  const stats = {
    total: invitations.length,
    completed: invitations.filter((i) => i.status === "completed").length,
    pending: invitations.filter((i) => i.status === "pending").length,
    shortlisted: invitations.filter((i) => i.shortlisted).length,
    avgScore:
      invitations.filter((i) => i.score).length > 0
        ? invitations.reduce((sum, i) => sum + (i.score || 0), 0) /
          invitations.filter((i) => i.score).length
        : 0,
  };

  return (
    <div className="space-y-6">
      {/* Statistics Cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <div className="dark-gradient p-4 rounded-2xl border border-white/10">
          <p className="text-sm text-gray-400">Total</p>
          <p className="text-2xl font-bold text-primary-200">{stats.total}</p>
        </div>
        <div className="dark-gradient p-4 rounded-2xl border border-white/10">
          <p className="text-sm text-gray-400">Completed</p>
          <p className="text-2xl font-bold text-success-100">{stats.completed}</p>
        </div>
        <div className="dark-gradient p-4 rounded-2xl border border-white/10">
          <p className="text-sm text-gray-400">Pending</p>
          <p className="text-2xl font-bold text-yellow-400">{stats.pending}</p>
        </div>
        <div className="dark-gradient p-4 rounded-2xl border border-white/10">
          <p className="text-sm text-gray-400">Shortlisted</p>
          <p className="text-2xl font-bold text-purple-400">{stats.shortlisted}</p>
        </div>
        <div className="dark-gradient p-4 rounded-2xl border border-white/10">
          <p className="text-sm text-gray-400">Avg Score</p>
          <p className="text-2xl font-bold text-primary-200">{stats.avgScore.toFixed(1)}%</p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row gap-3 items-start md:items-center justify-between">
        <div className="flex flex-col md:flex-row gap-3 flex-1">
          <Input
            type="text"
            placeholder="Search by email or name..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full md:w-64 bg-dark-200 border-white/10 text-white"
          />

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-4 py-2 bg-dark-200 border border-white/10 text-white rounded-full focus:outline-none focus:ring-2 focus:ring-primary-200"
          >
            <option value="all">All Status</option>
            <option value="pending">Pending</option>
            <option value="sent">Sent</option>
            <option value="scheduled">Scheduled</option>
            <option value="completed">Completed</option>
            <option value="expired">Expired</option>
            <option value="cancelled">Cancelled</option>
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as "date" | "score" | "name")}
            className="px-4 py-2 bg-dark-200 border border-white/10 text-white rounded-full focus:outline-none focus:ring-2 focus:ring-primary-200"
          >
            <option value="date">Sort by Date</option>
            <option value="score">Sort by Score</option>
            <option value="name">Sort by Name</option>
          </select>
        </div>

        <div className="flex gap-2">
          <Button onClick={onRefresh} variant="outline" size="sm" className="border-white/10 text-white hover:bg-dark-200">
            <svg
              className="w-4 h-4 mr-1"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
              />
            </svg>
            Refresh
          </Button>
          <Button onClick={exportToCSV} variant="outline" size="sm" className="border-white/10 text-white hover:bg-dark-200">
            <svg
              className="w-4 h-4 mr-1"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
              />
            </svg>
            Export CSV
          </Button>
        </div>
      </div>

      {/* Candidates Table */}
      {filteredInvitations.length === 0 ? (
        <div className="text-center py-12 dark-gradient rounded-2xl border-2 border-dashed border-white/10">
          <svg
            className="mx-auto h-12 w-12 text-gray-400"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
            />
          </svg>
          <h3 className="mt-2 text-sm font-medium text-white">No candidates found</h3>
          <p className="mt-1 text-sm text-gray-400">
            {searchTerm || statusFilter !== "all"
              ? "Try adjusting your search or filters"
              : "No candidates have been invited to this campaign yet"}
          </p>
        </div>
      ) : (
        <div className="dark-gradient rounded-2xl shadow border border-white/10 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-dark-200/50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                    Candidate
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                    Score
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                    Shortlisted
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                    Sent At
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {filteredInvitations.map((invitation) => (
                  <tr key={invitation.id} className="hover:bg-dark-200/50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex flex-col">
                        <p className="text-sm font-medium text-white">
                          {invitation.candidateName || "N/A"}
                        </p>
                        <p className="text-sm text-gray-400">{invitation.candidateEmail}</p>
                        {invitation.candidatePhone && (
                          <p className="text-xs text-gray-500 mt-1">
                            {invitation.candidatePhone}
                          </p>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <StatusBadge status={invitation.status} />
                    </td>
                    <td className="px-6 py-4">
                      {invitation.score !== undefined ? (
                        <div className="flex items-center">
                          <span
                            className={`text-lg font-bold ${
                              invitation.score >= 80
                                ? "text-success-100"
                                : invitation.score >= 60
                                ? "text-primary-200"
                                : invitation.score >= 40
                                ? "text-yellow-400"
                                : "text-destructive-100"
                            }`}
                          >
                            {invitation.score}%
                          </span>
                        </div>
                      ) : (
                        <span className="text-gray-400 text-sm">-</span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      {invitation.shortlisted ? (
                        <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-success-100/20 text-success-100 border border-success-100/50">
                          <svg
                            className="w-3 h-3 mr-1"
                            fill="currentColor"
                            viewBox="0 0 20 20"
                          >
                            <path
                              fillRule="evenodd"
                              d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                              clipRule="evenodd"
                            />
                          </svg>
                          Yes
                        </span>
                      ) : (
                        <span className="text-gray-400 text-sm">No</span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-400">
                      {invitation.sentAt
                        ? new Date(invitation.sentAt).toLocaleDateString()
                        : "Not sent"}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex gap-2">
                        <button
                          onClick={() =>
                            copyLink(invitation.interviewLink, invitation.candidateEmail)
                          }
                          className="text-xs text-primary-200 hover:text-primary-100 underline"
                        >
                          Copy Link
                        </button>
                        {invitation.feedbackId && (
                          <a
                            href={`/interview/${invitation.interviewId}/feedback`}
                            className="text-xs text-purple-400 hover:text-purple-300 underline"
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            View Feedback
                          </a>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination Info */}
          <div className="bg-dark-200/50 px-6 py-3 border-t border-white/10">
            <p className="text-sm text-gray-400">
              Showing <span className="font-medium text-white">{filteredInvitations.length}</span> of{" "}
              <span className="font-medium text-white">{invitations.length}</span> candidates
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
