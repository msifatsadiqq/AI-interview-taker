"use client";

import { useState, useEffect } from "react";
import { CandidateTag } from "@/types";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { X, Plus, Search, Tag as TagIcon } from "lucide-react";
import { toast } from "sonner";

interface Props {
  candidateEmail: string;
  campaignId: string;
  companyId: string;
  userId: string;
  userName: string;
  selectedTags: string[]; // tag names
  onTagsChange: (tags: string[]) => void;
}

export default function TagSelector({
  candidateEmail,
  campaignId,
  companyId,
  userId,
  userName,
  selectedTags,
  onTagsChange,
}: Props) {
  const [allTags, setAllTags] = useState<CandidateTag[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      fetchTags();
    }
  }, [isOpen, companyId]);

  const fetchTags = async () => {
    setLoading(true);
    try {
      const response = await fetch(`/api/tags?companyId=${companyId}`);
      const data = await response.json();
      if (data.success) {
        setAllTags(data.tags);
      }
    } catch (error) {
      toast.error('Failed to fetch tags');
    } finally {
      setLoading(false);
    }
  };

  const handleAddTag = async (tag: CandidateTag) => {
    if (selectedTags.includes(tag.name)) {
      toast.info('Tag already added');
      return;
    }

    try {
      const response = await fetch('/api/tags/assign', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          candidateEmail,
          tagId: tag.id,
          campaignId,
          performedBy: userId,
          performedByName: userName,
        }),
      });

      const data = await response.json();

      if (data.success) {
        onTagsChange([...selectedTags, tag.name]);
        toast.success('Tag added');
      } else {
        toast.error(data.error || 'Failed to add tag');
      }
    } catch (error) {
      toast.error('Failed to add tag');
    }
  };

  const handleRemoveTag = async (tagName: string) => {
    const tag = allTags.find(t => t.name === tagName);
    if (!tag) return;

    try {
      const response = await fetch('/api/tags/assign', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          candidateEmail,
          tagId: tag.id,
          campaignId,
          performedBy: userId,
          performedByName: userName,
        }),
      });

      const data = await response.json();

      if (data.success) {
        onTagsChange(selectedTags.filter(t => t !== tagName));
        toast.success('Tag removed');
      } else {
        toast.error(data.error || 'Failed to remove tag');
      }
    } catch (error) {
      toast.error('Failed to remove tag');
    }
  };

  const filteredTags = allTags.filter(tag =>
    !selectedTags.includes(tag.name) &&
    (tag.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
     tag.category.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const selectedTagObjects = allTags.filter(tag => selectedTags.includes(tag.name));

  return (
    <div className="space-y-3">
      {/* Selected Tags */}
      {selectedTags.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {selectedTagObjects.map(tag => (
            <Badge
              key={tag.id}
              style={{ 
                backgroundColor: tag.color + '30', 
                color: tag.color, 
                borderColor: tag.color + '50' 
              }}
              className="pr-1 gap-1"
            >
              {tag.name}
              <button
                onClick={() => handleRemoveTag(tag.name)}
                className="ml-1 hover:bg-white/20 rounded-full p-0.5"
              >
                <X className="w-3 h-3" />
              </button>
            </Badge>
          ))}
        </div>
      )}

      {/* Add Tag Button */}
      <Button
        onClick={() => setIsOpen(!isOpen)}
        variant="outline"
        size="sm"
        className="bg-white/5 border-white/10 text-white hover:bg-white/10"
      >
        <Plus className="w-4 h-4 mr-2" />
        Add Tags
      </Button>

      {/* Tag Selector Dropdown */}
      {isOpen && (
        <div className="bg-white/5 border border-white/10 rounded-lg p-4 space-y-3">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search tags..."
              className="pl-9 bg-white/5 border-white/10 text-white text-sm"
            />
          </div>

          {/* Available Tags */}
          {loading ? (
            <div className="text-center text-gray-400 py-4">Loading...</div>
          ) : filteredTags.length === 0 ? (
            <div className="text-center text-gray-400 py-4">
              <TagIcon className="w-8 h-8 mx-auto mb-2 opacity-50" />
              <p className="text-sm">No tags available</p>
            </div>
          ) : (
            <div className="max-h-60 overflow-y-auto space-y-1">
              {filteredTags.map(tag => (
                <button
                  key={tag.id}
                  onClick={() => handleAddTag(tag)}
                  className="w-full text-left px-3 py-2 rounded-lg hover:bg-white/10 transition-colors flex items-center justify-between group"
                >
                  <div className="flex items-center gap-2">
                    <div
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: tag.color }}
                    />
                    <span className="text-white text-sm">{tag.name}</span>
                    <span className="text-gray-500 text-xs">({tag.category})</span>
                  </div>
                  <span className="text-gray-500 text-xs opacity-0 group-hover:opacity-100">
                    {tag.usageCount} uses
                  </span>
                </button>
              ))}
            </div>
          )}

          {/* Close Button */}
          <Button
            onClick={() => setIsOpen(false)}
            variant="outline"
            size="sm"
            className="w-full bg-white/5 border-white/10 text-white hover:bg-white/10"
          >
            Close
          </Button>
        </div>
      )}
    </div>
  );
}
