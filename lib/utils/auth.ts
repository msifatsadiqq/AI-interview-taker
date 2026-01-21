/**
 * Authentication utility functions
 * Standardizes user ID retrieval across the codebase
 */

import { auth } from '@/firebase/client';

/**
 * Get the current authenticated user's ID
 * @returns Firebase user UID (28 characters)
 * @throws Error if user is not authenticated
 */
export function getCurrentUserId(): string {
  const user = auth.currentUser;
  
  if (!user) {
    throw new Error('User not authenticated. Please sign in to continue.');
  }
  
  return user.uid; // Firebase UID format: 28 alphanumeric characters
}

/**
 * Get the current authenticated user's email
 * @returns User email address
 * @throws Error if user is not authenticated
 */
export function getCurrentUserEmail(): string {
  const user = auth.currentUser;
  
  if (!user || !user.email) {
    throw new Error('User email not available. Please sign in to continue.');
  }
  
  return user.email;
}

/**
 * Check if user is currently authenticated
 * @returns Boolean indicating authentication status
 */
export function isUserAuthenticated(): boolean {
  return auth.currentUser !== null;
}

/**
 * Get the current user object (if authenticated)
 * @returns Firebase User object or null
 */
export function getCurrentUser() {
  return auth.currentUser;
}

/**
 * Validate if a string is a valid Firebase UID format
 * Firebase UIDs are 28 characters: alphanumeric
 * @param uid The UID to validate
 * @returns Boolean indicating if UID is valid format
 */
export function isValidFirebaseUid(uid: string): boolean {
  // Firebase UIDs are exactly 28 characters, alphanumeric
  const firebaseUidRegex = /^[A-Za-z0-9]{28}$/;
  return firebaseUidRegex.test(uid);
}
