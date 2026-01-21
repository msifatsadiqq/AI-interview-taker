/**
 * Migration Script: Create candidate profiles from existing invitations
 * 
 * This script reads all completed interviews from candidate-invitations collection
 * and creates corresponding candidate-profiles documents.
 * 
 * Run: npx ts-node scripts/migrateInvitationsToProfiles.ts
 */

import { db } from '../firebase/admin';
import { bulkCreateCandidateProfiles } from '../lib/services/candidateProfile.service';

async function migrate() {
  console.log('🔄 Starting migration: invitations → profiles...\n');

  try {
    // Get all completed invitations
    const invitationsSnapshot = await db
      .collection('candidate-invitations')
      .where('status', '==', 'completed')
      .get();

    if (invitationsSnapshot.empty) {
      console.log('✅ No completed invitations found. Nothing to migrate.');
      return;
    }

    console.log(`📊 Found ${invitationsSnapshot.docs.length} completed invitations\n`);

    // Group invitations by candidate email
    const candidateMap = new Map<string, any[]>();

    invitationsSnapshot.docs.forEach(doc => {
      const invitation: any = { id: doc.id, ...doc.data() };
      const email = invitation.candidateEmail;

      if (!candidateMap.has(email)) {
        candidateMap.set(email, []);
      }
      candidateMap.get(email)!.push(invitation);
    });

    console.log(`👥 Found ${candidateMap.size} unique candidates\n`);

    // Check for existing profiles
    const existingProfilesSnapshot = await db
      .collection('candidate-profiles')
      .get();

    const existingEmails = new Set(
      existingProfilesSnapshot.docs.map(doc => doc.data().email)
    );

    console.log(`📋 Found ${existingEmails.size} existing profiles\n`);

    // Prepare migration data (only for candidates without profiles)
    const migrationData: Array<{
      email: string;
      invitations: any[];
    }> = [];

    candidateMap.forEach((invitations, email) => {
      if (!existingEmails.has(email)) {
        migrationData.push({ email, invitations });
      }
    });

    if (migrationData.length === 0) {
      console.log('✅ All candidates already have profiles. No migration needed.');
      return;
    }

    console.log(`🚀 Creating profiles for ${migrationData.length} candidates...\n`);

    // Bulk create profiles
    const result = await bulkCreateCandidateProfiles(migrationData);

    console.log('\n📊 Migration Results:');
    console.log(`   ✅ Created: ${result.created}`);
    console.log(`   ⏭️  Skipped: ${result.skipped}`);
    console.log(`   ❌ Failed: ${result.failed}`);

    if (result.errors.length > 0) {
      console.log('\n❌ Errors:');
      result.errors.forEach(error => {
        console.log(`   - ${error.email}: ${error.error}`);
      });
    }

    console.log('\n✅ Migration complete!');

  } catch (error) {
    console.error('❌ Migration failed:', error);
    throw error;
  }
}

// Run migration
migrate()
  .then(() => {
    console.log('\n🎉 Script completed successfully');
    process.exit(0);
  })
  .catch((error) => {
    console.error('\n💥 Script failed:', error);
    process.exit(1);
  });
