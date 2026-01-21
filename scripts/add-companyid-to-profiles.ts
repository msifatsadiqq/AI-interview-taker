/**
 * Migration script to add companyId to existing candidate profiles
 * Run this once to fix existing data: npx tsx scripts/add-companyid-to-profiles.ts
 */

import { db } from '../firebase/admin';

async function addCompanyIdToProfiles() {
  try {
    console.log('🔄 Starting migration: Adding companyId to candidate profiles...\n');

    // Get all candidate profiles
    const profilesSnapshot = await db.collection('candidate-profiles').get();

    if (profilesSnapshot.empty) {
      console.log('ℹ️  No candidate profiles found in database.');
      return;
    }

    console.log(`📊 Found ${profilesSnapshot.size} profiles to check\n`);

    let updatedCount = 0;
    let skippedCount = 0;
    let errorCount = 0;

    for (const profileDoc of profilesSnapshot.docs) {
      const profile = profileDoc.data();
      const profileId = profileDoc.id;

      // Skip if already has companyId
      if (profile.companyId) {
        console.log(`✅ Skipping ${profileId}: Already has companyId`);
        skippedCount++;
        continue;
      }

      try {
        // Get the first campaign to find the companyId
        const campaigns = profile.campaigns || [];
        
        if (campaigns.length === 0) {
          console.log(`⚠️  Skipping ${profileId}: No campaigns found`);
          skippedCount++;
          continue;
        }

        const firstCampaignId = campaigns[0];

        // Try to get campaign from job-campaigns collection
        let campaignDoc = await db.collection('job-campaigns').doc(firstCampaignId).get();
        
        if (!campaignDoc.exists) {
          // Fallback to old campaigns collection
          campaignDoc = await db.collection('campaigns').doc(firstCampaignId).get();
        }

        if (!campaignDoc.exists) {
          console.log(`⚠️  Skipping ${profileId}: Campaign ${firstCampaignId} not found`);
          skippedCount++;
          continue;
        }

        const campaign = campaignDoc.data();
        const companyId = campaign?.companyId;

        if (!companyId) {
          console.log(`⚠️  Skipping ${profileId}: Campaign ${firstCampaignId} has no companyId`);
          skippedCount++;
          continue;
        }

        // Update the profile with companyId
        await db.collection('candidate-profiles').doc(profileId).update({
          companyId: companyId,
          updatedAt: new Date().toISOString(),
        });

        console.log(`✅ Updated ${profileId} with companyId: ${companyId}`);
        updatedCount++;

      } catch (error) {
        console.error(`❌ Error updating ${profileId}:`, error);
        errorCount++;
      }
    }

    // Summary
    console.log('\n═══════════════════════════════════════');
    console.log('📈 MIGRATION SUMMARY');
    console.log('═══════════════════════════════════════');
    console.log(`✅ Updated: ${updatedCount}`);
    console.log(`⏭️  Skipped: ${skippedCount}`);
    console.log(`❌ Errors: ${errorCount}`);
    console.log(`📊 Total: ${profilesSnapshot.size}`);
    console.log('═══════════════════════════════════════\n');

    if (updatedCount > 0) {
      console.log('🎉 Migration completed successfully!');
      console.log('ℹ️  Candidate profiles now have companyId and will appear in Candidates page.\n');
    }

  } catch (error) {
    console.error('❌ Fatal error:', error);
    process.exit(1);
  }
}

// Run the migration
addCompanyIdToProfiles()
  .then(() => {
    console.log('✅ Migration script completed');
    process.exit(0);
  })
  .catch((error) => {
    console.error('❌ Migration script failed:', error);
    process.exit(1);
  });
