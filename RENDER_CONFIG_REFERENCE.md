# 🎛️ RENDER CONFIGURATION REFERENCE

## Service Overview

| Property | Value | Status |
|----------|-------|--------|
| Service Type | Web Service (Node.js) | ✅ |
| Service Name | gzl-auth-backend | ⚠️ May need rename |
| GitHub Branch | main | ✅ |
| Build Command | npm install | ✅ |
| Start Command | npm start | ✅ |
| Node Version | 18+ (auto) | ✅ |
| Plan | Free | ⚠️ May have cold starts |

---

## Environment Variables (MUST BE SET)

### Required Variables

```
NODE_ENV = production
PORT = 5000
JWT_EXPIRY = 8h
LOG_LEVEL = info
CORS_ORIGIN = https://gzl-pos-mobil.onrender.com
```

### Secret Variables (Generate Strong Values)

```
MONGODB_URI = [FROM MONGODB ATLAS - See below]
JWT_SECRET = [32+ RANDOM CHARACTERS - See below]
JWT_REFRESH_SECRET = [32+ RANDOM CHARACTERS - See below]
```

---

## How to Get MONGODB_URI

### From MongoDB Atlas:

1. Go to: https://cloud.mongodb.com
2. Login to your cluster
3. Click **"Connect"** button
4. Select **"Drivers"** tab
5. Choose **"Node.js"**
6. Copy the connection string
7. Replace `<password>` with actual password
8. Replace `<username>` with actual username

**Format:**
```
mongodb+srv://gzl_user:MySecurePassword123@gzl-cluster.mongodb.net/gzl_auth?retryWrites=true&w=majority
```

**Important:**
- Include the `?retryWrites=true&w=majority` part
- Make sure IP whitelist allows Render's IPs (usually set to 0.0.0.0/0 for simplicity, but restrict in production)

---

## How to Generate JWT_SECRET

### Option 1: Use Windows PowerShell

```powershell
# Generate 32 random alphanumeric characters
-join((65..90) + (97..122) + (48..57) | Get-Random -Count 32 | % {[char]$_})
```

### Option 2: Use Online Tool

Visit: https://www.random.org/strings/

Settings:
- **Num of Strings:** 1
- **Length of String:** 32
- **Digits:** Yes
- **Uppercase:** Yes
- **Lowercase:** Yes

### Option 3: Use Node.js

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### Example Values (DO NOT USE THESE)
```
a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6
xK7mN8pQ3rT6vW9yZ2aB5cD8eF1gH4jK
```

---

## Step-by-Step: Set Variables in Render

### STEP 1: Open Render Dashboard

Go to: https://dashboard.render.com

### STEP 2: Select Service

- Find: `gzl-auth-backend`
- Click on it

### STEP 3: Go to Settings

- Click **"Settings"** tab (or scroll down)
- Find **"Environment"** section

### STEP 4: Add Variables

For each variable in the table below:
1. Click **"Add Environment Variable"**
2. Enter Key and Value
3. Click **"Save"** button

### STEP 5: Wait for Restart

- Render auto-restarts service after saving
- Takes 1-3 minutes
- Check "Logs" tab to verify it started

---

## Complete Environment Configuration Table

| Key | Value | Type | Required |
|-----|-------|------|----------|
| `NODE_ENV` | `production` | Variable | ✅ |
| `PORT` | Leave blank (Render assigns) | Variable | ✅ |
| `JWT_EXPIRY` | `8h` | Variable | ✅ |
| `LOG_LEVEL` | `info` | Variable | ✅ |
| `CORS_ORIGIN` | `https://gzl-pos-mobil.onrender.com` | Variable | ✅ |
| `MONGODB_URI` | `mongodb+srv://...` | Secret | ✅✅✅ CRITICAL |
| `JWT_SECRET` | `[32+ random chars]` | Secret | ✅✅✅ CRITICAL |
| `JWT_REFRESH_SECRET` | `[32+ random chars]` | Secret | ✅✅✅ CRITICAL |

---

## Verification After Setting Variables

### In Render Dashboard

1. Go to **Logs** tab
2. Wait 2-3 minutes for restart
3. Look for these lines:

```
✅ 🔄 Initializing database connection...
✅ ✅ MongoDB connected successfully
✅ 🛣️ Mounting routes...
✅ ✅ Routes mounted: /api/auth, /api/employees
✅ 🚀 GZL Auth Backend Server running
✅ 📝 Environment: production
✅ 🔐 JWT Expiry: 8h
✅ ✅ Server ready to handle authentication requests
```

### In Browser

Visit: `https://gzl-auth-backend.onrender.com/health`

Expected response:
```json
{"status":"OK","timestamp":"2026-01-05T22:30:00.000Z"}
```

---

## Common Errors and Fixes

### Error: "MONGODB_URI missing"

**Symptoms:**
```
❌ MongoDB connection failed: connection string required
```

**Fix:**
- Go to Render Settings → Environment
- Add `MONGODB_URI` from MongoDB Atlas
- Save and wait for restart

---

### Error: "JWT_SECRET is missing"

**Symptoms:**
```
❌ Cannot read property 'JWT_SECRET' of undefined
```

**Fix:**
- Go to Render Settings → Environment
- Add `JWT_SECRET` (32+ random characters)
- Save and wait for restart

---

### Error: "Cannot connect to Render"

**Symptoms:**
```
Network timeout
Service unreachable
```

**Possible causes:**
1. Service still starting (wait 2-3 minutes)
2. MongoDB connection string wrong (test in MongoDB Atlas)
3. IP whitelist wrong (set to 0.0.0.0/0 in MongoDB for testing)
4. Render service in "Failed" state (check Logs)

---

### Error: "Service in Failed state"

**Symptoms:**
```
Render dashboard shows: 🔴 Failed
```

**Fix steps:**
1. Click **"Logs"** tab
2. Read error messages (they tell you exactly what's wrong)
3. Common errors:
   - MONGODB_URI invalid → Fix connection string
   - Port already in use → Restart service
   - Out of memory → Upgrade plan
4. Click **"Restart Service"** button
5. Wait and check Logs again

---

## Port Configuration

### Current Setup
```javascript
PORT: process.env.PORT || 5000
```

### What This Means

- **Render provides:** `process.env.PORT` (usually 10000)
- **Our code uses it:** ✅ Correct
- **Fallback to 5000:** For local development

### On Render
- You don't need to set PORT variable
- Render automatically assigns it
- Our code reads it automatically

### Leave PORT blank in Render Environment Variables

Don't set PORT variable manually in Render (unless you have a specific reason).

---

## CORS Configuration

### Current Setting
```javascript
CORS_ORIGIN: process.env.CORS_ORIGIN || 'https://api.yourdomain.com'
```

### For Production

Set in Render Environment:
```
CORS_ORIGIN = https://gzl-pos-mobil.onrender.com
```

Or if you have a custom domain:
```
CORS_ORIGIN = https://yourapp.com
```

### What CORS Does

- Allows requests from specific origins
- Blocks requests from other origins (security)
- For mobile app: set to the app's domain/URL

---

## Deployment Checklist

### Before Deploying

- [ ] Code is committed to GitHub
- [ ] package.json has all dependencies
- [ ] server.js has `export default app`
- [ ] render.yaml exists in root (or create web service manually)

### On Render Dashboard

- [ ] Service created (type: Web Service, runtime: Node.js)
- [ ] GitHub repo connected
- [ ] Branch: main (or your branch)

### Environment Variables Set

- [ ] NODE_ENV = production
- [ ] MONGODB_URI = valid connection string
- [ ] JWT_SECRET = 32+ characters
- [ ] JWT_REFRESH_SECRET = 32+ characters
- [ ] CORS_ORIGIN = correct frontend URL
- [ ] JWT_EXPIRY = 8h
- [ ] LOG_LEVEL = info

### After Deployment

- [ ] Service status is 🟢 Live (not 🔴 Failed)
- [ ] Logs show "Server ready..."
- [ ] Health endpoint returns 200 OK
- [ ] Mobile app can connect

---

## Render Service Status Meanings

| Status | Color | Meaning |
|--------|-------|---------|
| Live | 🟢 Green | Service is running and healthy |
| Deploying | 🟡 Yellow | Deployment in progress |
| Build failed | 🔴 Red | Code didn't compile or npm install failed |
| Crashed | 🔴 Red | Service started but crashed |
| Sleeping | ⚪ Gray | Service is sleeping (free plan, no traffic) |

---

**You're ready to configure Render!**
