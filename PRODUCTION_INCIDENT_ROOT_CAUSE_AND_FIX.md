# PRODUCTION INCIDENT - ROOT CAUSE ANALYSIS & FIX
**Incident:** GZL Auth Backend returns 404 on all endpoints  
**Severity:** CRITICAL (Mobile app cannot authenticate)  
**Status:** DIAGNOSING & FIXING  
**Date:** January 6, 2026

---

## ROOT CAUSE ANALYSIS

### Issue 1: Git Remote Misconfigured ✅ IDENTIFIED
```
origin: https://github.com/YOUR_USERNAME/gzl-auth-backend.git (INVALID)
```
**Impact:** Cannot push code to GitHub → Cannot trigger Render auto-deploy

**Root Cause:** Placeholder remote from initial setup  
**Severity:** HIGH

---

### Issue 2: Render Environment Variables Missing ✅ IDENTIFIED
```
Required: MONGODB_URI, JWT_SECRET, JWT_REFRESH_SECRET
Status: NOT SET in Render dashboard
```

**Impact:** 
- Server cannot connect to MongoDB
- Server crashes on startup (process.exit(1))
- Render returns 503 Service Unavailable → appears as 404 to client
- Backend appears "down" to Flutter app

**Evidence:** config/index.js throws if missing  
**Severity:** CRITICAL

---

### Issue 3: Server Startup Sequence ✅ VERIFIED
```
✅ /health endpoint is BEFORE async connection (CORRECT)
✅ Routes mount AFTER database connection (CORRECT)
✅ Error handlers in place (CORRECT)
✅ Server listens on process.env.PORT (CORRECT)
```

**Status:** Code is correct, configuration is missing

---

## DEPENDENCIES CHAIN

```
Render starts server
    ↓
server.js loads config/index.js
    ↓
config validates MONGODB_URI, JWT_SECRET, JWT_REFRESH_SECRET
    ↓
If missing → throw Error → process.exit(1)
    ↓
Server never starts → appears as 404 to all requests
    ↓
Flutter app cannot login
```

**Current Status:** BLOCKED AT STEP 3 (environment variables missing)

---

## SOLUTION STRATEGY

### Phase 1: Local Verification
- ✅ Git status verified
- ✅ Code structure verified (/health endpoint correct)
- ✅ package.json verified
- ✅ render.yaml verified

### Phase 2: Git Configuration
- [ ] Set correct GitHub remote
- [ ] Commit changed files
- [ ] Push to GitHub

### Phase 3: Render Configuration
- [ ] Set MONGODB_URI
- [ ] Set JWT_SECRET
- [ ] Set JWT_REFRESH_SECRET
- [ ] Trigger redeploy

### Phase 4: Verification
- [ ] Test /health endpoint
- [ ] Test /api/auth/login
- [ ] Verify Flutter can login

---

## STEP-BY-STEP FIX (Windows CMD/PowerShell)

### STEP 1: Determine GitHub Repository URL
You need the actual GitHub repository URL for "gzl-auth-backend".

**Options:**
A) If you have GitHub repository: Use real URL  
B) If you DON'T have GitHub yet: Create new repo on https://github.com/new

**Assume you have:** `https://github.com/yourusername/gzl-auth-backend.git`

Replace `yourusername` with your actual GitHub username.

---

### STEP 2: Fix Git Remote

**On Windows PowerShell (RECOMMENDED):**
```powershell
cd C:\Users\PC\Desktop\ssm\gzl_auth_backend

# Check current (wrong) remote
git remote -v

# Remove wrong remote
git remote remove origin

# Add correct remote (REPLACE yourusername)
git remote add origin https://github.com/yourusername/gzl-auth-backend.git

# Verify fix
git remote -v
# Should show: origin  https://github.com/yourusername/gzl-auth-backend.git
```

---

### STEP 3: Commit & Push to GitHub

```powershell
cd C:\Users\PC\Desktop\ssm\gzl_auth_backend

# Stage all changes
git add -A

# Commit with meaningful message
git commit -m "fix: Move /health endpoint before async DB connection for independent monitoring"

# Verify commit
git log --oneline -1

# Push to GitHub (REPLACE yourusername password/token)
git push -u origin main
# You will be prompted for GitHub credentials
# Use Personal Access Token (PAT) if 2FA is enabled
```

**What this does:**
- Commits server.js fix (health endpoint first)
- Commits render.yaml configuration
- Pushes to GitHub
- Trigger Render webhook (if configured)

---

### STEP 4: Configure Render Environment Variables

**This MUST be done manually in Render Dashboard:**

1. **Go to:** https://dashboard.render.com
2. **Select:** gzl-auth-backend service
3. **Click:** Settings → Environment
4. **Add three variables:**

   **Variable 1: MONGODB_URI**
   ```
   Key: MONGODB_URI
   Value: mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/gzl_auth
   ```
   (From MongoDB Atlas)

   **Variable 2: JWT_SECRET**
   ```
   Key: JWT_SECRET
   Value: aB3cD9eF2gH4iJ5kL6mN7oP8qR9sT0uVwXyZ1aBcD2eF3gH4
   ```
   (Generate random 32+ characters: https://www.random.org/strings/)

   **Variable 3: JWT_REFRESH_SECRET**
   ```
   Key: JWT_REFRESH_SECRET
   Value: zY8xW7vU6tS5rQ4pO3nM2lK1jI0hG9fEdCbA0vXzW1yT2rQuPsO
   ```
   (Generate random 32+ characters)

5. **Click:** Save changes
6. **Wait:** Render auto-redeploys (takes 30-60 seconds)

---

### STEP 5: Verify Server is Running

**Option A: Check Render Dashboard**
- Go to gzl-auth-backend
- Click "Logs"
- Should see: `✅ Server ready to handle authentication requests`
- Should NOT see: `❌ Fatal error`

**Option B: Test /health endpoint**

```powershell
# Wait 60 seconds for Render to restart

# Test health endpoint
curl https://gzl-auth-backend.onrender.com/health

# Expected response:
# {
#   "status": "OK",
#   "timestamp": "2026-01-06T12:34:56.789Z",
#   "service": "gzl-auth-backend"
# }

# Status code: 200 OK
```

---

### STEP 6: Test Login Endpoint

```powershell
# Test with valid credentials (assumes employee exists in MongoDB)
$body = @{
    code = "EMP-001"
    password = "SecurePass123"
    service = "SUPERMARCHE"
} | ConvertTo-Json

$response = Invoke-WebRequest -Uri "https://gzl-auth-backend.onrender.com/api/auth/login" `
    -Method POST `
    -Headers @{"Content-Type"="application/json"} `
    -Body $body

Write-Host "Status: $($response.StatusCode)"
Write-Host "Response: $($response.Content)"
```

**Expected responses:**
- ✅ `200 OK` - Login successful
- ✅ `401 Unauthorized` - Invalid credentials (employee exists)
- ✅ `404 Not Found` - Employee doesn't exist
- ❌ `500 Internal Server Error` - Server error

**If you get 404 on /health → environment variables not set correctly**

---

## RENDER CONFIGURATION CHECKLIST

| Item | Value | Status |
|------|-------|--------|
| Service | gzl-auth-backend | ✅ |
| Region | (auto) | ✅ |
| Environment | node | ✅ |
| Build Command | npm install | ✅ |
| Start Command | npm start | ✅ |
| PORT | 5000 | ✅ |
| NODE_ENV | production | ✅ |
| MONGODB_URI | (set in dashboard) | ⏳ REQUIRED |
| JWT_SECRET | (set in dashboard) | ⏳ REQUIRED |
| JWT_REFRESH_SECRET | (set in dashboard) | ⏳ REQUIRED |
| CORS_ORIGIN | https://gzl-pos-mobile.onrender.com | ✅ |

---

## FLUTTER CONFIGURATION VERIFICATION

### Backend URL Check
**File:** `gzl_pos_mobile/lib/services/auth_api_service.dart`

```dart
const String API_BASE_URL = 'https://gzl-auth-backend.onrender.com';
```

**Status:** ✅ CORRECT (already verified)

### Login Request Check
**File:** `gzl_pos_mobile/lib/providers/auth_provider.dart`

```dart
final request = LoginRequest(
    code: code,
    password: password,
    service: _selectedService!.apiValue,
);
final response = await _apiService.login(request);
```

**Status:** ✅ CORRECT (already verified)

### Rebuild APK (After Backend is Fixed)

```powershell
cd C:\Users\PC\Desktop\ssm\gzl_pos_mobile

# Clean previous builds
flutter clean

# Get dependencies
flutter pub get

# Build release APK
flutter build apk --release

# Install on device
adb install -r build/app/outputs/flutter-apk/app-release.apk
```

---

## COMMANDS BLOCK (Copy-Paste Ready)

### Windows PowerShell

```powershell
# ========== FIX GIT REMOTE ==========
cd C:\Users\PC\Desktop\ssm\gzl_auth_backend
git remote remove origin
git remote add origin https://github.com/yourusername/gzl-auth-backend.git
git remote -v

# ========== COMMIT & PUSH ==========
git add -A
git commit -m "fix: Move /health endpoint before async DB connection for independent monitoring"
git log --oneline -1
git push -u origin main

# ========== TEST /HEALTH (After Render redeploys - wait 60 seconds) ==========
curl https://gzl-auth-backend.onrender.com/health

# ========== TEST LOGIN ==========
$body = @{code="EMP-001"; password="SecurePass123"; service="SUPERMARCHE"} | ConvertTo-Json
Invoke-WebRequest -Uri "https://gzl-auth-backend.onrender.com/api/auth/login" -Method POST -Headers @{"Content-Type"="application/json"} -Body $body
```

### Windows CMD (Alternative)

```cmd
cd C:\Users\PC\Desktop\ssm\gzl_auth_backend
git remote remove origin
git remote add origin https://github.com/yourusername/gzl-auth-backend.git
git remote -v
git add -A
git commit -m "fix: Move /health endpoint before async DB connection"
git push -u origin main
timeout /t 60
curl https://gzl-auth-backend.onrender.com/health
```

---

## RENDER CONFIGURATION STEPS (Manual Dashboard)

1. **Go to:** https://dashboard.render.com
2. **Select Service:** gzl-auth-backend
3. **Click:** Settings
4. **Click:** Environment
5. **Add Variable 1:**
   - Key: `MONGODB_URI`
   - Value: `mongodb+srv://user:pass@cluster.mongodb.net/dbname`
6. **Add Variable 2:**
   - Key: `JWT_SECRET`
   - Value: `aB3cD9eF2gH4iJ5kL6mN7oP8qR9sT0uVwXyZ1aBcD2eF3gH4`
7. **Add Variable 3:**
   - Key: `JWT_REFRESH_SECRET`
   - Value: `zY8xW7vU6tS5rQ4pO3nM2lK1jI0hG9fEdCbA0vXzW1yT2rQuPsO`
8. **Click:** Save
9. **Wait:** 30-60 seconds for auto-redeploy

---

## FINAL VERIFICATION CHECKLIST

### ✅ Backend
- [ ] Git remote fixed (github.com/yourusername/...)
- [ ] Code pushed to GitHub
- [ ] Render shows green light (service running)
- [ ] `/health` returns 200 OK with JSON
- [ ] `/api/auth/login` accepts POST requests
- [ ] MONGODB_URI set in Render dashboard
- [ ] JWT_SECRET set in Render dashboard
- [ ] JWT_REFRESH_SECRET set in Render dashboard

### ✅ Flutter
- [ ] BASE_URL correct: https://gzl-auth-backend.onrender.com
- [ ] Login payload correct: code, password, service
- [ ] APK rebuilt: `flutter build apk --release`
- [ ] APK installed on device: `adb install -r app-release.apk`

### ✅ End-to-End
- [ ] App opens without crash
- [ ] Service selection screen displays
- [ ] Login screen appears
- [ ] Enter: EMP-001 / SecurePass123
- [ ] Click login
- [ ] See employee name on home screen (or proper error)
- [ ] No 404 errors
- [ ] No "Serveur indisponible" message

---

## TROUBLESHOOTING

### Problem: Git push fails with "Repository not found"
**Solution:** Double-check GitHub URL. Ensure you have access to the repository.
```powershell
git remote -v  # Verify correct URL
git push -u origin main  # Retry
```

### Problem: Render still shows 404
**Solution:** Check that environment variables are set:
1. Go to Render Dashboard → gzl-auth-backend
2. Click Settings → Environment
3. Verify MONGODB_URI, JWT_SECRET, JWT_REFRESH_SECRET are present
4. Click "Manual Deploy" in Deploy section
5. Wait 60 seconds

### Problem: Login returns 500 error
**Solution:** MongoDB connection issue:
1. Verify MONGODB_URI is correct in Render dashboard
2. Verify MongoDB Atlas firewall allows Render IP (0.0.0.0/0 or Render IP)
3. Verify database exists and employee exists with correct credentials

### Problem: CORS error in Flutter
**Solution:** Verify CORS_ORIGIN in Render environment:
```
CORS_ORIGIN=https://gzl-pos-mobile.onrender.com
```
(Or set to frontend URL if different)

---

## SUMMARY

| Phase | Status | Time |
|-------|--------|------|
| Code Review | ✅ Complete | - |
| Git Fix | ⏳ Manual | 2 min |
| GitHub Push | ⏳ Manual | 2 min |
| Render Config | ⏳ Manual | 5 min |
| Render Deploy | ⏳ Auto | 60 sec |
| Backend Test | ⏳ Manual | 2 min |
| Flutter Build | ⏳ Manual | 3 min |
| Flutter Test | ⏳ Manual | 2 min |
| **TOTAL** | - | **15-20 min** |

---

**Production Incident Status:** READY FOR RESOLUTION  
**Next Action:** Execute steps 1-6 above  
**Expected Outcome:** Backend operational, Flutter login working  
**Estimated Time to Resolution:** 20 minutes
