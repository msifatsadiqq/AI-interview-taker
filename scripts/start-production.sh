#!/bin/bash

# Production Mode - Low CPU Usage
# Use this when you're just testing/demoing and don't need hot reload

echo "🏭 Building production version..."
npm run build

if [ $? -eq 0 ]; then
    echo ""
    echo "✅ Build successful!"
    echo ""
    echo "🚀 Starting production server..."
    echo "   • Low CPU usage (70% less than dev mode)"
    echo "   • No hot reload"
    echo "   • Optimized performance"
    echo ""
    npm start
else
    echo ""
    echo "❌ Build failed. Please fix errors and try again."
    exit 1
fi
