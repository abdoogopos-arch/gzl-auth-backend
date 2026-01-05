# ✅ Backend Deployment Verification Checklist

## 📋 Overview

Use this checklist to verify your backend deployment is production-ready and fully functional. Complete each section before moving to the next.

---

## 🔴 Phase 1: Pre-Deployment (Before Pushing to Render)

### Code Quality
- [ ] **Git repo initialized** - `git init` completed
- [ ] **All code committed** - `git add .` and `git commit` done
- [ ] **Code pushed to GitHub** - `git push origin main` successful
- [ ] **.gitignore configured** - `.env` files not in Git
- [ ] **Dependencies listed** - `package.json` has all packages
- [ ] **No hardcoded secrets** - Check `config/index.js`, `server.js`, `routes/`
- [ ] **Production defaults set** - `NODE_ENV=production` in `config/index.js`

### Local Testing
- [ ] **Backend runs locally** - `npm run dev` completes without errors
- [ ] **MongoDB connects locally** - "MongoDB connected" in logs
- [ ] **Health endpoint works** - `curl http://localhost:5000/health` returns JSON
- [ ] **Login endpoint works** - Employee credentials authenticate
- [ ] **Token generated** - Login response includes JWT token
- [ ] **No console errors** - Check terminal for error messages
- [ ] **No debug logs** - Only info/warn/error in production build

### Environment Setup
- [ ] **MongoDB Atlas cluster created** - Have connection string ready
- [ ] **Atlas user created** - Username and password secure
- [ ] **JWT secrets generated** - Two strong 32+ char strings created
- [ ] **CORS_ORIGIN placeholder set** - Default to production domain
- [ ] **.env.production file created locally** - For testing (not committed)

---

## 🟡 Phase 2: Render Deployment

### Account & Repo
- [ ] **Render account created** - https://render.com
- [ ] **GitHub account connected** - Render authorized to access repos
- [ ] **Repo visible in Render** - `gzl_auth_backend` shows in selection
- [ ] **Web Service created** - "New Web Service" clicked and repo selected

### Service Configuration
- [ ] **Service name set** - e.g., `gzl-auth-backend`
- [ ] **Environment selected** - Node.js chosen
- [ ] **Build command correct** - `npm install`
- [ ] **Start command correct** - `npm start`
- [ ] **Instance type selected** - Free or Starter (choose based on load)
- [ ] **Region selected** - Choose closest to users (default: US East)

### Environment Variables Added (Check Each)
- [ ] `NODE_ENV` = `production` ✅
- [ ] `MONGODB_URI` = `mongodb+srv://user:pass@cluster.../gzl_auth` ✅
- [ ] `JWT_SECRET` = Strong 32+ char string ✅
- [ ] `JWT_REFRESH_SECRET` = Different 32+ char string ✅
- [ ] `JWT_EXPIRY` = `8h` ✅
- [ ] `LOG_LEVEL` = `info` ✅
- [ ] `CORS_ORIGIN` = `https://gzl-auth-backend.onrender.com` (or your URL) ✅

### Deployment Initiated
- [ ] **"Create Web Service" clicked** - Deployment started
- [ ] **Deployment in progress** - Render shows "Building"
- [ ] **Deployment completed** - Render shows 🟢 "Live"
- [ ] **Public URL obtained** - Shows as `https://[service-name].onrender.com`
- [ ] **Deployment logs clean** - No errors in Render logs

---

## 🟢 Phase 3: Post-Deployment Verification

### Basic Accessibility
- [ ] **URL is HTTPS** - No http:// or localhost
- [ ] **URL is public** - Anyone can access (not private/local)
- [ ] **Status is "Live"** - Render dashboard shows 🟢
- [ ] **No 502 errors** - Render not reporting server errors
- [ ] **No timeout errors** - Server responds within 10 seconds

### Health Endpoint Test
```bash
# Copy your Render URL and test:
https://gzl-auth-backend.onrender.com/health
# (or your service-specific URL)
```

- [ ] **Health endpoint accessible** - Opens in browser without error
- [ ] **Returns JSON** - Response looks like: `{"status":"OK","timestamp":"..."}`
- [ ] **Status is "OK"** - Not error or warning
- [ ] **Timestamp present** - Shows server time
- [ ] **Response time < 2s** - Server responds quickly

### Login Endpoint Test (Using curl)

```bash
curl -X POST https://gzl-auth-backend.onrender.com/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "code": "EMP-001",
    "password": "SecurePass123",
    "service": "SUPERMARCHE"
  }'
```

- [ ] **Login endpoint accessible** - Request reaches server
- [ ] **Valid credentials work** - Employee EMP-001 logs in
- [ ] **Response is 200 OK** - Not 401, 403, or 500
- [ ] **Token included** - Response has `"token"` field
- [ ] **Token is JWT format** - Looks like `eyJhbGc...`
- [ ] **Employee data returned** - Response includes employee object
- [ ] **Password validated** - Wrong password returns 401

### Mobile Device Test

On a real Android phone:

1. **Open browser**
2. **Go to:** `https://gzl-auth-backend.onrender.com/health`
3. **Verify:**
   - [ ] Page loads (no error)
   - [ ] Shows JSON response
   - [ ] Connection is secure (HTTPS, no warnings)

### CORS & Cross-Origin Test

- [ ] **Requests from Flutter accepted** - No CORS errors in app
- [ ] **CORS headers present** - Render sends correct headers
- [ ] **CORS_ORIGIN matches** - Set in Render env to actual URL

---

## 🟢 Phase 4: Security Verification

### Secrets & Environment
- [ ] **No secrets in logs** - JWT_SECRET not visible in Render logs
- [ ] **No MongoDB password in logs** - Connection string not displayed
- [ ] **MONGODB_URI not in code** - Check `config/index.js` uses `process.env`
- [ ] **JWT_SECRET not in code** - Check `utils/jwt.js` uses `process.env`
- [ ] **Render variables are set** - All 7 environment variables configured

### HTTPS & SSL
- [ ] **HTTPS only** - All endpoints use `https://`
- [ ] **No HTTP fallback** - `http://` requests redirect or fail
- [ ] **SSL certificate valid** - Browser shows 🔒 padlock
- [ ] **No certificate warnings** - Browser trust issues resolved
- [ ] **Auto-renewal** - Render handles Let's Encrypt renewal

### CORS & Access Control
- [ ] **CORS_ORIGIN restrictive** - Not wildcard `*`
- [ ] **Only Flutter origin allowed** - CORS_ORIGIN matches app domain
- [ ] **Preflight requests handled** - OPTIONS requests work
- [ ] **Mobile access allowed** - Phone can reach API

### Database Security
- [ ] **MongoDB user password set** - Not default
- [ ] **Network access restricted** - Atlas allows only Render IP (optional: 0.0.0.0/0 for testing)
- [ ] **Database user has minimal permissions** - Read/write to `gzl_auth` only
- [ ] **No root/admin user** - Use limited-permission user
- [ ] **Connection uses SCRAM-SHA** - Not legacy auth

---

## 🟢 Phase 5: API Endpoint Verification

### Authentication Endpoints

**POST /api/auth/login**
- [ ] **Endpoint reachable** - No 404
- [ ] **Valid login works** - Returns token for EMP-001
- [ ] **Invalid password fails** - Returns 401
- [ ] **Invalid code fails** - Returns 401
- [ ] **Service validated** - Wrong service returns 403
- [ ] **Locked account blocked** - After 5 attempts
- [ ] **Inactive account blocked** - Returns 403
- [ ] **Token in response** - `"token"` field present
- [ ] **Employee in response** - Employee object returned

**POST /api/auth/verify**
- [ ] **Endpoint exists** - No 404
- [ ] **Works with valid token** - Returns 200
- [ ] **Rejects invalid token** - Returns 401
- [ ] **Rejects expired token** - Returns 401
- [ ] **Token format validated** - Bearer prefix required

**POST /api/auth/refresh**
- [ ] **Endpoint exists** - No 404
- [ ] **Issues new token** - Returns valid JWT
- [ ] **Validates refresh token** - Rejects invalid/expired refresh tokens

### Health Endpoint
- [ ] **GET /health works** - Returns 200
- [ ] **No authentication needed** - Works without token
- [ ] **Returns status OK** - `{"status":"OK"}`

### Admin Endpoints (ERP Only)
- [ ] **GET /api/auth/admin/employees** - Returns employee list (with token)
- [ ] **POST /api/auth/admin/employees** - Creates employee (with token)
- [ ] **PUT /api/auth/admin/employees/{id}** - Updates employee (with token)
- [ ] **Mobile cannot access** - Returns 403 (ERP-only check)

---

## 🟢 Phase 6: Data & Database

### Employee Records
- [ ] **Test employees exist** - EMP-001, EMP-002, EMP-003 in database
- [ ] **Passwords hashed** - Not stored as plain text
- [ ] **Password bcrypt** - Uses salt rounds ≥ 10
- [ ] **Service assigned** - Each employee has service

### Token Generation
- [ ] **JWT tokens valid** - Can be decoded
- [ ] **Token includes employee_id** - Payload has ID
- [ ] **Token includes service** - Payload has service
- [ ] **Token expiry set** - Expires after 8h
- [ ] **Signature valid** - Token not tampered with

### Database Connection
- [ ] **MongoDB connected** - "MongoDB connected" in logs
- [ ] **Connection URI correct** - Matches Atlas cluster
- [ ] **Database selected** - Using `gzl_auth` database
- [ ] **Collections present** - `employees` collection exists
- [ ] **Indexes created** - code_employe is unique

---

## 🟢 Phase 7: Monitoring & Logging

### Render Dashboard
- [ ] **Status page shows "Live"** - 🟢 Green indicator
- [ ] **Logs accessible** - Can view in Render → Logs
- [ ] **No error messages** - Logs show normal operation
- [ ] **Request logs present** - Can see API requests in logs
- [ ] **No warnings** - No unhandled promise rejections

### Application Logs
- [ ] **Startup logs clean** - No warnings on boot
- [ ] **Request logging works** - Each API call logged
- [ ] **Error logging works** - Errors captured and logged
- [ ] **LOG_LEVEL=info** - Only info/warn/error shown (not debug)
- [ ] **No sensitive data logged** - No passwords or tokens in logs

### Monitoring Setup
- [ ] **Health checks configured** - Render monitors `/health`
- [ ] **Auto-redeploy on error** - Render can restart if needed
- [ ] **Uptime monitoring** - Render tracks availability
- [ ] **Alert notifications available** - (Optional: set up if needed)

---

## ✅ Final Verification Summary

### Green Light Checklist (Must All Be ✅)

```
🟢 Backend is LIVE and publicly accessible
🟢 HTTPS enabled with valid SSL certificate
🟢 Health endpoint responds correctly
🟢 Login endpoint creates valid JWT tokens
🟢 MongoDB Atlas connected and data persists
🟢 No localhost/local IP references in production
🟢 Environment variables set securely in Render
🟢 CORS configured to allow Flutter app
🟢 Secrets not exposed in logs or code
🟢 API works from real Android devices
🟢 Token generation and validation working
🟢 Database password hashing enabled
🟢 All 7 endpoints functional
🟢 Error handling graceful (no 500s)
🟢 Auto-redeploy on code push working
```

---

## 🎉 Deployment Complete!

When all items are ✅, you can say:

> **"Backend is LIVE and ready for real Android phones"**

Your public API URL is:
```
https://gzl-auth-backend.onrender.com
(or your service-specific URL)
```

---

## 📱 Next Step: Build Release APK

Once backend is verified live:

```bash
# Build production APK with correct backend URL
flutter build apk --release \
  --dart-define=FLAVOR=prod \
  --dart-define=API_BASE_URL=https://gzl-auth-backend.onrender.com

# Output: build/app/outputs/flutter-apk/app-release.apk
# Distribute this APK to employees
```

---

## 🆘 If Something Fails

### Systematic Troubleshooting

1. **Check Render Status**
   - Render dashboard → Your service → Status
   - Look for 🟢 Live or 🔴 errors

2. **Read Render Logs**
   - Render dashboard → Logs tab
   - Scroll to see startup messages and errors

3. **Test Environment Variables**
   - Render → Environment tab
   - Verify all 7 variables are set
   - Check MONGODB_URI is correct
   - Verify JWT secrets are strong

4. **Test MongoDB Connection**
   - Go to MongoDB Atlas
   - Check cluster status (should be green)
   - Verify Network Access allows Render IP

5. **Test Locally First**
   - Run `npm run dev` on your PC
   - If it fails locally, it will fail on Render
   - Fix locally, then deploy

See **DEPLOY_ONLINE_STEP1.md** section "🚨 Troubleshooting" for detailed fixes.

