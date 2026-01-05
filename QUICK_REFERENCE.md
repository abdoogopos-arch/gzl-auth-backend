# 📋 PRODUCTION DEPLOYMENT QUICK REFERENCE
## Printable Checklist & Copy-Paste Commands

---

## 🎯 30-MINUTE DEPLOYMENT PATH

### ✅ STEP 1: CREATE ACCOUNTS (5 minutes)
```bash
# Create these accounts (links below):
# [ ] Render.com              https://render.com
# [ ] MongoDB Atlas           https://mongodb.com/cloud/atlas  
# [ ] GitHub (push code)      https://github.com
```

### ✅ STEP 2: DEPLOY BACKEND TO RENDER (10 minutes)
│   └── seedDatabase.js          # Test data seeding
├── server.js                    # Express app setup
├── package.json                 # Dependencies
├── .env.example                 # Environment template
├── README.md                    # Full documentation
├── DEPLOYMENT_GUIDE.md          # Integration & deployment
└── QUICK_REFERENCE.md           # This file
```

## Quick Setup

```bash
# 1. Install
cd gzl_auth_backend
npm install

# 2. Configure
cp .env.example .env
# Edit .env: change JWT_SECRET, set MONGODB_URI

# 3. Run
npm run dev

# 4. Test
curl https://api.yourdomain.com/health
```

## Database Schema

### Employee Collection
```javascript
{
  id: UUID,
  code_employe: String (unique),
  nom: String,
  prenom: String,
  email: String,
  phone: String,
  service: 'SUPERMARCHE' | 'SERVICE_ACHAT' | 'SERVICE_RECEPTION',
  password_hash: String (bcrypt),
  status: 'ACTIVE' | 'INACTIVE' | 'LOCKED',
  failed_login_attempts: Number,
  locked_until: DateTime,
  last_login_at: DateTime,
  created_at: DateTime,
  updated_at: DateTime
}
```

## API Endpoints Summary

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/login` | ❌ | Login with code + password + service |
| POST | `/api/auth/verify` | ✅ | Verify token validity |
| GET | `/api/auth/admin/employees` | ✅ ERP | Get all employees |
| GET | `/api/auth/admin/employees/service/:service` | ✅ ERP | Get by service |
| GET | `/api/auth/admin/employees/:id` | ✅ ERP | Get employee details |
| POST | `/api/auth/admin/employees` | ✅ ERP | Create employee |
| PUT | `/api/auth/admin/employees/:id` | ✅ ERP | Update employee |
| PUT | `/api/auth/admin/employees/:id/password` | ✅ ERP | Change password |
| PUT | `/api/auth/admin/employees/:id/deactivate` | ✅ ERP | Deactivate employee |
| PUT | `/api/auth/admin/employees/:id/activate` | ✅ ERP | Activate employee |
| DELETE | `/api/auth/admin/employees/:id` | ✅ ERP | Delete employee |

## Login Response

```json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "employee": {
    "id": "uuid",
    "code": "EMP-001",
    "nom": "Ahmed",
    "prenom": "Hassan",
    "email": "ahmed@gzl.com",
    "phone": "+213...",
    "service": "SUPERMARCHE",
    "status": "ACTIVE",
    "last_login_at": "2026-01-04T10:30:00Z"
  }
}
```

## Test Login Commands

```bash
# Supermarche
curl -X POST https://api.yourdomain.com/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"code":"EMP-001","password":"SecurePass123","service":"SUPERMARCHE"}'

# Achat
curl -X POST https://api.yourdomain.com/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"code":"EMP-002","password":"SecurePass123","service":"SERVICE_ACHAT"}'

# Reception
curl -X POST https://api.yourdomain.com/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"code":"EMP-003","password":"SecurePass123","service":"SERVICE_RECEPTION"}'
```

## Error Messages

| Scenario | Message | Code |
|----------|---------|------|
| Wrong password | Identifiants invalides | 401 |
| Wrong code | Identifiants invalides | 401 |
| Service mismatch | Accès non autorisé à ce service | 403 |
| Account inactive | Compte désactivé | 403 |
| Account locked | Compte verrouillé. Réessayez dans 15 minutes. | 403 |
| Missing fields | Code, mot de passe et service sont requis | 400 |
| No token | Token manquant | 401 |
| Invalid token | Token invalide | 401 |
| Token expired | Token expiré. Reconnexion requise. | 401 |
| Mobile accessing admin | Accès ERP uniquement... | 403 |
| Not found | Employé non trouvé | 404 |
| Duplicate code | Ce code employé existe déjà | 409 |

## Security Rules

✅ **Enabled**
- Bcrypt password hashing (salt 10)
- Account lockout (5 attempts, 15 min)
- JWT tokens (8h expiry)
- Service access control (1:1 employee-service)
- ERP-only admin operations
- Mobile execution-only
- HTTPS ready
- Helmet security headers
- CORS protection

❌ **Not Allowed**
- Email login
- Mobile admin operations
- Multi-service access per employee
- Password reset from mobile
- Employee creation from mobile
- Cross-service data access

## Middleware Chain

### Login (Public)
```
Request → Parser → CORS → Helmet → Login Handler → Response
```

### Protected (Token Required)
```
Request → Parser → CORS → Helmet → Auth Middleware → Handler → Response
```

### Admin (ERP Only)
```
Request → Parser → CORS → Helmet → Auth → ERP Check → Handler → Response
```

## Environment Config

```env
# Server
NODE_ENV=development              # development|production
PORT=5000                         # Server port
CORS_ORIGIN=*                     # Allowed origins

# Database
MONGODB_URI=mongodb://...         # Local or Atlas connection

# Security
JWT_SECRET=your_secret_here       # Must be strong!
JWT_EXPIRY=8h                     # Token lifetime

# Logging
LOG_LEVEL=debug                   # debug|info|warn|error
```

## Integration Steps (Flutter)

### Desktop (ERP)

1. Add http dependency:
   ```yaml
   dependencies:
     http: ^1.1.0
     flutter_secure_storage: ^8.0.0
   ```

2. Update AuthService:
   ```dart
   final String apiUrl = 'https://api.yourdomain.com/api/auth';
   
   Future<Map> loginToBackend(code, password, service) {
     return http.post(
       Uri.parse('$apiUrl/login'),
       body: jsonEncode({'code': code, 'password': password, 'service': service}),
       headers: {'Content-Type': 'application/json'},
     );
   }
   ```

3. Store token securely:
   ```dart
   import 'package:flutter_secure_storage/flutter_secure_storage.dart';
   final storage = FlutterSecureStorage();
   await storage.write(key: 'token', value: token);
   ```

4. Add token to requests:
   ```dart
   final token = await storage.read(key: 'token');
   headers['Authorization'] = 'Bearer $token';
   ```

### Mobile (POS)

1. Configure API endpoint:
   ```dart
   const String API_URL = 'https://api.yourdomain.com/api/auth';
   ```

2. Login call:
   ```dart
   final response = await http.post(
     Uri.parse('$API_URL/login'),
     body: jsonEncode({'code': code, 'password': password, 'service': service}),
   );
   ```

3. Verify before operations:
   ```dart
   await http.post(
     Uri.parse('$API_URL/verify'),
     headers: {'Authorization': 'Bearer $token'},
   );
   ```

## Test Credentials (Seeded)

```
Code      Name              Service           Password
EMP-001   Ahmed Hassan      SUPERMARCHE       SecurePass123
EMP-002   Fatima Zohra      SERVICE_ACHAT     SecurePass123
EMP-003   Hassan Mohamed    SERVICE_RECEPTION SecurePass123
ADMIN-001 Admin GZL         SUPERMARCHE       AdminPass123
```

## Troubleshooting

### Server won't start
```bash
# Check port 5000 is free
lsof -i :5000  # Mac/Linux
netstat -ano | findstr :5000  # Windows

# Kill process if needed
kill -9 <PID>  # Mac/Linux
taskkill /PID <PID> /F  # Windows
```

### MongoDB connection fails
```bash
# Check MongoDB is running
mongod --version
# Windows: net start MongoDB
# Mac: brew services start mongodb-community
# Linux: sudo systemctl start mongod

# Check connection string
# Production (Atlas): mongodb+srv://<username>:<password>@<cluster>.mongodb.net/gzl_auth
# Atlas: mongodb+srv://user:pass@cluster.mongodb.net/gzl_auth
```

### Login always fails
```bash
# Check .env is loaded
# Verify MONGODB_URI in .env
# Test with correct code & password
# Check account status (ACTIVE)
# Check service matches
```

### Token not working
```bash
# Verify JWT_SECRET is set
# Check token isn't expired
# Verify Bearer prefix in Authorization header
# Check token format: Bearer {token}
```

## Production Checklist

- [ ] npm install (dependencies)
- [ ] .env configured with production values
- [ ] JWT_SECRET changed to strong random value
- [ ] MONGODB_URI points to production DB
- [ ] NODE_ENV=production
- [ ] HTTPS enabled (certificate & key)
- [ ] CORS_ORIGIN restricted to your domains only
- [ ] Database backups configured
- [ ] Monitoring & logging setup
- [ ] Load testing completed
- [ ] Rate limiting configured
- [ ] Error reporting enabled
- [ ] Team trained on admin operations

## Common Operations

### Create Test Employee
```bash
curl -X POST https://api.yourdomain.com/api/auth/admin/employees \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "code": "EMP-005",
    "nom": "Ali",
    "prenom": "Mohamed",
    "email": "ali@gzl.com",
    "service": "SERVICE_ACHAT",
    "password": "NewPass123"
  }'
```

### Get All Employees
```bash
curl -X GET https://api.yourdomain.com/api/auth/admin/employees \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Deactivate Employee
```bash
curl -X PUT https://api.yourdomain.com/api/auth/admin/employees/{id}/deactivate \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Change Password
```bash
curl -X PUT https://api.yourdomain.com/api/auth/admin/employees/{id}/password \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "old_password": "SecurePass123",
    "new_password": "NewSecure456"
  }'
```

## Resources

- JWT debugging: https://jwt.io
- MongoDB docs: https://docs.mongodb.com
- Express docs: https://expressjs.com
- Bcrypt docs: https://www.npmjs.com/package/bcryptjs
- Flutter HTTP: https://pub.dev/packages/http
- Secure Storage: https://pub.dev/packages/flutter_secure_storage
