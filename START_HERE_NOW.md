# 🚨 IMMEDIATE ACTION REQUIRED

**Current Status:** Backend HTTP 404 errors (Express not running)
**Root Cause:** Missing environment variables in Render
**Fix Time:** 10 minutes (5 min config + 3 min redeploy + 2 min test)

---

## THE 5-MINUTE FIX

### You Must Do (Right Now):

1. **Open Render Dashboard:**
   https://dashboard.render.com

2. **Open Service Settings:**
   - Click "gzl-auth-backend" (Web Service)
   - Click "Settings" tab
   - Scroll to "Environment" section

3. **Add 3 Environment Variables:**

   **Variable 1: MONGODB_URI**
   ```
   KEY:   MONGODB_URI
   VALUE: mongodb+srv://YOUR_USERNAME:YOUR_PASSWORD@YOUR_CLUSTER.mongodb.net/gzl_auth?retryWrites=true&w=majority
   ```
   (Get this from MongoDB Atlas → Database → Connect → Drivers)

   **Variable 2: JWT_SECRET**
   ```
   KEY:   JWT_SECRET
   VALUE: aB3cD9eF2gH4iJ5kL6mN7oP8qR9sT0u1vW2xY3z4
   ```
   (Use your own random 32+ character alphanumeric string)

   **Variable 3: JWT_REFRESH_SECRET**
   ```
   KEY:   JWT_REFRESH_SECRET
   VALUE: zY8xW7vU6tS5rQ4pO3nM2lK1jI0hG9f8eD7cC6bB5aA4
   ```
   (Use a different random 32+ character string)

4. **Click Save**
   (Render auto-redeploys in 2-3 minutes)

5. **Wait & Check Logs:**
   - Click "Logs" tab
   - Look for: `🚀 GZL Auth Backend Server running`
   - If you see it → Success!
   - If error appears → See Troubleshooting below

6. **Test Health Endpoint:**
   ```powershell
   curl.exe https://gzl-auth-backend.onrender.com/health
   ```
   - Should return: `{"status":"OK","timestamp":"..."}`
   - Status should be: HTTP 200
   - NOT plain text 404

---

## IF SOMETHING GOES WRONG

### Most Common: "Still getting 404"

**Check These:**
1. All 3 variables in Render Settings → Environment? (all 3 must be there)
2. Each variable has a VALUE? (not empty fields)
3. Render redeploy finished? (check "Your service is live" in Logs)
4. Waited 3+ minutes? (first redeploy takes time)

**Fix:**
```
→ If variables missing: Add them again
→ If variables empty: Delete and re-add with values
→ If Logs shows error: Fix the specific error (see below)
→ If everything looks good: Wait 1 more minute
```

### Common Error: "Missing required environment variables"

**This means:** Variables not saved in Render

**Fix:**
```
1. Go to Settings → Environment
2. Verify all 3 appear in list:
   ✓ MONGODB_URI
   ✓ JWT_SECRET
   ✓ JWT_REFRESH_SECRET
3. If any missing: Click "Add Environment Variable"
4. Add the missing one(s)
5. Click Save again
```

### Common Error: "MongoDB connection failed: authentication failed"

**This means:** MONGODB_URI username/password wrong

**Fix:**
```
1. Go to MongoDB Atlas
2. Database → Connect → Drivers
3. Copy fresh connection string
4. Replace <username>, <password>, <cluster> with ACTUAL VALUES
5. Paste into Render MONGODB_URI field
6. Save
```

### Service Shows "Not available"

**This means:** Service crashed during startup

**Check Logs for error, then:**
```
→ "Missing required environment variables" → Add the 3 vars
→ "MongoDB connection failed" → Fix MONGODB_URI
→ Other error → Search for that error in PRODUCTION_DEPLOYMENT_GUIDE.md
```

---

## VERIFICATION (After Adding Variables)

### Test 1: Health Endpoint
```powershell
curl.exe https://gzl-auth-backend.onrender.com/health
```

**Expected:**
```
{"status":"OK","timestamp":"2026-01-05T..."}
```

**If you get plain text 404:**
- Wait 1 more minute
- Try again
- If still 404: Check Render Logs for error

### Test 2: Login Endpoint
```powershell
$body = @{code="EMP-001"; password="test"; service="SUPERMARCHE"} | ConvertTo-Json
curl.exe -X POST https://gzl-auth-backend.onrender.com/api/auth/login `
  -H "Content-Type: application/json" -d $body
```

**Expected:**
- HTTP 200 with token (if credentials valid)
- OR HTTP 401 with error message (if credentials invalid)
- NOT HTTP 404

**If you get 404 plain text:**
- This shouldn't happen if Test 1 passed
- Check Render Logs for crash message

---

## WHAT WILL CHANGE AFTER YOU ADD THE VARIABLES

### Current (Before Fix)
```
Request: GET /health
Response: HTTP 404 (plain text)
Reason: Express not running (config validation failed)
```

### After Fix
```
Request: GET /health
Response: HTTP 200 (JSON)
Reason: Express running (config validation passed)
```

### In Render Logs

**Before:**
```
❌ CRITICAL: Missing required environment variables:
   - MONGODB_URI
   - JWT_SECRET
   - JWT_REFRESH_SECRET
(exit code 1)
```

**After:**
```
🔄 Initializing database connection...
✅ MongoDB connected successfully
✅ Routes mounted: /api/auth, /api/employees
🚀 GZL Auth Backend Server running
✅ Server ready to handle authentication requests
```

---

## NEXT STEPS (After Backend Verified)

Once health endpoint returns JSON 200:

1. Update Flutter: `BASE_URL = 'https://gzl-auth-backend.onrender.com'`
2. Rebuild: `flutter build apk --release`
3. Test on device

---

## DETAILED DOCS (If You Need More Info)

- **Why is it broken?** → Read [DIAGNOSIS_404_ROOT_CAUSE.md](DIAGNOSIS_404_ROOT_CAUSE.md)
- **Step-by-step guide?** → Read [PRODUCTION_DEPLOYMENT_GUIDE.md](PRODUCTION_DEPLOYMENT_GUIDE.md)
- **Exact PowerShell commands?** → Read [DEPLOYMENT_COMMANDS_CHECKLIST.md](DEPLOYMENT_COMMANDS_CHECKLIST.md)
- **Technical details?** → Read [TECHNICAL_DEPLOYMENT_BRIEF.md](TECHNICAL_DEPLOYMENT_BRIEF.md)

---

## TL;DR

1. Go to Render → gzl-auth-backend → Settings → Environment
2. Add 3 variables (MONGODB_URI, JWT_SECRET, JWT_REFRESH_SECRET)
3. Click Save (auto-redeploy)
4. Wait 3 minutes
5. Test: `curl https://gzl-auth-backend.onrender.com/health`
6. Should return JSON 200

**That's it.** 10 minutes and backend is working.

---

**Status:** Ready to deploy. You have all the information needed.

**Time estimate:** 10 minutes to working backend.

Start now! 🚀
