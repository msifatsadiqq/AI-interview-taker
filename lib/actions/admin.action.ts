"use server";

import { db } from "@/firebase/admin";
import { requireSuperAdmin } from "@/lib/middleware/adminAuth";
import { logAdminAction } from "./audit.action";
import type { 
  AdminStats, 
  CompanyWithDetails, 
  CampaignWithCompany, 
  UserWithCompanies,
  AdminFilters 
} from "@/types/admin";

/**
 * Get admin dashboard statistics
 */
export async function getAdminStats(): Promise<{ success: boolean; stats?: AdminStats; error?: string }> {
  try {
    await requireSuperAdmin();

    const now = new Date();
    const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();

    // Get all collections counts
    const [
      companiesSnapshot,
      campaignsSnapshot,
      membersSnapshot,
      activeCampaignsSnapshot,
      companiesThisMonthSnapshot,
      campaignsThisMonthSnapshot,
      proctoringSessionsSnapshot,
      flaggedSessionsSnapshot,
    ] = await Promise.all([
      db.collection("companies").get(),
      db.collection("job-campaigns").get(),
      db.collection("company-members").get(),
      db.collection("job-campaigns").where("status", "==", "active").get(),
      db.collection("companies").where("createdAt", ">=", firstDayOfMonth).get(),
      db.collection("job-campaigns").where("createdAt", ">=", firstDayOfMonth).get(),
      db.collection("proctoring-sessions").get(),
      db.collection("proctoring-sessions").where("flagged", "==", true).get(),
    ]);

    // Count unique users from company members
    const uniqueUsers = new Set(membersSnapshot.docs.map(doc => doc.data().userId));

    const stats: AdminStats = {
      totalCompanies: companiesSnapshot.size,
      totalCampaigns: campaignsSnapshot.size,
      totalUsers: uniqueUsers.size,
      activeCampaigns: activeCampaignsSnapshot.size,
      companiesCreatedThisMonth: companiesThisMonthSnapshot.size,
      campaignsCreatedThisMonth: campaignsThisMonthSnapshot.size,
      usersJoinedThisMonth: 0, // Would need users collection to track this
      totalProctoredSessions: proctoringSessionsSnapshot.size,
      flaggedSessions: flaggedSessionsSnapshot.size,
    };

    return { success: true, stats };
  } catch (error: any) {
    console.error("Error fetching admin stats:", error);
    return { success: false, error: error.message || "Failed to fetch stats" };
  }
}

/**
 * Get all companies with details (admin only)
 */
export async function getAllCompanies(
  filters?: AdminFilters
): Promise<{ success: boolean; companies?: CompanyWithDetails[]; error?: string }> {
  try {
    const admin = await requireSuperAdmin();

    let query = db.collection("companies").orderBy("createdAt", "desc");

    if (filters?.limit) {
      query = query.limit(filters.limit) as any;
    }

    if (filters?.offset) {
      query = query.offset(filters.offset) as any;
    }

    const snapshot = await query.get();

    const companies: CompanyWithDetails[] = await Promise.all(
      snapshot.docs.map(async (doc) => {
        const data = doc.data();
        
        // Get member count
        const membersSnapshot = await db
          .collection("company-members")
          .where("companyId", "==", doc.id)
          .get();

        // Get campaign count
        const campaignsSnapshot = await db
          .collection("job-campaigns")
          .where("companyId", "==", doc.id)
          .get();

        return {
          id: doc.id,
          name: data.name || "",
          slug: data.slug || "",
          ownerId: data.ownerId || "",
          ownerEmail: data.ownerEmail,
          ownerName: data.ownerName,
          createdAt: data.createdAt || "",
          memberCount: membersSnapshot.size,
          campaignCount: campaignsSnapshot.size,
          status: data.status || "active",
        };
      })
    );

    // Apply search filter if provided
    let filteredCompanies = companies;
    if (filters?.search) {
      const searchLower = filters.search.toLowerCase();
      filteredCompanies = companies.filter(
        (c) =>
          c.name.toLowerCase().includes(searchLower) ||
          c.ownerEmail?.toLowerCase().includes(searchLower) ||
          c.slug.toLowerCase().includes(searchLower)
      );
    }

    await logAdminAction(
      admin.userId,
      admin.email,
      "company.view",
      "company",
      "all",
      { count: filteredCompanies.length }
    );

    return { success: true, companies: filteredCompanies };
  } catch (error: any) {
    console.error("Error fetching companies:", error);
    return { success: false, error: error.message || "Failed to fetch companies" };
  }
}

/**
 * Get all campaigns across companies (admin only)
 */
export async function getAllCampaigns(
  filters?: AdminFilters
): Promise<{ success: boolean; campaigns?: CampaignWithCompany[]; error?: string }> {
  try {
    const admin = await requireSuperAdmin();

    let query = db.collection("job-campaigns").orderBy("createdAt", "desc");

    if (filters?.status) {
      query = query.where("status", "==", filters.status) as any;
    }

    if (filters?.companyId) {
      query = query.where("companyId", "==", filters.companyId) as any;
    }

    if (filters?.limit) {
      query = query.limit(filters.limit) as any;
    }

    const snapshot = await query.get();

    // Get all unique company IDs
    const companyIds = [...new Set(snapshot.docs.map(doc => doc.data().companyId))];
    
    // Fetch company names
    const companyNames: Record<string, string> = {};
    await Promise.all(
      companyIds.map(async (companyId) => {
        if (companyId) {
          const companyDoc = await db.collection("companies").doc(companyId).get();
          if (companyDoc.exists) {
            companyNames[companyId] = companyDoc.data()?.name || "Unknown";
          }
        }
      })
    );

    const campaigns: CampaignWithCompany[] = snapshot.docs.map((doc) => {
      const data = doc.data();
      return {
        id: doc.id,
        title: data.title || "",
        jobTitle: data.jobTitle || "",
        status: data.status || "",
        companyId: data.companyId || "",
        companyName: companyNames[data.companyId] || "Unknown Company",
        userId: data.userId || "",
        creatorEmail: data.creatorEmail,
        totalInvitations: data.totalInvitations || 0,
        completedInterviews: data.completedInterviews || 0,
        createdAt: data.createdAt || "",
        updatedAt: data.updatedAt || "",
      };
    });

    // Apply search filter
    let filteredCampaigns = campaigns;
    if (filters?.search) {
      const searchLower = filters.search.toLowerCase();
      filteredCampaigns = campaigns.filter(
        (c) =>
          c.title.toLowerCase().includes(searchLower) ||
          c.jobTitle.toLowerCase().includes(searchLower) ||
          c.companyName.toLowerCase().includes(searchLower)
      );
    }

    await logAdminAction(
      admin.userId,
      admin.email,
      "campaign.view",
      "campaign",
      "all",
      { count: filteredCampaigns.length, filters }
    );

    return { success: true, campaigns: filteredCampaigns };
  } catch (error: any) {
    console.error("Error fetching campaigns:", error);
    return { success: false, error: error.message || "Failed to fetch campaigns" };
  }
}

/**
 * Get all users with their companies (admin only)
 */
export async function getAllUsers(
  filters?: AdminFilters
): Promise<{ success: boolean; users?: UserWithCompanies[]; error?: string }> {
  try {
    const admin = await requireSuperAdmin();

    // Get all company members
    const membersSnapshot = await db.collection("company-members").get();

    // Group by user
    const userMap = new Map<string, UserWithCompanies>();

    for (const doc of membersSnapshot.docs) {
      const data = doc.data();
      const userId = data.userId;

      if (!userMap.has(userId)) {
        // Initialize user
        userMap.set(userId, {
          userId,
          email: data.userEmail || "",
          name: data.userName || "",
          createdAt: data.joinedAt || "",
          companies: [],
          totalCampaigns: 0,
          status: "active",
        });
      }

      const user = userMap.get(userId)!;
      
      // Get company name
      const companyDoc = await db.collection("companies").doc(data.companyId).get();
      const companyName = companyDoc.exists ? companyDoc.data()?.name : "Unknown";

      user.companies.push({
        companyId: data.companyId,
        companyName,
        role: data.role || "",
      });
    }

    // Get campaign counts for each user
    const campaignsSnapshot = await db.collection("job-campaigns").get();
    const userCampaignCounts = new Map<string, number>();

    campaignsSnapshot.docs.forEach((doc) => {
      const userId = doc.data().userId;
      userCampaignCounts.set(userId, (userCampaignCounts.get(userId) || 0) + 1);
    });

    // Apply campaign counts
    userMap.forEach((user) => {
      user.totalCampaigns = userCampaignCounts.get(user.userId) || 0;
    });

    let users = Array.from(userMap.values());

    // Apply search filter
    if (filters?.search) {
      const searchLower = filters.search.toLowerCase();
      users = users.filter(
        (u) =>
          u.email.toLowerCase().includes(searchLower) ||
          u.name.toLowerCase().includes(searchLower)
      );
    }

    // Apply limit
    if (filters?.limit) {
      users = users.slice(0, filters.limit);
    }

    await logAdminAction(
      admin.userId,
      admin.email,
      "user.view",
      "user",
      "all",
      { count: users.length }
    );

    return { success: true, users };
  } catch (error: any) {
    console.error("Error fetching users:", error);
    return { success: false, error: error.message || "Failed to fetch users" };
  }
}

/**
 * Delete a company (admin only)
 */
export async function adminDeleteCompany(
  companyId: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const admin = await requireSuperAdmin();

    // Get company details for logging
    const companyDoc = await db.collection("companies").doc(companyId).get();
    if (!companyDoc.exists) {
      return { success: false, error: "Company not found" };
    }

    const companyName = companyDoc.data()?.name;

    // Delete company (in production, consider soft delete)
    await db.collection("companies").doc(companyId).delete();

    await logAdminAction(
      admin.userId,
      admin.email,
      "company.delete",
      "company",
      companyId,
      { companyName },
      companyName
    );

    return { success: true };
  } catch (error: any) {
    console.error("Error deleting company:", error);
    return { success: false, error: error.message || "Failed to delete company" };
  }
}

/**
 * Update company details (admin only)
 */
export async function adminUpdateCompany(
  companyId: string,
  updates: Partial<{ name: string; slug: string; status: string }>
): Promise<{ success: boolean; error?: string }> {
  try {
    const admin = await requireSuperAdmin();

    const companyDoc = await db.collection("companies").doc(companyId).get();
    if (!companyDoc.exists) {
      return { success: false, error: "Company not found" };
    }

    await db.collection("companies").doc(companyId).update({
      ...updates,
      updatedAt: new Date().toISOString(),
    });

    await logAdminAction(
      admin.userId,
      admin.email,
      "company.update",
      "company",
      companyId,
      { updates },
      companyDoc.data()?.name
    );

    return { success: true };
  } catch (error: any) {
    console.error("Error updating company:", error);
    return { success: false, error: error.message || "Failed to update company" };
  }
}

/**
 * Delete a campaign (admin only)
 */
export async function adminDeleteCampaign(
  campaignId: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const admin = await requireSuperAdmin();

    const campaignDoc = await db.collection("job-campaigns").doc(campaignId).get();
    if (!campaignDoc.exists) {
      return { success: false, error: "Campaign not found" };
    }

    const campaignTitle = campaignDoc.data()?.title;

    await db.collection("job-campaigns").doc(campaignId).delete();

    await logAdminAction(
      admin.userId,
      admin.email,
      "campaign.delete",
      "campaign",
      campaignId,
      { campaignTitle },
      campaignTitle
    );

    return { success: true };
  } catch (error: any) {
    console.error("Error deleting campaign:", error);
    return { success: false, error: error.message || "Failed to delete campaign" };
  }
}

/**
 * Suspend/Activate a user (admin only)
 */
export async function adminToggleUserStatus(
  userId: string,
  suspend: boolean
): Promise<{ success: boolean; error?: string }> {
  try {
    const admin = await requireSuperAdmin();

    // In a real implementation, you'd update a users collection
    // For now, we'll log the action
    await logAdminAction(
      admin.userId,
      admin.email,
      suspend ? "user.suspend" : "user.activate",
      "user",
      userId,
      { action: suspend ? "suspend" : "activate" }
    );

    return { success: true };
  } catch (error: any) {
    console.error("Error toggling user status:", error);
    return { success: false, error: error.message || "Failed to update user status" };
  }
}
