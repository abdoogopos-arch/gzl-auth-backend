# 🔧 BACKEND PRODUCTION DIAGNOSTIC: Node.js + Render 404 Issue

**Date:** January 5, 2026  
**Status:** 🚨 CRITICAL - Backend returns 404 to mobile app  
**Scope:** Backend diagnostics ONLY (no Flutter code changes)

---

## 📍 PROBLEM STATEMENT

**Symptoms:**
- Mobile app URL: `https://gzl-pos-mobil.onrender.com/api/auth/login`
- Response: **HTTP 404 Not Found**
- Content-Type: `text/plain` (not JSON)
- Response body: `Not Found`

**Root Cause to Diagnose:**
1. Is the backend service actually running?
2. Is it listening on the correct port?
3. Are routes properly mounted?
4. Is environment configuration correct?

---

## ⚠️ CRITICAL FINDING #1: WRONG SERVICE NAME

| Item | Current | Expected |
|------|---------|----------|
| **Render Service Name** | `gzl-auth-backend` | (from render.yaml) |
| **Mobile App URL** | `https://gzl-pos-mobil.onrender.com` | Should match service name |
| **Status** | ❌ MISMATCH | 🔴 This is the problem! |

**The mobile app is hitting:**
```
https://gzl-pos-mobil.onrender.com/api/auth/login
```

**But the backend is deployed as:**
```
https://gzl-auth-backend.onrender.com/api/auth/login
```

**ACTION REQUIRED:** Verify which Render service name is correct, OR update the Flask app config.

---

## 📋 STEP 1: VERIFY IF BACKEND SERVICE IS RUNNING ON RENDER

### Method 1: Check via Browser (No Tools Needed)

Open your browser and try these URLs:

#### Test 1.1: Health Endpoint
```
https://gzl-auth-backend.onrender.com/health
```

**If working (200 OK):**
- Page shows: `{"status":"OK","timestamp":"2026-01-05T..."}`
- This proves the backend is RUNNING and Express is listening

**If 404 Not Found:**
- Backend is NOT running properly
- Service crashed or never started

#### Test 1.2: Wrong Route (Should show 404 JSON)
```
https://gzl-auth-backend.onrender.com/nonexistent
```

**Expected (if backend works):**
```json
{
  "success": false,
  "error": "Route non trouvée"
}
```

This proves Express is running (it's returning OUR 404 JSON, not Render's HTML 404).

#### Test 1.3: Root Path
```
https://gzl-auth-backend.onrender.com/
```

**Expected:** 404 (no root route defined)

---

### Method 2: Check Render Dashboard Logs

**CRITICAL: Read Render Logs to see WHY it's failing**

**Steps:**
1. Go to https://dashboard.render.com
2. Select service: `gzl-auth-backend`
3. Click **"Logs"** tab (top right)
4. Look for these errors:

#### Error Type 1: MongoDB Connection Failed
```
❌ MongoDB connection failed: MongoParseError: MongoDB connection string error
❌ connection refused
❌ ECONNREFUSED
```
**Cause:** `MONGODB_URI` environment variable not set OR wrong connection string

#### Error Type 2: Missing Environment Variables
```
❌ Cannot read property 'PORT' of undefined
❌ JWT_SECRET is missing
❌ CORS_ORIGIN is missing
```
**Cause:** Environment variables not configured in Render dashboard

#### Error Type 3: Server Never Started
```
❌ EADDRINUSE: address already in use :::5000
❌ Cannot bind to port
```
**Cause:** Port conflict (unlikely on Render, but possible)

#### Error Type 4: Syntax Error in Code
```
❌ SyntaxError: Unexpected token
❌ import not recognized
```
**Cause:** Node.js version mismatch OR invalid code

#### Error Type 5: Missing Dependencies
```
❌ Cannot find module 'express'
❌ Cannot find module 'mongoose'
```
**Cause:** `npm install` didn't run OR package.json broken

#### Good Sign (Server Starting Correctly)
```
✅ 🔄 Initializing database connection...
✅ ✅ MongoDB connected successfully
✅ 🛣️ Mounting routes...
✅ ✅ Routes mounted: /api/auth, /api/employees
✅ 🚀 GZL Auth Backend Server running
✅ ✅ Server ready to handle authentication requests
```

---

## 📋 STEP 2: VERIFY START COMMAND (server.js)

### Current Configuration in render.yaml

```yaml
startCommand: npm start
```

### Current Configuration in package.json

```json
"scripts": {
  "start": "node server.js"
}
```

### Verification Checklist

- [ ] **File exists:** `server.js` in root directory
- [ ] **Exports app:** Line should be: `export default app;`
- [ ] **Listens on correct port:** `app.listen(PORT, HOST)`
- [ ] **No typos:** `server.js` (not `Server.js` or `app.js`)
- [ ] **package.json valid JSON:** No syntax errors

### Actual Code Review

**server.js lines 48-56:**
```javascript
const PORT = config.PORT;           // ✅ Gets PORT from env
const HOST = '0.0.0.0';             // ✅ Listens on all interfaces

app.listen(PORT, HOST, () => {      // ✅ Starts server
  console.log(`\n🚀 GZL Auth Backend Server running`);
  console.log(`📝 Environment: ${config.NODE_ENV}`);
  // ... more logging
});

export default app;                 // ✅ Exports for potential middleware
```

**✅ VERDICT: Start command is CORRECT**

---

## 📋 STEP 3: VERIFY EXPRESS PORT CONFIGURATION

### Current Configuration in config/index.js

```javascript
PORT: process.env.PORT || 5000,
```

### What This Means

1. **Production (Render):** Uses `process.env.PORT`
   - Render provides the PORT dynamically (usually 10000)
   - Our code reads it: ✅ CORRECT

2. **Local Development:** Uses fallback `5000`
   - Allows testing without environment variable

### Verification Checklist

- [ ] **PORT is from environment:** `process.env.PORT || 5000` ✅
- [ ] **HOST is 0.0.0.0:** Listens on all network interfaces ✅
- [ ] **No hardcoded port:** Not forced to 5000 on production ✅

**✅ VERDICT: PORT configuration is CORRECT**

---

## 📋 STEP 4: VERIFY ROUTE MOUNTING

### Current Configuration in server.js

```javascript
app.use('/api/auth', authRoutes);
app.use('/api/employees', employeesRoutes);

app.get('/health', (req, res) => {
  res.status(200).json({ status: 'OK', timestamp: new Date().toISOString() });
});
```

### Route Table

| Method | Path | Mounted? | Handler |
|--------|------|----------|---------|
| **POST** | `/api/auth/login` | ✅ YES | `authController.login` |
| **POST** | `/api/auth/verify` | ✅ YES | `authController.verifyTokenEndpoint` |
| **GET** | `/health` | ✅ YES | Health JSON response |
| **Any** | `/api/nonexistent` | ✅ 404 handler | Returns JSON 404 |

### Verification Checklist

- [ ] **authRoutes imported:** Line 9: `import authRoutes from './routes/authRoutes.js'` ✅
- [ ] **authRoutes mounted:** Line 30: `app.use('/api/auth', authRoutes)` ✅
- [ ] **login route defined:** authRoutes.js line 7: `router.post('/login', ...)` ✅
- [ ] **Health endpoint defined:** server.js line 36: `app.get('/health', ...)` ✅
- [ ] **JSON 404 handler:** Lines 41-45 return JSON (not HTML) ✅

**✅ VERDICT: Routes are properly mounted**

---

## 📋 STEP 5: IDENTIFY ALL POSSIBLE 404 CAUSES

### Cause #1: Backend Service Not Running (Most Likely)

**Symptoms:**
```
curl https://gzl-auth-backend.onrender.com/health → 404 text/plain "Not Found"
```

**Root Causes:**
1. MONGODB_URI not set in Render environment → Connection fails → App crashes
2. JWT_SECRET not set → Token signing fails → App crashes
3. Build failed on Render → npm install didn't complete
4. Render service is in "Failed" state

**Diagnosis:**
- Open Render dashboard
- Check service status (should be 🟢 Live)
- Read Logs tab for errors

**Fix:**
- Set all environment variables in Render dashboard Settings
- Check MongoDB Atlas URI is correct
- Generate strong JWT_SECRET (32+ chars)
- Click "Restart Service" button

---

### Cause #2: Wrong Render Service Name (CONFIRMED ISSUE)

**Symptoms:**
```
Mobile app: https://gzl-pos-mobil.onrender.com/api/auth/login → 404
Backend deployed as: https://gzl-auth-backend.onrender.com → (might work)
```

**Root Cause:**
- Mobile app config points to `gzl-pos-mobil.onrender.com`
- But backend service name is `gzl-auth-backend`
- These don't match!

**Diagnosis:**
1. Check render.yaml: service name is `gzl-auth-backend`
2. Check mobile app: configured for `gzl-pos-mobil.onrender.com`
3. Confirm on Render dashboard which service exists

**Fix Options:**

**Option A: Update Render service name to match mobile app**
- Rename service in Render dashboard from `gzl-auth-backend` → `gzl-pos-mobil`
- Then redeploy

**Option B: Update mobile app to use correct backend URL**
- Change Flutter config from `gzl-pos-mobil.onrender.com` to `gzl-auth-backend.onrender.com`
- Rebuild and test

---

### Cause #3: Environment Variables Missing

**Symptoms:**
```
MongoDB connection failed
JWT_SECRET undefined
Server crashes on startup
```

**Diagnosis:**
- Render Logs show: `❌ MongoDB connection failed`
- Or: `Cannot read property 'MONGODB_URI' of undefined`

**Fix Checklist:**
- [ ] MONGODB_URI set in Render → Settings → Environment
- [ ] JWT_SECRET set (32+ characters)
- [ ] JWT_REFRESH_SECRET set (32+ characters)
- [ ] NODE_ENV = production
- [ ] PORT = (Render auto-assigns, OR blank to use default)
- [ ] Click "Save" and wait for auto-restart

---

### Cause #4: Express Routes Not Mounted

**Symptoms:**
- `/health` returns 404 JSON: `{"success": false, "error": "Route non trouvée"}`
- This actually means backend IS running but route isn't found

**Diagnosis:**
- The 404 handler IS firing (we get JSON, not Render HTML)
- So Express is listening correctly
- But the route doesn't exist

**Fix:**
- Verify server.js has: `app.get('/health', ...)`
- Verify routes are mounted BEFORE error handler
- Check order of middleware in server.js

---

### Cause #5: CORS Configuration Blocking Request

**Symptoms:**
- Browser shows 404 OR CORS error
- Curl works, browser doesn't

**Diagnosis:**
- Check CORS_ORIGIN in Render environment
- Server code: `cors({ origin: config.CORS_ORIGIN })`

**Fix:**
- CORS_ORIGIN should be: `https://gzl-pos-mobil.onrender.com` (or whatever mobile domain is)
- For development: `*` (allow all origins)
- For production: specific domain only

---

### Cause #6: Database Connection Blocking App Startup

**Symptoms:**
```
Render Logs show: ❌ MongoDB connection failed
Server never reaches "listening" console.log
```

**Diagnosis:**
- `connectDB()` is called on startup
- If MongoDB connection fails, app hangs/crashes
- No routes are mounted until DB connects

**Fix:**
- Verify MONGODB_URI in Render environment
- Test connection string in MongoDB Atlas
- Make sure IP whitelist allows Render IPs
- Or: Implement timeout for DB connection

---

## 🧪 STEP 6: HOW TO TEST WITH BROWSER ONLY

### Test 1: Health Endpoint

**URL:**
```
https://gzl-auth-backend.onrender.com/health
```

**Steps:**
1. Open browser
2. Paste URL in address bar
3. Press Enter

**Expected Results:**

✅ **Backend is running:**
```json
{"status":"OK","timestamp":"2026-01-05T22:19:22.000Z"}
```
- Page shows JSON
- No errors
- HTTP 200 (see green status in browser)

❌ **Backend is NOT running:**
```
Not Found
(plain text, gray background)
```
- This is Render's error page (not our Express app)
- Means service crashed or never started

---

### Test 2: Non-existent Route

**URL:**
```
https://gzl-auth-backend.onrender.com/nonexistent
```

**Expected Results:**

✅ **Backend is running:**
```json
{"success":false,"error":"Route non trouvée"}
```
- Our Express 404 handler responded
- Backend is definitely running

❌ **Backend is NOT running:**
```
Not Found
(plain text)
```
- Render's default 404
- Service not running

---

### Test 3: View Response Headers

**How:**
1. Open browser DevTools (F12)
2. Go to Network tab
3. Paste URL and refresh
4. Click the request
5. View "Response Headers"

**Look for:**
```
✅ Content-Type: application/json    → Backend responding
✅ HTTP/1.1 200 OK                    → Success
❌ Content-Type: text/plain           → Render error page
❌ HTTP/1.1 404 Not Found             → Service not running
```

---

### Test 4: Save Response to File

**Firefox:**
1. Right-click on page
2. "View Page Info"
3. See response content

**Chrome/Edge:**
1. Open DevTools (F12)
2. Network tab
3. Request → Response tab
4. See full response body

---

## ✅ COMPREHENSIVE FIX CHECKLIST (STEP-BY-STEP)

### Phase 1: Verify Service Status

- [ ] **Step 1.1:** Open Render dashboard → Find `gzl-auth-backend` service
- [ ] **Step 1.2:** Check service status (should be 🟢 Live, not 🔴 Failed)
- [ ] **Step 1.3:** If Failed, check Logs tab
- [ ] **Step 1.4:** Test in browser: `https://gzl-auth-backend.onrender.com/health`
- [ ] **Step 1.5:** If 404, service is not running → go to Phase 2

---

### Phase 2: Check Environment Variables

- [ ] **Step 2.1:** In Render dashboard, go to Settings → Environment
- [ ] **Step 2.2:** Verify these variables exist:
  - [ ] `NODE_ENV` = production
  - [ ] `PORT` = (leave blank, Render auto-assigns) OR 5000
  - [ ] `MONGODB_URI` = (from MongoDB Atlas)
  - [ ] `JWT_SECRET` = (32+ random characters)
  - [ ] `JWT_REFRESH_SECRET` = (32+ random characters)
  - [ ] `CORS_ORIGIN` = production frontend URL
  - [ ] `JWT_EXPIRY` = 8h
  - [ ] `LOG_LEVEL` = info

- [ ] **Step 2.3:** If any missing, add them
- [ ] **Step 2.4:** Click "Save"
- [ ] **Step 2.5:** Wait 2-3 minutes for auto-restart
- [ ] **Step 2.6:** Verify in Logs that server started correctly

---

### Phase 3: Verify Code Configuration

- [ ] **Step 3.1:** Check server.js line 48-56:
  ```javascript
  const PORT = config.PORT;
  const HOST = '0.0.0.0';
  app.listen(PORT, HOST, () => { ... });
  ```

- [ ] **Step 3.2:** Check config/index.js:
  ```javascript
  PORT: process.env.PORT || 5000,
  ```

- [ ] **Step 3.3:** Check routes are mounted in correct order:
  ```javascript
  app.use(helmet());          // Security FIRST
  app.use(cors(...));         // CORS before routes
  app.use(express.json());    // Parser before routes
  app.use('/api/auth', ...);  // Routes MIDDLE
  app.use(...errorHandler);   // Error handler LAST
  ```

- [ ] **Step 3.4:** Check `/health` endpoint exists:
  ```javascript
  app.get('/health', (req, res) => {
    res.status(200).json({ status: 'OK', ... });
  });
  ```

---

### Phase 4: Test Endpoints

- [ ] **Step 4.1:** Browser test: `https://gzl-auth-backend.onrender.com/health`
  - Expected: JSON response, HTTP 200

- [ ] **Step 4.2:** Browser test: `https://gzl-auth-backend.onrender.com/nonexistent`
  - Expected: JSON 404, NOT text/plain

- [ ] **Step 4.3:** Check Render Logs for errors:
  - Look for "MongoDB connected successfully"
  - Look for "Routes mounted: /api/auth, /api/employees"
  - Look for "Server ready to handle authentication requests"

---

### Phase 5: Resolve Service Name Mismatch

- [ ] **Step 5.1:** Confirm Render service name:
  - Render dashboard → Service name shown (should be `gzl-auth-backend`)

- [ ] **Step 5.2:** Confirm mobile app target URL:
  - Check Flutter code: `BASE_URL` variable
  - Currently set to: `https://gzl-pos-mobil.onrender.com`

- [ ] **Step 5.3:** Make a decision:

  **Option A: Rename Render service**
  - In Render, change service name to `gzl-pos-mobil`
  - Redeploy
  - New URL: `https://gzl-pos-mobil.onrender.com`
  - No code changes needed

  **Option B: Update Flutter config**
  - Change Flutter BASE_URL to `https://gzl-auth-backend.onrender.com`
  - Rebuild app
  - Deploy new APK

- [ ] **Step 5.4:** Test the chosen option

---

### Phase 6: Final Validation

- [ ] **Step 6.1:** Browser test `/health` on CORRECT URL:
  - `https://gzl-auth-backend.onrender.com/health` OR
  - `https://gzl-pos-mobil.onrender.com/health` (after rename)
  - Expected: 200 OK, JSON response

- [ ] **Step 6.2:** Render Logs show no errors:
  - MongoDB connected
  - Routes mounted
  - Server listening

- [ ] **Step 6.3:** Mobile app configured for correct backend URL:
  - Matches Render service name

- [ ] **Step 6.4:** Rebuild mobile app and test on real device

---

## 📊 TROUBLESHOOTING DECISION TREE

```
START: Mobile app gets 404

├─ Open browser: https://gzl-auth-backend.onrender.com/health
│
├─ Returns "Not Found" (text/plain)?
│  ├─ YES → Backend service NOT running
│  │  └─ CHECK: Render Logs for startup errors
│  │     ├─ MongoDB error? → Fix MONGODB_URI
│  │     ├─ JWT_SECRET error? → Set JWT_SECRET
│  │     ├─ PORT error? → Check PORT config
│  │     └─ Build error? → Check build logs
│  │
│  └─ NO → Backend IS running, got JSON
│     └─ If got {"success": false, "error": "..."}, routes work!
│
└─ If health works but /api/auth/login fails?
   ├─ Check authRoutes.js has `router.post('/login', ...)`
   ├─ Check authController.js has `login` function
   └─ Check request body matches: {code, password, service}
```

---

## 🔑 KEY FACTS

1. **Server code is CORRECT** - Routes, Express config, logging all good
2. **Environment variables CRITICAL** - Missing MONGODB_URI crashes app
3. **Service name MUST MATCH** - Mobile app URL must match Render service name
4. **Browser can diagnose** - No curl/tools needed, just URL in browser
5. **Render Logs are ESSENTIAL** - Always check for startup errors there

---

**Next Action:** Follow the checklist in Phase 1-6 in order, do not skip steps.
