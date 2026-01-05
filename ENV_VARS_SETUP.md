# 🔐 Environment Variables & Secrets Setup Guide

## Overview

Before deploying to Render, you need to prepare your environment variables. This guide shows you exactly how to set them up securely.

---

## 🔑 Generate Secrets Safely

### Generate JWT_SECRET

This is a critical security key. Generate it using a strong random value.

**Option 1: Using Node.js (Recommended)**
```bash
# Run this command in PowerShell or Terminal
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"

# Output example:
# a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6q7r8s9t0u1v2w3x4y5z6a7b8c9d0e1f2g3
```

**Option 2: Using OpenSSL**
```bash
openssl rand -hex 32
```

**Option 3: Using Online Generator** (less secure for production)
- https://www.uuidgenerator.net/
- Generate 2 UUIDs and concatenate them

---

## 📋 Complete Environment Variables Reference

### All Required Variables

| Variable | Purpose | Example | Where to Get |
|----------|---------|---------|--------------|
| `NODE_ENV` | Environment mode | `production` | Set manually |
| `PORT` | Server port (Render assigns) | `10000` | Leave empty, Render sets it |
| `MONGODB_URI` | MongoDB Atlas connection | `mongodb+srv://user:pass@cluster.mongodb.net/gzl_auth` | MongoDB Atlas |
| `JWT_SECRET` | Sign access tokens | `a1b2c3d4...` | Generate with `node -e "require('crypto').randomBytes(32).toString('hex')"` |
| `JWT_REFRESH_SECRET` | Sign refresh tokens | `x9y8z7w6...` | Generate same way |
| `JWT_EXPIRY` | Token lifetime | `8h` | Set manually |
| `CORS_ORIGIN` | Allowed frontend origins | `https://gzl-auth-backend.onrender.com` | Your Render URL |
| `LOG_LEVEL` | Logging verbosity | `info` | Set manually (debug/info/warn/error) |

---

## 🗄️ Get MongoDB Atlas Connection String

### Step 1: Create/Access MongoDB Atlas Cluster

1. Go to **https://www.mongodb.com/cloud/atlas**
2. Sign in to your account
3. Select your cluster (create one if needed)

### Step 2: Get Connection String

1. Click **Connect**
2. Select **Drivers** (NOT "Compass")
3. Choose **Node.js** driver
4. You'll see the connection string:
   ```
   mongodb+srv://<username>:<password>@<cluster-name>.mongodb.net/?retryWrites=true&w=majority
   ```

### Step 3: Replace Placeholders

Replace these in the connection string:
- `<username>` → Your Atlas database user (created earlier)
- `<password>` → Your Atlas database password
- `<cluster-name>` → Your cluster name (e.g., `cluster0`)

**Example:**
```
Before:
mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority

After:
mongodb+srv://gzl_user:MySecurePass123@cluster0.xyz1.mongodb.net/?retryWrites=true&w=majority
```

### Step 4: Add Database Name

Add `/gzl_auth` at the end:
```
mongodb+srv://gzl_user:MySecurePass123@cluster0.xyz1.mongodb.net/gzl_auth?retryWrites=true&w=majority
```

✅ **Final MONGODB_URI:**
```
mongodb+srv://gzl_user:MySecurePass123@cluster0.xyz1.mongodb.net/gzl_auth?retryWrites=true&w=majority
```

---

## 🚀 Set Environment Variables in Render

### Method 1: Web Dashboard (Recommended)

1. Log into **Render.com** dashboard
2. Select your web service (`gzl-auth-backend`)
3. Go to **Environment** tab
4. Click **Add Environment Variable**
5. Add each variable:

```
KEY                  VALUE
────────────────────────────────────────────────────────
NODE_ENV             production
MONGODB_URI          mongodb+srv://user:pass@cluster...
JWT_SECRET           a1b2c3d4e5f6...
JWT_REFRESH_SECRET   x9y8z7w6v5...
JWT_EXPIRY           8h
LOG_LEVEL            info
CORS_ORIGIN          https://gzl-auth-backend.onrender.com
```

6. Click **Save Changes**
7. Render automatically redeploys

### Method 2: Using .env File (Local Testing Only)

Create `.env.production` in your project root:

```env
NODE_ENV=production
MONGODB_URI=mongodb+srv://gzl_user:MyPassword@cluster0.xyz.mongodb.net/gzl_auth
JWT_SECRET=your_generated_secret_a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6
JWT_REFRESH_SECRET=your_refresh_secret_x9y8z7w6v5u4t3s2r1q0p9o8n7m6l5k4
JWT_EXPIRY=8h
LOG_LEVEL=info
CORS_ORIGIN=https://gzl-auth-backend.onrender.com
```

⚠️ **IMPORTANT:** Never commit `.env` to GitHub!

---

## ✅ Verify Environment Variables Are Set

### Test Locally

```bash
# Create .env.production locally
# Add all variables above

# Run server
npm run dev

# Check logs - should show:
# ✅ NODE_ENV: production
# ✅ JWT_EXPIRY: 8h
# ✅ LOG_LEVEL: info
# ✅ MongoDB connected
```

### Test on Render

1. In Render dashboard → Your web service → **Logs**
2. Look for startup messages confirming:
   - ✅ Environment: production
   - ✅ Database: MongoDB connected
   - ✅ JWT configured

---

## 🔒 Security Best Practices

### ✅ DO

- ✅ Use strong, random secrets (32+ characters)
- ✅ Store secrets in Render environment variables (not in code)
- ✅ Rotate JWT_SECRET every 90 days
- ✅ Use MongoDB Atlas with password-protected user
- ✅ Enable Network Access restrictions in MongoDB Atlas
- ✅ Use HTTPS only (Render provides this automatically)
- ✅ Set CORS_ORIGIN to exact domain (not wildcard `*`)
- ✅ Use LOG_LEVEL=info in production (not `debug`)

### ❌ DON'T

- ❌ Hardcode secrets in code
- ❌ Commit .env files to Git
- ❌ Use simple passwords like "123456"
- ❌ Share secrets via email or Slack
- ❌ Use `*` for CORS_ORIGIN (allows anyone)
- ❌ Use `debug` log level in production
- ❌ Reuse secrets across environments

---

## 🧪 Test Before Deploying

### Local Test Script

```bash
#!/bin/bash
# Test backend locally

# Check Node.js
echo "Testing Node.js..."
node --version

# Check npm
npm --version

# Install dependencies
npm install

# Test with .env.production
npm run dev

# In another terminal, test login:
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "code": "EMP-001",
    "password": "SecurePass123",
    "service": "SUPERMARCHE"
  }'

# Expected: JWT token in response
```

### Verify Secrets Are Not in Logs

```bash
# After deploying to Render, check logs
# Make sure you DON'T see:
# ❌ JWT_SECRET value displayed
# ❌ MONGODB_URI password visible
# ❌ Raw .env file contents

# You should see:
# ✅ Environment: production
# ✅ Port: 10000
# ✅ Server ready
```

---

## 🆘 Troubleshooting Environment Variables

### "MongoDB connection failed"

**Cause:** MONGODB_URI is incorrect

**Check:**
1. Verify username and password in MongoDB Atlas
2. Check cluster name matches
3. Ensure `/gzl_auth` is at the end
4. Test locally first with same URI

**Fix:**
```bash
# Test connection string locally
node -e "const mongoose = require('mongoose'); mongoose.connect('YOUR_URI').then(() => console.log('Connected!')).catch(e => console.log('Failed:', e));"
```

### "JWT generation fails"

**Cause:** JWT_SECRET not set or too short

**Check:**
1. Verify JWT_SECRET is 32+ characters
2. Verify it's set in Render environment
3. Check server logs for errors

**Fix:**
```bash
# Generate new secret
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"

# Update in Render → Environment → JWT_SECRET
# Re-deploy
```

### "CORS error on login"

**Cause:** CORS_ORIGIN doesn't match Flutter origin

**Check:**
1. Verify Flutter sends request to same domain
2. Check CORS_ORIGIN in Render matches exactly

**Fix:**
1. Get your actual Render URL: `https://gzl-auth-backend.onrender.com`
2. Update CORS_ORIGIN in Render to match exactly
3. Re-deploy

---

## 📝 Environment Variables Checklist

Before clicking **Deploy** on Render:

- [ ] NODE_ENV = `production`
- [ ] MONGODB_URI = `mongodb+srv://user:pass@cluster.../gzl_auth`
- [ ] JWT_SECRET = Strong 32+ char string (generated)
- [ ] JWT_REFRESH_SECRET = Different 32+ char string (generated)
- [ ] JWT_EXPIRY = `8h`
- [ ] CORS_ORIGIN = Your Render URL
- [ ] LOG_LEVEL = `info`
- [ ] All values are in Render environment (not in code)
- [ ] MongoDB Atlas user created and password correct
- [ ] Network Access in MongoDB Atlas allows connections
- [ ] Secrets are not committed to GitHub

---

## 🎯 Next Steps

1. ✅ Generate JWT secrets
2. ✅ Get MongoDB Atlas connection string
3. ✅ Add all variables to Render
4. ✅ Deploy to Render
5. ✅ Test health endpoint
6. ✅ Test login endpoint
7. ✅ Verify from phone browser

See **DEPLOY_ONLINE_STEP1.md** for full deployment steps.

