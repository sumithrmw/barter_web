# No-Docker Deployment Guide

## 🚀 Quick Commands (No Docker Required)

Since your cloud server is inside Docker, we'll use system Node.js directly.

### Start Fresh Installation:

```bash
# 1. Update system
apt-get update

# 2. Install Node.js (18.x)
curl -fsSL https://deb.nodesource.com/setup_18.x | bash -
apt-get install -y nodejs

# 3. Install Chat App dependencies
cd /usr/src/app
npm install express socket.io mongodb

# 4. Start MongoDB
systemctl start mongod || mongod --fork --logpath /var/log/mongodb/mongod.log --dbpath /data/db

# 5. Start Chat App
nohup node server.js > logs/chatapp.log 2>&1 &

# 6. Check it's running
ps aux | grep "node server.js"
```

## 📱 Access from Local PC

### Option 1: Direct Access (if port forwarded)
```
http://your-cloud-ip:5555
```

### Option 2: SSH Tunneling (Easiest)
```bash
# In terminal on local PC
ssh -L 3000:localhost:5555 your-username@your-cloud-ip

# Then open browser
http://localhost:5555
```

### Option 3: ngrok (Free)
```bash
# Install ngrok (if available)
ngrok http 3000

# Get your public URL and use it
ngrok-url.trycloudflare.com
```

## 🔄 Keep It Running

```bash
# Save process ID
echo $! > chatapp.pid

# Stop when done
kill $(cat chatapp.pid)
```

## 🐛 Troubleshooting

**Server not starting?**
```bash
# Check logs
tail -f logs/chatapp.log
```

**Port already in use?**
Change port in `server.js` line: `const PORT = 5555;` and access at port 5555

**MongoDB issues?**
```bash
# Restart MongoDB
systemctl restart mongod
```