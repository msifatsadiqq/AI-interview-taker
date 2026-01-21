"use client";

import { useState, useEffect } from "react";
import { HRNote } from "@/types";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Plus,
  Pin,
  Lock,
  Edit2,
  Trash2,
  Save,
  X
} from "lucide-react";
import { toast } from "sonner";

interface Props {
  candidateEmail: string;
  campaignId?: string;
  userId: string;
  userName: string;
  initialNotes: HRNote[];
  onNotesChange?: () => void;
}

export default function HRNotesPanel({
  candidateEmail,
  campaignId = 'unknown',
  userId,
  userName,
  initialNotes,
}: Props) {
  const [notes, setNotes] = useState<HRNote[]>(initialNotes);
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [newNote, setNewNote] = useState({
    note: '',
    category: 'general' as 'general' | 'strength' | 'concern' | 'follow-up' | 'feedback',
    isPrivate: false,
    pinned: false,
  });

  useEffect(() => {
    setNotes(initialNotes);
  }, [initialNotes]);

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'strength':
        return 'bg-green-500/20 text-green-400 border-green-500/30';
      case 'concern':
        return 'bg-red-500/20 text-red-400 border-red-500/30';
      case 'follow-up':
        return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30';
      case 'feedback':
        return 'bg-blue-500/20 text-blue-400 border-blue-500/30';
      default:
        return 'bg-gray-500/20 text-gray-400 border-gray-500/30';
    }
  };

  const handleAddNote = async () => {
    if (!newNote.note.trim()) {
      toast.error('Please enter a note');
      return;
    }

    try {
      const response = await fetch('/api/hr-notes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          candidateEmail,
          campaignId,
          ...newNote,
          createdBy: userId,
          createdByName: userName,
        }),
      });

      const data = await response.json();

      if (data.success) {
        toast.success('Note added successfully');
        const newNoteData: HRNote = {
          id: data.noteId,
          candidateEmail,
          campaignId,
          ...newNote,
          createdBy: userId,
          createdByName: userName,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        setNotes([...notes, newNoteData]);
        setNewNote({ note: '', category: 'general', isPrivate: false, pinned: false });
        setIsAdding(false);
      } else {
        toast.error(data.error || 'Failed to add note');
      }
    } catch (error) {
      toast.error('Failed to add note');
    }
  };

  const handleDeleteNote = async (noteId: string) => {
    if (!confirm('Are you sure you want to delete this note?')) return;

    try {
      const response = await fetch(`/api/hr-notes/${noteId}`, {
        method: 'DELETE',
      });

      const data = await response.json();

      if (data.success) {
        toast.success('Note deleted');
        setNotes(notes.filter(n => n.id !== noteId));
      } else {
        toast.error(data.error || 'Failed to delete note');
      }
    } catch (error) {
      toast.error('Failed to delete note');
    }
  };

  const handleTogglePin = async (noteId: string) => {
    try {
      const response = await fetch(`/api/hr-notes/${noteId}/pin`, {
        method: 'PATCH',
      });

      const data = await response.json();

      if (data.success) {
        setNotes(notes.map(n => 
          n.id === noteId ? { ...n, pinned: !n.pinned } : n
        ));
        toast.success('Note updated');
      } else {
        toast.error(data.error || 'Failed to update note');
      }
    } catch (error) {
      toast.error('Failed to update note');
    }
  };

  // Sort: Pinned first, then by date
  const sortedNotes = [...notes].sort((a, b) => {
    if (a.pinned && !b.pinned) return -1;
    if (!a.pinned && b.pinned) return 1;
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });

  return (
    <div className="space-y-4">
      {/* Add Note Button */}
      {!isAdding && (
        <Button
          onClick={() => setIsAdding(true)}
          className="bg-gradient-to-r from-purple-600 to-primary-600 hover:from-purple-700 hover:to-primary-700 w-full"
        >
          <Plus className="w-4 h-4 mr-2" />
          Add Note
        </Button>
      )}

      {/* Add Note Form */}
      {isAdding && (
        <div className="bg-white/5 border border-white/10 rounded-lg p-4">
          <textarea
            value={newNote.note}
            onChange={(e) => setNewNote({ ...newNote, note: e.target.value })}
            placeholder="Enter your note..."
            className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white placeholder:text-gray-400 min-h-[100px] mb-3"
          />
          
          <div className="flex flex-wrap gap-2 mb-3">
            <select
              value={newNote.category}
              onChange={(e) => setNewNote({ ...newNote, category: e.target.value as any })}
              className="bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white"
            >
              <option value="general">General</option>
              <option value="strength">Strength</option>
              <option value="concern">Concern</option>
              <option value="follow-up">Follow-up</option>
              <option value="feedback">Feedback</option>
            </select>

            <label className="flex items-center gap-2 bg-white/5 border border-white/10 rounded-lg px-3 py-2 cursor-pointer">
              <input
                type="checkbox"
                checked={newNote.isPrivate}
                onChange={(e) => setNewNote({ ...newNote, isPrivate: e.target.checked })}
                className="w-4 h-4"
              />
              <Lock className="w-4 h-4 text-gray-400" />
              <span className="text-white text-sm">Private</span>
            </label>

            <label className="flex items-center gap-2 bg-white/5 border border-white/10 rounded-lg px-3 py-2 cursor-pointer">
              <input
                type="checkbox"
                checked={newNote.pinned}
                onChange={(e) => setNewNote({ ...newNote, pinned: e.target.checked })}
                className="w-4 h-4"
              />
              <Pin className="w-4 h-4 text-gray-400" />
              <span className="text-white text-sm">Pin</span>
            </label>
          </div>

          <div className="flex gap-2">
            <Button
              onClick={handleAddNote}
              className="bg-green-600 hover:bg-green-700 flex-1"
            >
              <Save className="w-4 h-4 mr-2" />
              Save Note
            </Button>
            <Button
              onClick={() => {
                setIsAdding(false);
                setNewNote({ note: '', category: 'general', isPrivate: false, pinned: false });
              }}
              variant="outline"
              className="bg-white/5 border-white/10 text-white hover:bg-white/10"
            >
              <X className="w-4 h-4" />
            </Button>
          </div>
        </div>
      )}

      {/* Notes List */}
      {sortedNotes.length === 0 ? (
        <div className="bg-white/5 border border-white/10 rounded-lg p-8 text-center">
          <div className="text-gray-400">No notes yet</div>
          <p className="text-gray-500 text-sm mt-2">Add notes to track important information about this candidate</p>
        </div>
      ) : (
        <div className="space-y-3">
          {sortedNotes.map((note) => (
            <div
              key={note.id}
              className={`bg-white/5 border rounded-lg p-4 ${
                note.pinned ? 'border-yellow-500/50' : 'border-white/10'
              }`}
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-2 flex-wrap">
                  <Badge className={getCategoryColor(note.category || 'general')}>
                    {note.category || 'general'}
                  </Badge>
                  {note.isPrivate && (
                    <Badge variant="outline" className="bg-gray-500/20 text-gray-400 border-gray-500/30">
                      <Lock className="w-3 h-3 mr-1" />
                      Private
                    </Badge>
                  )}
                  {note.pinned && (
                    <Badge variant="outline" className="bg-yellow-500/20 text-yellow-400 border-yellow-500/30">
                      <Pin className="w-3 h-3 mr-1" />
                      Pinned
                    </Badge>
                  )}
                </div>

                {note.createdBy === userId && (
                  <div className="flex gap-1">
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => handleTogglePin(note.id)}
                      className="text-gray-400 hover:text-white"
                    >
                      <Pin className="w-4 h-4" />
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => setEditingId(note.id)}
                      className="text-gray-400 hover:text-white"
                    >
                      <Edit2 className="w-4 h-4" />
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => handleDeleteNote(note.id)}
                      className="text-red-400 hover:text-red-300"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                )}
              </div>

              <p className="text-gray-300 whitespace-pre-wrap mb-3">{note.note}</p>

              <div className="flex items-center justify-between text-sm text-gray-400">
                <div>
                  <span className="font-medium text-gray-300">{note.createdByName}</span>
                  {note.createdByRole && <span> • {note.createdByRole}</span>}
                </div>
                <div>
                  {new Date(note.createdAt).toLocaleString()}
                </div>
              </div>

              {note.lastEditedAt && (
                <div className="text-xs text-gray-500 mt-1">
                  Last edited: {new Date(note.lastEditedAt).toLocaleString()}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
