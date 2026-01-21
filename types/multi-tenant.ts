// Multi-tenant type definitions
// These interfaces model company-level (tenant) abstraction.
// NOTE: Firestore documents will often omit the id field in creation.

export interface Company {
  id: string;
  name: string;
  slug: string; // unique slug for URLs
  ownerUserId: string;
  status: 'active' | 'suspended' | 'archived';
  createdAt: string;
  updatedAt: string;
}

export interface CompanyMember {
  id: string;
  companyId: string;
  userId: string;
  roles: CompanyRole[]; // may contain multiple granular roles
  invitationStatus: 'pending' | 'accepted' | 'revoked';
  addedByUserId: string;
  createdAt: string;
  updatedAt: string;
}

export type CompanyRole = 'owner' | 'admin' | 'hr' | 'interviewer' | 'analyst' | 'billing';

export interface CompanyInvitation {
  id: string;
  companyId: string;
  email: string;
  roles: CompanyRole[];
  token: string;
  expiresAt: string;
  status: 'pending' | 'accepted' | 'expired' | 'revoked';
  createdAt: string;
  updatedAt: string;
}

export interface CompanySettings {
  id: string; // companyId
  logoUrl?: string;
  primaryColor?: string;
  accentColor?: string;
  darkModePreferred?: boolean;
  emailFromName?: string;
  emailReplyTo?: string;
  customDomain?: string;
  brandingEnabled: boolean;
  updatedAt: string;
}

export interface CompanyBilling {
  id: string; // companyId
  stripeCustomerId?: string;
  stripeSubscriptionId?: string;
  subscriptionTier: 'free' | 'pro' | 'enterprise';
  seatsPurchased: number;
  seatsUsed: number; // derived from member count
  status: 'active' | 'past_due' | 'canceled';
  renewalDate?: string; // ISO date
  createdAt: string;
  updatedAt: string;
}

export interface CompanyUsageSnapshot {
  companyId: string;
  interviewsUsed: number;
  campaignsActive: number;
  candidatesInvited: number;
  generatedAt: string;
}

// Authorization descriptor returned by helper
export interface CompanyAuthorizationContext {
  companyId: string;
  userId: string;
  roles: CompanyRole[];
  isOwner: boolean;
  hasRole: (role: CompanyRole) => boolean;
  hasAnyRole: (roles: CompanyRole[]) => boolean;
}

// Permission enum list for future granular action gating
export type CompanyPermission =
  | 'company.manage'
  | 'company.branding.update'
  | 'company.billing.view'
  | 'company.billing.manage'
  | 'company.members.invite'
  | 'company.members.remove'
  | 'campaign.create'
  | 'campaign.update'
  | 'campaign.pause'
  | 'campaign.read'
  | 'invitation.create'
  | 'invitation.read'
  | 'interview.read'
  | 'analytics.read';

export interface RolePermissionMap {
  role: CompanyRole;
  permissions: CompanyPermission[];
}

export const ROLE_PERMISSION_MAP: RolePermissionMap[] = [
  {
    role: 'owner',
    permissions: [
      'company.manage',
      'company.branding.update',
      'company.billing.view',
      'company.billing.manage',
      'company.members.invite',
      'company.members.remove',
      'campaign.create',
      'campaign.update',
      'campaign.pause',
      'campaign.read',
      'invitation.create',
      'invitation.read',
      'interview.read',
      'analytics.read'
    ]
  },
  {
    role: 'admin',
    permissions: [
      'company.manage',
      'company.branding.update',
      'company.billing.view',
      'company.members.invite',
      'company.members.remove',
      'campaign.create',
      'campaign.update',
      'campaign.pause',
      'campaign.read',
      'invitation.create',
      'invitation.read',
      'interview.read',
      'analytics.read'
    ]
  },
  {
    role: 'hr',
    permissions: [
      'campaign.create',
      'campaign.update',
      'campaign.pause',
      'campaign.read',
      'invitation.create',
      'invitation.read',
      'interview.read',
      'analytics.read'
    ]
  },
  {
    role: 'interviewer',
    permissions: [
      'campaign.read',
      'invitation.read',
      'interview.read'
    ]
  },
  {
    role: 'analyst',
    permissions: [
      'campaign.read',
      'invitation.read',
      'interview.read',
      'analytics.read'
    ]
  },
  {
    role: 'billing',
    permissions: [
      'company.billing.view',
      'company.billing.manage'
    ]
  }
];
