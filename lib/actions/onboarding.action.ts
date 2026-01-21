"use server";

import { db } from "@/firebase/admin";
import { OnboardingState } from "@/types/onboarding.d";

/**
 * Get onboarding state for a user
 */
export async function getOnboardingState(userId: string): Promise<OnboardingState | null> {
  try {
    const doc = await db.collection("onboarding").doc(userId).get();
    
    if (!doc.exists) {
      return null;
    }
    
    return doc.data() as OnboardingState;
  } catch (error) {
    console.error("Error getting onboarding state:", error);
    return null;
  }
}

/**
 * Create initial onboarding state
 */
export async function createOnboardingState(userId: string): Promise<{ success: boolean; error?: string }> {
  try {
    const initialState: OnboardingState = {
      userId,
      completedSteps: [],
      currentStep: 0,
      isComplete: false,
      startedAt: new Date().toISOString(),
    };
    
    await db.collection("onboarding").doc(userId).set(initialState);
    
    return { success: true };
  } catch (error) {
    console.error("Error creating onboarding state:", error);
    return { success: false, error: (error as Error).message };
  }
}

/**
 * Update onboarding step
 */
export async function updateOnboardingStep(
  userId: string,
  stepId: string,
  data?: Partial<OnboardingState>
): Promise<{ success: boolean; error?: string }> {
  try {
    const docRef = db.collection("onboarding").doc(userId);
    const doc = await docRef.get();
    
    if (!doc.exists) {
      // Create initial state if doesn't exist
      await createOnboardingState(userId);
    }
    
    const currentState = doc.data() as OnboardingState;
    const completedSteps = [...(currentState?.completedSteps || [])];
    
    if (!completedSteps.includes(stepId)) {
      completedSteps.push(stepId);
    }
    
    await docRef.update({
      completedSteps,
      currentStep: completedSteps.length,
      ...data,
    });
    
    return { success: true };
  } catch (error) {
    console.error("Error updating onboarding step:", error);
    return { success: false, error: (error as Error).message };
  }
}

/**
 * Complete onboarding
 */
export async function completeOnboarding(userId: string): Promise<{ success: boolean; error?: string }> {
  try {
    await db.collection("onboarding").doc(userId).update({
      isComplete: true,
      completedAt: new Date().toISOString(),
    });
    
    return { success: true };
  } catch (error) {
    console.error("Error completing onboarding:", error);
    return { success: false, error: (error as Error).message };
  }
}

/**
 * Check if user needs onboarding
 */
export async function needsOnboarding(userId: string): Promise<boolean> {
  try {
    const state = await getOnboardingState(userId);
    
    // No state = needs onboarding
    if (!state) return true;
    
    // Not complete = needs onboarding
    return !state.isComplete;
  } catch (error) {
    console.error("Error checking onboarding:", error);
    return false;
  }
}
