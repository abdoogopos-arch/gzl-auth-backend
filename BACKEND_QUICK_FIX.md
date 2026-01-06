# ⚡ BACKEND DIAGNOSTIC - QUICK REFERENCE

## 🚨 CRITICAL FINDING

**Mobile app URL:** `https://gzl-pos-mobil.onrender.com`  
**Actual backend:** `https://gzl-auth-backend.onrender.com`  
**Result:** ❌ **SERVICE NAME MISMATCH** - This is why you get 404!

---

## 🔧 IMMEDIATE STEPS

### STEP 1: Test Backend Service (Browser Only)

Open your browser and visit:

```
https://gzl-auth-backend.onrender.com/health
```

**If you see JSON:** Backend is running ✅
```json
{"status":"OK","timestamp":"2026-01-05T..."}
```

**If you see "Not Found" (plain text):** Backend is DOWN ❌
```
Not Found
```

---

### STEP 2: Check Render Logs Immediately

1. Go to: https://dashboard.render.com
2. Find service: `gzl-auth-backend`
3. Click "Logs" tab
4. Look for these messages:

✅ **If you see:**
```
✅ 🔄 Initializing database connection...
✅ ✅ MongoDB connected successfully
✅ 🛣️ Mounting routes...
✅ ✅ Routes mounted: /api/auth, /api/employees
✅ 🚀 GZL Auth Backend Server running
✅ ✅ Server ready to handle authentication requests
```
→ Backend is working perfectly!

❌ **If you see:**
```
❌ MongoDB connection failed
❌ MONGODB_URI: ❌ Missing
❌ JWT_SECRET is missing
```
→ Environment variables not set! See Step 3.

---

### STEP 3: Fix Environment Variables (If Missing)

In Render dashboard, go to: **Settings → Environment**

Add these variables (if missing):

| Variable | Value | Example |
|----------|-------|---------|
| `NODE_ENV` | production | - |
| `PORT` | (leave blank) | Render assigns automatically |
| `MONGODB_URI` | Connection string | mongodb+srv://user:pass@... |
| `JWT_SECRET` | 32+ random chars | a1b2c3d4e5f6... |
| `JWT_REFRESH_SECRET` | 32+ random chars | x9y8z7w6v5u4... |
| `CORS_ORIGIN` | production URL | https://gzl-pos-mobil.onrender.com |
| `JWT_EXPIRY` | 8h | - |
| `LOG_LEVEL` | info | - |

After adding, click **"Save"** and wait for restart.

---

### STEP 4: Resolve Service Name Mismatch

**Your options:**

#### Option A: Update Mobile App Config (RECOMMENDED)
Change Flutter config from:
```
https://gzl-pos-mobil.onrender.com
```
To:
```
https://gzl-auth-backend.onrender.com
```
Then rebuild app.

#### Option B: Rename Render Service
In Render dashboard, rename service from:
```
gzl-auth-backend
```
To:
```
gzl-pos-mobil
```
Then redeploy.

---

## ✅ VERIFICATION CHECKLIST

- [ ] Backend health check works in browser
- [ ] Render Logs show "Server ready..."
- [ ] Environment variables all set
- [ ] MongoDB connected (check logs)
- [ ] Service name matches mobile app URL (or update mobile app)
- [ ] Mobile app rebuilt with correct BASE_URL
- [ ] Phone can access health endpoint
- [ ] Phone can login without 404 error

---

## 🧪 TEST COMMANDS (Windows CMD)

```batch
@REM Test health endpoint
curl.exe https://gzl-auth-backend.onrender.com/health

@REM Expected: JSON response, HTTP 200
```

---

## 📊 BACKEND CODE STATUS

| Component | Status | Notes |
|-----------|--------|-------|
| **server.js** | ✅ Correct | Routes mounted properly |
| **start command** | ✅ Correct | `npm start` → `node server.js` |
| **PORT config** | ✅ Correct | Uses `process.env.PORT` |
| **Routes** | ✅ Correct | `/api/auth/login` defined |
| **Health endpoint** | ✅ Correct | Returns JSON |
| **Express setup** | ✅ Correct | All middleware in right order |
| **Environment vars** | ⚠️ CRITICAL | Must be set in Render dashboard |
| **Service name** | ❌ WRONG | Mismatch: gzl-auth-backend vs gzl-pos-mobil |

---

## 🎯 ROOT CAUSE ANALYSIS

### Why 404?

```
1. Mobile app requests: https://gzl-pos-mobil.onrender.com/api/auth/login
2. This service name doesn't exist or isn't running
3. Render returns 404 (Not Found)
```

### Why backend code works but app fails?

```
Backend code is CORRECT, but:
- Service might not be deployed yet
- Environment variables not set (MongoDB connection fails)
- Service name is different from what app expects
- App is hitting wrong URL
```

---

## 🔄 DECISION FLOW

```
Does https://gzl-auth-backend.onrender.com/health work?

YES → Backend is fine. Fix service name mismatch (Step 4)
  → Option A: Update mobile app config
  → Option B: Rename Render service

NO → Backend is DOWN. Check Render Logs (Step 2)
  → MongoDB error? Set MONGODB_URI
  → JWT_SECRET missing? Generate and set
  → Build error? Check build logs, retry
  → Still broken? Check if service ever started
```

---

## 📝 FINAL SUMMARY

| Issue | Status | Action |
|-------|--------|--------|
| Backend code | ✅ OK | No code changes needed |
| Routes | ✅ OK | Properly mounted |
| Express setup | ✅ OK | Correct config |
| **Environment variables** | ⚠️ CHECK | Set in Render dashboard |
| **Service running** | ⚠️ CHECK | Test /health in browser |
| **Service name** | ❌ MISMATCH | Fix app URL or rename service |

---

**Most likely problem:** Service name mismatch OR missing environment variables.

**Time to fix:** 5-10 minutes if you just set env vars and rename service.
