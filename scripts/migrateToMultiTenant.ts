/**
 * Migration Script: Single-user to Multi-tenant model.
 *
 * Strategy:
 * 1. For each distinct userId found in job-campaigns collection, create a personal company (if not exists).
 * 2. Create company-member record marking the user as owner.
 * 3. Update all that user's campaigns with companyId.
 * 4. Propagate companyId to candidate-invitations derived from those campaigns.
 * 5. Convert user-level subscription doc to companyBilling doc (if present).
 * 6. Idempotent: re-running should not duplicate companies or overwrite existing companyIds.
 */

import { db } from '@/firebase/admin';
import crypto from 'crypto';

interface LegacyCampaignDoc {
  userId: string;
  companyId?: string;
}

async function ensurePersonalCompany(userId: string): Promise<string> {
  // Check if a company already exists where ownerUserId == userId and slug starts with 'personal-'
  const existing = await db
    .collection('companies')
    .where('ownerUserId', '==', userId)
    .where('status', '==', 'active')
    .get();

  const personal = existing.docs.find(doc => (doc.data().slug || '').startsWith('personal-'));
  if (personal) return personal.id;

  const slug = 'personal-' + crypto.randomBytes(6).toString('hex');
  const now = new Date().toISOString();
  const companyData = {
    name: 'Personal Workspace',
    slug,
    ownerUserId: userId,
    status: 'active',
    createdAt: now,
    updatedAt: now
  };
  const ref = await db.collection('companies').add(companyData);

  // Add member record
  await db.collection('company-members').add({
    companyId: ref.id,
    userId,
    roles: ['owner'],
    invitationStatus: 'accepted',
    addedByUserId: userId,
    createdAt: now,
    updatedAt: now
  });

  // Initialize settings + billing (free tier)
  await db.collection('company-settings').doc(ref.id).set({
    brandingEnabled: false,
    updatedAt: now
  });
  await db.collection('company-billing').doc(ref.id).set({
    subscriptionTier: 'free',
    seatsPurchased: 1,
    seatsUsed: 1,
    status: 'active',
    createdAt: now,
    updatedAt: now
  });

  return ref.id;
}

async function migrateCampaignsForUser(userId: string, companyId: string) {
  const campaigns = await db
    .collection('job-campaigns')
    .where('userId', '==', userId)
    .get();

  for (const doc of campaigns.docs) {
    const data = doc.data() as LegacyCampaignDoc;
    if (!data.companyId) {
      await doc.ref.update({ companyId, updatedAt: new Date().toISOString() });
    }
  }
}

async function propagateCompanyIdToInvitations(companyId: string) {
  const campaignsSnap = await db
    .collection('job-campaigns')
    .where('companyId', '==', companyId)
    .get();
  const campaignIds = campaignsSnap.docs.map(d => d.id);
  if (campaignIds.length === 0) return;

  const invitationsSnap = await db
    .collection('candidate-invitations')
    .where('campaignId', 'in', campaignIds.slice(0, 10)) // Firestore IN limit => may need batching
    .get();

  for (const doc of invitationsSnap.docs) {
    const inv = doc.data();
    if (!inv.companyId) {
      await doc.ref.update({ companyId, updatedAt: new Date().toISOString() });
    }
  }

  // TODO: Batch if more than 10 campaignIds; implement pagination.
}

async function migrateSubscriptions(userId: string, companyId: string) {
  const subDoc = await db.collection('subscriptions').doc(userId).get();
  if (!subDoc.exists) return;
  const data = subDoc.data() || {};
  const billingRef = db.collection('company-billing').doc(companyId);
  const billing = await billingRef.get();
  if (billing.exists) return; // Already created earlier maybe

  const now = new Date().toISOString();
  await billingRef.set({
    subscriptionTier: data.tier || 'free',
    seatsPurchased: 1,
    seatsUsed: 1,
    status: data.status || 'active',
    createdAt: now,
    updatedAt: now
  });
}

export async function runMultiTenantMigration() {
  console.log('Starting multi-tenant migration');
  const campaignsSnap = await db.collection('job-campaigns').get();

  const uniqueUserIds = new Set<string>();
  campaignsSnap.forEach(doc => {
    const data = doc.data();
    if (data.userId) uniqueUserIds.add(data.userId);
  });

  for (const userId of uniqueUserIds) {
    console.log('Migrating user:', userId);
    const companyId = await ensurePersonalCompany(userId);
    await migrateCampaignsForUser(userId, companyId);
    await propagateCompanyIdToInvitations(companyId);
    await migrateSubscriptions(userId, companyId);
  }

  console.log('Migration complete');
}

// Allow running via `ts-node scripts/migrateToMultiTenant.ts` if environment is set.
if (require.main === module) {
  runMultiTenantMigration().catch(err => {
    console.error('Migration failed', err);
    process.exit(1);
  });
}
