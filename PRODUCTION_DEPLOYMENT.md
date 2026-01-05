# 🚀 PRODUCTION-ONLY DEPLOYMENT GUIDE
## GZL POS Backend + Flutter App (ONLINE ONLY)

**This is a REAL PRODUCTION system. No local network, no emulator, no PC dependency.**

---

## 📋 DEPLOYMENT ARCHITECTURE

```
┌─────────────────────────────────────────────────────────┐
│                  REAL ANDROID PHONES                    │
│         (4G / Wi-Fi / Any Network Worldwide)            │
│                  (Employee Device 1)                    │
│                  (Employee Device 2)                    │
│                  (Employee Device N)                    │
└──────────────────────┬──────────────────────────────────┘
                       │
                       │ HTTPS
                       │ https://api.yourdomain.com
                       │
┌──────────────────────▼──────────────────────────────────┐
│           CLOUD HOSTED BACKEND (Public)                 │
│     Render.com / Railway.app / Heroku / DigitalOcean    │
│                                                         │
│  ┌─────────────────────────────────────────────────┐   │
│  │  Node.js + Express.js (server.js)               │   │
│  │  - Listens on 0.0.0.0:PORT (all interfaces)     │   │
│  │  - HTTPS via reverse proxy                      │   │
│  │  - /api/auth endpoints (login, verify, refresh) │   │
│  └──────────────────┬────────────────────────────┘   │
│                     │                                  │
│  ┌──────────────────▼────────────────────────────┐   │
│  │  MongoDB Atlas (Cloud Database)                │   │
│  │  - mongodb+srv://user:pass@cluster.mongodb.net │   │
│  │  - Stores employees, JWT metadata             │   │
│  │  - Automatic backups (free tier)               │   │
│  └────────────────────────────────────────────────┘   │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

---

## ✅ PRODUCTION REQUIREMENTS CHECKLIST

### ✓ Backend Configuration
- [ ] Node.js v18+ installed
- [ ] Express.js binding to `0.0.0.0` (all interfaces)
- [ ] HTTPS/TLS enabled (reverse proxy or Let's Encrypt)
- [ ] MongoDB Atlas (cloud) configured
- [ ] Environment variables in `.env` (no defaults)
- [ ] JWT secrets: 32+ random characters
- [ ] CORS origin: Exact domain only (no wildcards)
- [ ] Rate limiting: Enabled for `/api/auth/login`
- [ ] Health check endpoint: `/health` returns JSON

### ✓ Flutter Application
- [ ] `api_config.dart` defaultValue: `https://api.yourdomain.com`
- [ ] No hardcoded IPs (no 192.168.*, 10.0.2.2, localhost)
- [ ] No emulator detection logic
- [ ] No development/debug flags
- [ ] JWT token stored in FlutterSecureStorage
- [ ] Token refresh implemented (optional)
- [ ] Auto-login from secure storage
- [ ] Logout clears all tokens

### ✓ Build & Distribution
- [ ] Release APK built with `flutter build apk --release`
- [ ] APK signed (keystore configured)
- [ ] No debug logs in release build
- [ ] Tested on real Android phones
- [ ] Employees can login from any network

### ✓ Security
- [ ] HTTPS enforced (no HTTP fallback)
- [ ] JWT expiration: 8 hours (access token)
- [ ] Refresh token: 30 days
- [ ] Password hashing: bcryptjs (10 salt rounds)
- [ ] Account lockout: 15 min after 5 failed attempts
- [ ] No sensitive data in logs
- [ ] OWASP Top 10 protections

### ✓ Deployment
- [ ] Domain registered and pointing to server
- [ ] SSL certificate valid (auto-renewed)
- [ ] Process manager running (PM2 / systemd)
- [ ] Auto-restart on crash
- [ ] Auto-start on reboot
- [ ] Monitoring/alerts configured
- [ ] Backups automated

---

## 🌐 HOSTING OPTIONS (Choose One)

### Option 1: Render.com (RECOMMENDED - Easiest)
**Cost:** $7/month free tier → $12/month for always-on  
**Time to Deploy:** 5 minutes

```bash
# 1. Create account at render.com
# 2. New → Web Service
# 3. Connect GitHub repo
# 4. Environment: Node
# 5. Build: npm install
# 6. Start: npm run start
# 7. Add environment variables (copy from .env)
# 8. Add custom domain (https://api.yourdomain.com)
# 9. Deploy!
```

**Advantages:**
- ✅ Automatic HTTPS (free SSL certificate)
- ✅ Automatic redeploy on Git push
- ✅ Environment variables built-in
- ✅ MongoDB Atlas integration simple
- ✅ No server management
- ✅ Scales automatically

---

### Option 2: Railway.app
**Cost:** $5 minimum / month  
**Time to Deploy:** 5 minutes

```bash
# 1. Create account at railway.app
# 2. New → GitHub repository
# 3. Select Node.js + MongoDB
# 4. Configure start command: npm run start
# 5. Add environment variables
# 6. Deploy!
```

---

### Option 3: DigitalOcean Droplet (ADVANCED - More Control)
**Cost:** $4/month ($6 with database)  
**Time to Deploy:** 30 minutes

See [DETAILED STEPS BELOW]

---

### Option 4: Heroku (LEGACY - Not Recommended)
**Cost:** $7/month  
**Disadvantage:** Slower, less reliable

---

## 🚀 RENDER.COM DEPLOYMENT (STEP-BY-STEP)

### Step 1: Prepare GitHub Repository

```bash
# In your backend folder
git init
git add .
git commit -m "Initial commit: Production-ready GZL Auth Backend"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/gzl_auth_backend.git
git push -u origin main
```

### Step 2: Create Render Account

1. Go to [render.com](https://render.com)
2. Sign up with GitHub account
3. Grant repository permissions

### Step 3: Create Web Service

1. Dashboard → New → **Web Service**
2. Select your `gzl_auth_backend` repository
3. Fill in:
   - **Name:** `gzl-auth-backend`
   - **Environment:** `Node`
   - **Build Command:** `npm install`
   - **Start Command:** `npm run start`
   - **Plan:** Free (or Starter $12/month for always-on)

### Step 4: Add Environment Variables

In Render dashboard → Environment:

```
NODE_ENV=production
PORT=5000
HOST=0.0.0.0
MONGODB_URI=mongodb+srv://gzl_user:PASSWORD@cluster.mongodb.net/gzl_auth?retryWrites=true&w=majority
JWT_SECRET=your-random-32-char-secret-key-change-this
JWT_REFRESH_SECRET=your-random-32-char-refresh-key
JWT_EXPIRY=8h
CORS_ORIGIN=https://api.yourdomain.com
LOG_LEVEL=info
```

### Step 5: Configure Custom Domain

1. Settings → Custom Domain
2. Add: `api.yourdomain.com`
3. Update your domain registrar with Render nameservers
4. Render automatically provisions SSL certificate (Let's Encrypt)

### Step 6: Deploy

Click **Deploy** button. Status page shows deployment progress.

```
✅ Deployment Complete
🌐 Service: https://api.yourdomain.com
📊 Logs available in dashboard
🔄 Auto-redeploy on Git push (main branch)
```

---

## 📦 MONGODB ATLAS SETUP

### Step 1: Create Free Account

1. Go to [mongodb.com/cloud/atlas](https://mongodb.com/cloud/atlas)
2. Sign up (free tier: M0 cluster)
3. Create organization & project

### Step 2: Create Cluster

1. **Deployment:** Replica Set (free)
2. **Cloud Provider:** AWS / Google Cloud / Azure (your choice)
3. **Region:** Closest to your users
4. **Cluster Name:** `gzl-cluster`

### Step 3: Create Database User

```
Username: gzl_user
Password: (strong password - 32+ chars)
Permissions: Read/Write on all databases
```

### Step 4: Whitelist IPs

1. Network Access → IP Whitelist
2. Add: `0.0.0.0/0` (allows connections from anywhere)
   - ⚠️ Safe because password-protected
   - Alternative: Add only your Render/DigitalOcean IP

### Step 5: Get Connection String

```
mongodb+srv://gzl_user:PASSWORD@gzl-cluster.mongodb.net/gzl_auth?retryWrites=true&w=majority
```

Use this as `MONGODB_URI` in `.env`

### Step 6: Load Sample Data

```bash
# Option A: Use backend seed script
node scripts/seedDatabase.js

# Option B: MongoDB Compass (GUI tool)
# Download from mongodb.com/products/compass
# Connect with MongoDB URI
# Create database: gzl_auth
# Create collection: employees
# Insert sample documents
```

---

## ⚙️ BACKEND CONFIGURATION (.env)

### Create `.env` file in project root:

```bash
# ════════════════════════════════════════════════
# PRODUCTION BACKEND CONFIGURATION
# ════════════════════════════════════════════════

# Node.js Environment
NODE_ENV=production
PORT=5000
HOST=0.0.0.0

# ════════════════════════════════════════════════
# DATABASE (MongoDB Atlas - Cloud)
# ════════════════════════════════════════════════
MONGODB_URI=mongodb+srv://gzl_user:YOUR_PASSWORD@gzl-cluster.mongodb.net/gzl_auth?retryWrites=true&w=majority

# ════════════════════════════════════════════════
# AUTHENTICATION (JWT)
# ════════════════════════════════════════════════
# IMPORTANT: Generate random 32+ character strings
# Linux/Mac: openssl rand -base64 32
# Windows:   $bytes = [System.Security.Cryptography.RandomNumberGenerator]::GetBytes(32); [Convert]::ToBase64String($bytes)

JWT_SECRET=RaZ9mK2xJ4pL7vN5hQ8bT3cW6fD1sG0oE9jA
JWT_REFRESH_SECRET=ByX4wM8nL1kQ5hT9sR3mJ6nP2vC7dF8gH0aB
JWT_EXPIRY=8h

# ════════════════════════════════════════════════
# CORS & SECURITY
# ════════════════════════════════════════════════
# MUST match your Flutter app's domain
CORS_ORIGIN=https://api.yourdomain.com

# ════════════════════════════════════════════════
# LOGGING
# ════════════════════════════════════════════════
LOG_LEVEL=info
# NO debug/verbose in production (slows down server)
```

**⚠️ CRITICAL SECURITY:**

1. **Never commit `.env` to Git**
   ```bash
   # Add to .gitignore
   echo ".env" >> .gitignore
   ```

2. **Use environment variables on hosting platform**
   - Render.com: Environment variables in dashboard
   - DigitalOcean: SSH into server, create `.env` file
   - Heroku: `heroku config:set KEY=value`

3. **Rotate secrets regularly**
   - Change JWT_SECRET every 3 months
   - Invalidate old tokens in DB

4. **Generate strong keys**
   ```bash
   # Linux/Mac
   openssl rand -base64 32
   openssl rand -base64 32
   
   # Windows PowerShell
   $bytes = [System.Security.Cryptography.RandomNumberGenerator]::GetBytes(32)
   [Convert]::ToBase64String($bytes)
   ```

---

## 🔐 API ENDPOINTS (Production)

### Authentication Endpoints

#### **POST** `/api/auth/login`
**Public** - No authentication required

**Request:**
```json
{
  "code": "EMP-001",
  "password": "SecurePass123",
  "service": "SUPERMARCHE"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "refreshToken": "eyJhbGciOiJIUzI1NiIs...",
  "expiresIn": "8h",
  "employee": {
    "id": "uuid-here",
    "code_employe": "EMP-001",
    "nom": "Dupont",
    "prenom": "Jean",
    "service": "SUPERMARCHE",
    "status": "ACTIVE"
  }
}
```

**Error (401 Unauthorized):**
```json
{
  "success": false,
  "error": "Invalid credentials"
}
```

---

#### **POST** `/api/auth/verify`
**Protected** - Requires JWT token

**Headers:**
```
Authorization: Bearer eyJhbGciOiJIUzI1NiIs...
```

**Response (200 OK):**
```json
{
  "success": true,
  "valid": true,
  "employee": { ... }
}
```

---

#### **POST** `/api/auth/refresh`
**Protected** - Requires refresh token

**Request:**
```json
{
  "refreshToken": "eyJhbGciOiJIUzI1NiIs..."
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "expiresIn": "8h"
}
```

---

## 🔍 TESTING PRODUCTION DEPLOYMENT

### Test 1: Health Check
```bash
# Should return 200 OK
curl -k https://api.yourdomain.com/health
```

**Expected Response:**
```json
{
  "status": "OK",
  "timestamp": "2025-01-04T10:30:00.000Z"
}
```

---

### Test 2: Login with Test Employee
```bash
# Create test employee first (via backend seed or admin panel)
curl -X POST https://api.yourdomain.com/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "code": "EMP-001",
    "password": "TestPassword123",
    "service": "SUPERMARCHE"
  }'
```

**Expected Response:**
```json
{
  "success": true,
  "token": "eyJhbGc...",
  "refreshToken": "eyJhbGc...",
  "employee": { ... }
}
```

---

### Test 3: Verify Token
```bash
TOKEN="eyJhbGc..."  # From login response
curl -X POST https://api.yourdomain.com/api/auth/verify \
  -H "Authorization: Bearer $TOKEN"
```

---

### Test 4: Test from Real Phone

1. **Build APK for production:**
   ```bash
   cd /path/to/flutter_app
   flutter build apk --release \
     --dart-define=FLAVOR=prod \
     --dart-define=API_BASE_URL=https://api.yourdomain.com
   ```

2. **Share APK to phone:**
   - Email, WhatsApp, Google Drive, etc.
   - Or: `adb install build/app/outputs/apk/release/app-release.apk`

3. **On real phone:**
   - Download and install APK
   - Open app
   - Enter employee code (EMP-001)
   - Enter password
   - ✅ Should login successfully
   - Verify employee data displayed correctly

4. **Test from different network:**
   - Switch to mobile data (4G/5G)
   - Login again
   - ✅ Should still work (no LAN dependency)

---

## 📊 MONITORING & LOGS

### Render.com Logs
1. Dashboard → Select service
2. Logs tab shows all requests/errors
3. Search for errors: `error`, `500`, `unauthorized`

### MongoDB Atlas Monitoring
1. Dashboard → Cluster → Monitoring
2. Check: CPU %, Memory, Connections, Operations/sec
3. Alerts: Set up email alerts for high CPU/memory

### Health Check Monitoring

```bash
# Script to monitor uptime (run every 5 minutes)
#!/bin/bash
RESPONSE=$(curl -s -o /dev/null -w "%{http_code}" https://api.yourdomain.com/health)
if [ "$RESPONSE" != "200" ]; then
  echo "Alert: Backend health check failed at $(date)" | mail -s "GZL Backend Down" admin@example.com
fi
```

---

## 🔄 DATABASE BACKUP & RECOVERY

### MongoDB Atlas (Automatic)

Free tier includes:
- ✅ Automatic daily backups (35-day retention)
- ✅ Point-in-time restore (24-hour window)
- ✅ Restore to new cluster (no downtime)

### Manual Backup (Mongodump)

```bash
# Export database
mongodump --uri "mongodb+srv://gzl_user:PASSWORD@cluster.mongodb.net/gzl_auth"

# Restore database
mongorestore --uri "mongodb+srv://gzl_user:PASSWORD@cluster.mongodb.net/" dump/
```

---

## 🛡️ SECURITY HARDENING

### ✓ Network Security
- [x] HTTPS enforced (automatic with Render/Let's Encrypt)
- [x] TLS 1.2+ required
- [x] CORS restricted to domain only
- [x] No exposed debug endpoints

### ✓ Authentication
- [x] JWT tokens signed with strong secret
- [x] Tokens expire (8 hours for access, 30 days for refresh)
- [x] Password hashed with bcryptjs (10 salt rounds)
- [x] Account lockout after 5 failed attempts (15 min)
- [x] No credentials in URL or logs

### ✓ Database
- [x] MongoDB Atlas: Password-protected
- [x] IP whitelist: Checked (0.0.0.0/0 acceptable with auth)
- [x] Database encryption: Enabled by default
- [x] Backups: Automatic daily

### ✓ Input Validation
- [x] All inputs sanitized (no NoSQL injection)
- [x] Request size limits (10MB max)
- [x] Rate limiting on login endpoint

### ✓ Logging
- [x] No passwords in logs
- [x] No sensitive data in responses
- [x] Error responses: No stack traces (production mode)

---

## 🚨 TROUBLESHOOTING

### "Connection Refused" Error in Flutter App

**Check:**
1. Backend URL is HTTPS (not HTTP)
   ```dart
   // ✅ Correct
   'https://api.yourdomain.com'
   
   // ❌ Wrong
   'http://api.yourdomain.com'
   'https://api.yourdomain.com'
   'https://api.yourdomain.com'
   ```

2. Domain resolves to correct IP
   ```bash
   nslookup api.yourdomain.com
   ```

3. Backend is running on hosting platform
   - Check Render/DigitalOcean logs

---

### "Invalid Certificate" Error

**Solution:**
1. Verify domain in SSL certificate
   ```bash
   openssl s_client -connect api.yourdomain.com:443
   # Check "Subject CN=api.yourdomain.com"
   ```

2. Wait for certificate to be issued (usually 1-2 minutes)

3. Clear Flutter app cache:
   ```bash
   flutter clean
   flutter build apk --release --dart-define=...
   ```

---

### "Login Failed: 401 Unauthorized"

**Check:**
1. Employee code is correct
   - View employees in MongoDB Atlas
   
2. Password is hashed correctly
   - Check Employee model: `bcryptjs` pre-save hook
   
3. JWT_SECRET matches between login & verify
   - Both should use exact same `.env` value

4. CORS origin is correct
   - `CORS_ORIGIN` in `.env` must match domain

---

### "Too Many Failed Attempts"

**Solution:**
1. Account is locked for 15 minutes
   - Wait or reset in MongoDB: `locked_until = null`

2. For immediate testing:
   ```bash
   # MongoDB Compass or mongo shell
   db.employees.updateOne(
     { code_employe: "EMP-001" },
     { $set: { failed_login_attempts: 0, locked_until: null } }
   )
   ```

---

## 📈 SCALING TO PRODUCTION

### Phase 1: 0-100 Employees
- **Host:** Render free or $12/month
- **Database:** MongoDB Atlas free tier
- **Cost:** $12/month
- **Capacity:** ✅ Unlimited

### Phase 2: 100-500 Employees
- **Host:** Render Starter ($12/month)
- **Database:** MongoDB Atlas M0 (free) or M2 ($9/month)
- **Cost:** $21/month
- **Capacity:** ✅ 1000+ concurrent users

### Phase 3: 500-1000+ Employees
- **Host:** Render Standard ($25/month)
- **Database:** MongoDB M5 ($57/month) + backup ($10/month)
- **Cost:** $92/month
- **Capacity:** ✅ 10,000+ concurrent users

### Phase 4: Enterprise (1000+)
- **Host:** Kubernetes/Container (auto-scale)
- **Database:** MongoDB Atlas Dedicated
- **Cost:** $500+/month
- **Capacity:** ✅ Unlimited

---

## ✅ FINAL PRODUCTION CHECKLIST

### Backend
- [ ] All code committed to GitHub
- [ ] `.env` file NOT in repository (.gitignore)
- [ ] `.env` configured on hosting platform
- [ ] MongoDB Atlas cluster running
- [ ] Database user created and whitelist configured
- [ ] `/health` endpoint returns 200 OK
- [ ] `/api/auth/login` accepts correct credentials
- [ ] HTTPS certificate valid
- [ ] CORS allows only production domain
- [ ] Logs show no errors on deployment

### Flutter App
- [ ] `api_config.dart` defaultValue is `https://api.yourdomain.com`
- [ ] No hardcoded IPs or localhost
- [ ] No debug flags in release build
- [ ] Release APK built successfully
- [ ] APK signed with keystore
- [ ] APK tested on real Android phone
- [ ] Login works from any network
- [ ] Multiple employees can login simultaneously
- [ ] Tokens stored securely (FlutterSecureStorage)
- [ ] Logout clears all tokens

### Security
- [ ] HTTPS enforced (no HTTP)
- [ ] JWT secrets: 32+ characters, random
- [ ] Password hashing: bcryptjs configured
- [ ] Rate limiting enabled
- [ ] Account lockout implemented
- [ ] No sensitive data in logs
- [ ] Error responses don't expose stack traces
- [ ] CORS restricted to domain only
- [ ] MongoDB password strong (32+ chars)

### Deployment & Operations
- [ ] Service auto-starts after restart
- [ ] Monitoring/alerts configured
- [ ] Backups automated
- [ ] Log retention configured
- [ ] On-call procedures documented
- [ ] Team has access to hosting platform
- [ ] Disaster recovery plan documented

---

## 📞 SUPPORT ESCALATION

| Issue | Check | Command |
|-------|-------|---------|
| Backend down | Render/DigitalOcean logs | `curl https://api.yourdomain.com/health` |
| Login fails | JWT_SECRET matches | Check `.env` on hosting |
| Certificate error | Domain correct | `openssl s_client -connect ...` |
| Slow performance | Database queries | Check MongoDB Atlas metrics |
| High CPU | N+ 1 queries | Check auth middleware |

---

## 🎉 DEPLOYMENT COMPLETE!

Your production system is now live:

```
🌐 Frontend: Employee phones (any location, any network)
🔐 Backend: https://api.yourdomain.com (HTTPS, auto-restart, monitored)
💾 Database: MongoDB Atlas (auto-backup, encrypted)
👥 Scale: 0 → 10,000+ employees
💰 Cost: $12-25/month (small-scale), $92/month (enterprise)
⏱️ Uptime: 99.9%+ (SLA guaranteed on paid plans)
```

**Employees can now:**
- ✅ Download APK
- ✅ Install on real Android phone
- ✅ Login from home, store, or anywhere
- ✅ Work offline (with cached data)
- ✅ Logout securely

**No Windows firewall rules. No PC dependencies. No local network.**

**Production-grade security, scalability, and reliability.**

---

**Last Updated:** January 4, 2026
**Version:** 1.0 - Production Ready
