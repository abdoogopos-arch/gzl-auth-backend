# Flutter Build Guide - GZL POS App

## Quick Reference

### Local Development
> Local network / emulator examples are intentionally omitted in this production-only guide. Use a remote staging server (see Staging section) or deploy the backend to a public HTTPS endpoint for testing.


### Staging (Testing)
```bash
flutter run --dart-define=FLAVOR=staging \
  --dart-define=API_BASE_URL=https://staging-api.yourdomain.com
```

### Production Release Build (APK)
```bash
flutter build apk --release \
  --dart-define=FLAVOR=prod \
  --dart-define=API_BASE_URL=https://api.yourdomain.com
```

### Production App Bundle (Play Store)
```bash
flutter build appbundle --release \
  --dart-define=FLAVOR=prod \
  --dart-define=API_BASE_URL=https://api.yourdomain.com
```

---

## Detailed Setup

### Phase 1: Local Testing

**Prerequisites:**
- Backend running: `npm run dev`
- Firewall rule created: `New-NetFirewallRule ...`
- Phone on same Wi-Fi as PC

**Commands:**

> Local network testing steps are intentionally omitted from this production-only guide.
> Use a remote staging server and the `--dart-define=API_BASE_URL=https://staging-api.yourdomain.com` flag for testing on real devices.

**Verify:**
- App shows: "Mode: 🔄 STAGING"
- Login succeeds against staging server
- Check logs: `flutter logs`
---

### Phase 2: Production Deployment

**After backend is online (Heroku/DigitalOcean/etc):**

**Commands:**

```bash
# Build release APK for distribution
flutter build apk --release \
  --dart-define=FLAVOR=prod \
  --dart-define=API_BASE_URL=https://api.yourdomain.com

# Output: build/app/outputs/flutter-apk/app-release.apk
# Distribute to employees

# Or build for Play Store (App Bundle)
flutter build appbundle --release \
  --dart-define=FLAVOR=prod \
  --dart-define=API_BASE_URL=https://api.yourdomain.com

# Output: build/app/outputs/bundle/release/app-release.aab
# Upload to Google Play Console
```

**Verify:**
- App shows: "Mode: 🚀 PRODUCTION (Online)"
- Uses HTTPS endpoint
- Employees can login from anywhere

---

## Build Configuration Details

### Environment Variables (Dart Defines)

| Variable | Dev | Staging | Prod |
|----------|-----|---------|------|
| FLAVOR | `dev` | `staging` | `prod` |
| API_BASE_URL | `https://staging-api.yourdomain.com` | `https://staging-api.yourdomain.com` | `https://api.yourdomain.com` |

### How They're Used

In `lib/config/api_config.dart`:

```dart
// These are set at build time
static const String FLAVOR = String.fromEnvironment('FLAVOR', defaultValue: 'prod');
static const String BASE_URL = String.fromEnvironment('API_BASE_URL', defaultValue: 'https://api.yourdomain.com');

// Available for app logic
if (ApiConfig.isDev) {
  print("Running in development mode");
}

if (ApiConfig.isProd) {
  // Extra security checks for production
  enableCertificatePinning();
}
```

### Security Considerations

**Development (Local):**
- HTTP allowed (local network only)
- No certificate validation needed
- Debug mode can be enabled

**Production (Online):**
- HTTPS required
- Certificate pinning recommended
- Debug mode disabled
- No test credentials in code

---

## Architecture: Multiple Employees

Each employee uses their own phone:

```
Employee 1 Phone → Backend (https://api.yourdomain.com)
                 ↓ Login with EMP-001
                 ← JWT for Employee 1

Employee 2 Phone → Backend (https://api.yourdomain.com)
                 ↓ Login with EMP-002
                 ← JWT for Employee 2

Employee N Phone → Backend (https://api.yourdomain.com)
                 ↓ Login with EMP-XXX
                 ← JWT for Employee N
```

All phones use SAME apk with SAME api_config.dart (pointing to same backend).

Backend handles:
- Authentication (validates username/password)
- Authorization (returns user's data only)
- Role-based access control

---

## Troubleshooting

### Build fails with "dart-define not recognized"
```bash
# Upgrade Flutter
flutter upgrade

# Or use older syntax
flutter run -d {device_id} --define FLAVOR=staging --define API_BASE_URL=https://staging-api.yourdomain.com
```

### App still connects to old API after build
```bash
# Clean build cache
flutter clean
flutter pub get

# Rebuild
flutter run --dart-define=FLAVOR=staging --dart-define=API_BASE_URL=https://staging-api.yourdomain.com
```

### HTTPS certificate errors in production
```dart
// In main.dart or http client setup
if (ApiConfig.isProd) {
  // Implement certificate pinning
  // Or add certificate to assets
}
```

### Different employees getting same data
- Backend bug: Check JWT token validation
- Verify: Backend returns `employee_id` in JWT
- Check: All API routes validate JWT before returning data

---

## Checklist for Production Release

- [ ] Backend deployed online with HTTPS
- [ ] Domain registered and pointing to backend
- [ ] Database (MongoDB) backing up daily
- [ ] API tested with Postman (https://api.yourdomain.com)
- [ ] Flutter app built in release mode
- [ ] APK tested on 2+ real devices
- [ ] Login works with multiple employees
- [ ] Logout clears all data
- [ ] JWT refresh working on token expiry
- [ ] Error messages user-friendly (no stack traces)
- [ ] Logging/monitoring set up on backend
- [ ] Privacy policy and ToS in place
- [ ] APK signed with release keystore
- [ ] Ready for Play Store submission

---

## Production Hardening Checklist

### Backend
- [ ] NODE_ENV=production
- [ ] Helmet security headers enabled
- [ ] CORS restricted to app domain only
- [ ] Rate limiting on login endpoint
- [ ] Input validation on all routes
- [ ] HTTPS/TLS configured
- [ ] JWT secrets rotated monthly
- [ ] MongoDB user auth enabled
- [ ] Database backups automated
- [ ] Error logging (Sentry/DataDog)
- [ ] Uptime monitoring configured

### Flutter App
- [ ] No hardcoded credentials
- [ ] No debug logs in production
- [ ] Token stored in secure storage
- [ ] SSL certificate pinning enabled
- [ ] Obfuscation enabled
- [ ] All API calls use BASE_URL from config
- [ ] Graceful error handling
- [ ] Offline support (cache auth state)
- [ ] App version checking
- [ ] Crash reporting enabled

---

## Support

For issues:
1. Check `flutter logs` for app errors
2. Check backend logs for API errors
3. Verify `api_config.dart` BASE_URL is correct
4. Ensure firewall rule exists (local dev)
5. Confirm backend is running and accessible
