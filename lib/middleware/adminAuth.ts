"use server";

import { db, auth } from "@/firebase/admin";
import { cookies } from "next/headers";

/**
 * Check if a user is a super admin
 */
export async function isSuperAdmin(userId: string): Promise<boolean> {
  try {
    const adminDoc = await db.collection("super-admins").doc(userId).get();
    
    if (!adminDoc.exists) {
      return false;
    }

    const adminData = adminDoc.data();
    return adminData?.isSuperAdmin === true;
  } catch (error) {
    console.error("Error checking super admin status:", error);
    return false;
  }
}

/**
 * Get current user from session cookie
 */
export async function getCurrentUser() {
  try {
    const cookieStore = await cookies();
    const sessionCookie = cookieStore.get("session")?.value;
    
    if (!sessionCookie) return null;
    
    const decodedClaims = await auth.verifySessionCookie(sessionCookie, true);
    return {
      id: decodedClaims.uid,
      email: decodedClaims.email || "",
      name: decodedClaims.name || "",
    };
  } catch (error) {
    return null;
  }
}

/**
 * Require super admin access - throws if not authorized
 */
export async function requireSuperAdmin(): Promise<{
  userId: string;
  email: string;
  name: string;
}> {
  const user = await getCurrentUser();
  
  if (!user) {
    throw new Error("Unauthorized: Not authenticated");
  }

  const isAdmin = await isSuperAdmin(user.id);
  
  if (!isAdmin) {
    throw new Error("Unauthorized: Super admin access required");
  }

  return {
    userId: user.id,
    email: user.email,
    name: user.name,
  };
}

/**
 * Check if current user is super admin (for UI rendering)
 */
export async function checkSuperAdminAccess(): Promise<boolean> {
  try {
    const user = await getCurrentUser();
    if (!user) return false;
    
    return await isSuperAdmin(user.id);
  } catch (error) {
    return false;
  }
}
