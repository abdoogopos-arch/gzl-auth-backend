# PRODUCTION DEPLOYMENT DIAGNOSTIC & FIX GUIDE

**Status:** Backend code is correct. Issue is missing environment variables in Render.
**Priority:** CRITICAL - Cannot proceed without this step

---

## CURRENT STATE VERIFICATION

### ✅ Code Review Complete

**[server.js](server.js)** (Lines 25-67)
- ✅ Async IIFE startup pattern (correct)
- ✅ `await connectDB()` implemented (correct)
- ✅ Routes mounted after DB connection (correct)
- ✅ Health endpoint defined (GET /health returns JSON)
- ✅ Error handling with process.exit(1) on failure (correct)

**[config/index.js](config/index.js)** (Lines 6-24)
- ✅ Validates MONGODB_URI exists
- ✅ Validates JWT_SECRET exists
- ✅ Validates JWT_REFRESH_SECRET exists
- ✅ Throws clear error if any missing
- ✅ No fallback templates that would fail silently

**[routes/authRoutes.js](routes/authRoutes.js)** (Line 8)
- ✅ POST /login endpoint defined
- ✅ Correct HTTP method (POST, not GET)
- ✅ Uses authController.login

**Database Connection**
- ✅ Async connection with proper error handling
- ✅ Exits on failure (prevents zombie processes)

### ❌ Current Issue

**Missing Environment Variables in Render**

When server starts, this happens:
```
1. server.js loads config/index.js
2. config/index.js checks for MONGODB_URI
3. MONGODB_URI is NOT set in Render environment
4. Filter finds missingVars = ['MONGODB_URI', 'JWT_SECRET', 'JWT_REFRESH_SECRET']
5. Console error logged with instructions
6. throw new Error('Cannot start server...')
7. process exits with code 1
8. Express never reaches app.listen()
9. Render returns 404 plain text (default error page)
10. Flask app receives 404 instead of 200 on /health
```

**Evidence:**
- /health returns 404 plain text (not JSON)
- Render logs show exit code 1 during startup
- No "Server ready" message in Render logs

---

## EXACT FIX REQUIRED

### STEP 1: Get MongoDB Connection String

**In MongoDB Atlas:**

1. Go to: https://cloud.mongodb.com
2. Login to your account
3. Find your project/cluster
4. Click **Databases** → **Connect**
5. Select **Drivers** → **Node.js**
6. Copy the connection string:
   ```
   mongodb+srv://<username>:<password>@<cluster>.mongodb.net/?retryWrites=true&w=majority
   ```

7. Replace placeholders:
   - `<username>` → Your database user (e.g., "admin")
   - `<password>` → Your database password (URL-encoded if has special chars)
   - `<cluster>` → Your cluster name (e.g., "cluster0")

**Example (NOT real credentials):**
```
mongodb+srv://gzl_admin:MySecure123Pass%40%21@cluster0.abc123.mongodb.net/gzl_auth?retryWrites=true&w=majority
```

**Important:** If your password has special characters:
- `@` → `%40`
- `!` → `%21`
- `#` → `%23`
- `$` → `%24`
- `%` → `%25`

Test the connection string locally first:
```javascript
// In node REPL or test file
import mongoose from 'mongoose';
const uri = 'YOUR_MONGODB_URI_HERE';
await mongoose.connect(uri);
console.log('Connected!');
```

### STEP 2: Generate JWT Secrets

**Generate strong random strings:**

**Option A (Online):**
1. Go to: https://www.uuidgenerator.net/
2. Click **Generate** to create a UUID
3. Remove hyphens (e.g., `550e8400e29b41d4a716446655440000`)
4. Repeat to get 32+ characters

**Example result:**
```
550e8400e29b41d4a716446655440000abc123def456
```

**Option B (PowerShell):**
```powershell
# Generate 32-byte random string (64 hex characters)
$secret = -join ([char[]]'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789' | Get-Random -Count 32)
Write-Host $secret
```

**Option C (openssl - if installed):**
```powershell
openssl rand -hex 32
```

**Result:** Two different 32+ character alphanumeric strings

---

## STEP 3: Configure Render Environment Variables

### 3A: Access Render Dashboard

1. Go to: https://dashboard.render.com
2. Login with your account
3. Click **gzl-auth-backend** service (Web Service)
4. Click **Settings** tab (top menu)
5. Scroll down to **Environment** section

### 3B: Add Environment Variables

**Important:** Must add EXACTLY these 3 variables with these exact key names:

#### Variable 1: MONGODB_URI

```
Key:   MONGODB_URI
Value: mongodb+srv://USERNAME:PASSWORD@CLUSTER.mongodb.net/DATABASE_NAME?retryWrites=true&w=majority
```

**Example (DO NOT COPY - use your actual values):**
```
mongodb+srv://gzl_admin:SecurePass123@cluster0.abc123.mongodb.net/gzl_auth?retryWrites=true&w=majority
```

**Paste in Render:**
1. Click **Add Environment Variable** button
2. In "KEY" field: type `MONGODB_URI` (exact spelling)
3. In "VALUE" field: paste your MongoDB Atlas connection string
4. Do NOT include quotes

#### Variable 2: JWT_SECRET

```
Key:   JWT_SECRET
Value: abcdefghijklmnopqrstuvwxyz1234567890abcd
```

(Use the 32+ character random string you generated)

**In Render:**
1. Click **Add Environment Variable** button
2. In "KEY" field: type `JWT_SECRET` (exact spelling)
3. In "VALUE" field: paste your random string
4. Do NOT include quotes

#### Variable 3: JWT_REFRESH_SECRET

```
Key:   JWT_REFRESH_SECRET
Value: zyxwvutsrqponmlkjihgfedcba0987654321zyxw
```

(Use a DIFFERENT 32+ character random string)

**In Render:**
1. Click **Add Environment Variable** button
2. In "KEY" field: type `JWT_REFRESH_SECRET` (exact spelling)
3. In "VALUE" field: paste your different random string
4. Do NOT include quotes

### 3C: Verify Before Saving

Before clicking save, verify:
- [ ] All 3 variable keys exactly match: MONGODB_URI, JWT_SECRET, JWT_REFRESH_SECRET
- [ ] All 3 variables have values (not empty fields)
- [ ] MONGODB_URI starts with `mongodb+srv://`
- [ ] MONGODB_URI includes your actual username and password
- [ ] MONGODB_URI includes your actual cluster name
- [ ] JWT_SECRET and JWT_REFRESH_SECRET are different from each other
- [ ] No quotes around any values
- [ ] No extra spaces at beginning or end

### 3D: Save and Deploy

1. Click **Save** button
2. Render automatically triggers a redeploy
3. Go to **Logs** tab
4. Watch for these messages (should appear within 30-60 seconds):
   ```
   🔄 Initializing database connection...
   ✅ MongoDB connected successfully
   ✅ Routes mounted: /api/auth, /api/employees
   🚀 GZL Auth Backend Server running
   ✅ Server ready to handle authentication requests
   ```

---

## STEP 4: Verify Deployment Success

### Test 4A: Health Endpoint (JSON Response)

**PowerShell Command:**
```powershell
$response = curl.exe -s -i https://gzl-auth-backend.onrender.com/health
$response
```

**Expected Output:**
```
HTTP/2 200
content-type: application/json
date: ...

{"status":"OK","timestamp":"2026-01-05T..."}
```

**Or with pretty JSON:**
```powershell
curl.exe https://gzl-auth-backend.onrender.com/health | ConvertFrom-Json | ConvertTo-Json
```

**Expected:**
```
{
  "status": "OK",
  "timestamp": "2026-01-05T14:30:45.123Z"
}
```

### Test 4B: Login Endpoint (POST Request)

**PowerShell Command:**
```powershell
$body = @{
    code = "EMP-001"
    password = "test"
    service = "SUPERMARCHE"
} | ConvertTo-Json

curl.exe -X POST https://gzl-auth-backend.onrender.com/api/auth/login `
  -H "Content-Type: application/json" `
  -d $body `
  -s -i
```

**Expected Responses:**
- ✅ HTTP 200 with JWT token (valid credentials)
- ✅ HTTP 401 with error message (invalid credentials)
- ✅ HTTP 400 with error message (missing fields)
- ❌ NOT 404 (would indicate route not registered)
- ❌ NOT plain text (would indicate Express not running)

### Test 4C: Render Logs Check

1. Render Dashboard → gzl-auth-backend
2. Click **Logs** tab
3. Should show:
   - "New deployment started"
   - "npm install" output
   - "node server.js" starting
   - "🔄 Initializing database connection..."
   - "✅ MongoDB connected successfully"
   - "🚀 GZL Auth Backend Server running"
   - No error messages

---

## VERIFICATION CHECKLIST

### Pre-Deployment
- [ ] Have MongoDB Atlas connection string (contains username, password, cluster)
- [ ] Have 2 different 32+ character random strings for JWT secrets
- [ ] Know exact Render service name: **gzl-auth-backend**

### During Deployment
- [ ] Logged into Render Dashboard
- [ ] On gzl-auth-backend service page
- [ ] In Settings → Environment section
- [ ] Added MONGODB_URI with correct value
- [ ] Added JWT_SECRET with 32+ char random string
- [ ] Added JWT_REFRESH_SECRET with different 32+ char random string
- [ ] Verified no typos in key names
- [ ] Clicked Save (not Cancel)

### Post-Deployment (Wait 30-60 seconds)
- [ ] Render Logs show "🚀 GZL Auth Backend Server running"
- [ ] No error messages in startup sequence
- [ ] Recent Deployments shows successful build

### Testing (First 5 Minutes After Redeploy)
- [ ] Health endpoint: `curl https://gzl-auth-backend.onrender.com/health`
  - Returns HTTP 200
  - Returns JSON (not plain text)
  - Contains "status": "OK"

- [ ] Login endpoint: `curl -X POST https://gzl-auth-backend.onrender.com/api/auth/login ...`
  - Returns HTTP 200, 401, or 400 (NOT 404)
  - Returns JSON (not plain text)

- [ ] Render service shows "Active" (not "Not available")

---

## TROUBLESHOOTING

### Issue: Health endpoint still returns 404

**Diagnosis:**
```powershell
# Check if Render is serving its default error page
curl.exe -i https://gzl-auth-backend.onrender.com/health
# If plain text 404 → Express not running
```

**Common causes:**

**1. Environment variables not saved:**
- Go to Settings → Environment
- Confirm all 3 variables appear with values
- If empty, add them again and Save

**2. Render redeploy not complete:**
- Check Logs tab
- Look for "Your service is live" message
- If not there, redeploy may still be running
- Wait 2-3 more minutes

**3. MONGODB_URI is invalid:**
- Check Render Logs for: "MongoDB connection failed"
- Verify connection string:
  - Starts with `mongodb+srv://`
  - Contains actual username (not `<username>`)
  - Contains actual password (not `<password>`)
  - Contains actual cluster name (not `<cluster>`)
  - Password special characters are URL-encoded

**4. MongoDB Atlas firewall blocking:**
- Check Render Logs for: "connection timed out"
- Go to MongoDB Atlas → Network Access
- Add Render's IP or `0.0.0.0/0` (for testing)

### Issue: Login endpoint returns 404

**This means routes are not registered.** Causes:

1. Database connection failed (see above)
2. config.js validation threw error
3. Render logs show error during startup

**Fix:** Check Render Logs for error messages, then address the specific error.

### Issue: MongoDB connection failed

**In Render Logs:**
```
❌ MongoDB connection failed: authentication failed
```

**Solutions:**

1. **Wrong credentials:**
   - Go to MongoDB Atlas
   - Reset password if needed
   - Copy connection string again
   - URL-encode special characters: `@` → `%40`, etc.

2. **IP not whitelisted:**
   - MongoDB Atlas → Network Access → IP Allowlist
   - Add `0.0.0.0/0` (allows any IP - for testing)
   - Or find Render's specific IP and add that

3. **Database user doesn't exist:**
   - MongoDB Atlas → Database Access
   - Create new user with username and password
   - Use that in connection string

4. **Connection string format wrong:**
   - Should be: `mongodb+srv://USER:PASS@CLUSTER.mongodb.net/DBNAME?...`
   - NOT: `mongodb://...` (that's for local, not Atlas)

---

## EXPECTED BEHAVIOR AFTER FIX

### Health Endpoint (GET /health)
```
Request:  GET https://gzl-auth-backend.onrender.com/health
Status:   HTTP 200 OK
Response: {"status":"OK","timestamp":"2026-01-05T..."}
Time:     < 100ms
```

### Login Endpoint (POST /api/auth/login)
```
Request:  POST https://gzl-auth-backend.onrender.com/api/auth/login
Body:     {"code":"EMP-001","password":"test","service":"SUPERMARCHE"}
Status:   HTTP 200 (success) or 401 (invalid creds)
Response: JSON object (not plain text, not 404)
Time:     < 500ms (database query involved)
```

### Render Service
```
Status:     Active
Deployment: Successful build
Logs:       Shows "Server ready" message
Memory:     Should be stable, not constantly increasing
```

---

## SECURITY NOTES

⚠️ **DO NOT:**
- Share MONGODB_URI with anyone
- Commit MONGODB_URI to GitHub
- Post MONGODB_URI in issues or documents
- Use weak passwords (< 16 characters)
- Use same JWT_SECRET for multiple services

✅ **DO:**
- Use strong random strings for JWT secrets
- Rotate secrets every 90 days
- Store in Render environment only (not .env files)
- Use MongoDB Atlas IP allowlist (not 0.0.0.0/0 in production)
- Monitor Render logs for unauthorized access attempts

---

## SUCCESS CRITERIA

Your backend is production-ready when:

1. ✅ `/health` returns HTTP 200 with JSON `{"status":"OK"}`
2. ✅ `/api/auth/login` accepts POST with JSON body
3. ✅ Login endpoint returns 200, 401, or 400 (not 404)
4. ✅ All responses are JSON (not plain text)
5. ✅ Render service shows "Active" status
6. ✅ Render logs show "Server ready" message
7. ✅ Response times are < 1 second
8. ✅ No error messages in Render logs

Once all 8 criteria are met, you can proceed to update Flutter.

---

## NEXT STEPS (After Backend is Verified Working)

### For Flutter Configuration:

Update `lib/config/api_config.dart`:
```dart
String BASE_URL = 'https://gzl-auth-backend.onrender.com';
```

NOT:
- `http://localhost:3000` (only works locally)
- `https://api.yourdomain.com` (placeholder)
- `https://gzl-pos-mobil.onrender.com` (wrong service)

Rebuild APK:
```powershell
flutter build apk --release
```

Install and test login on real device.

---

## SUPPORT

If you encounter issues:

1. Check Render Logs first (99% of issues visible there)
2. Verify environment variables are set (Settings → Environment)
3. Check MongoDB Atlas connection string is copied correctly
4. Test with PowerShell curl commands (compatible with Windows)
5. Verify all 3 env vars are present and have values

The most common issue is missing or incorrect MONGODB_URI. If you see:
```
Cannot start server: missing required environment variables
   - MONGODB_URI
```

Go back to Step 3 and add MONGODB_URI.

---

**Status:** Ready to deploy. You have all the information needed.
