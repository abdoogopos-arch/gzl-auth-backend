# GZL Authentication Backend

Complete backend authentication system for GZL ERP controlling both Desktop (Flutter) and Mobile (POS) access.

## Quick Start

```bash
# Install dependencies
npm install

# Setup environment
cp .env.example .env

# Start development server
npm run dev

# Production start
npm start
```

## Architecture

```
├── models/              # Database schemas
│   └── Employee.js      # Employee model with password hashing
├── routes/
│   ├── authRoutes.js    # API route definitions
│   └── authController.js # Business logic
├── middleware/
│   └── auth.js          # JWT, service access, error handling
├── utils/
│   └── jwt.js           # Token generation & verification
├── db/
│   └── mongoose.js      # MongoDB connection
├── config/
│   └── index.js         # Environment config
└── server.js            # Express app setup
```

## Database Schema

### Employees Collection

```javascript
{
  id: UUID (primary key),
  code_employe: String (unique, indexed),
  nom: String,
  prenom: String,
  email: String (optional),
  phone: String (optional),
  service: ENUM ['SUPERMARCHE', 'SERVICE_ACHAT', 'SERVICE_RECEPTION'] (indexed),
  password_hash: String (bcrypt hashed),
  status: ENUM ['ACTIVE', 'INACTIVE', 'LOCKED'] (indexed),
  failed_login_attempts: Number (default: 0),
  locked_until: DateTime (null if not locked),
  last_login_at: DateTime,
  created_at: DateTime (immutable),
  updated_at: DateTime
}
```

## API Endpoints

### Authentication (Public)

#### Login
```
POST /api/auth/login

Request:
{
  "code": "EMP-001",
  "password": "password",
  "service": "SUPERMARCHE"
}

Response (Success):
{
  "success": true,
  "token": "eyJhbGci...",
  "employee": {
    "id": "uuid",
    "code": "EMP-001",
    "nom": "Ahmed",
    "prenom": "Hassan",
    "service": "SUPERMARCHE",
    "email": "ahmed@gzl.com",
    "status": "ACTIVE",
    "last_login_at": "2026-01-04T10:30:00Z"
  }
}

Response (Error):
{
  "success": false,
  "error": "Identifiants invalides"
}
```

### Verify Token (Protected)

```
POST /api/auth/verify
Authorization: Bearer {token}

Response:
{
  "success": true,
  "employee": {...}
}
```

### Admin Operations (ERP Only)

#### Get All Employees
```
GET /api/auth/admin/employees
Authorization: Bearer {token}

Response:
{
  "success": true,
  "count": 4,
  "employees": [...]
}
```

#### Get Employees by Service
```
GET /api/auth/admin/employees/service/:service
Authorization: Bearer {token}

Response:
{
  "success": true,
  "service": "SUPERMARCHE",
  "count": 2,
  "employees": [...]
}
```

#### Get Employee by ID
```
GET /api/auth/admin/employees/:id
Authorization: Bearer {token}
```

#### Create Employee
```
POST /api/auth/admin/employees
Authorization: Bearer {token}

Request:
{
  "code": "EMP-005",
  "nom": "Ali",
  "prenom": "Mohamed",
  "email": "ali@gzl.com",
  "phone": "+213",
  "service": "SERVICE_ACHAT",
  "password": "SecurePass123"
}
```

#### Update Employee
```
PUT /api/auth/admin/employees/:id
Authorization: Bearer {token}

Request:
{
  "nom": "Ahmed",
  "email": "ahmed.new@gzl.com",
  "service": "SUPERMARCHE",
  "status": "ACTIVE"
}
```

#### Change Password
```
PUT /api/auth/admin/employees/:id/password
Authorization: Bearer {token}

Request:
{
  "old_password": "OldPass123",
  "new_password": "NewPass456"
}
```

#### Deactivate Employee
```
PUT /api/auth/admin/employees/:id/deactivate
Authorization: Bearer {token}
```

#### Activate Employee
```
PUT /api/auth/admin/employees/:id/activate
Authorization: Bearer {token}
```

#### Delete Employee
```
DELETE /api/auth/admin/employees/:id
Authorization: Bearer {token}
```

## Security Features

### Password Security
- Bcrypt hashing with salt factor 10
- Minimum 8 characters required
- Hashed on save (automatic)
- Compared securely on login

### Account Lockout
- Locks after 5 failed login attempts
- 15-minute lockout period
- Automatic unlock after period expires
- Tracks failed attempts

### JWT Tokens
- Secret key from environment
- 8-hour expiration by default
- Claims: employee_id, code, nom, prenom, service, email
- Verified on all protected routes
- Issuer: gzl-auth-system

### Service Access Control
- Employee assigned to ONE service only
- Cannot access other services
- Validated on login
- Enforced by middleware

### Role-Based Access
- **Mobile Apps**: Execution only (login + verify)
- **Desktop (ERP)**: Full admin access
- Middleware checks User-Agent header
- Admin operations ERP-only

### Error Messages
- Generic "Identifiants invalides" for security
- Service mismatch: "Accès non autorisé à ce service"
- Locked account: "Compte verrouillé..."
- Inactive: "Compte désactivé"

## Validation Rules

### Login
- ✅ Code + password + service required
- ✅ Account must be ACTIVE
- ✅ Service must match employee's service
- ✅ Password must be correct
- ❌ No account lockout on service mismatch

### Create Employee
- ✅ Code unique (case-insensitive)
- ✅ Service from enum only
- ✅ Password minimum 8 chars
- ✅ Email optional but unique if provided

### Update Employee
- ✅ Can change: nom, prenom, email, phone, service, status
- ❌ Cannot change: code_employe, id
- ✅ Service validated

## Middleware Chain

### Public Routes
1. Express parser
2. Helmet (security headers)
3. CORS

### Protected Routes
1. Parser → Helmet → CORS
2. **authMiddleware** (JWT verification)
3. Route handler

### Admin Routes
1. Parser → Helmet → CORS
2. **authMiddleware** (JWT verification)
3. **erpOnlyMiddleware** (ERP check)
4. Route handler

## Error Handling

All errors return JSON with structure:
```json
{
  "success": false,
  "error": "Error message in French"
}
```

### Status Codes
- 200: Success
- 201: Created
- 400: Bad request
- 401: Unauthorized (no token / invalid password)
- 403: Forbidden (service mismatch / mobile trying admin)
- 404: Not found
- 409: Conflict (duplicate)
- 500: Server error

## Environment Variables

```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/gzl_auth  # Use MongoDB Atlas in production
JWT_SECRET=your_secret_key_here
JWT_EXPIRY=8h
CORS_ORIGIN=*
LOG_LEVEL=debug
```

## Testing

### Login Scenarios (Production)

**Valid Login**
```bash
curl -X POST https://api.yourdomain.com/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "code": "EMP-001",
    "password": "SecurePass123",
    "service": "SUPERMARCHE"
  }'
```

**Wrong Password**
```bash
curl -X POST https://api.yourdomain.com/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "code": "EMP-001",
    "password": "WrongPass",
    "service": "SUPERMARCHE"
  }'
# Response: 401 Unauthorized
```

**Service Mismatch**
```bash
curl -X POST https://api.yourdomain.com/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "code": "EMP-001",
    "password": "SecurePass123",
    "service": "SERVICE_ACHAT"
  }'
# Response: 403 Forbidden
```

**Account Locked**
```bash
# After 5 failed attempts
# Response: 403 Locked
```

## Production Checklist

- [ ] Set strong JWT_SECRET
- [ ] Configure MONGODB_URI for production DB
- [ ] Set NODE_ENV=production
- [ ] Enable HTTPS
- [ ] Configure CORS_ORIGIN to specific domains
- [ ] Setup error logging & monitoring
- [ ] Configure database backups
- [ ] Setup rate limiting
- [ ] Enable audit logging
- [ ] Test with production data

## Integration with Flutter Apps

### Desktop (ERP)
1. Import AuthProvider from authentication module
2. Login with employee code + password + service
3. Store token in secure storage
4. Use token for all admin operations
5. Call `/api/auth/admin/employees` endpoints

### Mobile (POS)
1. Import AuthProvider
2. Service selection screen
3. Login with credentials
4. Verify token before operations
5. Only call `/api/auth/verify` endpoint
6. No access to admin routes

## Logging & Audit

Track:
- ✅ All login attempts (success/failure)
- ✅ Account lockouts
- ✅ Admin operations (create/update/delete)
- ✅ Service access violations
- ✅ Token usage

## Support

For issues:
1. Check logs: `npm run dev`
2. Verify MongoDB connection
3. Check JWT_SECRET in .env
4. Verify CORS_ORIGIN settings
5. Review database schema
