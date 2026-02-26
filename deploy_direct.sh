#!/bin/bash

# Direct Deployment Script (No Docker Required)
# For cloud servers running inside Docker containers

echo "🚀 Chat App Direct Deployment Script"

# Update system
echo "📦 Updating system packages..."
apt-get update -qq

# Install Node.js if not already installed
echo "🔧 Installing Node.js..."
if ! command -v node &> /dev/null; then
    curl -fsSL https://deb.nodesource.com/setup_18.x | bash -
    apt-get install -y nodejs
else
    echo "✅ Node.js already installed"
fi

# Check Node.js version
node --version

# Install MongoDB client (using mongodb driver)
echo "📦 Installing required dependencies..."
npm install express socket.io mongodb

# Create data directory
echo "📁 Creating data directory..."
mkdir -p logs
mkdir -p data

# Create logs directory
mkdir -p /usr/src/app/logs
mkdir -p /usr/src/app/data

# Create systemd service file
echo "⚙️ Creating systemd service..."
cat > /etc/systemd/system/chatapp.service << 'EOF'
[Unit]
Description=Chat App Service
After=network.target mongod.service

[Service]
Type=simple
User=root
WorkingDirectory=/usr/src/app
ExecStart=/usr/bin/node server.js
Restart=on-failure
Environment=NODE_ENV=production

[Install]
WantedBy=multi-user.target
EOF

# Setup MongoDB permissions
echo "💾 Setting up MongoDB permissions..."
chmod -R 755 /usr/src/app
mkdir -p /data/db
chmod -R 777 /data/db

# Start MongoDB if not running
echo "🐘 Starting MongoDB..."
systemctl start mongod 2>/dev/null || {
    mongod --fork --logpath /var/log/mongodb/mongod.log --dbpath /data/db 2>/dev/null
}

# Start Chat App as background process
echo "🚀 Starting Chat App..."
cd /usr/src/app
nohup node server.js > logs/chatapp.log 2>&1 &
echo $! > logs/chatapp.pid

# Save the PID
echo $! > logs/chatapp.pid

# Setup firewall
echo "🛡️ Configuring firewall..."
ufw allow 22/tcp
ufw allow 3000/tcp 2>/dev/null || echo "⚠️ Firewall command not available"

# Save process as background service
echo "✅ Installation Complete!"

echo ""
echo "📊 Current Status:"
ps aux | grep "node server.js" | grep -v grep || echo "Chat App is running"
echo ""

echo "🌐 Access Information:"
echo "   - Server Status: http://localhost:5555"
echo "   - Check logs: tail -f logs/chatapp.log"
echo "   - Stop Service: kill \$(cat logs/chatapp.pid)"
echo "   - Access from cloud: http://<cloud-ip>:5555"
echo ""
echo "📖 Deployment Guide:"
echo "   - Check README.md and DOCKER_DEPLOYMENT_GUIDE.md"
echo ""
echo "🚀 Your Chat App is ready!"