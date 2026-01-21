"use server";

import { db } from "@/firebase/admin";
import { UserPreferences } from "@/types";

// Get user preferences
export async function getUserPreferences(
  userId: string
): Promise<{ success: boolean; error?: string; preferences?: UserPreferences }> {
  try {
    const doc = await db.collection('user-preferences').doc(userId).get();

    if (!doc.exists) {
      // Return default preferences
      const defaultPrefs = getDefaultPreferences(userId);
      return { success: true, preferences: { id: userId, ...defaultPrefs } as UserPreferences };
    }

    const preferences = {
      id: doc.id,
      ...doc.data(),
    } as UserPreferences;

    return { success: true, preferences };
  } catch (error: any) {
    console.error('Failed to get user preferences:', error);
    return {
      success: false,
      error: error.message || 'Failed to fetch preferences',
    };
  }
}

// Update user preferences
export async function updateUserPreferences(
  userId: string,
  updates: Partial<UserPreferences>
): Promise<{ success: boolean; error?: string }> {
  try {
    const docRef = db.collection('user-preferences').doc(userId);
    const doc = await docRef.get();

    if (!doc.exists) {
      // Create new preferences document
      const defaultPrefs = getDefaultPreferences(userId);
      const newPrefs = { ...defaultPrefs, ...updates, updatedAt: new Date().toISOString() };
      await docRef.set(newPrefs);
    } else {
      // Update existing preferences
      await docRef.update({
        ...updates,
        updatedAt: new Date().toISOString(),
      });
    }

    return { success: true };
  } catch (error: any) {
    console.error('Failed to update user preferences:', error);
    return {
      success: false,
      error: error.message || 'Failed to update preferences',
    };
  }
}

// Save filter preset
export async function saveFilterPreset(
  userId: string,
  presetName: string,
  filters: Record<string, any>
): Promise<{ success: boolean; error?: string }> {
  try {
    const { success, preferences } = await getUserPreferences(userId);
    
    if (!success || !preferences) {
      return { success: false, error: 'Failed to load preferences' };
    }

    const existingPresets = preferences.savedFilterPresets || [];
    
    // Check if preset with same name exists
    const existingIndex = existingPresets.findIndex(p => p.name === presetName);
    
    if (existingIndex >= 0) {
      // Update existing preset
      existingPresets[existingIndex] = { name: presetName, filters };
    } else {
      // Add new preset
      existingPresets.push({ name: presetName, filters });
    }

    await updateUserPreferences(userId, {
      savedFilterPresets: existingPresets,
    });

    return { success: true };
  } catch (error: any) {
    console.error('Failed to save filter preset:', error);
    return {
      success: false,
      error: error.message || 'Failed to save filter preset',
    };
  }
}

// Delete filter preset
export async function deleteFilterPreset(
  userId: string,
  presetName: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const { success, preferences } = await getUserPreferences(userId);
    
    if (!success || !preferences) {
      return { success: false, error: 'Failed to load preferences' };
    }

    const updatedPresets = (preferences.savedFilterPresets || []).filter(
      p => p.name !== presetName
    );

    await updateUserPreferences(userId, {
      savedFilterPresets: updatedPresets,
    });

    return { success: true };
  } catch (error: any) {
    console.error('Failed to delete filter preset:', error);
    return {
      success: false,
      error: error.message || 'Failed to delete filter preset',
    };
  }
}

// Reset preferences to default
export async function resetPreferences(
  userId: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const defaultPrefs = getDefaultPreferences(userId);
    await db.collection('user-preferences').doc(userId).set(defaultPrefs);

    return { success: true };
  } catch (error: any) {
    console.error('Failed to reset preferences:', error);
    return {
      success: false,
      error: error.message || 'Failed to reset preferences',
    };
  }
}

// Get default preferences
function getDefaultPreferences(userId: string): Omit<UserPreferences, 'id' | 'companyId'> & { companyId: string } {
  return {
    userId,
    companyId: '', // Will be set when user joins a company
    
    // Display preferences
    theme: 'dark',
    density: 'comfortable',
    
    // Table preferences
    candidateTableColumns: [
      'email',
      'name',
      'status',
      'averageScore',
      'totalInterviews',
      'safeZone',
      'tags',
      'createdAt',
    ],
    defaultCandidateView: 'table',
    candidatesPerPage: 25,
    
    // Filters & sorting
    defaultFilters: {},
    savedFilterPresets: [],
    defaultSort: {
      field: 'createdAt',
      order: 'desc',
    },
    
    // Notification preferences
    notificationPreferences: {
      email: true,
      inApp: true,
      push: false,
      digest: 'daily',
      types: [
        'interview_complete',
        'new_candidate',
        'high_score_candidate',
        'safe_zone_full',
      ],
      quietHoursStart: '22:00',
      quietHoursEnd: '08:00',
    },
    
    // Auto-archive rules
    autoArchiveRules: {
      enabled: false,
      archiveAfterDays: 90,
      archiveRejected: false,
      archiveExpired: false,
    },
    
    // Scoring preferences
    customScoringCriteria: {},
    scoringWeights: {
      technical: 30,
      communication: 25,
      cultural: 25,
      experience: 20,
    },
    
    // Dashboard preferences
    dashboardWidgets: [
      'overview-stats',
      'recent-candidates',
      'safe-zone',
      'campaigns',
    ],
    dashboardLayout: {},
    
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}
