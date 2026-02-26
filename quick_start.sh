#!/bin/bash

# Quick Start Script (No Docker Required)
# For any cloud server without Docker

echo "🚀 Quick Start Script for Chat App"

# Update system
apt-get update -qq

# Install Node.js if needed
if ! command -v node &> /dev/null; then
    curl -fsSL https://deb.nodesource.com/setup_18.x | bash -
    apt-get install -y nodejs
fi

# Install dependencies
echo "📦 Installing dependencies..."
cd /usr/src/app
npm install express socket.io mongodb

# Create directories
mkdir -p logs
mkdir -p data

# Start MongoDB
echo "🐘 Starting MongoDB..."
systemctl start mongod 2>/dev/null || mongod --fork --logpath /var/log/mongodb/mongod.log --dbpath /data/db 2>/dev/null

# Start Chat App
echo "🚀 Starting Chat App..."
nohup node server.js > logs/chatapp.log 2>&1 &
echo $! > logs/chatapp.pid

echo "✅ Done!"
echo "🌐 Access at: http://<cloud-ip>:5555"
echo "📊 Check logs: tail -f logs/chatapp.log"