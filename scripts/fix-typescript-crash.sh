#!/bin/bash

# Ultimate TypeScript Server Fix Script
# Use this when TS Server crashes or consumes too much CPU/memory

echo "🚨 Ultimate TypeScript Server Fix"
echo "===================================="
echo ""

# Step 1: Kill all TypeScript processes
echo "1️⃣ Killing all TypeScript server processes..."
pkill -9 -f tsserver 2>/dev/null
pkill -9 -f "Code Helper.*typescript" 2>/dev/null
pkill -9 -f copilot 2>/dev/null
sleep 2

# Step 2: Clear all TypeScript caches
echo "2️⃣ Clearing TypeScript caches..."
rm -rf .next/cache 2>/dev/null
rm -rf node_modules/.cache 2>/dev/null
rm -rf /tmp/vscode-typescript* 2>/dev/null
rm -rf /private/var/folders/*/*/T/vscode-typescript* 2>/dev/null
rm -rf ~/.vscode/extensions/*/tsserver.log 2>/dev/null
rm -rf ~/Library/Caches/typescript/* 2>/dev/null
rm -rf ~/Library/Application\ Support/Code/User/workspaceStorage/*/state.vscdb 2>/dev/null

# Step 3: Clear VS Code state
echo "3️⃣ Clearing VS Code workspace state..."
rm -rf .vscode/.tsbuildinfo 2>/dev/null
rm -rf .vscode/settings.json.backup 2>/dev/null

# Step 4: Verify tsconfig
echo "4️⃣ Verifying tsconfig.json..."
if grep -q '"include": \["next-env.d.ts"' tsconfig.json; then
    echo "   ✅ tsconfig.json looks good (specific includes)"
else
    echo "   ⚠️  WARNING: tsconfig.json may have broad includes"
    echo "      Check that 'include' has specific paths, not wildcards"
fi

# Step 5: Count files being analyzed
echo "5️⃣ Checking file count..."
FILE_COUNT=$(find . -name "*.ts" -o -name "*.tsx" | grep -v node_modules | grep -v .next | wc -l | xargs)
echo "   Files to analyze: $FILE_COUNT"
if [ "$FILE_COUNT" -gt 300 ]; then
    echo "   ⚠️  WARNING: High file count may cause performance issues"
else
    echo "   ✅ File count is reasonable"
fi

# Step 6: Verify workspace TypeScript
echo "6️⃣ Verifying workspace TypeScript..."
if [ -f "node_modules/typescript/lib/tsserver.js" ]; then
    echo "   ✅ Workspace TypeScript found"
    TS_VERSION=$(node -p "require('./node_modules/typescript/package.json').version" 2>/dev/null)
    echo "   Version: $TS_VERSION"
else
    echo "   ⚠️  No workspace TypeScript found"
    echo "      Run: npm install typescript --save-dev"
fi

# Step 7: Check for running TypeScript processes
echo "7️⃣ Checking for running TypeScript processes..."
sleep 2
if ps aux | grep -E "tsserver" | grep -v grep > /dev/null; then
    echo "   ⚠️  TypeScript server is still running"
    echo "      You may need to reload VS Code (Cmd+Shift+P > Reload Window)"
else
    echo "   ✅ No TypeScript servers running"
fi

echo ""
echo "✅ Fix complete!"
echo ""
echo "📋 IMPORTANT - Next steps:"
echo "   1. In VS Code, press Cmd+Shift+P"
echo "   2. Type 'TypeScript: Select TypeScript Version'"
echo "   3. Choose 'Use Workspace Version' (NOT VS Code's version)"
echo "   4. Press Cmd+Shift+P again"
echo "   5. Type 'Developer: Reload Window'"
echo ""
echo "   This forces VS Code to use the local TypeScript"
echo "   without Copilot's global plugins, preventing crashes."
echo ""
echo "   If crashes persist, consider temporarily disabling"
echo "   the GitHub Copilot extension entirely."
echo ""
