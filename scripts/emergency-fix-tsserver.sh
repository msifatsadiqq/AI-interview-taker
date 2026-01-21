#!/bin/bash

echo "🚨 Emergency TypeScript Server Restart"
echo "======================================"
echo ""

# Kill all TypeScript servers
echo "1️⃣ Killing all TypeScript server processes..."
pkill -f "tsserver.js" 2>/dev/null
sleep 2

# Kill Copilot processes
echo "2️⃣ Killing Copilot processes..."
pkill -f "copilot" 2>/dev/null
sleep 1

# Clear TypeScript cache
echo "3️⃣ Clearing TypeScript cache..."
rm -rf /Users/sifatsadiq/Library/Caches/typescript/* 2>/dev/null
rm -rf .next 2>/dev/null
rm -rf node_modules/.cache 2>/dev/null

# Clear VS Code TypeScript cache
echo "4️⃣ Clearing VS Code cache..."
rm -rf ~/Library/Application\ Support/Code/User/workspaceStorage/*/state.vscdb 2>/dev/null

echo ""
echo "✅ Done! Now:"
echo "   1. Reload VS Code window: Cmd+Shift+P → 'Developer: Reload Window'"
echo "   2. If still crashing, disable Copilot: Extensions → GitHub Copilot → Disable"
echo ""
