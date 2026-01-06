# ⚡ QUICK ACTION CARD - Production Fix

**Status:** CRITICAL - Backend 404 (Missing Environment Variables)  
**Time to Fix:** 20 minutes  
**Risk Level:** LOW (Non-breaking changes)

---

## 🎯 THE PROBLEM

```
Render Service is running BUT returns 404 because:
1. MONGODB_URI not set in Render environment
2. Server crashes on startup before registering routes
3. Render returns 503 → appears as 404 to clients
```

---

## ✅ THE SOLUTION (3 STEPS)

### STEP 1: Fix Git & Push (5 minutes)

```powershell
cd C:\Users\PC\Desktop\ssm\gzl_auth_backend

# Fix remote (REPLACE yourusername)
git remote remove origin
git remote add origin https://github.com/yourusername/gzl-auth-backend.git

# Commit & push
git add -A
git commit -m "fix: Move /health endpoint before async DB connection"
git push -u origin main
```

### STEP 2: Set Environment Variables in Render (5 minutes)

1. Go to https://dashboard.render.com
2. Click gzl-auth-backend
3. Click Settings → Environment
4. Add 3 variables:
   - `MONGODB_URI` = mongodb+srv://user:pass@cluster.mongodb.net/dbname
   - `JWT_SECRET` = aB3cD9eF2gH4iJ5kL6mN7oP8qR9sT0uVwXyZ1aBcD2eF3gH4
   - `JWT_REFRESH_SECRET` = zY8xW7vU6tS5rQ4pO3nM2lK1jI0hG9fEdCbA0vXzW1yT2rQuPsO
5. Click Save
6. Wait 60 seconds for redeploy

### STEP 3: Test & Verify (5 minutes)

```powershell
# Test /health
curl https://gzl-auth-backend.onrender.com/health

# Expected: {"status":"OK","timestamp":"...","service":"gzl-auth-backend"}, Status: 200 OK

# Rebuild Flutter APK
cd C:\Users\PC\Desktop\ssm\gzl_pos_mobile
flutter clean
flutter pub get
flutter build apk --release

# Install on phone
adb install -r build/app/outputs/flutter-apk/app-release.apk

# Test login on phone: EMP-001 / SecurePass123
```

---

## 🔑 CRITICAL ENVIRONMENT VARIABLES

| Variable | Required | Value |
|----------|----------|-------|
| `MONGODB_URI` | YES | From MongoDB Atlas |
| `JWT_SECRET` | YES | 32+ random chars |
| `JWT_REFRESH_SECRET` | YES | 32+ random chars |
| `NODE_ENV` | NO | production (default) |
| `CORS_ORIGIN` | NO | https://gzl-pos-mobile.onrender.com (default) |

---

## ⚠️ COMMON MISTAKES

❌ **Don't:**
- Commit actual passwords/secrets
- Push without setting environment variables
- Skip the 60-second Render redeploy wait
- Forget to rebuild Flutter APK after backend fix

✅ **Do:**
- Use random 32+ character strings for JWT secrets
- Test /health endpoint immediately after Render redeploy
- Verify MongoDB Atlas IP whitelist (allow 0.0.0.0/0)
- Test on real Android device (not emulator if possible)

---

## 📊 EXPECTED RESULTS

After all steps complete:

```
✅ GET https://gzl-auth-backend.onrender.com/health
   Response: 200 OK + JSON

✅ POST https://gzl-auth-backend.onrender.com/api/auth/login
   Response: 200 OK (if credentials valid) OR 401 (invalid)

✅ Flutter App Login
   No error → Shows home screen for selected service
```

---

## 🚨 IF SOMETHING GOES WRONG

1. **404 still after 2 minutes?**
   - Check Render logs: https://dashboard.render.com → gzl-auth-backend → Logs
   - Look for: "❌ Fatal error" message
   - Verify all 3 environment variables are set

2. **Git push fails?**
   - Check GitHub URL is correct: `git remote -v`
   - Verify GitHub access (PAT or SSH key)
   - Try: `git push origin main` (without -u flag)

3. **Flutter login fails?**
   - Verify backend /health returns 200 OK
   - Check Flutter has correct BASE_URL
   - Rebuild APK: `flutter clean && flutter build apk --release`

---

**Full detailed guide:** See `PRODUCTION_INCIDENT_ROOT_CAUSE_AND_FIX.md`

**Start time:** Now  
**Estimated completion:** 20 minutes  
**Status:** Ready to execute ✅
