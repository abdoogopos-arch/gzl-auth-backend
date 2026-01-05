// lib/config/api_config.dart
/// API Configuration for GZL Auth Backend
///
/// PRODUCTION-ONLY: This file is configured for production deployments.
/// - Use HTTPS production URL (e.g., https://api.yourdomain.com)
/// - DO NOT use emulator, local IPs, or localhost in production builds.
/// - Override at build time only to point to staging or production via --dart-define.
///
/// Default: Production (safe for release builds)

class ApiConfig {
  // ============================================================
  // MULTI-ENVIRONMENT CONFIGURATION
  // ============================================================

  /// BASE_URL: Backend server address based on environment
  ///
  /// ENVIRONMENTS:
  /// 1. STAGING / PRODUCTION (online, deployed backend):
  ///    flutter build apk --dart-define=API_BASE_URL=https://api.yourdomain.com
  ///
  /// Default: Production (safe for release builds)
  static const String BASE_URL = String.fromEnvironment(
    'API_BASE_URL',
    defaultValue:
        'https://api.yourdomain.com', // ✅ Production (change to your domain)
  );

  /// Use build-time --dart-define to override for staging or production only
  /// DO NOT hardcode local IPs or localhost in this file

  /// Environment flavor: 'dev', 'staging', or 'prod'
  static const String FLAVOR = String.fromEnvironment(
    'FLAVOR',
    defaultValue: 'prod', // ✅ Production is default
  );

  /// Check if running in development mode
  static bool get isDev => FLAVOR == 'dev';

  /// Check if running in staging mode
  static bool get isStaging => FLAVOR == 'staging';

  /// Check if running in production
  static bool get isProd => FLAVOR == 'prod';

  /// Get environment for logging/debugging
  static String get environment =>
      '''
╔════════════════════════════════════════════════════════╗
║              API CONFIGURATION                         ║
╠════════════════════════════════════════════════════════╣
║ Environment:  $FLAVOR
║ Base URL:     $BASE_URL
║ Mode:         ${isDev
          ? '🔧 DEVELOPMENT (Local)'
          : isProd
          ? '🚀 PRODUCTION (Online)'
          : '🔄 STAGING'}
╚════════════════════════════════════════════════════════╝
''';

  // ============================================================
  // ENDPOINTS
  // ============================================================

  static const String loginEndpoint = '/api/auth/login';
  static const String verifyEndpoint = '/api/auth/verify';
  static const String logoutEndpoint = '/api/auth/logout';
  static const String refreshEndpoint = '/api/auth/refresh';

  static const String adminEmployeesEndpoint = '/api/auth/admin/employees';
  static const String healthEndpoint = '/health';

  // ============================================================
  // HTTP CLIENT SETTINGS
  // ============================================================

  /// Connection timeout in milliseconds
  static const int connectTimeout = 30000;

  /// Receive timeout in milliseconds
  static const int receiveTimeout = 30000;

  /// Send timeout in milliseconds
  static const int sendTimeout = 30000;

  /// Maximum retries for failed requests
  static const int maxRetries = 3;

  // ============================================================
  // HELPER METHODS
  // ============================================================

  /// Get full URL for an endpoint
  static String getUrl(String endpoint) {
    final url = '$BASE_URL$endpoint';
    print('🌐 API Call: $url');
    return url;
  }

  /// Get login URL
  static String getLoginUrl() => getUrl(loginEndpoint);

  /// Get verify token URL
  static String getVerifyUrl() => getUrl(verifyEndpoint);

  /// Get refresh token URL
  static String getRefreshUrl() => getUrl(refreshEndpoint);

  /// Get logout URL
  static String getLogoutUrl() => getUrl(logoutEndpoint);

  /// Get health check URL
  static String getHealthUrl() => getUrl(healthEndpoint);

  // ============================================================
  // BUILD COMMANDS (Copy-paste as needed)
  // ============================================================

  /// STAGING / PRODUCTION (online deployments only):
  /// STAGING (Test on staging server):
  /// flutter run --dart-define=FLAVOR=staging \
  ///   --dart-define=API_BASE_URL=https://staging-api.yourdomain.com
  ///
  /// PRODUCTION BUILD (Release APK):
  /// flutter build apk --release \
  ///   --dart-define=FLAVOR=prod \
  ///   --dart-define=API_BASE_URL=https://api.yourdomain.com
  ///
  /// PRODUCTION BUILD (App Bundle for Play Store):
  /// flutter build appbundle --release \
  ///   --dart-define=FLAVOR=prod \
  ///   --dart-define=API_BASE_URL=https://api.yourdomain.com

  /// VERIFY CONNECTION (Production):
  /// 1. Ensure backend is deployed and reachable over HTTPS
  /// 2. On phone or curl, open: https://api.yourdomain.com/health
  /// 3. Expected: {"status":"OK","timestamp":"..."}
  /// 4. If that works, API calls will work from release APKs
}
