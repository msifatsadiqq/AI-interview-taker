"use client";

import React, { useState, useEffect } from "react";
import { CandidateTag, TagCategory } from "@/types";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { 
  Plus,
  Edit2,
  Trash2,
  Save,
  X,
  Tag as TagIcon,
  Search
} from "lucide-react";
import { toast } from "sonner";

interface Props {
  companyId: string;
  userId: string;
  userName: string;
  onTagsChange?: () => void;
}

const PREDEFINED_COLORS = [
  '#10b981', // green
  '#3b82f6', // blue
  '#8b5cf6', // purple
  '#f59e0b', // amber
  '#ef4444', // red
  '#ec4899', // pink
  '#06b6d4', // cyan
  '#84cc16', // lime
];

const CATEGORIES: { value: TagCategory; label: string }[] = [
  { value: 'skill', label: 'Skill' },
  { value: 'quality', label: 'Quality' },
  { value: 'issue', label: 'Issue' },
  { value: 'status', label: 'Status' },
  { value: 'custom', label: 'Custom' },
];

export default function TagManager({
  companyId,
  userId,
  userName,
}: Props) {
  const [tags, setTags] = useState<CandidateTag[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [newTag, setNewTag] = useState({
    name: '',
    category: 'custom' as TagCategory,
    color: PREDEFINED_COLORS[0],
    description: '',
  });

  // Memoized fetch function
  const fetchTags = React.useCallback(async () => {
    try {
      const response = await fetch(`/api/tags?companyId=${companyId}`);
      const data = await response.json();
      if (data.success) {
        setTags(data.tags);
      }
    } catch (error) {
      toast.error('Failed to fetch tags');
    } finally {
      setLoading(false);
    }
  }, [companyId]);

  useEffect(() => {
    fetchTags();
  }, [fetchTags]);

  const handleCreateTag = async () => {
    if (!newTag.name.trim()) {
      toast.error('Tag name is required');
      return;
    }

    try {
      const response = await fetch('/api/tags', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...newTag,
          companyId,
          createdBy: userId,
          createdByName: userName,
        }),
      });

      const data = await response.json();

      if (data.success) {
        toast.success('Tag created successfully');
        await fetchTags();
        setNewTag({ name: '', category: 'custom', color: PREDEFINED_COLORS[0], description: '' });
        setIsCreating(false);
      } else {
        toast.error(data.error || 'Failed to create tag');
      }
    } catch (error) {
      toast.error('Failed to create tag');
    }
  };

  const handleDeleteTag = async (tagId: string) => {
    if (!confirm('Are you sure? This will remove the tag from all candidates.')) return;

    try {
      const response = await fetch(`/api/tags/${tagId}`, {
        method: 'DELETE',
      });

      const data = await response.json();

      if (data.success) {
        toast.success('Tag deleted');
        await fetchTags();
      } else {
        toast.error(data.error || 'Failed to delete tag');
      }
    } catch (error) {
      toast.error('Failed to delete tag');
    }
  };

  const filteredTags = tags.filter(tag =>
    tag.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    tag.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const groupedTags = CATEGORIES.reduce((acc, cat) => {
    acc[cat.value] = filteredTags.filter(tag => tag.category === cat.value);
    return acc;
  }, {} as Record<TagCategory, CandidateTag[]>);

  if (loading) {
    return <div className="text-gray-400">Loading tags...</div>;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-2xl font-bold text-white">Tag Management</h3>
          <p className="text-gray-400 text-sm">Create and manage tags for candidate organization</p>
        </div>
        {!isCreating && (
          <Button
            onClick={() => setIsCreating(true)}
            className="bg-gradient-to-r from-purple-600 to-primary-600"
          >
            <Plus className="w-4 h-4 mr-2" />
            Create Tag
          </Button>
        )}
      </div>

      {/* Create Tag Form */}
      {isCreating && (
        <div className="bg-white/5 border border-white/10 rounded-lg p-6">
          <h4 className="text-lg font-semibold text-white mb-4">Create New Tag</h4>
          
          <div className="space-y-4">
            <div>
              <label className="text-sm text-gray-300 mb-2 block">Tag Name *</label>
              <Input
                value={newTag.name}
                onChange={(e) => setNewTag({ ...newTag, name: e.target.value })}
                placeholder="e.g., Strong Communication"
                className="bg-white/5 border-white/10 text-white"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm text-gray-300 mb-2 block">Category *</label>
                <select
                  value={newTag.category}
                  onChange={(e) => setNewTag({ ...newTag, category: e.target.value as TagCategory })}
                  className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white"
                >
                  {CATEGORIES.map(cat => (
                    <option key={cat.value} value={cat.value}>{cat.label}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-sm text-gray-300 mb-2 block">Color *</label>
                <div className="flex gap-2">
                  {PREDEFINED_COLORS.map(color => (
                    <button
                      key={color}
                      onClick={() => setNewTag({ ...newTag, color })}
                      className={`w-8 h-8 rounded-full border-2 ${
                        newTag.color === color ? 'border-white' : 'border-transparent'
                      }`}
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </div>
              </div>
            </div>

            <div>
              <label className="text-sm text-gray-300 mb-2 block">Description</label>
              <Input
                value={newTag.description}
                onChange={(e) => setNewTag({ ...newTag, description: e.target.value })}
                placeholder="Optional description"
                className="bg-white/5 border-white/10 text-white"
              />
            </div>

            <div className="flex gap-2">
              <Button
                onClick={handleCreateTag}
                className="bg-green-600 hover:bg-green-700 flex-1"
              >
                <Save className="w-4 h-4 mr-2" />
                Create Tag
              </Button>
              <Button
                onClick={() => {
                  setIsCreating(false);
                  setNewTag({ name: '', category: 'custom', color: PREDEFINED_COLORS[0], description: '' });
                }}
                variant="outline"
                className="bg-white/5 border-white/10 text-white hover:bg-white/10"
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
        <Input
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search tags..."
          className="pl-10 bg-white/5 border-white/10 text-white"
        />
      </div>

      {/* Tags by Category */}
      <div className="space-y-6">
        {CATEGORIES.map(category => {
          const categoryTags = groupedTags[category.value];
          if (categoryTags.length === 0) return null;

          return (
            <div key={category.value}>
              <h4 className="text-lg font-semibold text-white mb-3 flex items-center gap-2">
                <TagIcon className="w-5 h-5" />
                {category.label} ({categoryTags.length})
              </h4>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {categoryTags.map(tag => (
                  <div
                    key={tag.id}
                    className="bg-white/5 border border-white/10 rounded-lg p-4 hover:bg-white/10 transition-colors"
                  >
                    <div className="flex items-start justify-between mb-2">
                      <Badge
                        style={{ backgroundColor: tag.color + '30', color: tag.color, borderColor: tag.color + '50' }}
                        className="font-medium"
                      >
                        {tag.name}
                      </Badge>
                      <div className="flex gap-1">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => setEditingId(tag.id)}
                          className="text-gray-400 hover:text-white h-8 w-8 p-0"
                        >
                          <Edit2 className="w-3 h-3" />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleDeleteTag(tag.id)}
                          className="text-red-400 hover:text-red-300 h-8 w-8 p-0"
                        >
                          <Trash2 className="w-3 h-3" />
                        </Button>
                      </div>
                    </div>
                    
                    {tag.description && (
                      <p className="text-sm text-gray-400 mb-2">{tag.description}</p>
                    )}
                    
                    <div className="flex items-center justify-between text-xs text-gray-500">
                      <span>Used {tag.usageCount} times</span>
                      {!tag.autoGenerated && (
                        <span>by {tag.createdByName}</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {filteredTags.length === 0 && (
        <div className="bg-white/5 border border-white/10 rounded-lg p-12 text-center">
          <TagIcon className="w-12 h-12 text-gray-600 mx-auto mb-4" />
          <div className="text-gray-400 mb-2">No tags found</div>
          <p className="text-gray-500 text-sm">Create your first tag to get started</p>
        </div>
      )}
    </div>
  );
}
