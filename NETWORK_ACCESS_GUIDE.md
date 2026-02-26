# Network Access Guide

## 🚨 Troubleshooting "Connection Refused"

If you get `channel 3: open failed: connect failed: Connection refused`, try these solutions:

### Solution 1: Verify Server is Running

```bash
# On cloud server - Check if app is running
ps aux | grep "node server.js"
tail -f logs/chatapp.log

# Check port (should show PID)
netstat -tulpn | grep 5555
# or
lsof -i :5555
```

### Solution 2: Use Different Port for SSH Tunneling

Instead of port 3000, use a random high port (like 8080 for tunnel):

```bash
# On local PC
ssh -L 8080:localhost:5555 your-username@your-cloud-ip

# Then access at: http://localhost:8080
```

### Solution 3: Direct IP Access

```bash
# On local PC - Check IP
curl ifconfig.me

# Access at: http://your-cloud-ip:5555
```

### Solution 4: Using Ngrok (Recommended)

```bash
# On cloud server
npm install -g ngrok
ngrok http 5555

# Then access via ngrok URL
```

## 📱 Complete Access Options

### Option 1: SSH Tunneling (Use different port)

**On your local PC:**
```bash
# Try port 8080 instead of 3000
ssh -L 8080:localhost:5555 user@cloud-ip

# Open browser to: http://localhost:8080
```

### Option 2: ngrok (Easiest)

```bash
# On cloud server
apt-get install ngrok  # or npm install -g ngrok
ngrok http 5555

# Copy the https URL ngrok gives you
```

### Option 3: Direct URL

```bash
# Check if port is open on cloud firewall
# Try various URLs:
# http://your-cloud-ip:5555
# http://your-cloud-ip:8055
# http://your-cloud-ip:8888
```

### Option 4: Cloud Console Access

If you have console access to the cloud, you can:
1. Check server logs
2. Verify port is exposed
3. Restart if needed

## 🔧 Fix Connection Refused Errors

### Step 1: Verify Server Running
```bash
# SSH into cloud
ssh user@cloud-ip

# Check process
ps aux | grep node

# Check logs
tail -f logs/chatapp.log
```

### Step 2: Check Port Listening
```bash
# Check if port 5555 is listening
netstat -tulpn | grep :5555
# or
ss -tulpn | grep :5555
# or
lsof -i :5555
```

### Step 3: Test Locally
```bash
# From cloud server
curl http://localhost:5555

# Should return something or connect
```

### Step 4: Proper SSH Tunneling
```bash
# Terminal 1: On cloud - Start server
nohup node server.js > logs/chatapp.log 2>&1 &

# Terminal 2: On local PC - Tunnel
ssh -L 8080:localhost:5555 user@cloud-ip

# Terminal 3: On local PC - Open browser
http://localhost:8080
```

## 🐛 Quick Fixes

**If server isn't starting:**
```bash
# Kill any process on port 5555
fuser -k 5555/tcp

# Restart fresh
cd /usr/src/app
npm install
nohup node server.js > logs/chatapp.log 2>&1 &
echo $! > chatapp.pid
```

**If firewall blocking:**
```bash
# Allow port on firewall
ufw allow 5555/tcp
```

## 💡 Alternative: Use Port 80 or 8080

If port 5555 keeps having issues, we can change to a standard HTTP port like 80 or 8080.

**Just say "yes" and I'll change it to port 8080**