"use client";

import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  Play,
  Pause,
  RotateCcw,
  X,
  CheckCircle,
  AlertCircle,
  Clock,
  Loader2,
} from "lucide-react";
import { toast } from "sonner";

interface QueueJob {
  id: string;
  campaignId: string;
  type: string;
  totalCandidates: number;
  processedCandidates: number;
  successCount: number;
  failureCount: number;
  status: 'pending' | 'processing' | 'paused' | 'completed' | 'failed';
  progress: number;
  errors: Array<{ email: string; error: string }>;
  createdByName: string;
  createdAt: string;
  startedAt?: string;
  completedAt?: string;
  retryAttempts: number;
  maxRetries: number;
}

interface Props {
  companyId: string;
}

export default function QueueMonitor({ companyId }: Props) {
  const [jobs, setJobs] = useState<QueueJob[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'active' | 'completed'>('all');
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  // Fetch function defined with useCallback to prevent recreating
  const fetchJobs = React.useCallback(async () => {
    try {
      const status = filter === 'active' ? 'processing' : filter === 'completed' ? 'completed' : undefined;
      const response = await fetch(`/api/queue?companyId=${companyId}${status ? `&status=${status}` : ''}`);
      const data = await response.json();

      if (data.success) {
        setJobs(data.jobs);
      }
    } catch (error) {
      console.error('Failed to fetch queue jobs:', error);
    } finally {
      setLoading(false);
    }
  }, [companyId, filter]);

  useEffect(() => {
    fetchJobs(); // Initial fetch
    
    // Poll for updates every 5 seconds
    const interval = setInterval(fetchJobs, 5000);
    
    return () => {
      clearInterval(interval);
    };
  }, [fetchJobs, refreshTrigger]); // Include fetchJobs and refreshTrigger

  const handleAction = async (jobId: string, action: string) => {
    try {
      const response = await fetch('/api/queue', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, jobId }),
      });

      const data = await response.json();

      if (data.success) {
        toast.success(`Job ${action}ed successfully`);
        fetchJobs();
      } else {
        toast.error(data.error || `Failed to ${action} job`);
      }
    } catch (error) {
      console.error(`Failed to ${action} job:`, error);
      toast.error(`Failed to ${action} job`);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="w-5 h-5 text-green-500" />;
      case 'failed':
        return <AlertCircle className="w-5 h-5 text-red-500" />;
      case 'processing':
        return <Loader2 className="w-5 h-5 text-blue-500 animate-spin" />;
      case 'paused':
        return <Pause className="w-5 h-5 text-yellow-500" />;
      default:
        return <Clock className="w-5 h-5 text-gray-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-green-500/20 text-green-400';
      case 'failed': return 'bg-red-500/20 text-red-400';
      case 'processing': return 'bg-blue-500/20 text-blue-400';
      case 'paused': return 'bg-yellow-500/20 text-yellow-400';
      default: return 'bg-gray-500/20 text-gray-400';
    }
  };

  if (loading) {
    return (
      <div className="p-8 text-center">
        <Loader2 className="w-8 h-8 mx-auto mb-4 animate-spin text-blue-500" />
        <p className="text-gray-400">Loading queue jobs...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white">Queue Monitor</h2>
          <p className="text-gray-400 mt-1">Track bulk operation progress</p>
        </div>

        {/* Filters */}
        <div className="flex gap-2">
          {['all', 'active', 'completed'].map(f => (
            <Button
              key={f}
              onClick={() => setFilter(f as any)}
              variant={filter === f ? 'default' : 'outline'}
              size="sm"
              className={
                filter === f
                  ? 'bg-blue-500 text-white'
                  : 'bg-white/5 border-white/10 text-white hover:bg-white/10'
              }
            >
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </Button>
          ))}
        </div>
      </div>

      {/* Jobs List */}
      {jobs.length === 0 ? (
        <div className="bg-white/5 border border-white/10 rounded-lg p-12 text-center">
          <Clock className="w-12 h-12 mx-auto mb-3 text-gray-500 opacity-50" />
          <p className="text-gray-400">No queue jobs found</p>
        </div>
      ) : (
        <div className="space-y-4">
          {jobs.map(job => (
            <div
              key={job.id}
              className="bg-white/5 border border-white/10 rounded-lg p-6"
            >
              {/* Job Header */}
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  {getStatusIcon(job.status)}
                  <div>
                    <h3 className="text-white font-semibold">
                      {job.type.replace(/-/g, ' ').toUpperCase()}
                    </h3>
                    <p className="text-sm text-gray-400">
                      by {job.createdByName} • {new Date(job.createdAt).toLocaleString()}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(job.status)}`}>
                    {job.status}
                  </span>
                </div>
              </div>

              {/* Progress Bar */}
              <div className="mb-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-gray-400">
                    Progress: {job.processedCandidates} / {job.totalCandidates} candidates
                  </span>
                  <span className="text-sm font-medium text-white">
                    {job.progress}%
                  </span>
                </div>
                <div className="w-full bg-white/10 rounded-full h-2 overflow-hidden">
                  <div
                    className={`h-2 transition-all duration-300 ${
                      job.status === 'completed'
                        ? 'bg-green-500'
                        : job.status === 'failed'
                        ? 'bg-red-500'
                        : 'bg-blue-500'
                    }`}
                    style={{ width: `${job.progress}%` }}
                  />
                </div>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-3 gap-4 mb-4">
                <div>
                  <p className="text-xs text-gray-400">Success</p>
                  <p className="text-lg font-bold text-green-400">{job.successCount}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-400">Failed</p>
                  <p className="text-lg font-bold text-red-400">{job.failureCount}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-400">Remaining</p>
                  <p className="text-lg font-bold text-gray-400">
                    {job.totalCandidates - job.processedCandidates}
                  </p>
                </div>
              </div>

              {/* Errors */}
              {job.errors.length > 0 && (
                <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-3 mb-4">
                  <p className="text-sm font-medium text-red-400 mb-2">
                    Errors ({job.errors.length})
                  </p>
                  <div className="max-h-32 overflow-y-auto space-y-1">
                    {job.errors.slice(0, 5).map((error, index) => (
                      <p key={index} className="text-xs text-red-300">
                        {error.email}: {error.error}
                      </p>
                    ))}
                    {job.errors.length > 5 && (
                      <p className="text-xs text-red-300 italic">
                        +{job.errors.length - 5} more errors
                      </p>
                    )}
                  </div>
                </div>
              )}

              {/* Actions */}
              <div className="flex items-center gap-2">
                {job.status === 'processing' && (
                  <Button
                    onClick={() => handleAction(job.id, 'pause')}
                    size="sm"
                    variant="outline"
                    className="bg-white/5 border-white/10 text-white hover:bg-white/10"
                  >
                    <Pause className="w-4 h-4 mr-2" />
                    Pause
                  </Button>
                )}

                {job.status === 'paused' && (
                  <Button
                    onClick={() => handleAction(job.id, 'resume')}
                    size="sm"
                    variant="outline"
                    className="bg-white/5 border-white/10 text-white hover:bg-white/10"
                  >
                    <Play className="w-4 h-4 mr-2" />
                    Resume
                  </Button>
                )}

                {(job.status === 'failed' && job.retryAttempts < job.maxRetries) && (
                  <Button
                    onClick={() => handleAction(job.id, 'retry')}
                    size="sm"
                    variant="outline"
                    className="bg-white/5 border-white/10 text-white hover:bg-white/10"
                  >
                    <RotateCcw className="w-4 h-4 mr-2" />
                    Retry ({job.retryAttempts}/{job.maxRetries})
                  </Button>
                )}

                {(job.status === 'pending' || job.status === 'processing' || job.status === 'paused') && (
                  <Button
                    onClick={() => handleAction(job.id, 'cancel')}
                    size="sm"
                    variant="outline"
                    className="bg-red-500/10 border-red-500/20 text-red-400 hover:bg-red-500/20"
                  >
                    <X className="w-4 h-4 mr-2" />
                    Cancel
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
