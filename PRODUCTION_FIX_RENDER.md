# 🚀 PRODUCTION FIX GUIDE: GZL Auth Backend (Render Deployment)

## Current Status

- **Backend Code**: ✅ Correct
- **Routes**: ✅ Properly configured
- **HTTP Methods**: ✅ POST /api/auth/login defined
- **Production Deployment**: 🚨 **BROKEN - Returns 404**

---

## Why You Get 404 Error

```
Request: POST https://gzl-auth-backend.onrender.com/api/auth/login
Response: 404 Not Found

Root Cause: Missing environment variables on Render
- MONGODB_URI not set → MongoDB connection fails → App crashes on startup
- JWT_SECRET not set → Token signing fails → App crashes on startup
- When app crashes, Render's proxy returns 404
```

---

## STEP-BY-STEP FIX

### STEP 1: Deploy New Code to Render

1. **Commit changes locally:**
```bash
cd c:\Users\PC\Desktop\ssm\gzl_auth_backend
git add .
git commit -m "Add render.yaml and improve logging"
git push origin main
```

2. **Go to Render Dashboard:**
   - https://dashboard.render.com
   - Find service: `gzl-auth-backend`
   - It should auto-deploy from GitHub

3. **Wait for deployment to complete** (check "Deployments" tab)

---

### STEP 2: Set Environment Variables on Render

1. **In Render Dashboard**, go to: `gzl-auth-backend` → **Settings**

2. **Find "Environment"** section

3. **Add these variables** (copy exact values):

```
NODE_ENV = production
PORT = 5000
MONGODB_URI = [YOUR MONGODB ATLAS CONNECTION STRING]
JWT_SECRET = [GENERATE NEW: 32+ RANDOM CHARACTERS]
JWT_REFRESH_SECRET = [GENERATE NEW: 32+ RANDOM CHARACTERS]
JWT_EXPIRY = 8h
CORS_ORIGIN = https://gzl-pos-mobil.onrender.com
LOG_LEVEL = info
```

**How to get MONGODB_URI:**
- Go to MongoDB Atlas (https://cloud.mongodb.com)
- Cluster → Connect → Copy connection string
- Replace `<password>` with your actual password
- Example: `mongodb+srv://gzl_user:MyPassword123@gzl-cluster.mongodb.net/gzl_auth?retryWrites=true&w=majority`

**How to generate JWT_SECRET:**
```bash
# Option 1: Use Windows PowerShell
[Convert]::ToBase64String([System.Text.Encoding]::UTF8.GetBytes((1..32 | ForEach-Object { [char][int]"$([byte](48..122) | Get-Random)" } | join "")))

# Option 2: Use online generator
# https://www.random.org/strings/ (Length: 32, Numbers: Yes, Lowercase: Yes, Uppercase: Yes)

# Example: a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6
```

4. **Click "Save"** → Render auto-restarts the service

---

### STEP 3: Verify Deployment

**Test 1: Health Endpoint**
```bash
# Windows CMD/PowerShell
curl.exe -i https://gzl-auth-backend.onrender.com/health
```

**Expected Response:**
```
HTTP/1.1 200 OK
Content-Type: application/json

{"status":"OK","timestamp":"2026-01-05T21:52:40.000Z"}
```

**If still 404:**
1. Check Render logs:
   - Render Dashboard → gzl-auth-backend → Logs
   - Look for errors like "MONGODB_URI missing" or "Cannot connect"

2. Verify environment variables are actually saved:
   - Render Dashboard → Settings → Environment (scroll down)
   - Confirm all 8 variables are present

---

### STEP 4: Test Login Endpoint (Windows CMD)

```bash
curl.exe -X POST https://gzl-auth-backend.onrender.com/api/auth/login ^
  -H "Content-Type: application/json" ^
  -d "{\"code\":\"EMP-001\",\"password\":\"SecurePass123\",\"service\":\"SUPERMARCHE\"}"
```

**Expected Responses:**

**✅ Success (200):**
```json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "employee": {
    "id": "uuid",
    "code": "EMP-001",
    "nom": "Ahmed",
    "prenom": "Hassan",
    "service": "SUPERMARCHE"
  }
}
```

**❌ Wrong Credentials (401):**
```json
{
  "success": false,
  "error": "Identifiants invalides"
}
```

**❌ Still 404:**
- Environment variables not set correctly
- Build/deployment still in progress
- MongoDB connection string wrong

---

## Flutter Configuration (STEP 4)

### Current Setting in `lib/config/api_config.dart`

```dart
static const String BASE_URL = String.fromEnvironment(
  'API_BASE_URL',
  defaultValue: 'https://api.yourdomain.com', // ❌ WRONG
);
```

### Fix: Change to Your Actual URL

**Option A: Use actual Render URL (default)**
```dart
static const String BASE_URL = String.fromEnvironment(
  'API_BASE_URL',
  defaultValue: 'https://gzl-auth-backend.onrender.com', // ✅ CORRECT
);
```

**Option B: Keep placeholder but override at build time**
```bash
flutter build apk --release \
  --dart-define=API_BASE_URL=https://gzl-auth-backend.onrender.com
```

---

## Complete Endpoint Reference

| Endpoint | Method | Auth | URL |
|----------|--------|------|-----|
| **Login** | POST | ❌ No | `https://gzl-auth-backend.onrender.com/api/auth/login` |
| **Verify Token** | POST | ✅ Yes | `https://gzl-auth-backend.onrender.com/api/auth/verify` |
| **Health** | GET | ❌ No | `https://gzl-auth-backend.onrender.com/health` |

---

## Troubleshooting Checklist

- [ ] Environment variables set in Render dashboard (all 8)
- [ ] MONGODB_URI connection string valid (test in MongoDB Atlas)
- [ ] JWT_SECRET is 32+ characters
- [ ] Render service restarted after setting variables
- [ ] Health endpoint returns 200 with JSON
- [ ] Login endpoint returns 200 or 401 (not 404)
- [ ] Flutter BASE_URL points to correct Render domain
- [ ] Flutter app rebuilt after config change
- [ ] Phone can access health endpoint in browser
- [ ] Phone can login with correct credentials

---

## Emergency Commands

**Restart service on Render:**
```bash
# Go to Render Dashboard
# gzl-auth-backend → Settings → Scroll to bottom → Click "Restart Renderer"
```

**Check Render logs for errors:**
```bash
# Render Dashboard → gzl-auth-backend → Logs
# Look for: MONGODB_URI, JWT_SECRET, connection refused, parse error
```

**Test locally before deploying:**
```bash
# Local test
npm install
npm start
curl http://localhost:5000/health
```

---

## Final Validation

Once fixed, test the complete flow:

```
1. Browser: https://gzl-auth-backend.onrender.com/health → 200 OK
2. cURL: POST to /api/auth/login with credentials → 200 OK or 401
3. Flutter app: Login with real phone → Success or clear error message
4. Real phone on Wi-Fi: Should work
5. Real phone on 4G/5G: Should work
```

---

**Expected Result:** Flutter app no longer shows "404 Not Found" or "Serveur indisponible"
