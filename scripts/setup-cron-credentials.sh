#!/bin/bash

# Complete Cron Job Setup Script

echo "🔐 Cron Job Credentials Setup"
echo "=============================="
echo ""

# Step 1: Generate secret
echo "📝 Step 1: Generating secure CRON_SECRET..."
CRON_SECRET=$(openssl rand -base64 32)
echo "✅ Generated: $CRON_SECRET"
echo ""

# Step 2: Add to .env.local
echo "📝 Step 2: Adding to .env.local..."
if grep -q "CRON_SECRET=" .env.local 2>/dev/null; then
    echo "⚠️  CRON_SECRET already exists in .env.local"
    echo "   Current value will be kept. To update, manually edit .env.local"
else
    echo "" >> .env.local
    echo "# Cron Job Authentication" >> .env.local
    echo "CRON_SECRET=$CRON_SECRET" >> .env.local
    echo "✅ Added CRON_SECRET to .env.local"
fi
echo ""

# Step 3: Export for current session
echo "📝 Step 3: Exporting for current terminal session..."
export CRON_SECRET="$CRON_SECRET"
echo "✅ CRON_SECRET is now available in this terminal"
echo ""

# Step 4: Instructions for Vercel
echo "📝 Step 4: Add to Vercel (Production)"
echo "======================================"
echo ""
echo "Option A - Using Vercel Dashboard:"
echo "  1. Go to https://vercel.com/dashboard"
echo "  2. Select your project"
echo "  3. Settings → Environment Variables"
echo "  4. Add new variable:"
echo "     Name:  CRON_SECRET"
echo "     Value: $CRON_SECRET"
echo "  5. Select all environments (Production, Preview, Development)"
echo "  6. Save and redeploy"
echo ""
echo "Option B - Using Vercel CLI:"
echo "  1. Run: vercel env add CRON_SECRET"
echo "  2. Paste this value when prompted: $CRON_SECRET"
echo "  3. Select all environments"
echo ""

# Step 5: Test instructions
echo "📝 Step 5: Test the setup"
echo "======================================"
echo ""
echo "Local testing (make sure dev server is running):"
echo "  ./scripts/test-cron-jobs.sh"
echo ""
echo "Or manually test one endpoint:"
echo "  curl -X GET http://localhost:3000/api/cron/send-reminders \\"
echo "    -H \"Authorization: Bearer $CRON_SECRET\""
echo ""

# Save secret to a secure file
echo "📝 Saving credentials to secure file..."
cat > .cron-secret.txt << EOF
# CRON_SECRET for ai-voice-agent-interview-taker
# Generated: $(date)
# 
# ⚠️  KEEP THIS FILE SECURE - DO NOT COMMIT TO GIT
# 

CRON_SECRET=$CRON_SECRET

# Add this to:
# 1. .env.local (for local development) ✅
# 2. Vercel Environment Variables (for production) ⏳
# 
# Test locally:
#   export CRON_SECRET="$CRON_SECRET"
#   ./scripts/test-cron-jobs.sh
EOF
echo "✅ Credentials saved to .cron-secret.txt (gitignored)"
echo ""

echo "✅ Setup Complete!"
echo ""
echo "Next steps:"
echo "  1. Add CRON_SECRET to Vercel (see instructions above)"
echo "  2. Deploy or redeploy your application"
echo "  3. Test locally: ./scripts/test-cron-jobs.sh"
echo ""
