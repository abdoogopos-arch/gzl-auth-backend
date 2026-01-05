# ✅ PRODUCTION DEPLOYMENT CHECKLIST
## Complete Verification Before Launch

**Last Updated:** January 4, 2026  
**Status:** Ready for production deployment

---

## 🔍 PRE-DEPLOYMENT VERIFICATION

### Backend Server

#### ✓ Configuration Files
- [ ] `.env` file created with production values
- [ ] `NODE_ENV=production` (no debug mode)
- [ ] `PORT=5000` and `HOST=0.0.0.0`
- [ ] `MONGODB_URI` points to MongoDB Atlas (not local)
- [ ] `JWT_SECRET` is 32+ random characters
- [ ] `JWT_REFRESH_SECRET` is different from JWT_SECRET
- [ ] `CORS_ORIGIN` is exact domain (e.g., `https://api.yourdomain.com`)
- [ ] `.env` file in `.gitignore` (NOT committed to Git)

#### ✓ Code Quality
- [ ] No hardcoded IPs (192.168.*, 10.0.2.2)
- [ ] No localhost references in production code
- [ ] No debug console.log statements
- [ ] All endpoints have JWT middleware
- [ ] Error handling returns safe messages (no stack traces)
- [ ] Request validation on all inputs
- [ ] Password hashing enabled (bcryptjs pre-save hook)

#### ✓ Endpoints Verified
- [ ] `POST /api/auth/login` accepts code + password + service
- [ ] Returns JWT token + refresh token + employee data
- [ ] `POST /api/auth/verify` validates token signature
- [ ] `POST /api/auth/refresh` issues new access token
- [ ] `GET /health` returns `{ "status": "OK" }`
- [ ] All protected routes require `Authorization: Bearer token`

#### ✓ Security
- [ ] CORS only allows production domain
- [ ] Helmet.js security headers enabled
- [ ] Rate limiting on login endpoint (5 attempts / 15 min)
- [ ] Account lockout after 5 failed attempts
- [ ] No sensitive data in API responses
- [ ] HTTPS enforced (reverse proxy or hosting provider)
- [ ] Database connection encrypted (MongoDB Atlas)

#### ✓ Database
- [ ] MongoDB Atlas cluster created
- [ ] Database user created (not default)
- [ ] IP whitelist configured (0.0.0.0/0 or specific IPs)
- [ ] Connection string stored in `.env`
- [ ] Automatic backups enabled
- [ ] Sample employee data seeded (for testing)
- [ ] Indexes created on frequently queried fields

#### ✓ Hosting Platform Selected
- [ ] **Render.com** (recommended - easiest)
  - [ ] Account created
  - [ ] GitHub repository connected
  - [ ] Environment variables added in dashboard
  - [ ] Custom domain configured
  - [ ] SSL certificate provisioned
  
- OR **DigitalOcean Droplet**
  - [ ] Droplet created (Ubuntu 22.04, $4/month)
  - [ ] SSH access verified
  - [ ] Node.js v18+ installed
  - [ ] Nginx reverse proxy configured
  - [ ] Let's Encrypt certificate installed
  - [ ] PM2 process manager running

#### ✓ Deployment Verification
- [ ] Code pushed to GitHub main branch
- [ ] Hosting platform pulls latest code
- [ ] Build completes without errors
- [ ] Backend starts and listens on port 5000
- [ ] Health endpoint accessible: `https://api.yourdomain.com/health`
- [ ] No errors in hosting platform logs

---

### Flutter Application

#### ✓ Configuration
- [ ] `lib/config/api_config.dart`:
  - [ ] `BASE_URL` defaultValue = `https://api.yourdomain.com`
  - [ ] NO hardcoded IPs or localhost
  - [ ] `FLAVOR` defaultValue = `prod`
  - [ ] No emulator detection logic

#### ✓ Dependencies Installed
- [ ] `provider` for state management
- [ ] `dio` for HTTP requests
- [ ] `flutter_secure_storage` for token storage
- [ ] `shared_preferences` for app data
- [ ] All dependencies up-to-date (no security vulnerabilities)

#### ✓ Authentication
- [ ] `StorageService` uses `FlutterSecureStorage` (encrypted tokens)
- [ ] `AuthProvider` manages login/logout state
- [ ] JWT token attached to all API requests
- [ ] Token refresh implemented (on 401)
- [ ] Auto-login restores session from storage
- [ ] Logout clears all tokens and data
- [ ] Token expiry validation (with 60-second buffer)

#### ✓ API Integration
- [ ] `HttpClient` configured with Dio
- [ ] Request interceptor adds `Authorization: Bearer token`
- [ ] Error interceptor handles 401 Unauthorized
- [ ] All network calls have error handling
- [ ] Timeout configured (30 seconds)
- [ ] Retry logic implemented (max 3 retries)

#### ✓ Security
- [ ] No passwords stored (only tokens)
- [ ] No tokens logged to console
- [ ] HTTPS enforced (no HTTP fallback)
- [ ] Error messages safe for users (no internal details)
- [ ] No sensitive data in app logs

#### ✓ Error Handling
- [ ] All network calls wrapped in try-catch
- [ ] User-friendly error messages
- [ ] Connection errors suggest checking internet
- [ ] 401 errors trigger automatic logout
- [ ] 500+ errors show retry button
- [ ] UI updates on error (shows loading, then error)

#### ✓ Release Build
- [ ] `flutter clean` before building
- [ ] `flutter build apk --release` completes successfully
- [ ] APK signed with release keystore
- [ ] APK size < 100MB
- [ ] No debug symbols in release APK
- [ ] Minify/obfuscation enabled
- [ ] ProGuard rules configured

#### ✓ Testing on Real Device
- [ ] Downloaded APK to Android phone
- [ ] Installation succeeds
- [ ] App launches without crashing
- [ ] Login screen displays correctly
- [ ] Can login with valid credentials
- [ ] Invalid credentials show error message
- [ ] Session restored on app restart
- [ ] Logout clears session
- [ ] Tested on different networks:
  - [ ] Home Wi-Fi
  - [ ] Mobile data (4G/5G)
  - [ ] Public Wi-Fi
  - [ ] Airplane mode + Wi-Fi
- [ ] No crashes in app logs

---

## 🚀 DEPLOYMENT DAY CHECKLIST

### 2 Hours Before Launch

- [ ] Final code review (backend + Flutter)
- [ ] Health check on production backend
- [ ] Test login with multiple test employees
- [ ] Clear all debug logs
- [ ] Verify database backups are running
- [ ] Test disaster recovery (restore from backup)
- [ ] Notify team: "Deployment starting"

### Deployment Steps

1. **Backend**
   - [ ] Push final code to GitHub
   - [ ] Hosting platform auto-deploys
   - [ ] Monitor deployment logs
   - [ ] Verify `/health` endpoint returns 200
   - [ ] Test `/api/auth/login` with curl

2. **Frontend (Flutter)**
   - [ ] Final build: `flutter build apk --release --dart-define=...`
   - [ ] Sign APK with release keystore
   - [ ] Upload to distribution channel (Google Drive / Play Store)
   - [ ] Share link with first batch of employees
   - [ ] Monitor error reports

3. **Monitoring**
   - [ ] Set up alerts for backend CPU/memory
   - [ ] Check database connection count
   - [ ] Monitor failed login attempts
   - [ ] Watch for 500 errors in logs

### Post-Deployment (First 24 Hours)

- [ ] Monitor backend logs for errors
- [ ] Track employee login success rate
- [ ] Respond to employee issues quickly
- [ ] Check database performance
- [ ] Review security logs
- [ ] Prepare rollback plan (if needed)

---

## 📊 PRODUCTION METRICS TO MONITOR

### Backend Health

```bash
# Command to check health every minute
watch -n 60 'curl -s https://api.yourdomain.com/health | jq'
```

**Monitor:**
- [ ] Response time < 500ms
- [ ] No 5xx errors
- [ ] Database connections < 100
- [ ] CPU usage < 80%
- [ ] Memory usage < 80%
- [ ] Disk space > 10% free

### Authentication Metrics

Track in your monitoring dashboard:
- [ ] Successful logins per hour
- [ ] Failed login attempts per hour
- [ ] Average login time
- [ ] Token refresh rate
- [ ] Logout success rate
- [ ] Account lockout incidents

### API Performance

- [ ] `/api/auth/login` response time < 500ms
- [ ] `/api/auth/verify` response time < 200ms
- [ ] Error rate < 1%
- [ ] Uptime > 99.9%

---

## 🚨 INCIDENT RESPONSE PLAN

### Scenario: Backend Down

1. **Immediate (First 5 minutes)**
   - [ ] Check hosting platform status
   - [ ] Review recent deployments
   - [ ] Check database status
   - [ ] Notify team

2. **Short-term (5-30 minutes)**
   - [ ] Review error logs
   - [ ] Check resource usage (CPU/memory)
   - [ ] Attempt server restart
   - [ ] Check for recent code changes

3. **Fallback (If not resolved)**
   - [ ] Rollback to previous version
   - [ ] Restore database from backup
   - [ ] Scale up resources (CPU/memory)
   - [ ] Contact hosting provider support

### Scenario: High Login Failures

1. **Check**
   - [ ] Database connection status
   - [ ] MongoDB Atlas uptime
   - [ ] JWT secret consistency
   - [ ] Network connectivity

2. **Action**
   - [ ] Check employee data exists in database
   - [ ] Verify JWT_SECRET hasn't changed
   - [ ] Check rate limiting isn't blocking users
   - [ ] Review error messages in logs

### Scenario: Security Incident

1. **Immediate**
   - [ ] Revoke all active sessions (clear tokens)
   - [ ] Force password reset for all employees
   - [ ] Review access logs
   - [ ] Notify security team

2. **Investigation**
   - [ ] Check for unauthorized API calls
   - [ ] Review database access logs
   - [ ] Check for code injection attempts
   - [ ] Generate security report

---

## 🔐 SECURITY VERIFICATION

### HTTPS/TLS
- [ ] Certificate issued for correct domain
- [ ] Certificate not self-signed
- [ ] Certificate expires > 30 days from now
- [ ] TLS version >= 1.2
- [ ] Strong cipher suites enabled
- [ ] Certificate auto-renewal configured

```bash
# Verify certificate
openssl s_client -connect api.yourdomain.com:443 < /dev/null | openssl x509 -text
```

### JWT Tokens
- [ ] Tokens expire (8 hours for access token)
- [ ] Refresh tokens tracked (not reused)
- [ ] No sensitive data in token payload
- [ ] Token signature validates on every request
- [ ] Invalid tokens rejected immediately

### Database
- [ ] No plaintext passwords stored
- [ ] Passwords hashed with bcryptjs (10+ salt rounds)
- [ ] Database requires authentication
- [ ] Connections encrypted
- [ ] Backups encrypted
- [ ] No SQL injection vulnerabilities

### Network
- [ ] Only ports 443 (HTTPS), 80 (redirect), 22 (SSH) open
- [ ] API doesn't expose sensitive data in error messages
- [ ] CORS restricted to production domain
- [ ] No access to internal server information
- [ ] Rate limiting prevents brute force attacks

---

## 📈 SCALING READINESS

### Current Capacity (1-100 Employees)
- [ ] Server CPU: < 20% during peak hours
- [ ] Database connections: < 10
- [ ] Response times: < 500ms
- [ ] Uptime: > 99.9%

### Ready to Scale (100+ Employees)
- [ ] Monitor CPU/memory trends
- [ ] Set alerts at 70% threshold
- [ ] Document upgrade procedure
- [ ] Test load scaling
- [ ] Plan horizontal scaling strategy

### Load Testing (Before Peak Usage)
```bash
# Example: Test with 100 concurrent users
ab -n 1000 -c 100 https://api.yourdomain.com/health
```

- [ ] Server handles peak load
- [ ] Database doesn't bottleneck
- [ ] Response times acceptable
- [ ] No memory leaks
- [ ] No connection pool exhaustion

---

## 👥 TEAM RESPONSIBILITIES

| Role | Responsibility | Contact |
|------|-----------------|---------|
| **Backend Lead** | Code reviews, deployments, database | backend@example.com |
| **Frontend Lead** | APK builds, Flutter testing | frontend@example.com |
| **DevOps** | Hosting, monitoring, backups | ops@example.com |
| **Security** | Penetration testing, audit logs | security@example.com |
| **Support** | Employee issues, troubleshooting | support@example.com |

---

## 📞 ESCALATION CONTACTS

| Issue | Contact | Response Time |
|-------|---------|---|
| Backend down | DevOps lead | 5 min |
| Security breach | Security team | Immediate |
| Database issue | DB admin | 10 min |
| Employee login failing | Support + Backend | 15 min |
| APK distribution | Frontend lead | 30 min |

---

## 📋 DOCUMENTATION

Create and maintain:
- [ ] API documentation (endpoints, examples, errors)
- [ ] Deployment runbook (step-by-step procedures)
- [ ] Troubleshooting guide (common issues)
- [ ] Employee training guide (how to use app)
- [ ] Incident response procedures
- [ ] Disaster recovery plan
- [ ] Security policies
- [ ] Change log (track all deployments)

---

## ✅ SIGN-OFF

### Pre-Deployment Review

- [ ] Backend Engineer: `_____________` Date: `_____`
- [ ] Frontend Engineer: `_____________` Date: `_____`
- [ ] DevOps/Infrastructure: `_____________` Date: `_____`
- [ ] QA/Testing: `_____________` Date: `_____`
- [ ] Security: `_____________` Date: `_____`
- [ ] Project Manager: `_____________` Date: `_____`

### Production Readiness

All checklist items verified: **YES / NO**

If NO, document blockers:
```
Blocker #1: ___________________________________
Resolution: ___________________________________

Blocker #2: ___________________________________
Resolution: ___________________________________
```

### Approval to Deploy

**Authorized by:** `_________________________`

**Title:** `_________________________`

**Date:** `_________________________`

**Time:** `_________________________`

---

## 🎉 POST-LAUNCH MONITORING (7 Days)

### Daily Checks
- [ ] Backend health check (response time, uptime)
- [ ] Error logs reviewed (no unexpected errors)
- [ ] Employee feedback collected
- [ ] Database backup verified
- [ ] Security logs reviewed

### Weekly Summary
- [ ] Total logins: ___________
- [ ] Unique users: ___________
- [ ] Failed login rate: ___________
- [ ] Average response time: ___________
- [ ] Error incidents: ___________
- [ ] User satisfaction: ___________

### 30-Day Review
- [ ] System stability assessment
- [ ] Performance optimization opportunities
- [ ] Security audit results
- [ ] Capacity planning for next quarter
- [ ] User feedback analysis
- [ ] Plan for Phase 2 (100+ users)

---

## 🚀 LAUNCH SUCCESS CRITERIA

✅ **System is production-ready when:**

1. All items in this checklist are marked complete
2. No critical blockers remain
3. Team has signed off
4. Backend health check passes
5. Flutter app builds successfully without warnings
6. Test login works on real devices
7. Disaster recovery tested (restore from backup)
8. Monitoring and alerting configured
9. Incident response team briefed
10. Employee training documentation complete

---

## 📞 SUPPORT CONTACTS

**On-Call Engineer:** `_________________________`

**Backup Engineer:** `_________________________`

**Escalation (Manager):** `_________________________`

**Executive Sponsor:** `_________________________`

---

**Production System Status:** 🟢 READY TO LAUNCH

**Deployment Date:** `_______________________`

**Launch Time:** `_______________________`

**Deployed By:** `_______________________`

---

**Version:** 1.0  
**Last Updated:** January 4, 2026  
**Next Review:** 30 days post-launch
