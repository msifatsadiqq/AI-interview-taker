/**
 * Pipeline Board Component
 * 
 * Kanban-style board showing candidates across pipeline stages
 * with drag-and-drop functionality
 */

'use client';

import { useState, useEffect } from 'react';
import { 
  HiringStage, 
  CandidatePipelineStatus 
} from '@/types/hiring-pipeline';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Download, Settings, Info, Star, Clock, Users, AlertCircle } from 'lucide-react';

interface PipelineBoardProps {
  campaignId: string;
}

export default function PipelineBoard({ campaignId }: PipelineBoardProps) {
  const [stages, setStages] = useState<HiringStage[]>([]);
  const [candidates, setCandidates] = useState<CandidatePipelineStatus[]>([]);
  const [loading, setLoading] = useState(true);
  const [byStage, setByStage] = useState<Record<string, CandidatePipelineStatus[]>>({});

  useEffect(() => {
    loadPipelineData();
  }, [campaignId]);

  const loadPipelineData = async () => {
    try {
      setLoading(true);

      // Load pipeline configuration
      const pipelineRes = await fetch(`/api/campaigns/${campaignId}/pipeline`);
      const pipelineData = await pipelineRes.json();
      setStages(pipelineData.pipeline.stages);

      // Load candidate statuses
      const statusRes = await fetch(`/api/campaigns/${campaignId}/pipeline-status`);
      const statusData = await statusRes.json();
      setCandidates(statusData.statuses);
      setByStage(statusData.byStage);

    } catch (error) {
      console.error('Error loading pipeline:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleMoveCandidate = async (
    candidateEmail: string,
    fromStage: string,
    toStage: string
  ) => {
    try {
      const response = await fetch(`/api/candidates/${encodeURIComponent(candidateEmail)}/move`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          campaignId,
          fromStage,
          toStage,
          movedBy: 'current-user-id', // TODO: from auth
          reason: 'Moved via drag-and-drop'
        })
      });

      if (response.ok) {
        // Reload data
        await loadPipelineData();
      }
    } catch (error) {
      console.error('Error moving candidate:', error);
    }
  };

  const handleExport = () => {
    // TODO: Implement CSV export
    console.log('Export pipeline data');
  };

  const handleCustomize = () => {
    // TODO: Open pipeline customization modal
    console.log('Customize pipeline');
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-500"></div>
      </div>
    );
  }

  return (
    <div className="pipeline-board">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">Hiring Pipeline</h1>
          <p className="text-gray-400 mt-1">
            {candidates.length} candidates across {stages.length} stages
          </p>
        </div>
        
        <div className="flex gap-2">
          <Button onClick={handleExport} variant="outline">
            <Download className="mr-2 h-4 w-4" />
            Export
          </Button>
          <Button onClick={handleCustomize} variant="outline">
            <Settings className="mr-2 h-4 w-4" />
            Customize Pipeline
          </Button>
        </div>
      </div>

      {/* Funnel Metrics */}
      <FunnelMetrics stages={stages} candidates={candidates} />

      {/* Kanban Board */}
      <div className="flex gap-4 overflow-x-auto pb-4">
        {stages.map(stage => (
          <StageColumn
            key={stage.id}
            stage={stage}
            candidates={byStage[stage.id] || []}
            onMoveCandidate={handleMoveCandidate}
          />
        ))}
      </div>
    </div>
  );
}

function FunnelMetrics({ 
  stages, 
  candidates 
}: { 
  stages: HiringStage[]; 
  candidates: CandidatePipelineStatus[] 
}) {
  return (
    <div className="bg-gray-900/50 rounded-lg p-4 mb-6">
      <div className="flex items-center justify-between">
        {stages.map((stage, index) => {
          const count = candidates.filter(c => c.currentStage === stage.id).length;
          const prevStageCount = index > 0 
            ? candidates.filter(c => c.currentStage === stages[index - 1].id).length 
            : candidates.length;
          const conversionRate = prevStageCount > 0 
            ? Math.round((count / prevStageCount) * 100) 
            : 100;

          return (
            <div key={stage.id} className="flex items-center">
              <div className="text-center">
                <div className="text-2xl font-bold">{count}</div>
                <div className="text-sm text-gray-400">{stage.name}</div>
                {index > 0 && (
                  <div className="text-xs text-gray-500 mt-1">
                    {conversionRate}% conversion
                  </div>
                )}
              </div>
              {index < stages.length - 1 && (
                <div className="mx-4 text-gray-600">→</div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function StageColumn({
  stage,
  candidates,
  onMoveCandidate
}: {
  stage: HiringStage;
  candidates: CandidatePipelineStatus[];
  onMoveCandidate: (email: string, from: string, to: string) => void;
}) {
  const [isDraggingOver, setIsDraggingOver] = useState(false);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDraggingOver(true);
  };

  const handleDragLeave = () => {
    setIsDraggingOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDraggingOver(false);
    
    const data = e.dataTransfer.getData('application/json');
    const { candidateEmail, fromStage } = JSON.parse(data);
    
    if (fromStage !== stage.id) {
      onMoveCandidate(candidateEmail, fromStage, stage.id);
    }
  };

  return (
    <div
      className={`flex-shrink-0 w-80 bg-gray-900/30 rounded-lg p-4 ${
        isDraggingOver ? 'ring-2 ring-purple-500' : ''
      }`}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      {/* Column Header */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="font-semibold">{stage.name}</h3>
          {stage.avgTimeInStage && (
            <span className="text-xs text-gray-500">
              ~{stage.avgTimeInStage}d avg
            </span>
          )}
        </div>
        <Badge variant="secondary">{candidates.length}</Badge>
      </div>

      {/* Candidates */}
      <div className="space-y-2 max-h-[600px] overflow-y-auto">
        {candidates.map(candidate => (
          <CandidateCard
            key={candidate.candidateEmail}
            candidate={candidate}
            stage={stage}
          />
        ))}
        
        {candidates.length === 0 && (
          <div className="text-center text-gray-500 py-8">
            No candidates in this stage
          </div>
        )}
      </div>

      {/* Stage Info */}
      {stage.type === 'automatic' && stage.autoTransition?.enabled && (
        <div className="mt-4 pt-4 border-t border-gray-800 flex items-center text-xs text-gray-500">
          <Info className="mr-2 h-3 w-3" />
          <span>
            Auto-advances {
              stage.autoTransition.condition === 'score' 
                ? `at ${stage.autoTransition.threshold}%`
                : `after ${stage.autoTransition.autoAdvanceAfterDays} days`
            }
          </span>
        </div>
      )}
    </div>
  );
}

function CandidateCard({
  candidate,
  stage
}: {
  candidate: CandidatePipelineStatus;
  stage: HiringStage;
}) {
  const daysInStage = calculateDaysInStage(candidate.stageEnteredAt);
  const needsAction = candidate.pendingActions.length > 0;

  const handleDragStart = (e: React.DragEvent) => {
    e.dataTransfer.setData('application/json', JSON.stringify({
      candidateEmail: candidate.candidateEmail,
      fromStage: candidate.currentStage
    }));
  };

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <div
      className={`bg-gray-800/50 rounded-lg p-3 cursor-move hover:bg-gray-800 transition-colors ${
        needsAction ? 'ring-1 ring-yellow-500' : ''
      }`}
      draggable
      onDragStart={handleDragStart}
      onClick={() => window.location.href = `/campaigns/${candidate.campaignId}/candidates/${candidate.candidateEmail}`}
    >
      {/* Header */}
      <div className="flex items-start gap-3 mb-2">
        <div className="h-8 w-8 rounded-full bg-purple-600 flex items-center justify-center text-xs font-medium">
          {getInitials(candidate.candidateName || 'NA')}
        </div>
        <div className="flex-1 min-w-0">
          <h4 className="font-medium text-sm truncate">
            {candidate.candidateName || 'Unknown'}
          </h4>
          <p className="text-xs text-gray-400 truncate">
            {candidate.candidateEmail}
          </p>
        </div>
      </div>

      {/* Metadata */}
      <div className="flex items-center gap-3 text-xs text-gray-400">
        {candidate.overallScore !== undefined && (
          <div className="flex items-center gap-1">
            <Star className="h-3 w-3 text-yellow-500" />
            <span>{candidate.overallScore}%</span>
          </div>
        )}
        <div className="flex items-center gap-1">
          <Clock className="h-3 w-3" />
          <span>{daysInStage}d</span>
        </div>
        {candidate.reviews.length > 0 && (
          <div className="flex items-center gap-1">
            <Users className="h-3 w-3" />
            <span>{candidate.reviews.length}</span>
          </div>
        )}
      </div>

      {/* Action needed */}
      {needsAction && (
        <div className="mt-2 flex items-center gap-1 text-xs text-yellow-500">
          <AlertCircle className="h-3 w-3" />
          <span>Action needed</span>
        </div>
      )}
    </div>
  );
}

function calculateDaysInStage(enteredAt: string): number {
  const entered = new Date(enteredAt).getTime();
  const now = Date.now();
  return Math.floor((now - entered) / (1000 * 60 * 60 * 24));
}
