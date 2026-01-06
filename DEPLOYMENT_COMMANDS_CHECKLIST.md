# PRODUCTION DEPLOYMENT - VERIFICATION CHECKLIST & COMMANDS

**For:** Senior Backend Engineers
**Goal:** Deploy working backend to production with minimal friction
**Platform:** Windows (PowerShell/CMD compatible)

---

## PRE-DEPLOYMENT CHECKLIST

### Prerequisites (Before Touching Render)

- [ ] Have MongoDB Atlas account
- [ ] Have Render account
- [ ] Have database cluster created in MongoDB Atlas
- [ ] Have backend user created in MongoDB Atlas → Database Access
- [ ] Have backend service created in Render ("gzl-auth-backend")

### Information Gathering

- [ ] MongoDB Atlas cluster name (e.g., "cluster0")
- [ ] Database username (e.g., "gzl_admin")
- [ ] Database password (strong, 16+ characters)
- [ ] Have generated 2 JWT secrets (32+ chars each, different)

### Code Verification (Already Done ✅)

- [x] server.js has async IIFE wrapper with await connectDB()
- [x] config/index.js validates required environment variables
- [x] authRoutes.js has POST /login endpoint
- [x] GET /health endpoint returns JSON
- [x] Error handlers return JSON (not plain text)

---

## DEPLOYMENT STEPS

### STEP 1: Get MongoDB Atlas Connection String (2 min)

**In MongoDB Atlas Dashboard:**

1. Click **Databases** → **Connect**
2. Select **Drivers** → **Node.js**
3. Copy connection string:
   ```
   mongodb+srv://<username>:<password>@<cluster>.mongodb.net/?retryWrites=true&w=majority
   ```

4. Replace placeholders:
   - `<username>` = your database username
   - `<password>` = your database password (URL-encode special chars)
   - `<cluster>` = your cluster name

**Example (NEVER use in production - this is FAKE):**
```
mongodb+srv://gzl_admin:SecurePass123%40@cluster0.abc123def456gh.mongodb.net/gzl_auth?retryWrites=true&w=majority
```

**SAVE THIS VALUE** - you'll need it in Step 3

### STEP 2: Generate JWT Secrets (2 min)

**In PowerShell:**

```powershell
# Generate first JWT secret (32+ random chars)
$secret1 = -join ((65..90) + (97..122) + (48..57) | Get-Random -Count 32 | % {[char]$_})
Write-Host "JWT_SECRET: $secret1"

# Generate second JWT secret (different from first)
$secret2 = -join ((65..90) + (97..122) + (48..57) | Get-Random -Count 32 | % {[char]$_})
Write-Host "JWT_REFRESH_SECRET: $secret2"
```

**Or use online:**
- https://www.uuidgenerator.net/ → Generate UUID → Remove hyphens

**SAVE BOTH VALUES** - you'll need them in Step 3

### STEP 3: Add Environment Variables to Render (5 min)

**1. Go to Render Dashboard:**
```
https://dashboard.render.com
```

**2. Open service:**
- Click **gzl-auth-backend** (Web Service)

**3. Navigate to settings:**
- Click **Settings** tab (top menu)
- Scroll to **Environment** section

**4. Add Variable 1 (MONGODB_URI):**
- Click **Add Environment Variable** button
- KEY field: `MONGODB_URI` (exact spelling)
- VALUE field: (paste your MongoDB Atlas connection string from Step 1)
  ```
  mongodb+srv://gzl_admin:SecurePass123%40@cluster0.abc123def456gh.mongodb.net/gzl_auth?retryWrites=true&w=majority
  ```
- Do NOT include quotes
- Do NOT include `<>` brackets

**5. Add Variable 2 (JWT_SECRET):**
- Click **Add Environment Variable** button
- KEY field: `JWT_SECRET` (exact spelling)
- VALUE field: (paste secret from Step 2, part 1)
  ```
  abcdefghijklmnopqrstuvwxyz1234567890abcd
  ```
- Do NOT include quotes

**6. Add Variable 3 (JWT_REFRESH_SECRET):**
- Click **Add Environment Variable** button
- KEY field: `JWT_REFRESH_SECRET` (exact spelling)
- VALUE field: (paste secret from Step 2, part 2)
  ```
  zyxwvutsrqponmlkjihgfedcba0987654321zyxw
  ```
- Do NOT include quotes

**7. Verify before saving:**
- All 3 KEY names are exactly: MONGODB_URI, JWT_SECRET, JWT_REFRESH_SECRET
- All 3 VALUE fields are filled (not empty)
- MONGODB_URI contains your actual credentials (not template)
- No quotes around any values
- No extra spaces

**8. Save:**
- Click **Save** button
- Render auto-redeploys immediately

### STEP 4: Monitor Redeploy (3 min)

**In Render Dashboard:**

1. Click **gzl-auth-backend** service
2. Click **Logs** tab
3. Watch for deployment messages:
   ```
   Build started
   npm install
   [npm output]
   Build completed successfully
   
   Starting service...
   node server.js
   
   🔄 Initializing database connection...
      MONGODB_URI: ✅ Set
   Connecting to MongoDB...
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

4. Look for **"Your service is live"** message at the bottom
5. Check that NO errors appear

**If you see errors:**
- Check error message in Logs
- See Troubleshooting section below

### STEP 5: Verify Backend is Working (5 min)

**Test 5A: Health Endpoint (Simple JSON Test)**

```powershell
# Test health endpoint
curl.exe -s https://gzl-auth-backend.onrender.com/health | ConvertFrom-Json | ConvertTo-Json
```

**Expected Output:**
```json
{
  "status": "OK",
  "timestamp": "2026-01-05T14:30:45.123Z"
}
```

**Alternative test (with HTTP status):**
```powershell
curl.exe -i https://gzl-auth-backend.onrender.com/health
```

**Expected First Line:**
```
HTTP/2 200
```

**If you get 404 plain text instead:**
- Wait 30 more seconds
- Check Render Logs again
- Go to Troubleshooting section

**Test 5B: Login Endpoint (Authentication Test)**

```powershell
# Create request body
$loginBody = @{
    code = "EMP-001"
    password = "test"
    service = "SUPERMARCHE"
} | ConvertTo-Json

# Send request
curl.exe -X POST https://gzl-auth-backend.onrender.com/api/auth/login `
  -H "Content-Type: application/json" `
  -d $loginBody `
  -s | ConvertFrom-Json | ConvertTo-Json
```

**Expected Outcomes (Any of these = Success):**

1. **Success (HTTP 200):**
   ```json
   {
     "token": "eyJhbGc...",
     "refreshToken": "eyJhbGc...",
     "user": {...}
   }
   ```

2. **Invalid Credentials (HTTP 401):**
   ```json
   {
     "success": false,
     "message": "Invalid credentials"
   }
   ```

3. **Missing Fields (HTTP 400):**
   ```json
   {
     "success": false,
     "message": "Missing required fields: code, password, service"
   }
   ```

**NOT Expected (Problem if you get this):**
```
404 Not Found
```

**Test 5C: Verify Response is JSON (Not Plain Text)**

```powershell
# Check Content-Type header
curl.exe -i https://gzl-auth-backend.onrender.com/health | Select-Object -First 10
```

**Expected in output:**
```
content-type: application/json
```

**NOT expected:**
```
content-type: text/plain
```

### STEP 6: Document Findings (1 min)

**Record the working backend URL:**
```
https://gzl-auth-backend.onrender.com
```

**All tests passed:**
- [ ] Health endpoint returns JSON 200
- [ ] Login endpoint returns JSON (not 404)
- [ ] Render service shows "Active"
- [ ] Render Logs show "Server ready"

---

## TROUBLESHOOTING GUIDE

### Symptom: /health still returns 404 plain text

**Likely causes:**

1. **Render redeploy not complete**
   - Solution: Wait 5 more minutes
   - Check: Logs should show "Your service is live"

2. **Environment variables not saved**
   - Solution: Go to Settings → Environment
   - Verify: All 3 variables are present with values
   - Action: If missing, add them again and click Save

3. **MONGODB_URI is invalid or missing**
   - Check: Logs should show "Missing required environment variables: MONGODB_URI"
   - Solution: Add correct MongoDB Atlas connection string

4. **Service crashed during startup**
   - Check: Logs for error message
   - Most common: "MongoDB connection failed: authentication failed"
   - Solution: See "Symptom: MongoDB connection failed" below

### Symptom: MongoDB connection failed

**Error in logs:**
```
❌ MongoDB connection failed: authentication failed
```

**Causes & Solutions:**

1. **Wrong username/password:**
   - Go to MongoDB Atlas → Database Access
   - Reset password or create new user
   - Copy fresh connection string from Dashboard
   - Update MONGODB_URI in Render Settings

2. **IP not whitelisted:**
   - Go to MongoDB Atlas → Network Access → IP Allowlist
   - Check if Render's IP is listed
   - If not: Add `0.0.0.0/0` (temporary - test purposes)
   - In production: Add specific Render IP
   - Save and wait 1 minute for update

3. **Database doesn't exist:**
   - MongoDB creates it automatically
   - If error persists, manually create in MongoDB Atlas

4. **Connection string format wrong:**
   - Must start with: `mongodb+srv://`
   - NOT: `mongodb://` (that's for local)
   - Must include: username:password
   - Must include: cluster name
   - Example: `mongodb+srv://user:pass@cluster0.abc123.mongodb.net/dbname?...`

**How to verify connection string locally:**

```javascript
// In Node.js REPL
import mongoose from 'mongoose';
const uri = 'mongodb+srv://user:pass@cluster.mongodb.net/dbname?...';
await mongoose.connect(uri);
console.log('✅ Connected!');
```

### Symptom: Environment variables not being set

**Error in logs:**
```
❌ CRITICAL: Missing required environment variables:
   - MONGODB_URI
   - JWT_SECRET
   - JWT_REFRESH_SECRET
```

**Solutions:**

1. **Check Render Settings:**
   - Service → Settings → Environment
   - All 3 variables should appear in list
   - Each should have a value (not empty)

2. **Check variable names (must be EXACT):**
   - `MONGODB_URI` (not MONGO_URI, not mongodb_uri)
   - `JWT_SECRET` (not JWT_SECRET_KEY, not SECRET)
   - `JWT_REFRESH_SECRET` (exact spelling)

3. **If variables are missing:**
   - Click **Add Environment Variable**
   - Add each one with exact name and value
   - Click **Save**
   - Render redeploys automatically

4. **If variables are empty:**
   - Delete and re-add with correct values
   - Verify no extra spaces or quotes

### Symptom: Service shows "Not available" or crashes

**In Render Dashboard:**
- Service status shows red "Not available"

**Solutions:**

1. **Check Render Logs:**
   - Click Logs tab
   - Look for error messages
   - Most common: Environment variable or MongoDB connection error

2. **Common errors:**
   - `TypeError: Cannot read property 'MONGODB_URI' of undefined`
     → config.js validation found missing env var
   - `Error: connect ENOTFOUND mongodb+srv://`
     → DNS/network issue or invalid connection string
   - `Error: bad auth`
     → Wrong credentials in MONGODB_URI

3. **Fix:**
   - Address the specific error from logs
   - Update environment variables if needed
   - Render auto-redeploys after you save changes

---

## POST-DEPLOYMENT VERIFICATION

### Service Health Check

```powershell
# All 4 checks should pass

# 1. Service is reachable
curl.exe -s https://gzl-auth-backend.onrender.com/health | ConvertFrom-Json

# 2. Health endpoint returns JSON with status OK
if ((curl.exe -s https://gzl-auth-backend.onrender.com/health | ConvertFrom-Json).status -eq "OK") {
    Write-Host "✅ Health check passed"
} else {
    Write-Host "❌ Health check failed"
}

# 3. Login endpoint exists (returns JSON, not 404)
$response = curl.exe -X POST https://gzl-auth-backend.onrender.com/api/auth/login `
  -H "Content-Type: application/json" `
  -d '{"code":"TEST","password":"TEST","service":"TEST"}' `
  -s -w "%{http_code}" -o response.json
Write-Host "Login endpoint HTTP status: $response"

# 4. No plain text 404 errors
curl.exe -i https://gzl-auth-backend.onrender.com/health | Select-Object -First 1
```

### Production Readiness Checklist

- [ ] Service shows "Active" in Render Dashboard
- [ ] Logs show "Server ready" message
- [ ] GET /health returns HTTP 200 with JSON
- [ ] POST /api/auth/login returns JSON (not 404)
- [ ] Response Content-Type is `application/json`
- [ ] MongoDB connection shows "✅ connected" in logs
- [ ] No error messages in startup sequence
- [ ] Service has been live for at least 2 minutes without crashing

---

## NEXT: FLUTTER CONFIGURATION

**Only proceed after ALL verification checks pass.**

### Update Flutter App

**File:** `lib/config/api_config.dart`

**Change:**
```dart
// OLD
String defaultValue = 'https://api.yourdomain.com';

// NEW
String defaultValue = 'https://gzl-auth-backend.onrender.com';
```

**Rebuild:**
```powershell
flutter build apk --release
```

**Install & Test:**
- Copy APK to Redmi phone
- Install app
- Test login flow

---

## COMMAND QUICK REFERENCE

```powershell
# Test health endpoint (simple)
curl.exe https://gzl-auth-backend.onrender.com/health

# Test health endpoint (pretty JSON)
curl.exe https://gzl-auth-backend.onrender.com/health | ConvertFrom-Json | ConvertTo-Json

# Test health endpoint (with headers)
curl.exe -i https://gzl-auth-backend.onrender.com/health

# Test login endpoint
$body = @{code="EMP-001"; password="test"; service="SUPERMARCHE"} | ConvertTo-Json
curl.exe -X POST https://gzl-auth-backend.onrender.com/api/auth/login -H "Content-Type: application/json" -d $body

# Generate random secret (PowerShell)
-join ((65..90) + (97..122) + (48..57) | Get-Random -Count 32 | % {[char]$_})

# Encode password special character @ to %40
"MyPassword@123" -replace "@", "%40"
```

---

**Status:** Ready for production deployment.

**Timeline:** 20 minutes from start to verified working backend.

**Next milestone:** Flutter configuration (after backend verification).
