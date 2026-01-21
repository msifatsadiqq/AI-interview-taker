#!/usr/bin/env node

/**
 * Script to make a user a super admin
 * Usage: node scripts/make-admin.js <user-email>
 */

const admin = require('firebase-admin');
const path = require('path');

// Initialize Firebase Admin
const serviceAccount = require(path.join(__dirname, '../firebase-service-account.json'));

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
});

const db = admin.firestore();
const auth = admin.auth();

async function makeUserSuperAdmin(email) {
  try {
    console.log(`🔍 Looking for user: ${email}`);
    
    // Get user by email
    const userRecord = await auth.getUserByEmail(email);
    console.log(`✅ Found user: ${userRecord.uid}`);

    // Add to super-admins collection
    await db.collection('super-admins').doc(userRecord.uid).set({
      userId: userRecord.uid,
      email: userRecord.email,
      name: userRecord.displayName || email,
      isSuperAdmin: true,
      createdAt: new Date().toISOString(),
      lastLogin: new Date().toISOString(),
    });

    console.log(`✅ ${email} is now a super admin!`);
    console.log(`📋 User ID: ${userRecord.uid}`);
    console.log(`🎉 You can now access /admin routes`);
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

// Get email from command line
const email = process.argv[2];

if (!email) {
  console.error('❌ Usage: node scripts/make-admin.js <user-email>');
  console.error('Example: node scripts/make-admin.js admin@example.com');
  process.exit(1);
}

makeUserSuperAdmin(email);
