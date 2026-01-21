"use client";

import { useState, useMemo } from 'react';
import { 
  ALL_QUESTIONS, 
  getFilteredQuestions, 
  QUESTION_STATS 
} from '@/constants/questions';
import { QuestionFilter, InterviewQuestion } from '@/types/questions.d';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardHeader, 
  CardTitle 
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Search, Plus, CheckCircle2, Clock, Tag } from 'lucide-react';

interface QuestionBrowserProps {
  onSelectQuestions?: (questions: InterviewQuestion[]) => void;
  maxSelection?: number;
  preSelected?: string[];
}

export default function QuestionBrowserClient({ 
  onSelectQuestions,
  maxSelection,
  preSelected = []
}: QuestionBrowserProps) {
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
    const selected = ALL_QUESTIONS.filter(q => selectedIds.includes(q.id));
    onSelectQuestions?.(selected);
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

  const getDifficultyColor = (difficulty: string) => {
    const colors: Record<string, string> = {
      junior: 'bg-green-500',
      mid: 'bg-yellow-500',
      senior: 'bg-red-500',
      all: 'bg-gray-500'
    };
    return colors[difficulty] || 'bg-gray-500';
  };

  return (
    <div className="w-full max-w-7xl mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-primary-200 to-purple-400 bg-clip-text text-transparent">
            Question Bank
          </h1>
          <p className="text-white/70 mt-2">
            Browse {QUESTION_STATS.total}+ pre-built interview questions
          </p>
        </div>
        
        {onSelectQuestions && (
          <div className="flex items-center gap-4">
            <span className="text-white/70">
              {selectedIds.length} selected
              {maxSelection && ` / ${maxSelection}`}
            </span>
            <Button 
              onClick={handleApplySelection}
              disabled={selectedIds.length === 0}
              className="bg-gradient-to-r from-primary-200 to-purple-400"
            >
              Apply Selection
            </Button>
          </div>
        )}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="bg-white/5 border-white/10">
          <CardContent className="pt-6">
            <div className="text-3xl font-bold text-white">
              {QUESTION_STATS.total}
            </div>
            <div className="text-sm text-white/70">Total Questions</div>
          </CardContent>
        </Card>
        <Card className="bg-white/5 border-white/10">
          <CardContent className="pt-6">
            <div className="text-3xl font-bold text-blue-400">
              {QUESTION_STATS.byCategory.technical || 0}
            </div>
            <div className="text-sm text-white/70">Technical</div>
          </CardContent>
        </Card>
        <Card className="bg-white/5 border-white/10">
          <CardContent className="pt-6">
            <div className="text-3xl font-bold text-green-400">
              {QUESTION_STATS.byCategory.behavioral || 0}
            </div>
            <div className="text-sm text-white/70">Behavioral</div>
          </CardContent>
        </Card>
        <Card className="bg-white/5 border-white/10">
          <CardContent className="pt-6">
            <div className="text-3xl font-bold text-yellow-400">
              {QUESTION_STATS.byCategory.leadership || 0}
            </div>
            <div className="text-sm text-white/70">Leadership</div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card className="bg-white/5 border-white/10">
        <CardHeader>
          <CardTitle className="text-white">Filter Questions</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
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

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Category Filter */}
            <div>
              <label className="text-sm text-white/70 mb-2 block">Category</label>
              <select
                value={filter.category || ''}
                onChange={(e) => setFilter({ ...filter, category: e.target.value as any || undefined })}
                className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white"
              >
                <option value="">All Categories</option>
                <option value="technical">Technical</option>
                <option value="behavioral">Behavioral</option>
                <option value="situational">Situational</option>
                <option value="culture-fit">Culture Fit</option>
                <option value="problem-solving">Problem Solving</option>
                <option value="leadership">Leadership</option>
              </select>
            </div>

            {/* Difficulty Filter */}
            <div>
              <label className="text-sm text-white/70 mb-2 block">Difficulty</label>
              <select
                value={filter.difficulty || ''}
                onChange={(e) => setFilter({ ...filter, difficulty: e.target.value as any || undefined })}
                className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white"
              >
                <option value="">All Levels</option>
                <option value="junior">Junior</option>
                <option value="mid">Mid-Level</option>
                <option value="senior">Senior</option>
              </select>
            </div>

            {/* Role Filter */}
            <div>
              <label className="text-sm text-white/70 mb-2 block">Role</label>
              <select
                value={filter.role || ''}
                onChange={(e) => setFilter({ ...filter, role: e.target.value as any || undefined })}
                className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white"
              >
                <option value="">All Roles</option>
                <option value="software-engineer">Software Engineer</option>
                <option value="frontend-developer">Frontend Developer</option>
                <option value="backend-developer">Backend Developer</option>
                <option value="full-stack-developer">Full Stack Developer</option>
                <option value="data-scientist">Data Scientist</option>
                <option value="product-manager">Product Manager</option>
                <option value="designer">Designer</option>
                <option value="devops">DevOps Engineer</option>
              </select>
            </div>
          </div>

          <Button
            variant="outline"
            onClick={() => {
              setFilter({});
              setSearchTerm('');
            }}
            className="border-white/10 text-white/70"
          >
            Clear Filters
          </Button>
        </CardContent>
      </Card>

      {/* Results */}
      <div className="space-y-4">
        <div className="text-white/70">
          Showing {filteredQuestions.length} questions
        </div>

        {filteredQuestions.map((question) => {
          const isSelected = selectedIds.includes(question.id);
          
          return (
            <Card 
              key={question.id}
              className={`bg-white/5 border transition-all cursor-pointer hover:bg-white/10 ${
                isSelected 
                  ? 'border-primary-200 bg-primary-200/10' 
                  : 'border-white/10'
              }`}
              onClick={() => toggleQuestion(question.id)}
            >
              <CardHeader>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <Badge className={getCategoryColor(question.category)}>
                        {question.category}
                      </Badge>
                      <Badge 
                        className="bg-white/10 text-white border-white/20"
                        style={{
                          borderLeft: `4px solid var(--difficulty-color)`,
                          ['--difficulty-color' as any]: getDifficultyColor(question.difficulty)
                        }}
                      >
                        {question.difficulty}
                      </Badge>
                      <div className="flex items-center gap-1 text-white/50 text-sm">
                        <Clock className="h-3 w-3" />
                        {Math.floor(question.timeLimit / 60)}m
                      </div>
                    </div>
                    
                    <CardTitle className="text-white text-lg leading-relaxed">
                      {question.text}
                    </CardTitle>
                  </div>
                  
                  {isSelected && (
                    <CheckCircle2 className="h-6 w-6 text-primary-200 flex-shrink-0" />
                  )}
                </div>
              </CardHeader>
              
              <CardContent className="space-y-3">
                {/* Skills */}
                <div className="flex flex-wrap gap-2">
                  {question.skills.map((skill) => (
                    <Badge 
                      key={skill} 
                      variant="outline"
                      className="bg-white/5 border-white/20 text-white/80"
                    >
                      <Tag className="h-3 w-3 mr-1" />
                      {skill}
                    </Badge>
                  ))}
                </div>

                {/* Expected Key Points */}
                {question.expectedKeyPoints && question.expectedKeyPoints.length > 0 && (
                  <div className="text-sm text-white/70">
                    <div className="font-medium mb-1">Key Points:</div>
                    <ul className="list-disc list-inside space-y-1">
                      {question.expectedKeyPoints.slice(0, 3).map((point, idx) => (
                        <li key={idx}>{point}</li>
                      ))}
                    </ul>
                    {question.expectedKeyPoints.length > 3 && (
                      <span className="text-white/50 text-xs">
                        +{question.expectedKeyPoints.length - 3} more points
                      </span>
                    )}
                  </div>
                )}

                {/* Follow-up Questions */}
                {question.followUpQuestions && question.followUpQuestions.length > 0 && (
                  <div className="text-sm text-white/60 italic">
                    Follow-ups: {question.followUpQuestions.length} questions available
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}

        {filteredQuestions.length === 0 && (
          <Card className="bg-white/5 border-white/10">
            <CardContent className="py-12 text-center">
              <p className="text-white/70">No questions found matching your filters.</p>
              <Button
                variant="outline"
                onClick={() => {
                  setFilter({});
                  setSearchTerm('');
                }}
                className="mt-4"
              >
                Clear Filters
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
