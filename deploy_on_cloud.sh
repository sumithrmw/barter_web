#!/bin/bash

# Chat App Deployment Script for Cloud Servers
# Run this as root on your cloud server

echo "🚀 Chat App Cloud Deployment Script"

# Update system
echo "📦 Updating system packages..."
apt-get update
apt-get upgrade -y

# Install Node.js
echo "🔧 Installing Node.js..."
curl -fsSL https://deb.nodesource.com/setup_18.x | bash -
apt-get install -y nodejs

# Install MongoDB
echo "🐘 Installing MongoDB..."
wget -qO - https://www.mongodb.org/static/pgp/server-6.0.asc | apt-key add -
echo "deb [ arch=amd64,arm64 ] https://repo.mongodb.org/apt/ubuntu focal/mongodb-org/6.0 multiverse" >> /etc/apt/sources.list.d/mongodb-org-6.0.list
apt-get update
apt-get install -y mongodb-org

# Start MongoDB
echo "🟢 Starting MongoDB..."
systemctl start mongod
systemctl enable mongod

# Install PM2 (Process Manager)
echo "⚙️ Installing PM2..."
npm install -g pm2

# Configure MongoDB permissions
echo "🔐 Configuring MongoDB security..."
chmod 755 /data/db

# Deploy Chat App
echo "📲 Deploying Chat App..."
cd ~
if [ -d "chatapp" ]; then
    echo "📁 Updating existing Chat App..."
    cd chatapp
    # Pull latest changes if using git
    # git pull origin main
    cd ..
else
    echo "📦 Creating Chat App directory..."
    mkdir -p chatapp
    cd chatapp
    # Copy all files from current directory
    # You may need to adjust the path based on where your files are
    cd ..
fi

# Install dependencies
echo "🔧 Installing dependencies..."
cd chatapp
npm install

# Create data directory
echo "💾 Creating data directory..."
mkdir -p data

# Create systemd service file
echo "⚙️ Creating systemd service..."
cat > /etc/systemd/system/chatapp.service << 'EOF'
[Unit]
Description=Chat App Service
After=network.target mongod.service

[Service]
Type=simple
User=root
WorkingDirectory=/root/chatapp
ExecStart=/usr/bin/npm start
Restart=on-failure
Environment=NODE_ENV=production

[Install]
WantedBy=multi-user.target
EOF

# Start with PM2
echo "🚀 Starting Chat App..."
cd chatapp
pm2 start server.js --name chat-app

# Setup firewall
echo "🛡️ Configuring firewall..."
ufw allow 22/tcp
ufw allow 3000/tcp
ufw enable
echo "⚠️ Firewall enabled (allowing ports 22 and 3000)"

# Create ngrok setup script
echo "🌐 Creating ngrok setup script..."
cat > /root/setup_ngrok.sh << 'SCRIPT'
#!/bin/bash
echo "🔧 Installing ngrok for tunneling..."
curl -sL https://ngrok-agent.s3.amazonaws.com/ngrok.asc | sudo /bin/sh -
echo "✅ To start ngrok: ngrok http 3000"
SCRIPT
chmod +x /root/setup_ngrok.sh

echo "✅ Deployment Complete!"
echo ""
echo "📊 Current status:"
pm2 status
echo ""
echo "🌐 Access your app:"
echo "   - Local: http://localhost:3000"
echo "   - Check logs with: pm2 logs chat-app"
echo "   - Stop with: pm2 stop chat-app"
echo ""
echo "📖 Cloud Deployment Guide:"
echo "   Check CLOUD_DEPLOYMENT_GUIDE.md for detailed instructions"
echo ""
echo "🚀 Your Chat App is ready!"