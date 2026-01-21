#!/bin/bash

# Performance Monitor Script for AI Voice Agent Interview Taker

echo "🔍 Checking Performance Issues..."
echo ""

echo "📊 CPU-Intensive Processes:"
echo "======================================"
ps aux | grep -E "node|next|Code Helper|typescript" | grep -v grep | awk '{printf "%-8s %6s%% %10s  %s\n", $2, $3, $6/1024"MB", substr($0, index($0,$11))}'
echo ""

echo "💾 Memory Usage:"
echo "======================================"
ps aux | grep -E "node|next|Code Helper" | grep -v grep | awk '{sum+=$6} END {printf "Total Memory: %.2f MB\n", sum/1024}'
echo ""

echo "🌐 Node.js Processes:"
echo "======================================"
ps aux | grep "node" | grep -v grep | wc -l | awk '{print $1 " Node.js processes running"}'
echo ""

echo "🔥 High CPU Processes (>50%):"
echo "======================================"
ps aux | awk '$3 > 50 {print $0}' | grep -E "node|Code" | grep -v grep
echo ""

echo "✅ Recommendations:"
echo "======================================"
echo "1. Restart TypeScript Server: Cmd+Shift+P → 'TypeScript: Restart TS Server'"
echo "2. Close unused browser tabs on localhost:3000"
echo "3. If still slow, restart VS Code"
echo "4. Consider using 'npm run build && npm start' instead of dev mode"
