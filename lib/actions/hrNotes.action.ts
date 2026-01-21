"use server";

import { db } from "@/firebase/admin";
import { HRNote } from "@/types";
import { logActivity } from "./activityLog.action";

// Create HR note
export async function createHRNote(
  candidateEmail: string,
  campaignId: string,
  note: string,
  isPrivate: boolean,
  pinned: boolean,
  category: 'general' | 'strength' | 'concern' | 'follow-up' | 'feedback',
  createdBy: string,
  createdByName: string,
  createdByRole?: string
): Promise<{ success: boolean; error?: string; noteId?: string }> {
  try {
    const now = new Date().toISOString();

    const hrNote: Omit<HRNote, 'id'> = {
      candidateEmail,
      campaignId,
      note,
      isPrivate,
      pinned,
      category,
      createdBy,
      createdByName,
      createdByRole,
      createdAt: now,
      updatedAt: now,
    };

    const docRef = await db.collection('hr-notes').add(hrNote);

    // Log activity
    await logActivity(
      candidateEmail,
      campaignId,
      'note_added',
      createdBy,
      createdByName,
      { category, isPrivate, pinned }
    );

    return { success: true, noteId: docRef.id };
  } catch (error: any) {
    console.error('Failed to create HR note:', error);
    return {
      success: false,
      error: error.message || 'Failed to create note',
    };
  }
}

// Get HR notes for a candidate
export async function getHRNotes(
  candidateEmail: string,
  userId: string,
  campaignId?: string
): Promise<{
  notes: HRNote[];
  success: boolean;
  error?: string;
}> {
  try {
    let query = db
      .collection('hr-notes')
      .where('candidateEmail', '==', candidateEmail);

    if (campaignId) {
      query = query.where('campaignId', '==', campaignId);
    }

    const snapshot = await query.orderBy('createdAt', 'desc').get();

    // Filter out private notes that don't belong to the current user
    const notes = snapshot.docs
      .map(doc => ({ id: doc.id, ...doc.data() } as HRNote))
      .filter(note => !note.isPrivate || note.createdBy === userId);

    return { notes, success: true };
  } catch (error: any) {
    console.error('Failed to get HR notes:', error);
    return {
      notes: [],
      success: false,
      error: error.message || 'Failed to fetch notes',
    };
  }
}

// Update HR note
export async function updateHRNote(
  noteId: string,
  updates: {
    note?: string;
    isPrivate?: boolean;
    pinned?: boolean;
    category?: 'general' | 'strength' | 'concern' | 'follow-up' | 'feedback';
  },
  userId: string,
  userName: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const noteRef = db.collection('hr-notes').doc(noteId);
    const noteDoc = await noteRef.get();

    if (!noteDoc.exists) {
      return { success: false, error: 'Note not found' };
    }

    const noteData = noteDoc.data() as HRNote;

    // Check if user has permission to edit
    if (noteData.createdBy !== userId) {
      return { success: false, error: 'You do not have permission to edit this note' };
    }

    const now = new Date().toISOString();

    await noteRef.update({
      ...updates,
      lastEditedBy: userId,
      lastEditedAt: now,
      updatedAt: now,
    });

    // Log activity
    await logActivity(
      noteData.candidateEmail,
      noteData.campaignId || 'unknown',
      'note_updated',
      userId,
      userName,
      { noteId, updates }
    );

    return { success: true };
  } catch (error: any) {
    console.error('Failed to update HR note:', error);
    return {
      success: false,
      error: error.message || 'Failed to update note',
    };
  }
}

// Delete HR note
export async function deleteHRNote(
  noteId: string,
  userId: string,
  userName: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const noteRef = db.collection('hr-notes').doc(noteId);
    const noteDoc = await noteRef.get();

    if (!noteDoc.exists) {
      return { success: false, error: 'Note not found' };
    }

    const noteData = noteDoc.data() as HRNote;

    // Check if user has permission to delete
    if (noteData.createdBy !== userId) {
      return { success: false, error: 'You do not have permission to delete this note' };
    }

    await noteRef.delete();

    // Log activity
    await logActivity(
      noteData.candidateEmail,
      noteData.campaignId || 'unknown',
      'hr_update',
      userId,
      userName,
      { action: 'note_deleted', noteId }
    );

    return { success: true };
  } catch (error: any) {
    console.error('Failed to delete HR note:', error);
    return {
      success: false,
      error: error.message || 'Failed to delete note',
    };
  }
}

// Toggle note pin status
export async function toggleNotePin(
  noteId: string,
  userId: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const noteRef = db.collection('hr-notes').doc(noteId);
    const noteDoc = await noteRef.get();

    if (!noteDoc.exists) {
      return { success: false, error: 'Note not found' };
    }

    const noteData = noteDoc.data() as HRNote;

    // Check if user has permission
    if (noteData.createdBy !== userId) {
      return { success: false, error: 'You do not have permission to modify this note' };
    }

    await noteRef.update({
      pinned: !noteData.pinned,
      updatedAt: new Date().toISOString(),
    });

    return { success: true };
  } catch (error: any) {
    console.error('Failed to toggle note pin:', error);
    return {
      success: false,
      error: error.message || 'Failed to toggle pin',
    };
  }
}
