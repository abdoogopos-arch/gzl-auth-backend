# Architecture: Multi-Employee Real Phone Access

## System Overview

```
                    ┌─────────────────────────────────────────┐
                    │       Employee Devices (Real Phones)    │
                    │                                          │
    ┌───────────────┼──────────┬──────────┬──────────────────┤
    │ Employee 1    │ Employee 2│ Employee 3│    Employee N   │
    │ Phone 1       │ Phone 2   │ Phone 3   │    Phone N      │
    │ (Android)     │ (Android) │ (Android) │    (Android)    │
    │               │           │           │                 │
    │ App: GZL.POS  │ App: GZL… │ App: GZL… │ App: GZL.POS   │
    │ Creds: E1     │ Creds: E2 │ Creds: E3 │ Creds: EN      │
    └───────────────┼──────────┼──────────┼──────────────────┘
                    │                                          │
              HTTPS (Encrypted)                                │
                    │                                          │
    ┌───────────────▼──────────────────────────────────────────┐
    │         API Gateway (HTTPS)                             │
    │    Domain: api.yourdomain.com                          │
    │    Port: 443 (HTTPS)                                   │
    │    Firewall: Open port 443 (worldwide)                 │
    └───────────────┬──────────────────────────────────────────┘
                    │
              HTTP (Internal)
                    │
    ┌───────────────▼──────────────────────────────────────────┐
    │    Node.js/Express Backend (Private Network)            │
    │    Port: 5000 (internal only)                          │
    │    Routes: /api/auth/*, /api/employees/*              │
    │    Features:                                            │
    │    • JWT authentication                                │
    │    • Role-based access control                         │
    │    • Rate limiting on login                            │
    │    • Input validation & sanitization                   │
    │    • Error handling & logging                          │
    └───────────────┬──────────────────────────────────────────┘
                    │
              Connection Pool
                    │
    ┌───────────────▼──────────────────────────────────────────┐
    │    MongoDB Atlas (Cloud Database)                        │
    │    Collections:                                          │
    │    • employees (employee credentials & roles)           │
    │    • sessions (active JWT tokens)                       │
    │    • audit_logs (security & compliance)                │
    │    Features:                                            │
    │    • Daily automated backups                            │
    │    • SSL encryption in transit                          │
    │    • IP whitelisting                                    │
    │    • User authentication                                │
    └────────────────────────────────────────────────────────────┘
```

---

## Security Layers

### Layer 1: Network Security
- **HTTPS/TLS** - All traffic encrypted in transit
- **Firewall** - Only port 443 (API) and 5000 (internal) open
- **IP Whitelist** - MongoDB accepts only from backend server
- **VPC/Subnets** - Private network for backend-database communication

### Layer 2: Authentication
- **JWT Tokens** - Signed with secret, 8-hour expiry
- **Password Hashing** - bcryptjs with 10 salt rounds
- **Login Rate Limiting** - 5 attempts per 15 minutes
- **Account Lockout** - 15-minute lockout after 5 failed attempts

### Layer 3: Authorization
- **Role-Based Access Control** - Employees only see their own data
- **Service Isolation** - SUPERMARCHE/RECEPTION/ACHAT
- **Admin Endpoints** - Protected, ERP-only access
- **Token Validation** - Every API request requires valid JWT

### Layer 4: Data Security
- **Encryption at Rest** - MongoDB encryption enabled
- **Encryption in Transit** - TLS 1.2+
- **Audit Logging** - All sensitive operations logged
- **Backup Encryption** - Backups encrypted at rest

---

## Scalability Architecture

### Current (Phase 1-2): Single Backend Server

```
Multiple Phones → HTTPS → Single Backend Server → MongoDB
(All concurrent requests)      (handles 100+ RPS)    (1 connection)
```

**Capacity:**
- 20-50 concurrent users
- 500-1000 requests/minute
- Response time: < 200ms

**Limitation:** Single point of failure

### Scaling (Phase 3-4): Load Balanced

```
Multiple Phones → Load Balancer (Nginx/HAProxy)
                       │
           ┌───────────┼───────────┐
           ▼           ▼           ▼
        Backend 1   Backend 2   Backend 3
           │           │           │
           └───────────┼───────────┘
                   ▼
            MongoDB Cluster
```

**Capacity:**
- 100+ concurrent users
- 5000+ requests/minute
- Response time: < 100ms
- Automatic failover

### Enterprise (Phase 4+): Distributed

```
Multiple Geographic Locations
    │
    ├─ North Region Phones → Regional API Gateway → Regional Backend
    ├─ Central Region Phones → Regional API Gateway → Regional Backend
    └─ South Region Phones → Regional API Gateway → Regional Backend
        │                            │                  │
        └────────────────────────────┼──────────────────┘
                                    ▼
                          Geo-Replicated MongoDB
```

**Capacity:**
- 1000+ concurrent users
- 50,000+ requests/minute
- Sub-100ms response time globally

---

## Employee Authentication Flow

```
┌─────────────────────────────────────────────────────────────┐
│ EMPLOYEE LOGIN FLOW                                         │
└─────────────────────────────────────────────────────────────┘

1. PHONE: User opens app → Login screen
   (App checks: Is there a valid JWT in SecureStorage?)
   (If yes → Skip to 5; If no → Continue to 2)

2. PHONE: User enters credentials
   • Code: EMP-001
   • Password: SecurePass123
   • Service: SUPERMARCHE

3. PHONE: Sends HTTPS POST request
   POST https://api.yourdomain.com/api/auth/login
   Body: {code, password, service}

4. BACKEND: Validates request
   ✅ Input validation (sanitize, length check)
   ✅ Rate limiting check (5 attempts/15 min)
   ✅ Find employee by code in MongoDB
   ✅ Compare password with hash (bcryptjs)
   ✅ Verify service matches employee's service
   ✅ Check employee status = ACTIVE
   ✅ Reset failed login attempts counter
   ✅ Update last_login_at timestamp

5. BACKEND: Generate tokens
   • Access Token: 8-hour expiry (short-lived)
   • Refresh Token: 30-day expiry (long-lived)
   • Both JWT signed with SECRET

6. BACKEND: Return to phone
   Response: {success: true, token: JWT, employee: {...}}

7. PHONE: Store tokens securely
   • Access token → FlutterSecureStorage (encrypted)
   • Employee data → SharedPreferences (phone's profile)

8. PHONE: Attach token to all API requests
   HTTP Header: Authorization: Bearer {access_token}

9. BACKEND: Validate JWT on each request
   • Check signature
   • Check expiration
   • Check user still ACTIVE
   • Proceed only if valid

10. PHONE: Auto-refresh if token expires
    (If API returns 401 → Request new token using refresh_token)

11. PHONE: Logout
    • Clear JWT from SecureStorage
    • Clear employee data
    • Revoke refresh token on backend
    → Login screen again
```

---

## Data Isolation (Multi-Employee Security)

### Example: Employee 1 vs Employee 2

```
Employee 1 (EMP-001)
├─ JWT token contains: {employee_id: "E1", code: "EMP-001", service: "SUPERMARCHE"}
├─ Backend validates: employee_id = "E1"
├─ API /api/auth/verify returns: ONLY E1's data
└─ Cannot access: E2's data, other services, admin functions

Employee 2 (EMP-002)
├─ JWT token contains: {employee_id: "E2", code: "EMP-002", service: "RECEPTION"}
├─ Backend validates: employee_id = "E2"
├─ API /api/auth/verify returns: ONLY E2's data
└─ Cannot access: E1's data, other services, SUPERMARCHE endpoints
```

**Backend Protection:**

```javascript
// Every protected route checks JWT employee_id
app.get('/api/auth/verify', authMiddleware, (req, res) => {
  // req.user.employee_id is from JWT
  const employee = await Employee.findById(req.user.employee_id);
  // Return only this employee's data
  res.json({employee: employee.toAuthResponse()});
});

// Cannot access other employees' data
// If someone tampers with JWT → signature validation fails → 401
```

---

## Token Lifecycle

```
┌─────────────────────────────────────────────────────────────┐
│ TOKEN LIFECYCLE                                             │
└─────────────────────────────────────────────────────────────┘

LOGIN (Time: 08:00)
└─ Access Token issued: expires 16:00 (8 hours)
└─ Refresh Token issued: expires in 30 days

ACTIVE SESSION (08:00 - 16:00)
└─ Each API call includes valid Access Token
└─ Backend validates JWT signature
└─ Request succeeds

TOKEN NEARING EXPIRY (15:50, 10 min before expiry)
└─ App detects expiration coming
└─ Proactively refreshes: POST /api/auth/refresh
└─ Gets new Access Token: expires tomorrow 16:00
└─ User doesn't notice interruption

TOKEN EXPIRED (16:00+)
└─ API request fails: 401 Unauthorized
└─ App detects: JWT expired
└─ Uses Refresh Token to get new Access Token
└─ Retries original request (transparent to user)

LOGOUT (16:30)
└─ App sends: POST /api/auth/logout
└─ Backend invalidates both tokens
└─ Next request without valid token → 401 → Login screen

AFTER 30 DAYS (No activity)
└─ Refresh Token expires
└─ User must login again with credentials
```

---

## Concurrent User Example

### Scenario: 3 Employees Working Simultaneously

```
08:00 - Employee 1 logs in on Phone 1
        └─ Gets JWT: exp=16:00, empID=E1

08:15 - Employee 2 logs in on Phone 2
        └─ Gets JWT: exp=16:15, empID=E2

08:30 - Employee 3 logs in on Phone 3
        └─ Gets JWT: exp=16:30, empID=E3

        All 3 making requests simultaneously
        ├─ E1 Phone: GET /api/dashboard → JWT(E1) → Returns E1's data
        ├─ E2 Phone: GET /api/dashboard → JWT(E2) → Returns E2's data
        └─ E3 Phone: GET /api/dashboard → JWT(E3) → Returns E3's data

13:00 - Employee 1 logs out
        └─ Invalidates JWT(E1)
        └─ E1 Phone: Next request → 401 → Login screen

13:05 - Employee 2 token auto-refreshes
        └─ Detected: 3h 10m until expiry
        └─ Gets new JWT: exp=16:15 (refreshed)
        └─ Continues working

16:30 - Employee 3 logs out
        └─ Invalidates JWT(E3)
        └─ E3 Phone: Next request → 401 → Login screen
```

**Key Points:**
- Each JWT is independent
- No token collision or sharing
- Logging out doesn't affect others
- Token refresh is automatic

---

## Monitoring & Observability

### Metrics to Track

```
Real-Time Dashboard:
├─ Active Users: X employees logged in
├─ Request Rate: X requests/minute
├─ Avg Response Time: X ms
├─ Error Rate: X % (should be < 1%)
├─ Database Connections: X/100
└─ Server Health: CPU %, RAM %, Disk %

Daily Reports:
├─ Login Failures: X (track locked accounts)
├─ API Errors: X (500, 400, 401, etc.)
├─ Slowest Endpoints: [...] (need optimization?)
├─ Database Usage: X GB/month
└─ Backup Status: Success/Failure
```

### Alerts (Automated)

```
CRITICAL:
├─ Backend down (no heartbeat)
├─ Database connection failed
├─ Disk space < 10%
└─ Error rate > 5%

WARNING:
├─ Response time > 1 second
├─ CPU > 80%
├─ Memory > 85%
└─ Database query > 5 seconds
```

---

## Disaster Recovery

### Backup Strategy

```
Automatic Backups:
├─ Every 6 hours: Incremental backup
├─ Every day: Full snapshot
├─ Retention: 30 days rolling window
└─ Location: Geo-redundant cloud storage
```

### Recovery Scenarios

**Scenario 1: App Server Crashes**
- Time to Recovery: 5-10 minutes
- Impact: Brief downtime during restart
- Mitigation: Load balancer auto-redirects to backup

**Scenario 2: Database Corruption**
- Time to Recovery: 30-60 minutes
- Impact: Data loss since last backup (max 6 hours)
- Mitigation: Restore from backup, audit logs help identify issues

**Scenario 3: Ransomware/Data Loss**
- Time to Recovery: 1-2 hours
- Impact: Restore from 7-day-old backup
- Mitigation: Immutable backups, offline storage

**Scenario 4: Complete Failure**
- Time to Recovery: 1-2 hours
- Impact: Switch to backup data center
- Mitigation: Geo-replicated setup

---

## Cost Breakdown

### Phase 2-3 (Recommended for Most Businesses)

```
Monthly Costs:
├─ Hosting (DigitalOcean): $12/month
├─ Database (MongoDB Atlas): $57/month
├─ Domain: $1/month
├─ Monitoring/Logging: $0-20/month
└─ Backup/Storage: $5/month
   ─────────────────────────
   TOTAL: $75/month (~$900/year)
```

### At Scale (Phase 4)

```
Monthly Costs:
├─ Load Balancer: $30/month
├─ Multiple Servers: $100/month
├─ Database (Dedicated): $200/month
├─ CDN: $20/month
├─ Monitoring: $50/month
├─ Backup/Disaster Recovery: $50/month
└─ Support/Maintenance: $100/month
   ─────────────────────────
   TOTAL: $550/month (~$6,600/year)
```

---

## Compliance & Security Standards

### Implemented
- ✅ HTTPS/TLS encryption in transit
- ✅ Password hashing (bcryptjs)
- ✅ JWT authentication
- ✅ Rate limiting
- ✅ Input validation
- ✅ Audit logging
- ✅ Role-based access control

### Recommended
- 📋 Regular security audits
- 📋 Penetration testing (annually)
- 📋 Certificate pinning in Flutter app
- 📋 Two-factor authentication (for managers)
- 📋 Regular backup testing
- 📋 Incident response plan

### Compliance Frameworks
- ✅ OWASP Top 10 practices
- ✅ GDPR-ready (data privacy)
- ✅ SOC 2 compatible
- 📋 PCI DSS (if payment processing)

---

## Summary

| Aspect | Current (Local) | Production (Online) |
|--------|-----------------|-------------------|
| **Employees** | Unlimited (same Wi-Fi) | Unlimited (anywhere) |
| **Network** | LAN only | Internet (worldwide) |
| **Encryption** | HTTP | HTTPS/TLS |
| **Database** | Local MongoDB | MongoDB Atlas (cloud) |
| **Uptime** | PC dependent | 99.9% SLA |
| **Backups** | Manual | Automatic daily |
| **Cost** | $0 | ~$75/month |
| **Scalability** | Up to 50 users | 1000+ users |
| **Maintenance** | Full manual | Mostly automated |

**Ready for production. Scale with confidence.**
