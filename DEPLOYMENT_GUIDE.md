# GZL Authentication Backend - Deployment & Integration Guide

## System Architecture

```
┌─────────────────┐     ┌──────────────────┐     ┌──────────────┐
│  Flutter        │────▶│  Node.js         │────▶│  MongoDB     │
│  Desktop (ERP)  │     │  Auth Backend    │     │  Employees   │
│  + Mobile (POS) │     │  :5000           │     │  Table       │
└─────────────────┘     └──────────────────┘     └──────────────┘
                               │
                    ┌──────────┴──────────┐
                    │                     │
            ┌───────▼────┐        ┌──────▼──────┐
            │  JWT Gen   │        │  Service    │
            │  Validation│        │  Access     │
            └────────────┘        │  Control    │
                                  └─────────────┘
```

## Setup Instructions

### 1. Prerequisites
- Node.js 16+ installed
- MongoDB running (local or Atlas)
- npm installed
- Flutter apps ready for integration

### 2. Installation

```bash
# Navigate to backend folder
cd gzl_auth_backend

# Install dependencies
npm install

# Create .env file
cp .env.example .env

# Edit .env with your configuration
# Important: Change JWT_SECRET for production
```

### 3. MongoDB Setup

#### Option A: Local MongoDB
```bash
# Install MongoDB Community Edition
# Then start service:
mongod --dbpath C:\data\db

# Verify connection:
# MONGODB_URI should be: mongodb+srv://<username>:<password>@<cluster>.mongodb.net/gzl_auth  (MongoDB Atlas - recommended for production)
```

#### Option B: MongoDB Atlas (Cloud)
```bash
# Create account at mongodb.com/cloud/atlas
# Create cluster
# Get connection string
# Update .env:
MONGODB_URI=mongodb+srv://user:password@cluster.mongodb.net/gzl_auth
```

### 4. Start Server

```bash
# Development (with auto-reload)
npm run dev

# Production
npm start
```

Expected output:
```
🚀 GZL Auth Backend Server running (production): https://api.yourdomain.com
📝 Environment: production
🔐 JWT Expiry: 8h

✅ Server ready to handle authentication requests over HTTPS
```

### 5. Verify Installation

```bash
# Check health endpoint
curl https://api.yourdomain.com/health

# Response:
{"status":"OK","timestamp":"2026-01-04T10:30:00Z"}
```

## Database Migration

### Create Collections
Collections are auto-created on first save. To manually seed test data:

```bash
# Add to server.js before listening:
import seedDatabase from './scripts/seedDatabase.js';

connectDB().then(() => {
  seedDatabase(); // Optional: seed test data
});
```

### Indexes
Automatically created via Mongoose schema:
- `code_employe` (unique)
- `service` (for filtering)
- `status` (for status checks)

## Integration with Flutter Apps

### Desktop (ERP)

**Step 1: Update AuthService**
```dart
// lib/modules/authentication/services/auth_service.dart

// Replace mock implementation with API calls
final apiUrl = 'https://api.yourdomain.com/api/auth';

Future<Map<String, dynamic>> loginToBackend(
  String code,
  String password,
  String service,
) async {
  final response = await http.post(
    Uri.parse('$apiUrl/login'),
    headers: {'Content-Type': 'application/json'},
    body: jsonEncode({
      'code': code,
      'password': password,
      'service': service,
    }),
  );

  if (response.statusCode == 200) {
    final data = jsonDecode(response.body);
    return data;
  } else {
    throw AuthException(jsonDecode(response.body)['error']);
  }
}
```

**Step 2: Update Token Storage**
```dart
import 'package:flutter_secure_storage/flutter_secure_storage.dart';

const _storage = FlutterSecureStorage();

Future<void> saveToken(String token) async {
  await _storage.write(key: 'auth_token', value: token);
}

Future<String?> getToken() async {
  return await _storage.read(key: 'auth_token');
}

Future<void> clearToken() async {
  await _storage.delete(key: 'auth_token');
}
```

**Step 3: Setup Secure HTTP Client**
```dart
import 'package:http/http.dart' as http;

class ApiClient extends http.BaseClient {
  Future<String?> _getToken() => getToken();

  @override
  Future<http.StreamedResponse> send(http.BaseRequest request) async {
    final token = await _getToken();
    if (token != null) {
      request.headers['Authorization'] = 'Bearer $token';
    }
    return super.send(request);
  }
}

final apiClient = ApiClient();
```

**Step 4: Verify Token on Startup**
```dart
// In AuthProvider
Future<void> checkAuth() async {
  try {
    final token = await getToken();
    if (token == null) {
      isAuthenticated = false;
      return;
    }

    final response = await apiClient.post(
      Uri.parse('https://api.yourdomain.com/api/auth/verify'),
    );

    if (response.statusCode == 200) {
      final data = jsonDecode(response.body);
      currentEmployee = Employee.fromJson(data['employee']);
      isAuthenticated = true;
    } else {
      await clearToken();
      isAuthenticated = false;
    }
  } catch (e) {
    isAuthenticated = false;
  }
  notifyListeners();
}
```

### Mobile (POS)

**Step 1: Configure API Endpoint**
```dart
// lib/config/api_config.dart
const String API_BASE_URL = 'https://api.yourdomain.com/api/auth';
// Use your backend server IP/domain

class ApiConfig {
  static const String authEndpoint = '$API_BASE_URL/login';
  static const String verifyEndpoint = '$API_BASE_URL/verify';
}
```

**Step 2: Login Integration**
```dart
// In LoginScreen._handleLogin()

final response = await http.post(
  Uri.parse(ApiConfig.authEndpoint),
  headers: {'Content-Type': 'application/json'},
  body: jsonEncode({
    'code': codeController.text,
    'password': passwordController.text,
    'service': selectedService.name,
  }),
);

if (response.statusCode == 200) {
  final data = jsonDecode(response.body);
  authProvider.login(
    codeController.text,
    passwordController.text,
    data['token'], // From backend
  );
} else {
  final error = jsonDecode(response.body)['error'];
  ScaffoldMessenger.of(context).showSnackBar(
    SnackBar(content: Text(error ?? 'Erreur de connexion')),
  );
}
```

**Step 3: Token Verification**
```dart
// Before any operation
Future<bool> verifyToken() async {
  final token = authProvider.token;
  if (token == null) return false;

  final response = await http.post(
    Uri.parse(ApiConfig.verifyEndpoint),
    headers: {
      'Content-Type': 'application/json',
      'Authorization': 'Bearer $token',
    },
  );

  return response.statusCode == 200;
}
```

## API Testing

### Using cURL

**Login**
```bash
curl -X POST https://api.yourdomain.com/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "code": "EMP-001",
    "password": "SecurePass123",
    "service": "SUPERMARCHE"
  }'
```

**Verify Token**
```bash
curl -X POST https://api.yourdomain.com/api/auth/verify \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Using Postman

1. Open Postman
2. Create collection "GZL Auth"
3. Add requests:
   - POST /api/auth/login
   - POST /api/auth/verify
   - GET /api/auth/admin/employees
   - POST /api/auth/admin/employees
   - etc.

4. In Authorization tab:
   - Type: Bearer Token
   - Token: Use token from login response

## Security Configuration

### Environment Variables (Production)

```env
NODE_ENV=production
PORT=5000
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/gzl_auth
JWT_SECRET=your_very_secure_random_string_here
JWT_EXPIRY=8h
CORS_ORIGIN=https://yourdomain.com
LOG_LEVEL=info
```

### Generate Secure JWT_SECRET

```bash
# On Linux/Mac:
openssl rand -base64 32

# On Windows PowerShell:
[Convert]::ToBase64String([System.Security.Cryptography.RNGCryptoServiceProvider]::new().GetBytes(32))
```

### HTTPS Setup

```javascript
// server.js - for production
import https from 'https';
import fs from 'fs';

const options = {
  key: fs.readFileSync('path/to/private.key'),
  cert: fs.readFileSync('path/to/certificate.crt'),
};

https.createServer(options, app).listen(5000);
```

## Monitoring & Logging

### Log Levels
- debug: Development verbose logs
- info: General information
- warn: Warnings
- error: Errors

### View Logs
```bash
# In development
npm run dev  # Auto-shows all logs

# In production
npm start > logs.txt 2>&1
tail -f logs.txt
```

### Key Events to Log
1. Login attempts (success/failure)
2. Account lockouts
3. Admin operations
4. Service access violations
5. Token verification failures

## Database Backup

### MongoDB Local
```bash
# Backup
mongodump --db gzl_auth --out ./backups

# Restore
mongorestore --db gzl_auth ./backups/gzl_auth
```

### MongoDB Atlas
1. Go to Backup tab in Atlas UI
2. Configure automatic backups
3. Download manual backups as needed

## Troubleshooting

### "Cannot find module" errors
```bash
npm install
npm cache clean --force
rm -rf node_modules package-lock.json
npm install
```

### MongoDB connection fails
```bash
# Check if MongoDB is running
# Windows: net start MongoDB
# Mac: brew services start mongodb-community
# Linux: sudo systemctl start mongod

# Check connection string in .env
# Verify firewall allows port 27017
```

### JWT_SECRET not working
```bash
# Ensure .env is loaded
# Verify NODE_ENV setting
# Check config/index.js reads from process.env
# Restart server after .env changes
```

### CORS errors
```bash
# Update CORS_ORIGIN in .env
# For multiple origins:
CORS_ORIGIN=https://api.yourdomain.com

# For development:
CORS_ORIGIN=*
```

### Token expired immediately
```bash
# Check JWT_EXPIRY format: "8h", "24h", "7d"
# Verify system clock is correct
# Check timezone settings
```

## Performance Tuning

### Database Indexes
```javascript
// Already configured in Employee schema:
- code_employe (unique)
- service
- status
- created_at
```

### Query Optimization
```javascript
// Use select to exclude password_hash
const employees = await Employee.find({})
  .select('-password_hash')
  .limit(50);
```

### Caching (Future)
```javascript
// Add Redis for token caching
import redis from 'redis';
const client = redis.createClient();
```

## Production Deployment

### Using PM2
```bash
npm install -g pm2

# Start with PM2
pm2 start server.js --name "gzl-auth"

# Auto-restart on system reboot
pm2 startup
pm2 save

# View logs
pm2 logs gzl-auth

# Monitor
pm2 monit
```

### Using Docker
```dockerfile
FROM node:18-alpine

WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production

COPY . .
EXPOSE 5000

CMD ["npm", "start"]
```

```bash
# Build & run
docker build -t gzl-auth .
docker run -p 5000:5000 --env-file .env gzl-auth
```

### Using Heroku
```bash
heroku create gzl-auth-backend
heroku addons:create mongolab:sandbox
heroku config:set JWT_SECRET=your_secret
git push heroku main
```

## Checklist Before Production

- [ ] JWT_SECRET is strong and unique
- [ ] MONGODB_URI points to production DB
- [ ] NODE_ENV=production
- [ ] HTTPS enabled
- [ ] CORS_ORIGIN restricted to your domains
- [ ] Error logging configured
- [ ] Database backups automated
- [ ] Rate limiting implemented
- [ ] Audit logging enabled
- [ ] Load testing completed
- [ ] Security headers enabled (Helmet)
- [ ] CORS properly configured
- [ ] Database indexes created
- [ ] Monitoring alerts setup

## Support & Documentation

For issues with:
- **Backend**: Check README.md in this folder
- **Flutter Integration**: See Flutter app documentation
- **Database**: MongoDB documentation
- **JWT**: jwt.io for token debugging
- **Express**: expressjs.com

## Contact

Report issues to development team with:
1. Error message
2. Server logs
3. Request details
4. Environment config (without secrets)
