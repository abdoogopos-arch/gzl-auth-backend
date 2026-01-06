# 🔧 RENDER DEVOPS CONFIGURATION GUIDE

**Purpose:** Configure Node.js backend on Render to serve `/health` and `/api/auth/login` endpoints.

**Status:** Render service may be misconfigured (causing 404 errors).

---

## 📋 PART 1: RENDER SERVICE TYPE VERIFICATION

### What Type of Render Service Do You Need?

| Service Type | Use Case | Backend Support |
|--------------|----------|-----------------|
| **Web Service** ✅ | Node.js, Python, Ruby backends | YES - Runs code |
| Static Site | HTML/CSS/JS only | NO - Cannot run code |
| PostgreSQL | Database only | NO - Not for backends |
| Redis | Cache only | NO - Not for backends |

**Your requirement: Node.js backend → Use Web Service**

---

## ✅ STEP 1: VERIFY SERVICE TYPE IN RENDER DASHBOARD

### How to Check:

1. Go to: **https://dashboard.render.com**
2. Look for your service (should be named `gzl-auth-backend` or similar)
3. Click on the service name
4. At the top, you should see:
   ```
   gzl-auth-backend
   (Web Service)
   ```

### ❌ If It Shows "Static Site":

**CRITICAL ERROR** - Wrong service type!

**Fix:**
1. Delete the Static Site
2. Create new Web Service:
   - Click "New+" → "Web Service"
   - Connect GitHub repository
   - Choose Node.js runtime
   - Set build/start commands (see Step 2)

### ✅ If It Shows "Web Service":

Proceed to Step 2.

---

## ✅ STEP 2: VERIFY BUILD AND START COMMANDS

### Current Configuration (from render.yaml)

```yaml
buildCommand: npm install
startCommand: npm start
```

### What These Commands Do:

**Build Command: `npm install`**
- Runs ONCE when deploying code
- Installs all dependencies from package.json
- Creates node_modules folder
- Status: ✅ **CORRECT**

**Start Command: `npm start`**
- Runs EVERY TIME service starts
- Executes: `node server.js` (from package.json scripts)
- This starts the Express server
- Status: ✅ **CORRECT**

### How to Verify in Render Dashboard:

1. Go to service: `gzl-auth-backend`
2. Click **Settings** tab (right side)
3. Scroll down to **Build & Deploy**
4. Check:
   - **Build Command:** `npm install` ✅
   - **Start Command:** `npm start` ✅

### ❌ If Commands Are Missing or Wrong:

**Fix:**
1. In Render dashboard Settings → Build & Deploy
2. Set:
   - Build Command: `npm install`
   - Start Command: `npm start`
3. Click "Save"
4. Service auto-redeploys

### ⚠️ If Using Manual Setup (No render.yaml):

Make sure these match EXACTLY in Render dashboard:

| Field | Value |
|-------|-------|
| Build Command | `npm install` |
| Start Command | `npm start` |
| Node Version | 18.x or higher |
| Environment | production |

---

## 🔑 STEP 3: THE START COMMAND EXPLAINED

### What Happens When Service Starts:

```
1. Render triggers: npm start
2. npm looks at package.json scripts section
3. Finds: "start": "node server.js"
4. Executes: node server.js
5. server.js runs and calls app.listen(PORT, HOST)
6. Express server starts listening on PORT
7. Routes are mounted
8. Service is LIVE
```

### Current package.json:

```json
"scripts": {
  "start": "node server.js",
  "dev": "nodemon server.js",
  "test": "jest --coverage"
}
```

**Status: ✅ CORRECT** - `npm start` will run `node server.js`

### What server.js Does:

```javascript
import express from 'express';
// ... imports and setup ...

const app = express();

// ... middleware and routes ...

const PORT = config.PORT;  // Gets from environment or 5000
const HOST = '0.0.0.0';    // Listen on all interfaces

app.listen(PORT, HOST, () => {
  console.log('🚀 GZL Auth Backend Server running');
});

export default app;
```

**Status: ✅ CORRECT** - Listens on dynamic PORT, all interfaces

### ✅ Verification: Service is Actually Running

If you see this in Render Logs:
```
🚀 GZL Auth Backend Server running
📝 Environment: production
🔐 JWT Expiry: 8h
✅ Server ready to handle authentication requests
```

→ **Service started successfully!**

### ❌ If You See These Errors:

```
❌ Cannot find module 'express'
```
→ npm install failed or package.json has errors

```
❌ MongoDB connection failed
```
→ MONGODB_URI environment variable not set

```
❌ Cannot read property 'JWT_SECRET' of undefined
```
→ JWT_SECRET environment variable not set

```
❌ EADDRINUSE: address already in use :::5000
```
→ Port conflict (uncommon on Render)

```
❌ SyntaxError: Unexpected token 'import'
```
→ Node.js version too old or ES modules not enabled

---

## 🔐 STEP 4: ENVIRONMENT VARIABLES CRITICAL FOR OPERATION

### Why Environment Variables Matter:

```
Missing env var → Code crashes → Service can't start → 404 errors
```

### What Each Variable Does:

#### 1. **NODE_ENV** (Controls behavior)
```
NODE_ENV = production
```
- Tells Express to run in production mode
- Disables debug logging
- Enables production optimizations

**If missing:** Express runs in "development" mode (slower, verbose)

---

#### 2. **PORT** (Server listening port)
```
PORT = 5000
```
- Express listens on this port
- Render provides this dynamically
- Our code: `PORT: process.env.PORT || 5000`

**If missing:** Express uses fallback 5000 (usually OK on Render)

---

#### 3. **MONGODB_URI** (Database connection) ⚠️ CRITICAL

```
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/gzl_auth
```

**What happens if missing:**
```javascript
// In db/mongoose.js:
await mongoose.connect(config.MONGODB_URI);
// ↓
// Error: undefined is not a valid MongoDB URI
// ↓
// Connection fails → process.exit(1)
// ↓
// Service crashes → 404 error
```

**You MUST set this in Render Environment Variables!**

---

#### 4. **JWT_SECRET** (Signing tokens) ⚠️ CRITICAL

```
JWT_SECRET=a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6
```

**What happens if missing:**
```javascript
// In utils/jwt.js:
jwt.sign(payload, JWT_SECRET)
// ↓
// Error: "secret" should be a non-empty string
// ↓
// Token generation fails
// ↓
// Service crashes → 404 error
```

**You MUST set this in Render Environment Variables!**

---

#### 5. **JWT_REFRESH_SECRET** (Refresh tokens) ⚠️ CRITICAL

```
JWT_REFRESH_SECRET=x9y8z7w6v5u4t3s2r1q0p9o8n7m6l5k4
```

**Same as JWT_SECRET** - used for refresh tokens.

**You MUST set this in Render Environment Variables!**

---

#### 6. **CORS_ORIGIN** (Allow requests from)

```
CORS_ORIGIN=https://gzl-pos-mobil.onrender.com
```

**What this does:**
```javascript
// In server.js:
app.use(cors({ origin: config.CORS_ORIGIN }));
// ↓
// Allows requests ONLY from https://gzl-pos-mobil.onrender.com
// ↓
// Blocks requests from other origins (security)
```

**If set wrong:**
- Browser/mobile app requests fail (CORS error)
- Not a 404 error, but a blocked request

**If missing:**
- Falls back to placeholder URL
- Mobile app requests get blocked

---

#### 7. **JWT_EXPIRY** (Token lifetime)

```
JWT_EXPIRY=8h
```

**If missing:** Uses default or fails

---

#### 8. **LOG_LEVEL** (Debug output)

```
LOG_LEVEL=info
```

**If missing:** Defaults to debug (verbose)

---

### Summary Table: Which Cause 404?

| Variable | If Missing | Effect | Severity |
|----------|-----------|--------|----------|
| `NODE_ENV` | Uses "development" | Slower, verbose | Low |
| `PORT` | Uses 5000 | Usually OK | Low |
| `MONGODB_URI` | ❌ Crash | Service won't start → 404 | 🔴 CRITICAL |
| `JWT_SECRET` | ❌ Crash | Service won't start → 404 | 🔴 CRITICAL |
| `JWT_REFRESH_SECRET` | ❌ Crash | Service won't start → 404 | 🔴 CRITICAL |
| `CORS_ORIGIN` | Wrong origin | CORS blocked → 403 | Medium |
| `JWT_EXPIRY` | Default | Uses fallback | Low |
| `LOG_LEVEL` | Debug | Verbose logging | Low |

---

## 📊 STEP 5: HOW MISSING ENV VARS CAUSE 404 (DETAILED)

### Scenario: MONGODB_URI Not Set

**What happens:**

```
1. Render starts service: npm start
2. server.js runs
3. connectDB() is called
4. MongoDB connection attempts:
   
   await mongoose.connect(config.MONGODB_URI)
   
   But MONGODB_URI is undefined!
   
5. MongoDB driver throws error:
   "TypeError: uri is not a string"
   
6. catch block catches error:
   console.error('❌ MongoDB connection failed:', error.message)
   process.exit(1)  ← EXITS THE PROCESS
   
7. Express server NEVER starts
   - app.listen() never called
   - No routes mounted
   - Service is DOWN
   
8. Mobile app makes request:
   GET https://gzl-auth-backend.onrender.com/health
   
9. No Express app to handle it
   Render's proxy returns: 404 Not Found
   (Render's default error page, not ours)
```

**In Render Logs, you'd see:**
```
❌ MongoDB connection failed: TypeError: uri is not a string
```

**Fix:** Set MONGODB_URI in Render Environment Variables.

---

### Scenario: JWT_SECRET Not Set

**What happens:**

```
1. Service starts: npm start
2. server.js runs
3. app.listen() called → Server STARTS
4. Routes mounted → /health endpoint available
5. Mobile app makes request:
   POST https://gzl-auth-backend.onrender.com/api/auth/login
   
6. Request reaches /api/auth/login handler
7. Login succeeds (credentials valid)
8. Token generation:
   
   const token = generateToken(employee);
   
   Which calls:
   jwt.sign(payload, JWT_SECRET)
   
   But JWT_SECRET is undefined!
   
9. JWT library throws error:
   "Error: secret should be a non-empty string"
   
10. Error middleware catches it:
    res.status(500).json({ error: 'Token generation failed' })
    
11. Or app crashes with 500 error
```

**In Render Logs, you'd see:**
```
Error: secret should be a non-empty string
```

**Fix:** Set JWT_SECRET in Render Environment Variables.

---

## 📖 STEP 6: HOW TO READ RENDER LOGS AND IDENTIFY ISSUES

### How to Access Logs:

1. Go to: https://dashboard.render.com
2. Click service: `gzl-auth-backend`
3. Click **"Logs"** tab (next to Settings)
4. Scroll through recent logs

### What Good Startup Looks Like:

```
=== Starting service ===

🔄 Initializing database connection...
   MONGODB_URI: ✅ Set
✅ MongoDB connected successfully
   
🛣️  Mounting routes...
✅ Routes mounted: /api/auth, /api/employees
✅ Health endpoint available at /health

🚀 GZL Auth Backend Server running
   URL (production): https://api.yourdomain.com
📝 Environment: production
🔐 JWT Expiry: 8h

✅ Server ready to handle authentication requests
```

**Verdict:** ✅ Service is working correctly

---

### What Startup Crash Looks Like:

```
=== Starting service ===

🔄 Initializing database connection...
   MONGODB_URI: ❌ Missing - Server will crash
❌ MongoDB connection failed: TypeError: uri is not a string

Exited with status 1
```

**Verdict:** ❌ Service crashed - Check MONGODB_URI env var

---

### Common Error Patterns:

#### Pattern 1: Missing Dependency
```
Error: Cannot find module 'express'
    at Function.Module._load (internal/modules/commonjs/loader.js)
```
**Cause:** npm install didn't complete or package.json broken  
**Fix:** Check build logs, ensure package.json is valid

---

#### Pattern 2: Environment Variable Missing
```
undefined is not a valid MongoDB connection string
```
**Cause:** MONGODB_URI not set  
**Fix:** Add to Render Environment Variables

---

#### Pattern 3: Wrong Node Version
```
SyntaxError: Unexpected identifier 'import'
```
**Cause:** Node version too old (doesn't support ES modules)  
**Fix:** Render uses Node 18+ by default; check runtime

---

#### Pattern 4: Port Already in Use
```
Error: listen EADDRINUSE: address already in use :::5000
```
**Cause:** Service trying to bind to port already in use  
**Fix:** Click "Restart Service" button (rare on Render)

---

#### Pattern 5: Silent Crash (No Logs)
```
(empty log or service shows "Exited with status 1")
```
**Cause:** App crashed before logging anything  
**Fix:**
- Check if MONGODB_URI is set
- Check if JWT_SECRET is set
- Check if package.json is valid
- Check if server.js is valid

---

## 📋 STEP 7: IS render.yaml NEEDED?

### What render.yaml Does:

```yaml
services:
  - type: web
    name: gzl-auth-backend
    env: node
    plan: free
    buildCommand: npm install
    startCommand: npm start
    envVars:
      - key: NODE_ENV
        value: production
```

- **Automates deployment configuration**
- **Sets service type, build/start commands**
- **Configures non-secret environment variables**

### Is render.yaml Required?

| Approach | Required? | Pros | Cons |
|----------|-----------|------|------|
| **With render.yaml** | ❌ No | Automatic, reproducible, in Git | Need to push to GitHub to change |
| **Manual in dashboard** | ❌ No | Quick to change, no Git push | Manual, easy to forget, not reproducible |
| **Both** | ❌ No | Best of both | Potential conflicts |

### My Recommendation: **Use render.yaml** ✅

**Why:**
1. Configuration is in code (version controlled)
2. New deployments automatically use same config
3. Team members can see what's deployed
4. Less chance of manual errors

### How render.yaml Works:

```
1. Push code to GitHub (including render.yaml)
2. Render detects render.yaml
3. Automatically creates/updates service with settings from yaml
4. Deploy proceeds
```

### Current render.yaml Status:

```yaml
services:
  - type: web                        # ✅ Correct type
    name: gzl-auth-backend           # ✅ Service name
    env: node                        # ✅ Node.js runtime
    plan: free                       # ✅ Free plan
    buildCommand: npm install        # ✅ Correct
    startCommand: npm start          # ✅ Correct
    envVars:
      - key: NODE_ENV
        value: production            # ✅ Correct
      - key: PORT
        value: 5000                  # ✅ Correct (Render overrides)
      - key: CORS_ORIGIN
        value: https://gzl-pos-mobil.onrender.com  # ✅ Correct
      - key: JWT_EXPIRY
        value: 8h                    # ✅ Correct
      - key: LOG_LEVEL
        value: info                  # ✅ Correct
      # ⚠️ MISSING - Must add in Render dashboard:
      # - MONGODB_URI
      # - JWT_SECRET
      # - JWT_REFRESH_SECRET
```

**Status:** ✅ render.yaml is well-formed, but secrets missing

---

## ✅ STRICT RENDER CONFIGURATION CHECKLIST

### Phase 1: Verify Service Type (5 minutes)

**What to do:**
- [ ] Open: https://dashboard.render.com
- [ ] Find service: `gzl-auth-backend`
- [ ] Click on service name to open it
- [ ] Look at top-left: Should say "Web Service" (not "Static Site")

**Expected result:**
```
gzl-auth-backend
(Web Service) ✅
```

**If wrong:** Delete and recreate as Web Service

---

### Phase 2: Verify Build & Start Commands (5 minutes)

**What to do:**
- [ ] In service: `gzl-auth-backend`
- [ ] Click **Settings** tab (right side)
- [ ] Scroll down to **Build & Deploy** section
- [ ] Check:
  - [ ] Build Command = `npm install` ✅
  - [ ] Start Command = `npm start` ✅

**Expected result:**
```
Build & Deploy
Build Command: npm install ✅
Start Command: npm start ✅
```

**If wrong:** Edit and correct them

---

### Phase 3: Verify Environment Variables (10 minutes)

**What to do:**
- [ ] In service: `gzl-auth-backend`
- [ ] Click **Settings** tab
- [ ] Scroll to **Environment** section
- [ ] Verify these variables exist:

**Non-secret variables (can be in render.yaml):**
- [ ] `NODE_ENV` = `production` ✅
- [ ] `PORT` = `5000` or blank (Render assigns) ✅
- [ ] `CORS_ORIGIN` = `https://gzl-pos-mobil.onrender.com` ✅
- [ ] `JWT_EXPIRY` = `8h` ✅
- [ ] `LOG_LEVEL` = `info` ✅

**Secret variables (MUST be set in dashboard, not in render.yaml):**
- [ ] `MONGODB_URI` = `mongodb+srv://...` ✅✅✅ CRITICAL
- [ ] `JWT_SECRET` = `[32+ random chars]` ✅✅✅ CRITICAL
- [ ] `JWT_REFRESH_SECRET` = `[32+ random chars]` ✅✅✅ CRITICAL

**Expected result:**
```
Environment
NODE_ENV = production
PORT = 5000
CORS_ORIGIN = https://gzl-pos-mobil.onrender.com
MONGODB_URI = mongodb+srv://...
JWT_SECRET = [set]
JWT_REFRESH_SECRET = [set]
JWT_EXPIRY = 8h
LOG_LEVEL = info
```

**If any missing:** Click "Add Environment Variable" and add them

---

### Phase 4: Verify MongoDB Connection String (5 minutes)

**What to do:**
- [ ] Get MONGODB_URI from MongoDB Atlas
- [ ] Test it's valid in Render environment:
  1. Go to service Settings → Environment
  2. Find MONGODB_URI variable
  3. Verify it looks like:
     ```
     mongodb+srv://gzl_user:password@gzl-cluster.mongodb.net/gzl_auth?retryWrites=true&w=majority
     ```
  4. Make sure password doesn't contain special characters that need escaping

**Expected result:**
```
MONGODB_URI = mongodb+srv://[username]:[password]@[cluster].mongodb.net/gzl_auth
```

**If wrong:** Update it in MongoDB Atlas or Render

---

### Phase 5: Verify Secrets Are Strong (5 minutes)

**What to do:**
- [ ] Check JWT_SECRET in Render environment
- [ ] It should be 32+ random characters:
  - At least 32 characters long ✅
  - Mix of numbers, letters, symbols ✅
  - No common words ✅
  - Example: `a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6`

**Expected result:**
```
JWT_SECRET = [very long random string]
JWT_REFRESH_SECRET = [very long random string]
```

**If weak:** Generate new ones using crypto tool

---

### Phase 6: Trigger Service Restart (2 minutes)

**What to do:**
- [ ] In service: `gzl-auth-backend`
- [ ] Click **Settings** tab
- [ ] Scroll to bottom
- [ ] Find button: **"Restart Service"** or similar
- [ ] Click it
- [ ] Wait 2-3 minutes for restart

**Expected result:**
```
Service Status: 🟢 Live
(not 🔴 Failed)
```

---

### Phase 7: Check Logs for Successful Startup (5 minutes)

**What to do:**
- [ ] In service: `gzl-auth-backend`
- [ ] Click **Logs** tab
- [ ] Scroll to most recent logs
- [ ] Look for these messages:
  - [ ] `🔄 Initializing database connection...`
  - [ ] `✅ MongoDB connected successfully`
  - [ ] `🛣️  Mounting routes...`
  - [ ] `✅ Routes mounted: /api/auth, /api/employees`
  - [ ] `🚀 GZL Auth Backend Server running`
  - [ ] `✅ Server ready to handle authentication requests`

**Expected result:**
```
✅ MongoDB connected successfully
✅ Routes mounted: /api/auth, /api/employees
✅ Server ready to handle authentication requests
```

**If errors:** See "Common Errors" section below

---

### Phase 8: Test Health Endpoint in Browser (3 minutes)

**What to do:**
- [ ] Open browser
- [ ] Navigate to: `https://gzl-auth-backend.onrender.com/health`
- [ ] Should see JSON response

**Expected result:**
```json
{"status":"OK","timestamp":"2026-01-05T22:30:00.000Z"}
```

**If 404:** Service not running, check logs for errors

---

### Phase 9: Verify Service Name Matches App Config (5 minutes)

**Critical decision point:**

**Current situation:**
- Render service name: `gzl-auth-backend`
- Mobile app URL: `https://gzl-pos-mobil.onrender.com`
- **These don't match!**

**What to do:**
- [ ] Choose one option:

**Option A: Keep gzl-auth-backend (update mobile app)**
- [ ] Update Flutter config:
  ```dart
  defaultValue: 'https://gzl-auth-backend.onrender.com'
  ```
- [ ] Rebuild app
- [ ] Test on phone

**Option B: Rename service to gzl-pos-mobil (keep app unchanged)**
- [ ] In Render Settings, change service name to `gzl-pos-mobil`
- [ ] Service URL becomes: `https://gzl-pos-mobil.onrender.com`
- [ ] No app changes needed
- [ ] Service auto-redeploys

**My recommendation:** **Option A** (update Flutter config)
- Less risky
- Service name stays descriptive
- Only code change needed, no infrastructure changes

---

### Phase 10: Final Verification (10 minutes)

**What to do:**
- [ ] Test health endpoint: `https://gzl-auth-backend.onrender.com/health`
  - Expected: 200 OK, JSON response
- [ ] Test login endpoint via browser address bar:
  - Can't POST via browser, but verify no 404 on GET
- [ ] Check Render status is 🟢 Live
- [ ] Check Logs have no errors (scroll to bottom)

**Expected result:**
```
Service Status: 🟢 Live
Health: 200 OK, JSON response
No errors in logs
```

**If 404 still appears:** Re-check phases 1-9, especially:
- [ ] MONGODB_URI set correctly
- [ ] JWT_SECRET set correctly
- [ ] Service type is Web Service
- [ ] Build/Start commands are correct

---

## 🚨 COMMON RENDER CONFIGURATION MISTAKES

### Mistake 1: Created Static Site Instead of Web Service

**Symptom:** Service shows "Static Site", all requests return 404

**Fix:**
1. Delete the Static Site
2. Create Web Service:
   - Click "New+" → "Web Service"
   - Connect GitHub
   - Set Build/Start commands
   - Add environment variables

---

### Mistake 2: Start Command is Wrong

**Common wrong values:**
- ❌ `node ./server.js` (wrong path format for npm start)
- ❌ `node app.js` (wrong filename)
- ❌ `npm run start` (unnecessary)
- ❌ `npm install && npm start` (build command's job)

**Correct value:**
- ✅ `npm start`

---

### Mistake 3: Environment Variables in render.yaml Instead of Dashboard

**Problem:** Secrets visible in GitHub repo

**Example (WRONG):**
```yaml
envVars:
  - key: JWT_SECRET
    value: "my_secret_key"  # ❌ WRONG! Visible in GitHub!
```

**Correct approach:**
1. Put non-secret values in render.yaml
2. Put secrets in Render dashboard (Settings → Environment)
3. Dashboard values override render.yaml

---

### Mistake 4: PORT Variable Set to Hardcoded Value

**Wrong:**
```yaml
envVars:
  - key: PORT
    value: "5000"
```

**Right:**
- Leave PORT blank in environment variables
- Let Render assign it dynamically
- Code handles it: `PORT: process.env.PORT || 5000`

---

### Mistake 5: No Environment Variables Set

**Result:** Service crashes on startup

**Symptoms:**
```
Logs show: MongoDB connection failed
Or: JWT_SECRET is missing
Or: Silent crash (Exited with status 1)
```

**Fix:** Set ALL three secrets in Render dashboard:
- MONGODB_URI
- JWT_SECRET
- JWT_REFRESH_SECRET

---

## 📊 SUMMARY TABLE: RENDER CONFIGURATION REQUIREMENTS

| Item | Required | Value | Where to Set |
|------|----------|-------|--------------|
| Service Type | ✅ YES | Web Service | Created once |
| Build Command | ✅ YES | `npm install` | render.yaml or Settings |
| Start Command | ✅ YES | `npm start` | render.yaml or Settings |
| **NODE_ENV** | ✅ YES | `production` | render.yaml or Dashboard |
| **PORT** | ⚠️ OPTIONAL | Leave blank | Render auto-assigns |
| **MONGODB_URI** | ✅✅✅ CRITICAL | mongodb+srv://... | Dashboard ONLY (secret) |
| **JWT_SECRET** | ✅✅✅ CRITICAL | 32+ random chars | Dashboard ONLY (secret) |
| **JWT_REFRESH_SECRET** | ✅✅✅ CRITICAL | 32+ random chars | Dashboard ONLY (secret) |
| CORS_ORIGIN | ⚠️ IMPORTANT | Backend domain | render.yaml or Dashboard |
| JWT_EXPIRY | ✅ YES | `8h` | render.yaml or Dashboard |
| LOG_LEVEL | ⚠️ OPTIONAL | `info` | render.yaml or Dashboard |
| Node Version | ⚠️ OPTIONAL | 18.x+ | Render (auto) |

---

## ✨ EXPECTED RESULT AFTER COMPLETING ALL STEPS

✅ Service status is 🟢 Live  
✅ Logs show: "Server ready to handle authentication requests"  
✅ Health endpoint returns 200 OK with JSON  
✅ No 404 errors on `/health`  
✅ Mobile app can connect to `/api/auth/login`  
✅ Login returns 200 or 401 (valid response, not 404)  

---

**Total time to complete all steps: ~60 minutes**

**Most common issue:** Missing MONGODB_URI or JWT_SECRET in environment variables  
**Most common fix:** Add secrets to Render dashboard and restart service  

Once you complete this checklist, the 404 errors will be resolved.
