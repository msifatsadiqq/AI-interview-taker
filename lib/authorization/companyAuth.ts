import { db } from '@/firebase/admin';
import { CompanyAuthorizationContext, CompanyRole, ROLE_PERMISSION_MAP, CompanyPermission } from '@/types/multi-tenant';

/**
 * Fetch a user's company membership and derive authorization context.
 * This helper should be memoized per request boundary if used repeatedly.
 */
export async function getCompanyAuthContext(companyId: string, userId: string): Promise<CompanyAuthorizationContext | null> {
  try {
    const memberSnapshot = await db
      .collection('company-members')
      .where('companyId', '==', companyId)
      .where('userId', '==', userId)
      .limit(1)
      .get();

    if (memberSnapshot.empty) return null;

    const doc = memberSnapshot.docs[0];
    const data = doc.data();
    const roles: CompanyRole[] = data.roles || [];

    return {
      companyId,
      userId,
      roles,
      isOwner: roles.includes('owner'),
      hasRole: (role: CompanyRole) => roles.includes(role),
      hasAnyRole: (r: CompanyRole[]) => r.some(role => roles.includes(role))
    };
  } catch (error) {
    console.error('getCompanyAuthContext error', error);
    return null;
  }
}

/**
 * Check if the context grants the given permission.
 */
export function hasPermission(ctx: CompanyAuthorizationContext | null, permission: CompanyPermission): boolean {
  if (!ctx) return false;
  // Owner short-circuit
  if (ctx.isOwner) return true;
  const permissionSet = new Set<CompanyPermission>();
  ROLE_PERMISSION_MAP.forEach(map => {
    if (ctx.roles.includes(map.role)) {
      map.permissions.forEach(p => permissionSet.add(p));
    }
  });
  return permissionSet.has(permission);
}

/**
 * Utility guard for server actions. Throws on failure.
 */
export async function requireCompanyPermission(params: {
  companyId: string;
  userId: string;
  permission: CompanyPermission;
}): Promise<CompanyAuthorizationContext> {
  const ctx = await getCompanyAuthContext(params.companyId, params.userId);
  if (!hasPermission(ctx, params.permission)) {
    throw new Error('Unauthorized: missing permission ' + params.permission);
  }
  return ctx!;
}
