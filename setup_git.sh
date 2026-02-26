#!/bin/bash

# 🎯 Quick Git Setup for Render Deployment
# Run this script to prepare your code for Render

echo "🚀 Chat App for Render Deployment Setup"
echo "=========================================="

# Check if git is installed
if ! command -v git &> /dev/null; then
    echo "❌ Git is not installed. Installing..."
    apt-get update
    apt-get install git -y
fi

# Initialize git
if [ ! -d ".git" ]; then
    echo "📦 Initializing git repository..."
    git init
else
    echo "✅ Git repository already exists"
fi

# Add all files
echo "📋 Adding files to git..."
git add .

# Create initial commit
echo "📥 Creating initial commit..."
git commit -m "Chat app from scratch - Ready for Render deployment"

# Add GitHub remote (placeholder - replace with actual)
echo "🌐 To push to GitHub, run:"
echo "   git remote add origin https://github.com/YOUR_USERNAME/chatapp.git"
echo "   git push -u origin main"

echo ""
echo "📋 Files ready for deployment:"
echo "   ✅ server.js"
echo "   ✅ package.json"
echo "   ✅ public/index.html"
echo "   ✅ public/styles.css"
echo "   ✅ public/client.js"
echo ""
echo "🚀 Next Steps:"
echo "   1. Push your code to GitHub"
echo "   2. Create account at https://render.com"
echo "   3. Follow RENDER_DEPLOYMENT_GUIDE.md for full instructions"