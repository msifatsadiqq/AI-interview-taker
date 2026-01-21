#!/bin/bash

# Test Cron Jobs Locally

echo "🧪 Testing Cron Jobs Locally"
echo "=============================="
echo ""

# Check if CRON_SECRET is set
if [ -z "$CRON_SECRET" ]; then
    echo "❌ CRON_SECRET not found in environment"
    echo ""
    echo "Please set it first:"
    echo "  export CRON_SECRET=\"your-secret-here\""
    echo ""
    echo "Or generate a new one:"
    echo "  export CRON_SECRET=\$(openssl rand -base64 32)"
    exit 1
fi

echo "✅ CRON_SECRET is set"
echo ""

# Test send-reminders
echo "1️⃣ Testing /api/cron/send-reminders..."
curl -s -X GET http://localhost:3000/api/cron/send-reminders \
  -H "Authorization: Bearer $CRON_SECRET" \
  -H "Content-Type: application/json" | jq '.'
echo ""

# Test expire-old-links
echo "2️⃣ Testing /api/cron/expire-old-links..."
curl -s -X GET http://localhost:3000/api/cron/expire-old-links \
  -H "Authorization: Bearer $CRON_SECRET" \
  -H "Content-Type: application/json" | jq '.'
echo ""

# Test daily-digest
echo "3️⃣ Testing /api/cron/daily-digest..."
curl -s -X GET http://localhost:3000/api/cron/daily-digest \
  -H "Authorization: Bearer $CRON_SECRET" \
  -H "Content-Type: application/json" | jq '.'
echo ""

echo "✅ All tests completed!"
echo ""
echo "💡 Note: Make sure your dev server is running (npm run dev)"
