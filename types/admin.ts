/**
 * Super Admin Types and Interfaces
 * For platform-wide administration
 */

export interface SuperAdmin {
  userId: string;
  email: string;
  name: string;
  isSuperAdmin: true;
  createdAt: string;
  lastLogin?: string;
}

export interface AuditLog {
  id?: string;
  adminId: string;
  adminEmail: string;
  action: AdminAction;
  targetType: 'company' | 'campaign' | 'user' | 'system';
  targetId: string;
  targetName?: string;
  details: Record<string, any>;
  timestamp: string;
  ipAddress?: string;
  userAgent?: string;
}

export type AdminAction =
  | 'company.create'
  | 'company.update'
  | 'company.delete'
  | 'company.view'
  | 'campaign.create'
  | 'campaign.update'
  | 'campaign.delete'
  | 'campaign.view'
  | 'user.view'
  | 'user.suspend'
  | 'user.activate'
  | 'user.delete'
  | 'system.config'
  | 'system.backup';

export interface AdminStats {
  totalCompanies: number;
  totalCampaigns: number;
  totalUsers: number;
  activeCampaigns: number;
  companiesCreatedThisMonth: number;
  campaignsCreatedThisMonth: number;
  usersJoinedThisMonth: number;
  totalProctoredSessions: number;
  flaggedSessions: number;
}

export interface CompanyWithDetails {
  id: string;
  name: string;
  slug: string;
  ownerId: string;
  ownerEmail?: string;
  ownerName?: string;
  createdAt: string;
  memberCount: number;
  campaignCount: number;
  status: 'active' | 'suspended' | 'deleted';
}

export interface CampaignWithCompany {
  id: string;
  title: string;
  jobTitle: string;
  status: string;
  companyId: string;
  companyName: string;
  userId: string;
  creatorEmail?: string;
  totalInvitations: number;
  completedInterviews: number;
  createdAt: string;
  updatedAt: string;
}

export interface UserWithCompanies {
  userId: string;
  email: string;
  name: string;
  createdAt: string;
  lastLogin?: string;
  companies: Array<{
    companyId: string;
    companyName: string;
    role: string;
  }>;
  totalCampaigns: number;
  status: 'active' | 'suspended';
  isSuperAdmin?: boolean;
}

export interface AdminFilters {
  search?: string;
  status?: string;
  dateFrom?: string;
  dateTo?: string;
  companyId?: string;
  limit?: number;
  offset?: number;
}
