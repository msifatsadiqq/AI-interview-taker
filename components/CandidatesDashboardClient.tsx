"use client";

import { useState, useEffect, useRef } from "react";
import { CandidateProfile, JobCampaign } from "@/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { 
  Search, 
  Filter, 
  Grid3x3, 
  List, 
  Download, 
  UserPlus,
  RefreshCw,
  Briefcase,
  ChevronDown
} from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import CandidateCard from "@/components/CandidateCard";
import CandidateTable from "@/components/CandidateTable";
import CandidatesFilter from "@/components/CandidatesFilter";

interface Props {
  initialCandidates: CandidateProfile[];
  totalCount: number;
  companyId: string;
  userId: string;
  userName: string;
  currentPage: number;
  perPage: number;
  campaigns: JobCampaign[];
  selectedCampaignId?: string;
}

export default function CandidatesDashboardClient({
  initialCandidates,
  totalCount,
  companyId,
  userId,
  userName,
  currentPage,
  perPage,
  campaigns,
  selectedCampaignId,
}: Props) {
  const router = useRouter();
  const searchParams = useSearchParams();
  
  const [viewMode, setViewMode] = useState<'cards' | 'table'>(
    (searchParams.get('view') as 'cards' | 'table') || 'cards'
  );
  const [showFilters, setShowFilters] = useState(false);
  const [searchQuery, setSearchQuery] = useState(searchParams.get('q') || '');
  const [selectedCandidates, setSelectedCandidates] = useState<Set<string>>(new Set());
  const [showCampaignDropdown, setShowCampaignDropdown] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const totalPages = Math.ceil(totalCount / perPage);
  
  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowCampaignDropdown(false);
      }
    }
    
    if (showCampaignDropdown) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [showCampaignDropdown]);
  
  // Find selected campaign details
  const selectedCampaign = campaigns.find(c => c.id === selectedCampaignId);

  const handleCampaignChange = (campaignId: string | null) => {
    const params = new URLSearchParams(searchParams.toString());
    if (campaignId) {
      params.set('campaign', campaignId);
    } else {
      params.delete('campaign');
    }
    params.set('page', '1');
    router.push(`/candidates?${params.toString()}`);
    setShowCampaignDropdown(false);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams(searchParams.toString());
    if (searchQuery.trim()) {
      params.set('q', searchQuery.trim());
    } else {
      params.delete('q');
    }
    params.set('page', '1');
    router.push(`/candidates?${params.toString()}`);
  };

  const handlePageChange = (page: number) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set('page', page.toString());
    router.push(`/candidates?${params.toString()}`);
  };

  const toggleSelectAll = () => {
    if (selectedCandidates.size === initialCandidates.length) {
      setSelectedCandidates(new Set());
    } else {
      setSelectedCandidates(new Set(initialCandidates.map(c => c.email)));
    }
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
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-blue-50/30">
      <div className="w-full py-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-8 gap-4">
          <div>
            <h1 className="text-4xl font-bold text-gray-900 mb-2">Candidates</h1>
            <p className="text-gray-600">
              Manage and track all your candidates across campaigns
            </p>
          </div>
          <div className="flex gap-3">
            <Button
              variant="outline"
              onClick={() => router.refresh()}
              className="bg-white border-gray-300 text-gray-700 hover:bg-gray-50"
            >
              <RefreshCw className="w-4 h-4 mr-2" />
              Refresh
            </Button>
            <Button
              onClick={() => router.push('/campaigns')}
              className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white shadow-lg"
            >
              <UserPlus className="w-4 h-4 mr-2" />
              Invite Candidates
            </Button>
          </div>
        </div>

        {/* Campaign Selector */}
        <div className="mb-6 relative z-50">
          <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="bg-blue-100 p-3 rounded-xl">
                  <Briefcase className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <div className="text-sm text-gray-600 mb-1">Campaign Filter</div>
                  <div className="text-gray-900 font-semibold text-lg">
                    {selectedCampaign ? selectedCampaign.jobTitle : 'All Campaigns'}
                  </div>
                </div>
              </div>
              <div className="relative" ref={dropdownRef}>
                <button
                  onClick={() => setShowCampaignDropdown(!showCampaignDropdown)}
                  className="flex items-center gap-2 px-5 py-2.5 bg-gray-100 hover:bg-gray-200 border border-gray-300 rounded-xl text-gray-700 transition-colors font-medium"
                >
                  <span className="text-sm">
                    {selectedCampaign ? 'Change Campaign' : 'Select Campaign'}
                  </span>
                  <ChevronDown className="w-4 h-4" />
                </button>
                
                {showCampaignDropdown && (
                  <div className="absolute right-0 top-full mt-2 w-80 bg-white border border-gray-200 rounded-2xl shadow-2xl z-[100] max-h-96 overflow-y-auto">
                    <div className="p-2">
                      <button
                        onClick={() => handleCampaignChange(null)}
                        className={`w-full text-left px-4 py-3 rounded-xl transition-colors ${
                          !selectedCampaignId
                            ? 'bg-blue-600 text-white'
                            : 'hover:bg-gray-50 text-gray-700'
                        }`}
                      >
                        <div className="font-medium">All Campaigns</div>
                        <div className={`text-xs mt-1 ${!selectedCampaignId ? 'text-blue-100' : 'text-gray-500'}`}>
                          View candidates from all campaigns
                        </div>
                      </button>
                      
                      {campaigns.length > 0 ? (
                        campaigns.map((campaign) => (
                          <button
                            key={campaign.id}
                            onClick={() => handleCampaignChange(campaign.id)}
                            className={`w-full text-left px-4 py-3 rounded-xl transition-colors mt-1 ${
                              selectedCampaignId === campaign.id
                                ? 'bg-blue-600 text-white'
                                : 'hover:bg-gray-50 text-gray-700'
                            }`}
                          >
                            <div className="font-medium">{campaign.jobTitle}</div>
                            <div className={`text-xs mt-1 ${selectedCampaignId === campaign.id ? 'text-blue-100' : 'text-gray-500'}`}>
                              {campaign.description || 'No description'}
                            </div>
                            <div className="flex items-center gap-2 mt-2 text-xs">
                              <span className={`px-2 py-1 rounded ${
                                campaign.status === 'active' ? 'bg-green-100 text-green-700' :
                                campaign.status === 'draft' ? 'bg-yellow-100 text-yellow-700' :
                                'bg-gray-100 text-gray-700'
                              }`}>
                                {campaign.status}
                              </span>
                              {campaign.requiredSkills && campaign.requiredSkills.length > 0 && (
                                <span className={selectedCampaignId === campaign.id ? 'text-blue-200' : 'text-gray-500'}>
                                  {campaign.requiredSkills.slice(0, 2).join(', ')}
                                  {campaign.requiredSkills.length > 2 && ` +${campaign.requiredSkills.length - 2}`}
                                </span>
                              )}
                            </div>
                          </button>
                        ))
                      ) : (
                        <div className="px-4 py-8 text-center text-gray-500">
                          <Briefcase className="w-12 h-12 mx-auto mb-3 opacity-20" />
                          <p className="text-sm">No campaigns found</p>
                          <button
                            onClick={() => router.push('/campaigns/create')}
                            className="mt-3 text-xs text-blue-600 hover:text-blue-700 font-medium"
                          >
                            Create your first campaign →
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
            
            {selectedCampaign && (
              <div className="mt-6 pt-6 border-t border-gray-200">
                <div className="grid grid-cols-3 gap-4 text-sm">
                  <div>
                    <div className="text-gray-600 mb-1">Department</div>
                    <div className="text-gray-900 font-medium">{selectedCampaign.department || 'Not specified'}</div>
                  </div>
                  <div>
                    <div className="text-gray-600 mb-1">Level</div>
                    <div className="text-gray-900 font-medium">{selectedCampaign.level || 'Any'}</div>
                  </div>
                  <div>
                    <div className="text-gray-600 mb-1">Status</div>
                    <div className={`inline-block px-3 py-1 rounded-full text-xs font-medium ${
                      selectedCampaign.status === 'active' ? 'bg-green-100 text-green-700' :
                      selectedCampaign.status === 'draft' ? 'bg-yellow-100 text-yellow-700' :
                      'bg-gray-100 text-gray-700'
                    }`}>
                      {selectedCampaign.status}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Stats Bar */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-white border border-gray-200 rounded-2xl p-6 hover:shadow-lg transition-shadow">
            <div className="text-gray-600 text-sm mb-2">Total Candidates</div>
            <div className="text-3xl font-bold text-gray-900">{totalCount}</div>
          </div>
          <div className="bg-white border border-gray-200 rounded-2xl p-6 hover:shadow-lg transition-shadow">
            <div className="text-gray-600 text-sm mb-2">Shortlisted</div>
            <div className="text-3xl font-bold text-green-600">
              {initialCandidates.filter(c => c.safeZone).length}
            </div>
          </div>
          <div className="bg-white border border-gray-200 rounded-2xl p-6 hover:shadow-lg transition-shadow">
            <div className="text-gray-600 text-sm mb-2">Completed</div>
            <div className="text-3xl font-bold text-blue-600">
              {initialCandidates.filter(c => c.status === 'completed').length}
            </div>
          </div>
          <div className="bg-white border border-gray-200 rounded-2xl p-6 hover:shadow-lg transition-shadow">
            <div className="text-gray-600 text-sm mb-2">Average Score</div>
            <div className="text-3xl font-bold text-purple-600">
              {totalCount > 0
                ? Math.round(
                    initialCandidates.reduce((sum, c) => sum + c.averageScore, 0) /
                      initialCandidates.length
                  )
                : 0}
            </div>
          </div>
        </div>

        {/* Quick Filter Tabs */}
        <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
          <button
            onClick={() => {
              const params = new URLSearchParams(searchParams.toString());
              params.delete('safeZone');
              params.delete('status');
              router.push(`/candidates?${params.toString()}`);
            }}
            className={`px-6 py-3 rounded-xl font-medium transition-all whitespace-nowrap ${
              !searchParams.get('safeZone') && !searchParams.get('status')
                ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg'
                : 'bg-white text-gray-700 hover:bg-gray-50 border border-gray-300'
            }`}
          >
            All Candidates ({totalCount})
          </button>
          <button
            onClick={() => {
              const params = new URLSearchParams(searchParams.toString());
              params.set('safeZone', 'true');
              params.delete('status');
              router.push(`/candidates?${params.toString()}`);
            }}
            className={`px-6 py-3 rounded-xl font-medium transition-all whitespace-nowrap ${
              searchParams.get('safeZone') === 'true'
                ? 'bg-gradient-to-r from-green-600 to-emerald-600 text-white shadow-lg'
                : 'bg-white text-gray-700 hover:bg-gray-50 border border-gray-300'
            }`}
          >
            <span className="inline-flex items-center gap-2">
              ⭐ Shortlisted
              <span className={`px-2 py-0.5 rounded-full text-xs ${
                searchParams.get('safeZone') === 'true' ? 'bg-white/20' : 'bg-gray-200'
              }`}>
                {initialCandidates.filter((c: any) => c.safeZone).length}
              </span>
            </span>
          </button>
          <button
            onClick={() => {
              const params = new URLSearchParams(searchParams.toString());
              params.delete('safeZone');
              params.set('status', 'rejected');
              router.push(`/candidates?${params.toString()}`);
            }}
            className={`px-6 py-3 rounded-xl font-medium transition-all whitespace-nowrap ${
              searchParams.get('status') === 'rejected'
                ? 'bg-gradient-to-r from-red-600 to-rose-600 text-white shadow-lg'
                : 'bg-white text-gray-700 hover:bg-gray-50 border border-gray-300'
            }`}
          >
            Rejected
          </button>
        </div>

        {/* Search & Filters */}
        <div className="bg-white border border-gray-200 rounded-2xl p-6 mb-6 shadow-sm">
          <div className="flex flex-col lg:flex-row gap-4">
            {/* Search */}
            <form onSubmit={handleSearch} className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <Input
                  type="text"
                  placeholder="Search by name, email, phone, or role..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 bg-white border-gray-300 text-gray-900 placeholder:text-gray-500 focus:border-blue-500 focus:ring-blue-500"
                />
              </div>
            </form>

            {/* Actions */}
            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={() => setShowFilters(!showFilters)}
                className="bg-white border-gray-300 text-gray-700 hover:bg-gray-50"
              >
                <Filter className="w-4 h-4 mr-2" />
                Filters
              </Button>
              
              {/* View Toggle */}
              <div className="flex border border-gray-300 rounded-lg overflow-hidden bg-white">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setViewMode('cards')}
                  className={viewMode === 'cards' ? 'bg-gray-100 text-gray-900' : 'text-gray-600 hover:bg-gray-50'}
                >
                  <Grid3x3 className="w-4 h-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setViewMode('table')}
                  className={viewMode === 'table' ? 'bg-gray-100 text-gray-900' : 'text-gray-600 hover:bg-gray-50'}
                >
                  <List className="w-4 h-4" />
                </Button>
              </div>

              {selectedCandidates.size > 0 && (
                <Button
                  variant="outline"
                  className="bg-white border-gray-300 text-gray-700 hover:bg-gray-50"
                >
                  <Download className="w-4 h-4 mr-2" />
                  Export ({selectedCandidates.size})
                </Button>
              )}
            </div>
          </div>

          {/* Filters Panel */}
          {showFilters && (
            <div className="mt-6 pt-6 border-t border-gray-200">
              <CandidatesFilter />
            </div>
          )}
        </div>

        {/* Selection Bar */}
        {selectedCandidates.size > 0 && (
          <div className="bg-blue-50 border border-blue-200 rounded-2xl p-4 mb-6">
            <div className="flex items-center justify-between">
              <div className="text-gray-900">
                <span className="font-semibold">{selectedCandidates.size}</span> candidate
                {selectedCandidates.size > 1 ? 's' : ''} selected
              </div>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  className="bg-white border-gray-300 text-gray-700 hover:bg-gray-50"
                >
                  Add to Safe Zone
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="bg-white border-gray-300 text-gray-700 hover:bg-gray-50"
                >
                  Add Tags
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="bg-white border-gray-300 text-gray-700 hover:bg-gray-50"
                >
                  Change Status
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setSelectedCandidates(new Set())}
                  className="bg-white border-gray-300 text-gray-700 hover:bg-gray-50"
                >
                  Clear Selection
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Candidates List */}
        {initialCandidates.length === 0 ? (
          <div className="bg-white border border-gray-200 rounded-2xl p-12 text-center shadow-sm">
            <div className="text-gray-600 text-lg mb-4">No candidates found</div>
            <p className="text-gray-500 mb-6">
              {searchQuery
                ? "Try adjusting your search or filters"
                : "Start by inviting candidates to your campaigns"}
            </p>
            <Button
              onClick={() => router.push('/campaigns')}
              className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white"
            >
              <UserPlus className="w-4 h-4 mr-2" />
              Go to Campaigns
            </Button>
          </div>
        ) : viewMode === 'cards' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
            {initialCandidates.map((candidate) => (
              <CandidateCard
                key={candidate.email}
                candidate={candidate}
                isSelected={selectedCandidates.has(candidate.email)}
                onToggleSelect={() => toggleSelectCandidate(candidate.email)}
                companyId={companyId}
                userId={userId}
                userName={userName}
              />
            ))}
          </div>
        ) : (
          <CandidateTable
            candidates={initialCandidates}
            selectedCandidates={selectedCandidates}
            onToggleSelect={toggleSelectCandidate}
            onToggleSelectAll={toggleSelectAll}
            companyId={companyId}
            userId={userId}
            userName={userName}
          />
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-2 mt-6">
            <Button
              variant="outline"
              disabled={currentPage === 1}
              onClick={() => handlePageChange(currentPage - 1)}
              className="bg-white border-gray-300 text-gray-700 hover:bg-gray-50 disabled:opacity-50"
            >
              Previous
            </Button>
            
            <div className="flex gap-1">
              {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
                let pageNum;
                if (totalPages <= 5) {
                  pageNum = i + 1;
                } else if (currentPage <= 3) {
                  pageNum = i + 1;
                } else if (currentPage >= totalPages - 2) {
                  pageNum = totalPages - 4 + i;
                } else {
                  pageNum = currentPage - 2 + i;
                }
                
                return (
                  <Button
                    key={pageNum}
                    variant="outline"
                    onClick={() => handlePageChange(pageNum)}
                    className={
                      currentPage === pageNum
                        ? 'bg-blue-600 border-blue-600 text-white hover:bg-blue-700'
                        : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50'
                    }
                  >
                    {pageNum}
                  </Button>
                );
              })}
            </div>

            <Button
              variant="outline"
              disabled={currentPage === totalPages}
              onClick={() => handlePageChange(currentPage + 1)}
              className="bg-white border-gray-300 text-gray-700 hover:bg-gray-50 disabled:opacity-50"
            >
              Next
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
