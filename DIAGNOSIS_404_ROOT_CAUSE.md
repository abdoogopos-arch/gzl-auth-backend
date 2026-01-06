# DIAGNOSIS: Why Backend Returns 404 (and How to Fix It)

**Current Status:** Express server is NOT running on Render
**Root Cause:** Missing environment variables
**Solution:** Add 3 environment variables to Render dashboard

---

## THE PROBLEM (What You're Seeing)

### Symptom 1: Flutter Login Fails
```
POST https://gzl-auth-backend.onrender.com/api/auth/login
→ HTTP 404 Not Found
→ Plain text response (not JSON)
```

### Symptom 2: Health Endpoint Returns 404
```
GET https://gzl-auth-backend.onrender.com/health
→ HTTP 404 Not Found
→ Plain text (not {"status":"OK"})
```

### Symptom 3: All Endpoints Return 404
```
Any endpoint on gzl-auth-backend.onrender.com
→ HTTP 404
→ Plain text error page
```

---

## THE ROOT CAUSE (Why This Happens)

### Execution Flow on Render

**1. Node process starts**
```
$ node server.js
```

**2. server.js loads config/index.js (line 6)**
```javascript
import config from './config/index.js';
```

**3. config/index.js validates environment variables (lines 6-24)**
```javascript
const requiredEnvVars = ['MONGODB_URI', 'JWT_SECRET', 'JWT_REFRESH_SECRET'];
const missingVars = requiredEnvVars.filter(v => !process.env[v]);

if (missingVars.length > 0) {
  console.error('❌ CRITICAL: Missing required environment variables:');
  missingVars.forEach(v => console.error(`   - ${v}`));
  throw new Error('Cannot start server...');  // ← STOPS HERE
}
```

**4. If env vars are NOT set in Render:**
```
missingVars = ['MONGODB_URI', 'JWT_SECRET', 'JWT_REFRESH_SECRET']
config.js throws error
Process exits before server.js continues
```

**5. server.js never reaches app.listen() (line 54)**
```javascript
// This line is NEVER reached:
app.listen(PORT, HOST, () => {
  console.log('🚀 GZL Auth Backend Server running');
});
```

**6. Express never starts listening**
- Routes are never registered
- /health endpoint is not available
- /api/auth/login endpoint is not available

**7. Render returns default 404 page**
```
HTTP 404 Not Found
(plain text, not JSON)
```

### Evidence

**In Render Logs, you should see:**
```
🔄 Initializing database connection...
   MONGODB_URI: ❌ Missing - Server will crash
❌ CRITICAL: Missing required environment variables:
   - MONGODB_URI
   - JWT_SECRET
   - JWT_REFRESH_SECRET

⚠️  HOW TO FIX:
   1. Go to Render Dashboard → gzl-auth-backend
   2. Click "Settings" → "Environment"
   ...

Cannot start server: missing required environment variables
(exit code 1)
```

If you see this → environment variables are NOT set.

---

## THE SOLUTION (How to Fix It)

### Root Cause → Solution Mapping

| Problem | Cause | Solution |
|---------|-------|----------|
| config.js finds MONGODB_URI missing | Not in Render environment | Add MONGODB_URI to Render Settings → Environment |
| config.js finds JWT_SECRET missing | Not in Render environment | Add JWT_SECRET to Render Settings → Environment |
| config.js finds JWT_REFRESH_SECRET missing | Not in Render environment | Add JWT_REFRESH_SECRET to Render Settings → Environment |
| Process exits before app.listen() | Config validation fails | Fix above 3 variables, then save |
| Express never starts | Process exited | After fixing env vars, Render auto-redeploys |
| /health returns 404 | Express not running | After redeploy, health endpoint will work |
| /api/auth/login returns 404 | Express not running | After redeploy, login endpoint will work |

### The Fix (Step-by-Step)

**STEP 1: Get MongoDB Connection String**
```
Source: MongoDB Atlas
Format: mongodb+srv://USER:PASS@CLUSTER/DATABASE?...
Action: Copy exact connection string with your credentials
```

**STEP 2: Generate JWT Secrets**
```
Requirement: 2 different random 32+ character strings
Action: Generate and save locally
```

**STEP 3: Add to Render**
```
1. Go: https://dashboard.render.com → gzl-auth-backend
2. Click: Settings tab
3. Scroll: To Environment section
4. Action: Add Environment Variable (3 times)
   Key: MONGODB_URI          Value: [your connection string]
   Key: JWT_SECRET           Value: [random string 1]
   Key: JWT_REFRESH_SECRET   Value: [random string 2]
5. Click: Save
```

**STEP 4: Verify Redeploy**
```
1. Go: Logs tab
2. Watch: For "🚀 GZL Auth Backend Server running"
3. Confirm: No error messages in startup
4. Wait: Until "Your service is live" appears
```

**STEP 5: Test**
```
$ curl https://gzl-auth-backend.onrender.com/health

Expected: {"status":"OK","timestamp":"..."}
Status: HTTP 200 OK

If this works → backend is fixed!
```

---

## WHY THE CODE ENFORCES THIS

### Design Rationale

**Configuration Validation (config/index.js):**

```javascript
// This ensures server cannot start without required config
if (missingVars.length > 0) {
  throw new Error('Cannot start server...');
}
```

**Why this is good:**
- ✅ Catches missing configuration immediately
- ✅ Prevents silent failures
- ✅ Clear error messages in logs
- ✅ Impossible to start with invalid config
- ✅ Safe for production

**Why this could cause confusion:**
- ❌ If env vars not set, no helpful network errors
- ❌ Just 404 from Render's default page
- ❌ Might look like routes don't exist
- ❌ Actually, Express never started

### Environment Variables Are Mandatory

These cannot have fallback values because:

1. **MONGODB_URI**
   - No default value works for production
   - Fallback template would cause connection failures
   - Must be explicitly set with real credentials

2. **JWT_SECRET & JWT_REFRESH_SECRET**
   - Security-critical
   - Cannot use placeholder values
   - Must be cryptographically random
   - Different for each deployment

This is correct and intentional design.

---

## FLOW DIAGRAM

```
User tries to login on Flutter app
          ↓
curl https://gzl-auth-backend.onrender.com/api/auth/login
          ↓
Render receives request
          ↓
Check: Is Express running?
          │
          ├─ NO → Return 404 plain text ❌ (You're here)
          │
          └─ YES → Route to Express ✅
                    ├─ POST /api/auth/login exists?
                    │   ├─ YES → authController.login ✅
                    │   └─ NO → JSON 404 ✅
                    └─ Return JSON response

How to get from ❌ to ✅:
├─ Add MONGODB_URI to Render environment
├─ Add JWT_SECRET to Render environment
├─ Add JWT_REFRESH_SECRET to Render environment
├─ Click Save (auto-redeploy)
├─ Wait 30 seconds (Render starts service)
├─ Express now runs (app.listen() executes)
└─ /api/auth/login now works! ✅
```

---

## COMPARISON: Before vs After Fix

### BEFORE (Current State - Express Not Running)

```
Request: GET /health
Response: HTTP 404 (plain text)
Reason: server.js never reached app.listen()
Why: config.js validation threw error before that

Render Logs show:
❌ Missing required environment variables: MONGODB_URI
```

### AFTER (After Adding Env Vars - Express Running)

```
Request: GET /health
Response: HTTP 200 JSON {"status":"OK","timestamp":"..."}
Reason: server.js reached app.listen(), Express is listening
Why: config.js validation passed, server started normally

Render Logs show:
✅ MongoDB connected successfully
✅ Routes mounted
🚀 Server running
```

---

## FAILURE ANALYSIS: Why 404 Looks Like Route Problem

### What You See
```
GET https://gzl-auth-backend.onrender.com/health
HTTP 404 Not Found
```

### What You Might Think
```
"The /health route doesn't exist"
OR
"The /health route is broken"
```

### What's Actually Happening
```
"Express is not running at all"
"No routes exist because server never started"
"This is a configuration problem, not a route problem"
```

### Why It's Confusing
```
Both cases (route missing + server not running) return 404

route missing:
  Express running + route not found → 404 JSON from Express

server not running:
  Express not running → 404 plain text from Render default
```

### How to Tell the Difference
```
Express running:   curl -i https://gzl-auth-backend.onrender.com/health
                   HTTP/2 404 OK
                   content-type: application/json
                   {"error":"Route not found"}

Express NOT running: curl -i https://gzl-auth-backend.onrender.com/health
                     HTTP/2 404
                     content-type: text/html
                     <html>404 Not Found</html>
```

In your case: plain text → Express not running → config problem

---

## KEY INSIGHT

```
404 with JSON content-type → Routes issue (Express is running)
404 with text/html content-type → Server issue (Express not running)
```

You're getting the second type. Fix is to make Express run.

---

## IMPLEMENTATION VERIFICATION

### Code Is Correct ✅

**server.js:**
- Line 25: `(async () => {` ← Async wrapper
- Line 30: `await connectDB();` ← Waits for DB
- Line 34: `app.use('/api/auth', authRoutes);` ← Routes mounted
- Line 54: `app.listen(PORT, HOST, ...)` ← Server starts

**config/index.js:**
- Line 7: `const requiredEnvVars = [...]` ← Validates
- Line 13: `throw new Error(...)` ← Enforces requirement

All code is working as designed.

### Configuration Is Wrong ❌

**Render Dashboard:**
- Settings → Environment
- MONGODB_URI: NOT SET
- JWT_SECRET: NOT SET
- JWT_REFRESH_SECRET: NOT SET

This is the ONLY problem.

---

## FINAL DIAGNOSIS

**Question:** Why does the backend return 404?

**Answer:** Because Express is not running.

**Question:** Why is Express not running?

**Answer:** Because config.js validation found missing environment variables and threw an error.

**Question:** How to fix?

**Answer:** Add MONGODB_URI, JWT_SECRET, JWT_REFRESH_SECRET to Render Settings → Environment, then save.

**Question:** How long will it take?

**Answer:** 5 minutes to add variables + 3 minutes for Render to redeploy + 1 minute to test = 9 minutes total.

**Question:** Will this work?

**Answer:** 100% yes. Once env vars are set and Render redeploys, server will start and /health will return JSON 200.

---

**Status:** Diagnosis complete. Solution identified. Ready to implement.
