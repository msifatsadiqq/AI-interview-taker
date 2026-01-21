"use client";

import { useState, useMemo } from 'react';
import { 
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { 
  getFilteredQuestions,
  QUESTION_STATS 
} from '@/constants/questions';
import { QuestionFilter, InterviewQuestion } from '@/types/questions.d';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Search, CheckCircle2, Clock, Tag, BookOpen } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';

interface QuestionBrowserModalProps {
  open: boolean;
  onClose: () => void;
  onSelectQuestions: (questions: InterviewQuestion[]) => void;
  preSelected?: string[];
  maxSelection?: number;
}

export function QuestionBrowserModal({ 
  open,
  onClose,
  onSelectQuestions,
  preSelected = [],
  maxSelection
}: QuestionBrowserModalProps) {
  const [selectedIds, setSelectedIds] = useState<string[]>(preSelected);
  const [filter, setFilter] = useState<QuestionFilter>({});
  const [searchTerm, setSearchTerm] = useState('');

  // Filter questions based on current filter state
  const filteredQuestions = useMemo(() => {
    return getFilteredQuestions({ ...filter, search: searchTerm });
  }, [filter, searchTerm]);

  const toggleQuestion = (questionId: string) => {
    setSelectedIds(prev => {
      if (prev.includes(questionId)) {
        return prev.filter(id => id !== questionId);
      } else {
        if (maxSelection && prev.length >= maxSelection) {
          alert(`Maximum ${maxSelection} questions allowed`);
          return prev;
        }
        return [...prev, questionId];
      }
    });
  };

  const handleApplySelection = () => {
    const selected = filteredQuestions.filter(q => selectedIds.includes(q.id));
    onSelectQuestions(selected);
    onClose();
  };

  const getCategoryColor = (category: string) => {
    const colors: Record<string, string> = {
      technical: 'bg-blue-500/20 text-blue-300 border-blue-500/50',
      behavioral: 'bg-green-500/20 text-green-300 border-green-500/50',
      situational: 'bg-purple-500/20 text-purple-300 border-purple-500/50',
      'culture-fit': 'bg-pink-500/20 text-pink-300 border-pink-500/50',
      'problem-solving': 'bg-orange-500/20 text-orange-300 border-orange-500/50',
      leadership: 'bg-yellow-500/20 text-yellow-300 border-yellow-500/50'
    };
    return colors[category] || 'bg-gray-500/20 text-gray-300 border-gray-500/50';
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] bg-gradient-to-br from-gray-900 to-gray-800 border-white/10">
        <DialogHeader>
          <DialogTitle className="text-2xl text-white flex items-center gap-2">
            <BookOpen className="h-6 w-6" />
            Question Library ({QUESTION_STATS.total}+ Questions)
          </DialogTitle>
          <DialogDescription className="text-white/70">
            Browse and select pre-built interview questions for your campaign
          </DialogDescription>
        </DialogHeader>

        {/* Filters */}
        <div className="space-y-3">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-white/50" />
            <Input
              placeholder="Search questions, skills, or tags..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 bg-white/5 border-white/10 text-white"
            />
          </div>

          <div className="grid grid-cols-3 gap-2">
            {/* Category Filter */}
            <select
              value={filter.category || ''}
              onChange={(e) => setFilter({ ...filter, category: e.target.value as any || undefined })}
              className="bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white text-sm"
            >
              <option value="">All Categories</option>
              <option value="technical">Technical</option>
              <option value="behavioral">Behavioral</option>
              <option value="situational">Situational</option>
              <option value="problem-solving">Problem Solving</option>
              <option value="leadership">Leadership</option>
            </select>

            {/* Difficulty Filter */}
            <select
              value={filter.difficulty || ''}
              onChange={(e) => setFilter({ ...filter, difficulty: e.target.value as any || undefined })}
              className="bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white text-sm"
            >
              <option value="">All Levels</option>
              <option value="junior">Junior</option>
              <option value="mid">Mid-Level</option>
              <option value="senior">Senior</option>
            </select>

            {/* Role Filter */}
            <select
              value={filter.role || ''}
              onChange={(e) => setFilter({ ...filter, role: e.target.value as any || undefined })}
              className="bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white text-sm"
            >
              <option value="">All Roles</option>
              <option value="software-engineer">Software Engineer</option>
              <option value="frontend-developer">Frontend Dev</option>
              <option value="backend-developer">Backend Dev</option>
              <option value="full-stack-developer">Full Stack</option>
              <option value="data-scientist">Data Science</option>
            </select>
          </div>
        </div>

        {/* Results */}
        <ScrollArea className="h-[400px] pr-4">
          <div className="space-y-2">
            {filteredQuestions.map((question) => {
              const isSelected = selectedIds.includes(question.id);
              
              return (
                <div
                  key={question.id}
                  className={`p-3 rounded-lg border transition-all cursor-pointer hover:bg-white/10 ${
                    isSelected 
                      ? 'border-primary-200 bg-primary-200/10' 
                      : 'border-white/10 bg-white/5'
                  }`}
                  onClick={() => toggleQuestion(question.id)}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 space-y-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        <Badge className={getCategoryColor(question.category)}>
                          {question.category}
                        </Badge>
                        <Badge variant="outline" className="text-white/70 border-white/20">
                          {question.difficulty}
                        </Badge>
                        <span className="flex items-center gap-1 text-white/50 text-xs">
                          <Clock className="h-3 w-3" />
                          {Math.floor(question.timeLimit / 60)}m
                        </span>
                      </div>
                      
                      <p className="text-white text-sm leading-relaxed">
                        {question.text}
                      </p>

                      {/* Skills */}
                      <div className="flex flex-wrap gap-1">
                        {question.skills.slice(0, 3).map((skill) => (
                          <Badge 
                            key={skill} 
                            variant="outline"
                            className="bg-white/5 border-white/10 text-white/60 text-xs"
                          >
                            {skill}
                          </Badge>
                        ))}
                        {question.skills.length > 3 && (
                          <span className="text-white/50 text-xs">
                            +{question.skills.length - 3} more
                          </span>
                        )}
                      </div>
                    </div>
                    
                    {isSelected && (
                      <CheckCircle2 className="h-5 w-5 text-primary-200 flex-shrink-0 mt-1" />
                    )}
                  </div>
                </div>
              );
            })}

            {filteredQuestions.length === 0 && (
              <div className="text-center py-8 text-white/50">
                No questions found. Try adjusting your filters.
              </div>
            )}
          </div>
        </ScrollArea>

        {/* Footer */}
        <div className="flex items-center justify-between pt-4 border-t border-white/10">
          <span className="text-white/70 text-sm">
            {selectedIds.length} selected {maxSelection && `/ ${maxSelection}`}
          </span>
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={onClose}
              className="border-white/10 text-white/70"
            >
              Cancel
            </Button>
            <Button 
              onClick={handleApplySelection}
              disabled={selectedIds.length === 0}
              className="bg-gradient-to-r from-primary-200 to-purple-400"
            >
              Add {selectedIds.length} Questions
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
