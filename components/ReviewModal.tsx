/**
 * Review Modal Component
 * 
 * Modal for adding or editing candidate reviews with scoring,
 * feedback, and decision tracking
 */

'use client';

import { useState } from 'react';
import { 
  Review, 
  ReviewDecision, 
  ReviewScores,
  ReviewSubmission 
} from '@/types/hiring-pipeline';
import { 
  REVIEW_DECISIONS, 
  COMMON_STRENGTHS, 
  COMMON_CONCERNS 
} from '@/constants/pipeline';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { X, Plus } from 'lucide-react';

interface ReviewModalProps {
  candidateEmail: string;
  candidateName: string;
  campaignId: string;
  currentStage: string;
  onClose: () => void;
  onSubmit: (review: ReviewSubmission) => Promise<void>;
}

export default function ReviewModal({
  candidateEmail,
  candidateName,
  campaignId,
  currentStage,
  onClose,
  onSubmit
}: ReviewModalProps) {
  const [submitting, setSubmitting] = useState(false);
  const [decision, setDecision] = useState<ReviewDecision>('maybe');
  const [scores, setScores] = useState<ReviewScores>({
    technical: 0,
    cultural: 0,
    communication: 0,
    overall: 0
  });
  const [strengths, setStrengths] = useState<string[]>([]);
  const [concerns, setConcerns] = useState<string[]>([]);
  const [comment, setComment] = useState('');
  const [customStrength, setCustomStrength] = useState('');
  const [customConcern, setCustomConcern] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!comment.trim()) {
      alert('Please add a comment');
      return;
    }

    setSubmitting(true);
    
    try {
      const reviewData: ReviewSubmission = {
        candidateEmail,
        campaignId,
        stage: currentStage,
        decision,
        scores,
        strengths,
        concerns,
        comment: comment.trim()
      };

      await onSubmit(reviewData);
      onClose();
    } catch (error) {
      console.error('Error submitting review:', error);
      alert('Failed to submit review');
    } finally {
      setSubmitting(false);
    }
  };

  const addStrength = (strength: string) => {
    if (!strengths.includes(strength)) {
      setStrengths([...strengths, strength]);
    }
  };

  const removeStrength = (strength: string) => {
    setStrengths(strengths.filter(s => s !== strength));
  };

  const addConcern = (concern: string) => {
    if (!concerns.includes(concern)) {
      setConcerns([...concerns, concern]);
    }
  };

  const removeConcern = (concern: string) => {
    setConcerns(concerns.filter(c => c !== concern));
  };

  const handleAddCustomStrength = () => {
    if (customStrength.trim()) {
      addStrength(customStrength.trim());
      setCustomStrength('');
    }
  };

  const handleAddCustomConcern = () => {
    if (customConcern.trim()) {
      addConcern(customConcern.trim());
      setCustomConcern('');
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-gray-900 rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-gray-900 border-b border-gray-800 p-6 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold">Add Review</h2>
            <p className="text-sm text-gray-400 mt-1">
              {candidateName} • Stage: {currentStage}
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Decision */}
          <div>
            <label className="block text-sm font-medium mb-3">
              Your Decision
            </label>
            <div className="grid grid-cols-5 gap-2">
              {Object.entries(REVIEW_DECISIONS).map(([key, { label, icon }]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setDecision(key as ReviewDecision)}
                  className={`p-3 rounded-lg border-2 transition-all ${
                    decision === key
                      ? 'border-purple-500 bg-purple-500/20'
                      : 'border-gray-700 hover:border-gray-600'
                  }`}
                >
                  <div className="text-2xl mb-1">{icon}</div>
                  <div className="text-xs">{label}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Scores */}
          <div>
            <label className="block text-sm font-medium mb-3">
              Scores (Optional)
            </label>
            <div className="space-y-3">
              <ScoreSlider
                label="Technical Skills"
                value={scores.technical || 0}
                onChange={(value) => setScores({ ...scores, technical: value })}
              />
              <ScoreSlider
                label="Cultural Fit"
                value={scores.cultural || 0}
                onChange={(value) => setScores({ ...scores, cultural: value })}
              />
              <ScoreSlider
                label="Communication"
                value={scores.communication || 0}
                onChange={(value) => setScores({ ...scores, communication: value })}
              />
              <ScoreSlider
                label="Overall"
                value={scores.overall}
                onChange={(value) => setScores({ ...scores, overall: value })}
              />
            </div>
          </div>

          {/* Strengths */}
          <div>
            <label className="block text-sm font-medium mb-3">
              Strengths
            </label>
            <div className="flex flex-wrap gap-2 mb-3">
              {strengths.map(strength => (
                <Badge
                  key={strength}
                  variant="default"
                  className="cursor-pointer hover:bg-red-600"
                  onClick={() => removeStrength(strength)}
                >
                  {strength} <X className="ml-1 h-3 w-3" />
                </Badge>
              ))}
            </div>
            <div className="flex flex-wrap gap-2 mb-2">
              {COMMON_STRENGTHS.filter(s => !strengths.includes(s)).slice(0, 6).map(strength => (
                <button
                  key={strength}
                  type="button"
                  onClick={() => addStrength(strength)}
                  className="text-xs px-2 py-1 rounded border border-gray-700 hover:border-gray-600 transition-colors"
                >
                  <Plus className="inline h-3 w-3 mr-1" />
                  {strength}
                </button>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={customStrength}
                onChange={(e) => setCustomStrength(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddCustomStrength())}
                placeholder="Add custom strength..."
                className="flex-1 px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-sm focus:outline-none focus:border-purple-500"
              />
              <Button
                type="button"
                onClick={handleAddCustomStrength}
                variant="outline"
                size="sm"
              >
                Add
              </Button>
            </div>
          </div>

          {/* Concerns */}
          <div>
            <label className="block text-sm font-medium mb-3">
              Concerns
            </label>
            <div className="flex flex-wrap gap-2 mb-3">
              {concerns.map(concern => (
                <Badge
                  key={concern}
                  variant="destructive"
                  className="cursor-pointer hover:bg-red-700"
                  onClick={() => removeConcern(concern)}
                >
                  {concern} <X className="ml-1 h-3 w-3" />
                </Badge>
              ))}
            </div>
            <div className="flex flex-wrap gap-2 mb-2">
              {COMMON_CONCERNS.filter(c => !concerns.includes(c)).slice(0, 6).map(concern => (
                <button
                  key={concern}
                  type="button"
                  onClick={() => addConcern(concern)}
                  className="text-xs px-2 py-1 rounded border border-gray-700 hover:border-gray-600 transition-colors"
                >
                  <Plus className="inline h-3 w-3 mr-1" />
                  {concern}
                </button>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={customConcern}
                onChange={(e) => setCustomConcern(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddCustomConcern())}
                placeholder="Add custom concern..."
                className="flex-1 px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-sm focus:outline-none focus:border-purple-500"
              />
              <Button
                type="button"
                onClick={handleAddCustomConcern}
                variant="outline"
                size="sm"
              >
                Add
              </Button>
            </div>
          </div>

          {/* Detailed Comment */}
          <div>
            <label className="block text-sm font-medium mb-3">
              Detailed Comment <span className="text-red-500">*</span>
            </label>
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Add your detailed feedback about this candidate..."
              rows={6}
              required
              className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-sm focus:outline-none focus:border-purple-500 resize-none"
            />
          </div>

          {/* Footer */}
          <div className="flex gap-3 pt-4 border-t border-gray-800">
            <Button
              type="button"
              onClick={onClose}
              variant="outline"
              className="flex-1"
              disabled={submitting}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="flex-1"
              disabled={submitting || !comment.trim()}
            >
              {submitting ? 'Submitting...' : 'Submit Review'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

function ScoreSlider({
  label,
  value,
  onChange
}: {
  label: string;
  value: number;
  onChange: (value: number) => void;
}) {
  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm text-gray-400">{label}</span>
        <span className="text-sm font-medium">{value}%</span>
      </div>
      <input
        type="range"
        min="0"
        max="100"
        step="5"
        value={value}
        onChange={(e) => onChange(parseInt(e.target.value))}
        className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer slider"
      />
    </div>
  );
}
