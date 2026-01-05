# Production Migration Checklist: Local → Online

## Timeline & Phases

```
Phase 1: Local Testing         | Week 1  | 2-3 hours
Phase 2: Production Setup      | Week 2  | 4-6 hours
Phase 3: Employee Deployment   | Week 3+ | Ongoing
```

---

## PHASE 1: LOCAL TESTING (Current)

### Prerequisites
- [ ] Node.js installed
- [ ] MongoDB running locally
- [ ] Flutter SDK installed
- [ ] Android Studio or Flutter CLI setup

### Windows Firewall (Execute NOW)

```powershell
# Open PowerShell as Administrator
New-NetFirewallRule -DisplayName "GZL Auth Backend - Port 5000" `
  -Direction Inbound `
  -Protocol TCP `
  -LocalPort 5000 `
  -Action Allow `
  -Enabled True `
  -Profile Private
```

Verify:
```powershell
Get-NetFirewallRule -DisplayName "GZL Auth Backend - Port 5000"
# Expected: Enabled=True, Action=Allow
```

### Backend Setup

```bash
cd c:\Users\PC\Desktop\ssm\gzl_auth_backend
npm install
npm run dev
```

Expected output:
```
✅ Server ready to handle authentication requests
```

### Flutter Configuration (LOCAL)

```bash
# For local testing on real phones
flutter run --dart-define=FLAVOR=dev \
  --dart-define=API_BASE_URL=https://api.yourdomain.com
```

### Validation Checklist

- [ ] Phone browser: `https://api.yourdomain.com/health` → JSON response
- [ ] Postman: `POST /api/auth/login` → JWT token returned
- [ ] Flutter app: Login succeeds, home screen shows
- [ ] Multiple phones: Each employee logs in independently
- [ ] No "No route to host" errors

---

## PHASE 2: PRODUCTION SETUP

### Step 1: Choose Hosting

#### OPTION A: Heroku (Easiest, Free Tier Deprecated)

**Cost:** $7-50/month
**Time:** 15-20 minutes
**Best for:** Quick POC, small teams

```bash
# Install Heroku CLI
heroku login
cd c:\Users\PC\Desktop\ssm\gzl_auth_backend
heroku create gzl-auth-backend
git push heroku main
# Result: https://gzl-auth-backend.herokuapp.com
```

#### OPTION B: DigitalOcean (Recommended)

**Cost:** $4-12/month
**Time:** 30-45 minutes
**Best for:** Production, scalable, reliable

1. Sign up: digitalocean.com
2. Create Droplet (Ubuntu 22.04, $4/month)
3. SSH in and run:

```bash
# On DigitalOcean server
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs mongodb
cd /var/www
git clone https://github.com/yourusername/gzl_auth_backend.git
cd gzl_auth_backend
npm install
npm run dev
```

#### OPTION C: AWS EC2 (For Scale)

**Cost:** $3-30/month
**Time:** 1-2 hours
**Best for:** Large deployments, auto-scaling needed

Use AWS Console → Launch Instance → Ubuntu 22.04 (t2.micro free tier eligible)

### Step 2: Database Migration

Current: MongoDB local on PC
Target: MongoDB Cloud (Atlas) - FREE TIER

```bash
# Go to: https://www.mongodb.com/cloud/atlas
# 1. Create account (free)
# 2. Create cluster (M0 free)
# 3. Get connection string:
#    mongodb+srv://username:password@cluster.mongodb.net/gzl_auth
# 4. Copy test data from local:
#    mongodump --db gzl_auth --out ./backup
#    mongorestore --uri="mongodb+srv://..." ./backup
```

### Step 3: Configure Environment Variables

Create `.env` on production server:

```env
NODE_ENV=production
PORT=5000
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/gzl_auth
JWT_SECRET=your-super-secret-key-minimum-32-characters-long
JWT_REFRESH_SECRET=your-super-secret-refresh-key-32-characters
CORS_ORIGIN=https://yourdomain.com
LOG_LEVEL=info
```

### Step 4: Set Up HTTPS/Domain

Option 1: Domain + Let's Encrypt (Free SSL)

```bash
# On your server
sudo apt-get install certbot
sudo certbot certonly --standalone -d yourdomain.com
# Certificates: /etc/letsencrypt/live/yourdomain.com/
```

Option 2: Nginx Reverse Proxy + Certbot

```bash
sudo apt-get install nginx
# Edit /etc/nginx/sites-available/default
# Proxy to localhost:5000 (Node.js process)
# Use certbot for SSL
```

### Step 5: Keep Backend Running (PM2)

```bash
sudo npm install -g pm2
pm2 start server.js --name "gzl-backend"
pm2 startup
pm2 save
```

### Step 6: Test Production Endpoint

```bash
# From your PC
curl https://yourdomain.com/health

# Expected: {"status":"OK","timestamp":"..."}
```

### Step 7: Update Flutter Config

Production build:

```bash
flutter build apk --release \
  --dart-define=FLAVOR=prod \
  --dart-define=API_BASE_URL=https://yourdomain.com
```

### Production Setup Checklist

- [ ] Host account created (Heroku/DO/AWS)
- [ ] Server provisioned and running
- [ ] Node.js installed on server
- [ ] MongoDB Atlas cluster created (free tier)
- [ ] Environment variables configured
- [ ] HTTPS certificate installed
- [ ] Backend deployed and running
- [ ] Test endpoint responding: `curl https://yourdomain.com/health`
- [ ] Postman test successful: `POST https://yourdomain.com/api/auth/login`
- [ ] PM2/systemd keeping process alive
- [ ] Daily backups configured

---

## PHASE 3: EMPLOYEE DEPLOYMENT

### Build Production APK

```bash
cd path/to/flutter_app

# Build APK for distribution
flutter build apk --release \
  --dart-define=FLAVOR=prod \
  --dart-define=API_BASE_URL=https://yourdomain.com

# Output: build/app/outputs/flutter-apk/app-release.apk
# Size: ~50-100 MB
```

### Distribution Options

#### Option A: Manual Distribution
- Share APK via email or cloud storage
- Employees sideload or use `adb install`

#### Option B: Google Play Store
- Register Google Play Developer account ($25 one-time)
- Build app bundle:

```bash
flutter build appbundle --release \
  --dart-define=FLAVOR=prod \
  --dart-define=API_BASE_URL=https://yourdomain.com
```

- Upload to Google Play Console
- Employees download from Play Store

#### Option C: Internal MDM (Enterprise)
- If company has MDM (Mobile Device Management)
- Deploy through MDM portal
- Automatic installation and updates

### Employee Setup (First Time)

Each employee:
1. Installs app (download link or Play Store)
2. Opens app → Login screen
3. Enters credentials: code + password + service
4. Taps Login
5. Gets JWT token (valid 8 hours)
6. Navigates to dashboard based on service
7. Logout clears session

### Employee Experience (Daily)

```
Phone on Wi-Fi/Mobile Data
       ↓
Opens GZL POS App
       ↓
Login screen (auto-shows if no valid token)
       ↓
Enters code + password + service
       ↓
Server validates (MongoDB employee check)
       ↓
Returns JWT + employee data
       ↓
Phone stores JWT securely (EncryptedSharedPreferences)
       ↓
Access app features
       ↓
Auto-refresh JWT if token expires (24 hours)
       ↓
Logout clears JWT
```

### Deployment Checklist

- [ ] APK built and tested on 2+ devices
- [ ] All employees have app installed
- [ ] Test credentials working
- [ ] Employees can login from their locations
- [ ] Token refresh working (wait 8 hours)
- [ ] Logout clears data correctly
- [ ] Multiple concurrent users supported
- [ ] Offline mode handled gracefully
- [ ] Error messages user-friendly
- [ ] Support contact info in app

---

## ONGOING MAINTENANCE

### Daily Checks

```bash
# SSH to server
# Check backend running
pm2 status

# Check recent logs
pm2 logs gzl-backend --lines 50

# Check MongoDB
mongo --eval "db.employees.count()"

# Check disk space
df -h

# Check memory
free -h
```

### Weekly Tasks

- [ ] Review error logs (backend)
- [ ] Check MongoDB backup ran successfully
- [ ] Monitor server resources (CPU, RAM, disk)
- [ ] Test login from different locations
- [ ] Review user feedback

### Monthly Tasks

- [ ] Rotate JWT_SECRET (update .env, restart app)
- [ ] Review security logs
- [ ] Update dependencies: `npm update`
- [ ] Test disaster recovery (restore from backup)
- [ ] Performance review and optimization

### Quarterly Tasks

- [ ] Security audit
- [ ] Update Node.js and OS patches
- [ ] Capacity planning (growing user base?)
- [ ] User feedback and feature requests

---

## Scaling as You Grow

### Phase 1: Local (0-5 employees)
- Single PC backend + local MongoDB
- Cost: $0
- Limitation: PC must always be on

### Phase 2: Cloud Basic (5-20 employees)
- Heroku or DigitalOcean $5-10/month
- MongoDB Atlas free tier
- Cost: $5-10/month
- Handles: 100s of requests/day

### Phase 3: Cloud Scaling (20+ employees)
- DigitalOcean: $12-20/month (more RAM/CPU)
- MongoDB Atlas: $50-100/month (dedicated)
- Load balancer: Nginx/HAProxy
- Cost: $70-150/month
- Handles: 1000s of requests/day

### Phase 4: Enterprise (100+ employees)
- Multiple app servers behind load balancer
- Managed database (AWS RDS/MongoDB Atlas Enterprise)
- CDN for static assets
- Cost: $500-2000/month
- Handles: 10,000+ requests/day with redundancy

---

## Cost Summary

| Phase | Backend | Database | Domain | SSL | Total/Month |
|-------|---------|----------|--------|-----|-------------|
| Local | $0 | $0 | - | - | $0 |
| Phase 2 | $5-10 | Free | $1 | Free | $6-11 |
| Phase 3 | $12-20 | $50-100 | $1 | Free | $63-121 |
| Phase 4 | $100-500 | $200-500 | $1 | Free | $301-1001 |

---

## Deployment Checklist (Final)

- [ ] Phase 1 local testing complete
- [ ] All employees can login locally
- [ ] Production server deployed
- [ ] HTTPS working
- [ ] Database migrated
- [ ] Backups configured
- [ ] Monitoring set up
- [ ] APK built and tested
- [ ] Employees trained
- [ ] Support process documented
- [ ] Emergency contact list ready

---

## Support & Rollback

### If Issues Occur

1. Check server status: `pm2 status`
2. Check logs: `pm2 logs`
3. Restart if needed: `pm2 restart all`
4. If database issue, restore from backup
5. If code issue, rollback: `git revert HEAD`

### Quick Rollback

```bash
# If recent deploy broke something
git log --oneline  # Find last good commit
git revert {bad-commit}
npm run dev
```

### If App Won't Connect

1. Check backend status: `curl https://yourdomain.com/health`
2. Check server logs: `pm2 logs`
3. Check MongoDB connection: `mongosh`
4. Restart backend: `pm2 restart gzl-backend`

---

**You're ready. Start Phase 1 local testing now, then progress to Phase 2 when employees are ready for online access.**
