"use server";

import { db } from '@/firebase/admin';
import { Company, CompanyMember, CompanyInvitation, CompanyRole } from '@/types/multi-tenant';
import crypto from 'crypto';
import { requireCompanyPermission } from '@/lib/authorization/companyAuth';

interface CreateCompanyParams {
  name: string;
  ownerUserId: string;
}

export async function createCompany(params: CreateCompanyParams): Promise<{ success: boolean; companyId?: string; error?: string }> {
  try {
    const { name, ownerUserId } = params;
    if (!name || !ownerUserId) return { success: false, error: 'Missing fields' };
    const now = new Date().toISOString();
    const slugBase = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40);
    const slug = slugBase + '-' + crypto.randomBytes(3).toString('hex');

    const companyData: Omit<Company, 'id'> = {
      name,
      slug,
      ownerUserId,
      status: 'active',
      createdAt: now,
      updatedAt: now
    };

    const ref = await db.collection('companies').add(companyData);

    // Create owner membership
    const member: Omit<CompanyMember, 'id'> = {
      companyId: ref.id,
      userId: ownerUserId,
      roles: ['owner'],
      invitationStatus: 'accepted',
      addedByUserId: ownerUserId,
      createdAt: now,
      updatedAt: now
    };
    await db.collection('company-members').add(member);

    // Initialize settings doc
    await db.collection('company-settings').doc(ref.id).set({
      brandingEnabled: false,
      updatedAt: now
    });

    return { success: true, companyId: ref.id };
  } catch (error) {
    console.error('createCompany error', error);
    return { success: false, error: 'Failed to create company' };
  }
}

interface InviteMemberParams {
  companyId: string;
  userId: string; // inviter
  email: string;
  roles: CompanyRole[];
}

export async function inviteCompanyMember(params: InviteMemberParams): Promise<{ success: boolean; invitationId?: string; error?: string }> {
  try {
    const { companyId, userId, email, roles } = params;
    await requireCompanyPermission({ companyId, userId, permission: 'company.members.invite' });

    // Get company details for email
    const companyDoc = await db.collection('companies').doc(companyId).get();
    if (!companyDoc.exists) {
      return { success: false, error: 'Company not found' };
    }
    const companyData = companyDoc.data();

    // Get inviter details
    const inviterDoc = await db.collection('users').doc(userId).get();
    const inviterData = inviterDoc.exists ? inviterDoc.data() : null;
    const inviterName = inviterData?.name || inviterData?.email || 'Team Member';

    const token = crypto.randomBytes(24).toString('hex');
    const now = new Date().toISOString();
    const expiresAt = new Date(Date.now() + 1000 * 60 * 60 * 24 * 7).toISOString(); // 7 days
    
    const invitation: Omit<CompanyInvitation, 'id'> = {
      companyId,
      email: email.toLowerCase(),
      roles: roles.length ? roles : ['hr'],
      token,
      expiresAt,
      status: 'pending',
      createdAt: now,
      updatedAt: now
    };

    const ref = await db.collection('company-invitations').add(invitation);

    // Send invitation email
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
    const invitationLink = `${baseUrl}/accept-invitation?token=${token}`;
    
    const { sendTeamInvitationEmail } = await import('@/lib/services/email.service');
    const emailResult = await sendTeamInvitationEmail({
      to: email,
      companyName: companyData?.name || 'Our Company',
      inviterName,
      role: roles[0] || 'hr',
      invitationLink,
      expiresAt,
    });

    if (!emailResult.success) {
      console.error('Failed to send invitation email:', emailResult.error);
      // Don't fail the invitation if email fails, just log it
    }

    return { success: true, invitationId: ref.id };
  } catch (error) {
    console.error('inviteCompanyMember error', error);
    return { success: false, error: 'Failed to invite member' };
  }
}

export async function acceptCompanyInvitation(token: string, userId: string): Promise<{ success: boolean; companyId?: string; error?: string }> {
  try {
    const snapshot = await db
      .collection('company-invitations')
      .where('token', '==', token)
      .limit(1)
      .get();
    if (snapshot.empty) return { success: false, error: 'Invalid token' };

    const doc = snapshot.docs[0];
    const data = doc.data();
    if (data.status !== 'pending') return { success: false, error: 'Invitation not valid' };
    if (new Date(data.expiresAt) < new Date()) return { success: false, error: 'Invitation expired' };

    // Create membership if not exists
    const existingMember = await db
      .collection('company-members')
      .where('companyId', '==', data.companyId)
      .where('userId', '==', userId)
      .limit(1)
      .get();
    if (existingMember.empty) {
      await db.collection('company-members').add({
        companyId: data.companyId,
        userId,
        roles: data.roles || ['hr'],
        invitationStatus: 'accepted',
        addedByUserId: data.companyId, // owner/adder unknown; could store inviterUserId in invitation later
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      });
    }

    await doc.ref.update({ status: 'accepted', updatedAt: new Date().toISOString() });

    return { success: true, companyId: data.companyId };
  } catch (error) {
    console.error('acceptCompanyInvitation error', error);
    return { success: false, error: 'Failed to accept invitation' };
  }
}

interface ListCompanyMembersParams {
  companyId: string;
  userId: string; // requester
}

export async function listCompanyMembers(params: ListCompanyMembersParams): Promise<{ success: boolean; members?: CompanyMember[]; error?: string }> {
  try {
    const { companyId, userId } = params;
    await requireCompanyPermission({ companyId, userId, permission: 'campaign.read' }); // basic read permission

    const snapshot = await db
      .collection('company-members')
      .where('companyId', '==', companyId)
      .get();

    const members: CompanyMember[] = snapshot.docs.map(d => ({ id: d.id, ...(d.data() as Omit<CompanyMember, 'id'>) }));
    return { success: true, members };
  } catch (error) {
    console.error('listCompanyMembers error', error);
    return { success: false, error: 'Failed to list members' };
  }
}

// Additional stubs for future expansion
export async function removeCompanyMember(companyId: string, memberId: string, userId: string) {
  try {
    await requireCompanyPermission({ companyId, userId, permission: 'company.members.remove' });
    const memberRef = db.collection('company-members').doc(memberId);
    const memberDoc = await memberRef.get();
    if (!memberDoc.exists) return { success: false, error: 'Member not found' };
    if (memberDoc.data()?.companyId !== companyId) return { success: false, error: 'Invalid company scope' };

    // Prevent removing owner role unless transferring ownership logic exists
    const roles: CompanyRole[] = memberDoc.data()?.roles || [];
    if (roles.includes('owner')) {
      return { success: false, error: 'Cannot remove owner without transfer process' };
    }

    await memberRef.delete();
    return { success: true };
  } catch (error) {
    console.error('removeCompanyMember error', error);
    return { success: false, error: 'Failed to remove member' };
  }
}

export async function getUserCompanies(userId: string): Promise<{
  success: boolean;
  companies?: Company[];
  memberships?: CompanyMember[];
  error?: string;
}> {
  try {
    // Get all company memberships for user
    const membershipsSnap = await db
      .collection('company-members')
      .where('userId', '==', userId)
      .get();

    if (membershipsSnap.empty) {
      return { success: true, companies: [], memberships: [] };
    }

    const memberships: CompanyMember[] = membershipsSnap.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    })) as CompanyMember[];

    const companyIds = memberships.map(m => m.companyId);

    // Fetch all companies
    const companies: Company[] = [];
    for (const companyId of companyIds) {
      const companyDoc = await db.collection('companies').doc(companyId).get();
      if (companyDoc.exists) {
        companies.push({ id: companyDoc.id, ...companyDoc.data() } as Company);
      }
    }

    return { success: true, companies, memberships };
  } catch (error) {
    console.error('getUserCompanies error', error);
    return { success: false, error: 'Failed to fetch user companies' };
  }
}
