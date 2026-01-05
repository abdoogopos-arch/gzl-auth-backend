# 🚀 STEP 1: Deploy Backend ONLINE (Production)

## Overview

This guide walks you through deploying your Node.js + MongoDB backend to a public HTTPS URL so your Flutter APK works from **any phone, anywhere**.

### Platform Recommendation
We'll use **Render.com** (simplest, free tier available) with alternatives for Railway and DigitalOcean.

---

## 📋 Prerequisites

Before starting, ensure you have:

- ✅ GitHub account (to store your code)
- ✅ MongoDB Atlas account & cluster
- ✅ Node.js backend repo ready
- ✅ .env.production file configured locally
- ✅ Git installed on your PC

---

## 🔧 Setup Phase 1: Prepare Your Backend

### Step 1.1: Push Backend to GitHub

```bash
# Navigate to your backend folder
cd c:\Users\PC\Desktop\ssm\gzl_auth_backend

# Initialize git (if not already done)
git init
git add .
git commit -m "Production-ready backend: Render deployment"

# Create GitHub repo at https://github.com/new
# Then push to GitHub:
git remote add origin https://github.com/YOUR_USERNAME/gzl_auth_backend.git
git branch -M main
git push -u origin main
```

### Step 1.2: Verify Backend Works Locally

```bash
# Install dependencies
npm install

# Test with local env
npm run dev

# Expected output:
# 🚀 GZL Auth Backend Server running (production): https://api.yourdomain.com
# 📝 Environment: production
# 🔐 JWT Expiry: 8h
# ✅ Server ready to handle authentication requests over HTTPS
```

✅ **Checkpoint:** Backend runs locally without errors

---

## 🌐 Setup Phase 2: Deploy to Render

### Step 2.1: Create Render Account & Connect GitHub

1. Go to **https://render.com**
2. Click **Sign up** (use GitHub to sign up – easier)
3. Authorize Render to access your GitHub repos
4. In Render dashboard, click **New +** → **Web Service**

### Step 2.2: Connect Your Backend Repository

1. Select **Build and deploy from a Git repository**
2. Search for `gzl_auth_backend` repo
3. Click **Connect**
4. Fill in deployment details:
   - **Name:** `gzl-auth-backend` (or similar)
   - **Environment:** `Node`
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Instance Type:** `Free` (or Starter for production)

   ⚠️ **IMPORTANT:** Don't deploy yet! First configure environment variables.

### Step 2.3: Configure Environment Variables

Before clicking **Deploy**, scroll to **Environment Variables** section:

Add the following (get values from your .env.production):

| Variable | Value | Example |
|----------|-------|---------|
| `NODE_ENV` | `production` | `production` |
| `PORT` | `10000` | (Render assigns this automatically) |
| `MONGODB_URI` | Your MongoDB Atlas connection string | `mongodb+srv://username:password@cluster.mongodb.net/gzl_auth` |
| `JWT_SECRET` | Strong random 32+ char string | `your_generated_secret_here` |
| `JWT_REFRESH_SECRET` | Strong random 32+ char string | `your_refresh_secret_here` |
| `JWT_EXPIRY` | `8h` | `8h` |
| `CORS_ORIGIN` | Your production domain (will be assigned by Render) | Will add after getting Render URL |
| `LOG_LEVEL` | `info` | `info` |

**How to get MONGODB_URI from Atlas:**

1. Go to **MongoDB Atlas** → Your cluster
2. Click **Connect** → **Drivers**
3. Copy connection string: `mongodb+srv://...`
4. Replace `<username>` and `<password>` with your Atlas user credentials
5. Paste into Render environment variables

**How to generate JWT_SECRET:**

```bash
# Run this command to generate a strong secret:
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"

# Output: a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6q7r8s9t0u1v2w3x4y5z6a7b8c9d0e1f2g3
# Copy this and paste as JWT_SECRET
```

Do this twice (for JWT_SECRET and JWT_REFRESH_SECRET).

### Step 2.4: Deploy to Render

1. Click **Create Web Service**
2. Wait 2-5 minutes for deployment
3. Once deployed, you'll see:
   - 🟢 **Status: Live**
   - **Public URL:** `https://gzl-auth-backend.onrender.com` (or similar)

✅ **Checkpoint:** Render assigns you a public HTTPS URL

---

## 🔗 Setup Phase 3: Finalize & Verify

### Step 3.1: Update CORS_ORIGIN

Now that you have your public URL, update it in Render:

1. In Render dashboard → Your web service → **Environment**
2. Edit `CORS_ORIGIN` variable:
   - **Old:** `https://api.yourdomain.com` (placeholder)
   - **New:** `https://gzl-auth-backend.onrender.com` (your actual Render URL)
3. Click **Save Changes**
4. Render will auto-redeploy (takes ~2 min)

### Step 3.2: Verify Backend is LIVE

**Test 1: Health Check (Browser)**

1. Open browser and go to:
   ```
   https://your-render-url.onrender.com/health
   ```
   Example: `https://gzl-auth-backend.onrender.com/health`

2. You should see:
   ```json
   {
     "status": "OK",
     "timestamp": "2026-01-04T10:30:00Z"
   }
   ```

**Test 2: Login Endpoint (curl or Postman)**

```bash
# Test login with a seeded employee
curl -X POST https://your-render-url.onrender.com/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "code": "EMP-001",
    "password": "SecurePass123",
    "service": "SUPERMARCHE"
  }'

# Expected response:
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refreshToken": "...",
  "employee": {
    "_id": "...",
    "code": "EMP-001",
    "nom": "Ahmed",
    "prenom": "Hassan",
    "service": "SUPERMARCHE",
    "status": "ACTIVE"
  }
}
```

**Test 3: From a Real Phone**

1. On your Android phone, open browser
2. Go to: `https://your-render-url.onrender.com/health`
3. Should see the JSON response (✅ connection works)

✅ **Checkpoint:** Backend is publicly accessible from any device

---

## 🎯 Final Configuration for Flutter

### Step 3.3: Update Flutter Config

Update your Flutter app to use the production Render URL:

**File:** `lib/config/api_config.dart`

```dart
static const String BASE_URL = String.fromEnvironment(
  'API_BASE_URL',
  defaultValue: 'https://your-render-url.onrender.com', // ← Your Render URL
);
```

Or build with the URL:

```bash
flutter build apk --release \
  --dart-define=FLAVOR=prod \
  --dart-define=API_BASE_URL=https://your-render-url.onrender.com
```

---

## ✅ Deployment Verification Checklist

Complete this checklist to confirm your backend is production-ready:

### Backend Accessibility
- [ ] **Health endpoint works**: `https://[your-url]/health` → JSON response
- [ ] **Login endpoint reachable**: Can POST to `/api/auth/login`
- [ ] **Token returned**: Login response includes JWT token
- [ ] **Works from phone browser**: Opened URL on real Android device
- [ ] **HTTPS enforced**: All URLs use `https://` (not `http://`)

### Environment Configuration
- [ ] **NODE_ENV=production** in Render
- [ ] **MONGODB_URI** set to Atlas cluster
- [ ] **JWT_SECRET** configured (not in code)
- [ ] **JWT_REFRESH_SECRET** configured
- [ ] **CORS_ORIGIN** set to your Render URL
- [ ] **LOG_LEVEL=info** (no debug logs)

### Security
- [ ] **No localhost references** in logs or config
- [ ] **No hardcoded secrets** in code
- [ ] **No test credentials** in production DB
- [ ] **HTTPS only** (no HTTP fallback)
- [ ] **Secrets stored in Render environment**, not in .env file

### API Endpoints
- [ ] **POST /api/auth/login** – Employee login
- [ ] **POST /api/auth/verify** – Verify token validity
- [ ] **POST /api/auth/refresh** – Refresh expired token
- [ ] **GET /health** – Server health check

### Database
- [ ] **MongoDB Atlas cluster** running
- [ ] **Employee collection** has test data (EMP-001, EMP-002, EMP-003)
- [ ] **Password hashing** working (bcrypt)
- [ ] **Database user** credentials secure

### Deployment Platform
- [ ] **Render deployment shows**: 🟢 Live
- [ ] **Auto-redeploy on git push** working
- [ ] **SSL certificate** automatically renewed
- [ ] **24/7 uptime** enabled
- [ ] **Monitoring/logs** accessible in Render dashboard

---

## 🚨 Troubleshooting

### "Backend not accessible" / 502 Bad Gateway

**Cause:** App crashed or not listening on correct port

**Fix:**
1. In Render dashboard → **Logs**
2. Look for error messages
3. Check `npm start` command is correct in `package.json`
4. Verify `server.listen(process.env.PORT || 5000)` in `server.js`

### "CORS error on login"

**Cause:** Flutter app domain not in CORS_ORIGIN

**Fix:**
1. In Render → Environment variables
2. Update `CORS_ORIGIN` to match your Render URL exactly
3. Re-deploy (Render auto-redeploys)

### "MongoDB connection failed"

**Cause:** MONGODB_URI incorrect or network blocked

**Fix:**
1. Verify MONGODB_URI in Render environment
2. In MongoDB Atlas → Network Access → Add Render IP (0.0.0.0/0 for testing)
3. Test connection: ping MongoDB from Render logs

### "Token generation failed"

**Cause:** JWT_SECRET not set or too short

**Fix:**
1. Generate new secret: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`
2. Update in Render environment variables
3. Re-deploy

---

## 🎉 Success Confirmation

**Your backend is LIVE when:**

✅ Health endpoint returns JSON  
✅ Login creates valid JWT tokens  
✅ Flutter app can authenticate users  
✅ Employees can login from any phone, anywhere  
✅ No localhost/local IP references  
✅ HTTPS is enforced  
✅ Production environment active  

---

## 📱 Next Steps

1. ✅ Backend deployed (you are here)
2. ⏭️ Build release APK with production URL
3. ⏭️ Test on real phones
4. ⏭️ Distribute to employees
5. ⏭️ Monitor production (logs, errors, uptime)

---

## 🔗 Your Production Endpoints

Once deployed, save these URLs:

```
🌐 Frontend URL (Flutter APK):
   https://api.yourdomain.com  (or your Render URL)

🔐 Login:
   POST https://your-render-url.onrender.com/api/auth/login

🔄 Verify Token:
   POST https://your-render-url.onrender.com/api/auth/verify

⚙️ Health Check:
   GET https://your-render-url.onrender.com/health

📊 Monitor (Render Dashboard):
   https://dashboard.render.com/web/your-service-id
```

---

## 📌 Render Alternatives

### If Render doesn't work for you:

#### Option A: Railway
```
1. Go to railway.app
2. Connect GitHub
3. Add MongoDB Atlas URI
4. Get public URL automatically
5. Similar to Render, slightly different interface
```

#### Option B: DigitalOcean App Platform
```
1. Go to digitalocean.com
2. Create App (Free tier available)
3. Connect GitHub
4. Configure environment variables
5. Get public URL with HTTPS
```

#### Option C: Self-Hosted VPS (Advanced)
```
1. Rent VPS (DigitalOcean, Linode, AWS EC2)
2. Install Node.js
3. Deploy via git
4. Configure Nginx + Let's Encrypt for HTTPS
5. PM2 for process management
6. See PRODUCTION_DEPLOYMENT.md for full VPS guide
```

---

## 📞 Support

If deployment fails:
1. Check Render logs in dashboard
2. Verify all environment variables are set
3. Ensure MongoDB Atlas allows connections
4. Test locally first: `npm run dev`
5. Check GitHub repo is public (Render can access it)

**You're almost done! Backend will be live in minutes.** 🎉

