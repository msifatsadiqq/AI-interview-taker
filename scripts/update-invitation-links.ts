/**
 * Script to update old invitation links to new candidate route format
 * 
 * Old format: /interview/{interviewId}
 * New format: /interview/candidate/{token}
 * 
 * Run: npx tsx scripts/update-invitation-links.ts
 */

import { db } from '../firebase/admin';

async function updateInvitationLinks() {
  try {
    console.log('🔄 Starting invitation links update...\n');

    // Get all candidate invitations
    const invitationsSnapshot = await db
      .collection('candidate-invitations')
      .get();

    if (invitationsSnapshot.empty) {
      console.log('ℹ️  No invitations found in database.');
      return;
    }

    console.log(`📊 Found ${invitationsSnapshot.size} invitations to check\n`);

    let updatedCount = 0;
    let skippedCount = 0;
    let errorCount = 0;

    // Process each invitation
    for (const doc of invitationsSnapshot.docs) {
      const invitation = doc.data();
      const invitationId = doc.id;
      
      // Check if invitation has old link format
      const oldLink = invitation.interviewLink;
      
      if (!oldLink) {
        console.log(`⚠️  Skipping ${invitationId}: No interview link found`);
        skippedCount++;
        continue;
      }

      // Check if it's already in the new format
      if (oldLink.includes('/interview/candidate/')) {
        console.log(`✅ Skipping ${invitationId}: Already using new format`);
        skippedCount++;
        continue;
      }

      // Check if it has a token
      const token = invitation.token;
      
      if (!token) {
        console.log(`⚠️  Skipping ${invitationId}: No token found`);
        skippedCount++;
        continue;
      }

      try {
        // Generate new link
        const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';
        const newLink = `${baseUrl}/interview/candidate/${token}`;

        // Update the invitation
        await db
          .collection('candidate-invitations')
          .doc(invitationId)
          .update({
            interviewLink: newLink,
            updatedAt: new Date().toISOString(),
          });

        console.log(`✅ Updated ${invitationId}`);
        console.log(`   Old: ${oldLink}`);
        console.log(`   New: ${newLink}\n`);
        
        updatedCount++;
      } catch (error) {
        console.error(`❌ Error updating ${invitationId}:`, error);
        errorCount++;
      }
    }

    // Summary
    console.log('\n═══════════════════════════════════════');
    console.log('📈 UPDATE SUMMARY');
    console.log('═══════════════════════════════════════');
    console.log(`✅ Updated: ${updatedCount}`);
    console.log(`⏭️  Skipped: ${skippedCount}`);
    console.log(`❌ Errors: ${errorCount}`);
    console.log(`📊 Total: ${invitationsSnapshot.size}`);
    console.log('═══════════════════════════════════════\n');

    if (updatedCount > 0) {
      console.log('🎉 Invitation links successfully updated!');
      console.log('ℹ️  Old links will now redirect to candidate interview pages without navbar.\n');
    }

  } catch (error) {
    console.error('❌ Fatal error:', error);
    process.exit(1);
  }
}

// Run the script
updateInvitationLinks()
  .then(() => {
    console.log('✅ Script completed successfully');
    process.exit(0);
  })
  .catch((error) => {
    console.error('❌ Script failed:', error);
    process.exit(1);
  });
