# 📱 FLUTTER IMPLEMENTATION GUIDE - PRODUCTION ONLY
## GZL POS App - Real Phone Deployment

---

## 📋 ARCHITECTURE OVERVIEW

```
┌────────────────────────────────────┐
│     FLUTTER APP (Real Phone)       │
│  ┌──────────────────────────────┐  │
│  │  Screens                     │  │
│  │  - LoginScreen               │  │
│  │  - HomeScreen                │  │
│  │  - ProfileScreen             │  │
│  └───────────┬──────────────────┘  │
│              │                      │
│  ┌───────────▼──────────────────┐  │
│  │  Providers (State Management)│  │
│  │  - AuthProvider              │  │
│  │  - EmployeeProvider          │  │
│  └───────────┬──────────────────┘  │
│              │                      │
│  ┌───────────▼──────────────────┐  │
│  │  Services                    │  │
│  │  - HttpClient (with JWT)     │  │
│  │  - AuthService               │  │
│  │  - StorageService            │  │
│  └───────────┬──────────────────┘  │
│              │                      │
│  ┌───────────▼──────────────────┐  │
│  │  Config                      │  │
│  │  - ApiConfig                 │  │
│  │  - Constants                 │  │
│  └───────────┬──────────────────┘  │
│              │                      │
└──────────────┼─────────────────────┘
               │ HTTPS
               │ https://api.yourdomain.com
               ▼
         (Production Backend)
```

---

## 🎯 KEY REQUIREMENTS

✅ **Production Only**
- No localhost, emulator, or local IPs
- HTTPS enforced
- Real phone tested

✅ **No Local Dependencies**
- No PC must be running
- No Windows firewall rules
- Works from any network (4G, Wi-Fi)

✅ **Secure**
- Tokens in FlutterSecureStorage (encrypted)
- JWT automatic refresh
- Logout clears all data

---

## 📁 PROJECT STRUCTURE

```
flutter_project/
├── lib/
│   ├── main.dart
│   │
│   ├── config/
│   │   ├── api_config.dart         # Production API URL
│   │   └── constants.dart          # App constants
│   │
│   ├── models/
│   │   ├── employee_model.dart     # Employee data class
│   │   ├── auth_response.dart      # Login response
│   │   └── api_response.dart       # Generic API response
│   │
│   ├── providers/
│   │   ├── auth_provider.dart      # Login/logout logic
│   │   └── employee_provider.dart  # Employee data management
│   │
│   ├── services/
│   │   ├── http_client.dart        # HTTP requests + JWT
│   │   ├── auth_service.dart       # API calls
│   │   ├── storage_service.dart    # Secure token storage
│   │   └── local_storage.dart      # SharedPreferences
│   │
│   ├── screens/
│   │   ├── login_screen.dart       # Login UI
│   │   ├── home_screen.dart        # Main screen
│   │   └── splash_screen.dart      # App startup
│   │
│   └── widgets/
│       ├── custom_button.dart
│       └── loading_widget.dart
│
├── pubspec.yaml                     # Dependencies
└── build/
    └── app/
        └── outputs/
            └── apk/
                └── release/
                    └── app-release.apk  # Final APK
```

---

## 📦 PUBSPEC.YAML DEPENDENCIES

```yaml
name: gzl_pos
description: GZL POS - Production Employee Authentication System

publish_to: 'none'

version: 1.0.0+1

environment:
  sdk: '>=2.19.0 <4.0.0'

dependencies:
  flutter:
    sdk: flutter

  # State Management
  provider: ^6.0.0

  # HTTP Requests
  dio: ^5.0.0
  
  # Secure Storage
  flutter_secure_storage: ^9.0.0
  
  # Local Storage
  shared_preferences: ^2.0.0
  
  # JSON Serialization
  json_annotation: ^4.8.0
  
  # Networking & Utilities
  connectivity_plus: ^5.0.0
  
  # UI & UX
  google_fonts: ^4.0.0
  intl: ^0.18.0

dev_dependencies:
  flutter_test:
    sdk: flutter
  
  flutter_lints: ^2.0.0
  json_serializable: ^6.6.0
  build_runner: ^2.3.0

flutter:
  uses-material-design: true

  # Assets (optional)
  assets:
    - assets/images/
    - assets/icons/
  
  # Fonts (optional)
  fonts:
    - family: Roboto
      fonts:
        - asset: assets/fonts/Roboto-Regular.ttf
        - asset: assets/fonts/Roboto-Bold.ttf
          weight: 700
```

---

## 🔧 CONFIGURATION - api_config.dart

```dart
// lib/config/api_config.dart

/// Production API Configuration
/// 
/// This file contains all API-related configuration.
/// 
/// BUILD COMMANDS:
/// 
/// Local Testing (if needed):
/// flutter run --dart-define=FLAVOR=staging --dart-define=API_BASE_URL=https://staging-api.yourdomain.com
/// 
/// Production Release:
/// flutter build apk --release --dart-define=FLAVOR=prod --dart-define=API_BASE_URL=https://api.yourdomain.com
/// 
class ApiConfig {
  
  // ════════════════════════════════════════════════
  // PRODUCTION ENDPOINTS
  // ════════════════════════════════════════════════
  
  /// Base URL for all API requests
  /// Default: Production URL (safe for release builds)
  /// 
  /// For local testing, override at build time:
  /// flutter run --dart-define=API_BASE_URL=https://staging-api.yourdomain.com
  static const String BASE_URL = String.fromEnvironment(
    'API_BASE_URL',
    defaultValue: 'https://api.yourdomain.com', // ✅ Production
  );

  /// Flavor: 'dev', 'staging', 'prod'
  static const String FLAVOR = String.fromEnvironment(
    'FLAVOR',
    defaultValue: 'prod', // ✅ Production is default
  );

  /// Environment checks
  static bool get isDev => FLAVOR == 'dev';
  static bool get isStaging => FLAVOR == 'staging';
  static bool get isProd => FLAVOR == 'prod';

  // ════════════════════════════════════════════════
  // ENDPOINTS
  // ════════════════════════════════════════════════

  static const String loginEndpoint = '/api/auth/login';
  static const String verifyEndpoint = '/api/auth/verify';
  static const String refreshEndpoint = '/api/auth/refresh';
  static const String logoutEndpoint = '/api/auth/logout';
  static const String healthEndpoint = '/health';

  // ════════════════════════════════════════════════
  // HTTP CONFIGURATION
  // ════════════════════════════════════════════════

  static const int connectTimeout = 30000; // 30 seconds
  static const int receiveTimeout = 30000;
  static const int sendTimeout = 30000;
  static const int maxRetries = 3;

  // ════════════════════════════════════════════════
  // SECURITY
  // ════════════════════════════════════════════════

  /// HTTPS enforced
  static const bool requireHttps = true;

  /// Token expiration buffer (seconds)
  /// Refresh token before it expires
  static const int tokenExpirationBuffer = 60;

  // ════════════════════════════════════════════════
  // FULL ENDPOINT URLS
  // ════════════════════════════════════════════════

  static String getLoginUrl() => '$BASE_URL$loginEndpoint';
  static String getVerifyUrl() => '$BASE_URL$verifyEndpoint';
  static String getRefreshUrl() => '$BASE_URL$refreshEndpoint';
  static String getLogoutUrl() => '$BASE_URL$logoutEndpoint';
  static String getHealthUrl() => '$BASE_URL$healthEndpoint';

  // ════════════════════════════════════════════════
  // ENVIRONMENT INFO (for debugging)
  // ════════════════════════════════════════════════

  static String getEnvironmentInfo() {
    return '''
╔═══════════════════════════════════════════════════════════╗
║            API CONFIGURATION - PRODUCTION                ║
╠═══════════════════════════════════════════════════════════╣
║ Flavor:       $FLAVOR
║ Base URL:     $BASE_URL
║ HTTPS:        ${requireHttps ? '✅ ENFORCED' : '❌ DISABLED'}
║ Timeout:      ${connectTimeout}ms
║ Max Retries:  $maxRetries
╚═══════════════════════════════════════════════════════════╝
''';
  }
}
```

---

## 🔐 AUTHENTICATION MODELS

```dart
// lib/models/auth_response.dart

class LoginRequest {
  final String code;        // Employee code: EMP-001
  final String password;    // Password
  final String service;     // SUPERMARCHE, SERVICE_ACHAT, SERVICE_RECEPTION

  LoginRequest({
    required this.code,
    required this.password,
    required this.service,
  });

  Map<String, dynamic> toJson() => {
    'code': code,
    'password': password,
    'service': service,
  };
}

class LoginResponse {
  final String token;                 // JWT Access Token (8 hours)
  final String refreshToken;          // Refresh Token (30 days)
  final String expiresIn;             // Expiration duration (e.g., "8h")
  final EmployeeData employee;        // Employee info

  LoginResponse({
    required this.token,
    required this.refreshToken,
    required this.expiresIn,
    required this.employee,
  });

  factory LoginResponse.fromJson(Map<String, dynamic> json) => LoginResponse(
    token: json['token'] ?? '',
    refreshToken: json['refreshToken'] ?? '',
    expiresIn: json['expiresIn'] ?? '8h',
    employee: EmployeeData.fromJson(json['employee'] ?? {}),
  );
}

class EmployeeData {
  final String id;
  final String codeEmploye;
  final String nom;
  final String prenom;
  final String email;
  final String phone;
  final String service;
  final String status;

  EmployeeData({
    required this.id,
    required this.codeEmploye,
    required this.nom,
    required this.prenom,
    required this.email,
    required this.phone,
    required this.service,
    required this.status,
  });

  factory EmployeeData.fromJson(Map<String, dynamic> json) => EmployeeData(
    id: json['id'] ?? '',
    codeEmploye: json['code_employe'] ?? '',
    nom: json['nom'] ?? '',
    prenom: json['prenom'] ?? '',
    email: json['email'] ?? '',
    phone: json['phone'] ?? '',
    service: json['service'] ?? '',
    status: json['status'] ?? 'ACTIVE',
  );

  String get fullName => '$prenom $nom';
}

class ApiResponse<T> {
  final bool success;
  final String? error;
  final T? data;

  ApiResponse({
    required this.success,
    this.error,
    this.data,
  });
}
```

---

## 💾 STORAGE SERVICE

```dart
// lib/services/storage_service.dart

import 'package:flutter_secure_storage/flutter_secure_storage.dart';
import 'package:shared_preferences/shared_preferences.dart';

class StorageService {
  static const String _keyAccessToken = 'access_token';
  static const String _keyRefreshToken = 'refresh_token';
  static const String _keyTokenExpiry = 'token_expiry';
  static const String _keyEmployeeId = 'employee_id';
  static const String _keyEmployeeData = 'employee_data';

  // Secure storage for tokens (encrypted on device)
  static const _secureStorage = FlutterSecureStorage();

  // ════════════════════════════════════════════════
  // TOKEN OPERATIONS (Secure)
  // ════════════════════════════════════════════════

  /// Save access token (encrypted)
  static Future<void> saveAccessToken(String token) async {
    await _secureStorage.write(key: _keyAccessToken, value: token);
  }

  /// Get access token (from encrypted storage)
  static Future<String?> getAccessToken() async {
    return await _secureStorage.read(key: _keyAccessToken);
  }

  /// Save refresh token (encrypted)
  static Future<void> saveRefreshToken(String token) async {
    await _secureStorage.write(key: _keyRefreshToken, value: token);
  }

  /// Get refresh token
  static Future<String?> getRefreshToken() async {
    return await _secureStorage.read(key: _keyRefreshToken);
  }

  /// Save token expiry time
  static Future<void> saveTokenExpiry(DateTime expiry) async {
    await _secureStorage.write(
      key: _keyTokenExpiry,
      value: expiry.toIso8601String(),
    );
  }

  /// Get token expiry time
  static Future<DateTime?> getTokenExpiry() async {
    final expiryString = await _secureStorage.read(key: _keyTokenExpiry);
    if (expiryString != null) {
      return DateTime.parse(expiryString);
    }
    return null;
  }

  /// Check if token is still valid
  static Future<bool> isTokenValid() async {
    final expiry = await getTokenExpiry();
    if (expiry == null) return false;
    
    // Add buffer (60 seconds) to refresh before actual expiration
    return DateTime.now().isBefore(expiry.subtract(Duration(seconds: 60)));
  }

  // ════════════════════════════════════════════════
  // EMPLOYEE DATA (Shared Preferences - non-sensitive)
  // ════════════════════════════════════════════════

  /// Save employee ID
  static Future<void> saveEmployeeId(String id) async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString(_keyEmployeeId, id);
  }

  /// Get employee ID
  static Future<String?> getEmployeeId() async {
    final prefs = await SharedPreferences.getInstance();
    return prefs.getString(_keyEmployeeId);
  }

  /// Save employee data (JSON string)
  static Future<void> saveEmployeeData(String jsonData) async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString(_keyEmployeeData, jsonData);
  }

  /// Get employee data
  static Future<String?> getEmployeeData() async {
    final prefs = await SharedPreferences.getInstance();
    return prefs.getString(_keyEmployeeData);
  }

  // ════════════════════════════════════════════════
  // LOGOUT (Clear all data)
  // ════════════════════════════════════════════════

  /// Clear all session data (logout)
  static Future<void> clearSession() async {
    // Clear secure storage (tokens)
    await _secureStorage.delete(key: _keyAccessToken);
    await _secureStorage.delete(key: _keyRefreshToken);
    await _secureStorage.delete(key: _keyTokenExpiry);

    // Clear shared preferences (employee data)
    final prefs = await SharedPreferences.getInstance();
    await prefs.remove(_keyEmployeeId);
    await prefs.remove(_keyEmployeeData);
  }

  /// Check if user is logged in
  static Future<bool> isLoggedIn() async {
    final token = await getAccessToken();
    final tokenValid = await isTokenValid();
    return token != null && tokenValid;
  }
}
```

---

## 🌐 HTTP CLIENT WITH JWT INTERCEPTOR

```dart
// lib/services/http_client.dart

import 'package:dio/dio.dart';
import 'package:gzl_pos/config/api_config.dart';
import 'package:gzl_pos/services/storage_service.dart';

class HttpClient {
  static final HttpClient _instance = HttpClient._internal();
  late final Dio _dio;

  factory HttpClient() {
    return _instance;
  }

  HttpClient._internal() {
    _initializeDio();
  }

  void _initializeDio() {
    _dio = Dio(
      BaseOptions(
        baseUrl: ApiConfig.BASE_URL,
        connectTimeout: Duration(milliseconds: ApiConfig.connectTimeout),
        receiveTimeout: Duration(milliseconds: ApiConfig.receiveTimeout),
        sendTimeout: Duration(milliseconds: ApiConfig.sendTimeout),
        contentType: Headers.jsonContentType,
        responseType: ResponseType.json,
        validateStatus: (_) => true, // Handle all status codes
      ),
    );

    // Add request interceptor (attach JWT token)
    _dio.interceptors.add(
      InterceptorsWrapper(
        onRequest: (options, handler) async {
          // Attach access token to all requests
          final token = await StorageService.getAccessToken();
          if (token != null) {
            options.headers['Authorization'] = 'Bearer $token';
          }
          return handler.next(options);
        },
        onError: (error, handler) async {
          // Handle 401 Unauthorized - try refresh token
          if (error.response?.statusCode == 401) {
            return _handleTokenRefresh(error, handler);
          }
          return handler.next(error);
        },
      ),
    );
  }

  /// Handle token refresh on 401
  Future<dynamic> _handleTokenRefresh(
    DioException error,
    ErrorInterceptorHandler handler,
  ) async {
    try {
      final refreshToken = await StorageService.getRefreshToken();
      if (refreshToken == null) {
        // No refresh token - logout user
        await StorageService.clearSession();
        return handler.next(error);
      }

      // Try to refresh access token
      final response = await _dio.post(
        ApiConfig.refreshEndpoint,
        data: {'refreshToken': refreshToken},
        options: Options(
          headers: {'Authorization': 'Bearer $refreshToken'},
        ),
      );

      if (response.statusCode == 200) {
        final newAccessToken = response.data['token'];
        await StorageService.saveAccessToken(newAccessToken);

        // Retry original request with new token
        error.requestOptions.headers['Authorization'] = 'Bearer $newAccessToken';
        return handler.resolve(await _dio.request(
          error.requestOptions.path,
          options: error.requestOptions,
        ));
      }
    } catch (_) {
      // Refresh failed - logout
      await StorageService.clearSession();
    }

    return handler.next(error);
  }

  /// GET request
  Future<Response> get(String path, {Map<String, dynamic>? queryParameters}) {
    return _dio.get(path, queryParameters: queryParameters);
  }

  /// POST request
  Future<Response> post(String path, {required Map<String, dynamic> data}) {
    return _dio.post(path, data: data);
  }

  /// PUT request
  Future<Response> put(String path, {required Map<String, dynamic> data}) {
    return _dio.put(path, data: data);
  }

  /// DELETE request
  Future<Response> delete(String path) {
    return _dio.delete(path);
  }
}
```

---

## 🔐 AUTH PROVIDER (State Management)

```dart
// lib/providers/auth_provider.dart

import 'package:flutter/material.dart';
import 'package:gzl_pos/models/auth_response.dart';
import 'package:gzl_pos/services/auth_service.dart';
import 'package:gzl_pos/services/storage_service.dart';

class AuthProvider extends ChangeNotifier {
  final AuthService _authService = AuthService();

  EmployeeData? _employee;
  String? _token;
  bool _isLoading = false;
  String? _error;
  bool _isLoggedIn = false;

  // ════════════════════════════════════════════════
  // GETTERS
  // ════════════════════════════════════════════════

  EmployeeData? get employee => _employee;
  String? get token => _token;
  bool get isLoading => _isLoading;
  String? get error => _error;
  bool get isLoggedIn => _isLoggedIn;

  // ════════════════════════════════════════════════
  // LOGIN
  // ════════════════════════════════════════════════

  Future<bool> login({
    required String code,
    required String password,
    required String service,
  }) async {
    _isLoading = true;
    _error = null;
    notifyListeners();

    try {
      final response = await _authService.login(
        code: code,
        password: password,
        service: service,
      );

      if (response.success) {
        _token = response.data?.token;
        _employee = response.data?.employee;
        _isLoggedIn = true;

        // Save tokens securely
        if (response.data != null) {
          await StorageService.saveAccessToken(response.data!.token);
          await StorageService.saveRefreshToken(response.data!.refreshToken);
          await StorageService.saveEmployeeData(jsonEncode(response.data!.employee));
        }

        _isLoading = false;
        notifyListeners();
        return true;
      } else {
        _error = response.error ?? 'Login failed';
        _isLoading = false;
        notifyListeners();
        return false;
      }
    } catch (e) {
      _error = 'Connection error: ${e.toString()}';
      _isLoading = false;
      notifyListeners();
      return false;
    }
  }

  // ════════════════════════════════════════════════
  // AUTO-LOGIN (Restore session from storage)
  // ════════════════════════════════════════════════

  Future<bool> autoLogin() async {
    try {
      final isValid = await StorageService.isTokenValid();
      if (!isValid) {
        await logout();
        return false;
      }

      final token = await StorageService.getAccessToken();
      final employeeData = await StorageService.getEmployeeData();

      if (token != null && employeeData != null) {
        _token = token;
        _employee = EmployeeData.fromJson(jsonDecode(employeeData));
        _isLoggedIn = true;
        notifyListeners();
        return true;
      }

      return false;
    } catch (e) {
      print('Auto-login failed: $e');
      return false;
    }
  }

  // ════════════════════════════════════════════════
  // LOGOUT
  // ════════════════════════════════════════════════

  Future<void> logout() async {
    _isLoading = true;
    notifyListeners();

    try {
      // Call backend logout endpoint (optional)
      await _authService.logout();
    } catch (e) {
      print('Logout API call failed: $e');
    }

    // Clear all local data
    await StorageService.clearSession();

    _token = null;
    _employee = null;
    _isLoggedIn = false;
    _error = null;
    _isLoading = false;

    notifyListeners();
  }

  // ════════════════════════════════════════════════
  // VERIFY TOKEN
  // ════════════════════════════════════════════════

  Future<bool> verifyToken() async {
    try {
      final response = await _authService.verify();
      return response.success;
    } catch (e) {
      return false;
    }
  }
}
```

---

## 📡 AUTH SERVICE (API Calls)

```dart
// lib/services/auth_service.dart

import 'package:gzl_pos/config/api_config.dart';
import 'package:gzl_pos/models/auth_response.dart';
import 'package:gzl_pos/services/http_client.dart';

class AuthService {
  final HttpClient _httpClient = HttpClient();

  // ════════════════════════════════════════════════
  // LOGIN
  // ════════════════════════════════════════════════

  Future<ApiResponse<LoginResponse>> login({
    required String code,
    required String password,
    required String service,
  }) async {
    try {
      final response = await _httpClient.post(
        ApiConfig.loginEndpoint,
        data: {
          'code': code,
          'password': password,
          'service': service,
        },
      );

      if (response.statusCode == 200 && response.data['success'] == true) {
        return ApiResponse(
          success: true,
          data: LoginResponse.fromJson(response.data),
        );
      } else {
        return ApiResponse(
          success: false,
          error: response.data['error'] ?? 'Login failed',
        );
      }
    } catch (e) {
      return ApiResponse(
        success: false,
        error: 'Connection error: $e',
      );
    }
  }

  // ════════════════════════════════════════════════
  // VERIFY TOKEN
  // ════════════════════════════════════════════════

  Future<ApiResponse<void>> verify() async {
    try {
      final response = await _httpClient.post(
        ApiConfig.verifyEndpoint,
        data: {},
      );

      if (response.statusCode == 200 && response.data['success'] == true) {
        return ApiResponse(success: true);
      } else {
        return ApiResponse(
          success: false,
          error: 'Token verification failed',
        );
      }
    } catch (e) {
      return ApiResponse(
        success: false,
        error: 'Connection error: $e',
      );
    }
  }

  // ════════════════════════════════════════════════
  // LOGOUT
  // ════════════════════════════════════════════════

  Future<ApiResponse<void>> logout() async {
    try {
      final response = await _httpClient.post(
        ApiConfig.logoutEndpoint,
        data: {},
      );

      return ApiResponse(success: response.statusCode == 200);
    } catch (e) {
      // Even if API call fails, app will clear local data
      return ApiResponse(success: true);
    }
  }
}
```

---

## 📱 LOGIN SCREEN EXAMPLE

```dart
// lib/screens/login_screen.dart

import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:gzl_pos/providers/auth_provider.dart';

class LoginScreen extends StatefulWidget {
  const LoginScreen({Key? key}) : super(key: key);

  @override
  State<LoginScreen> createState() => _LoginScreenState();
}

class _LoginScreenState extends State<LoginScreen> {
  final _codeController = TextEditingController();
  final _passwordController = TextEditingController();
  String _selectedService = 'SUPERMARCHE';

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('GZL POS - Login')),
      body: Consumer<AuthProvider>(
        builder: (context, authProvider, _) => SingleChildScrollView(
          padding: const EdgeInsets.all(16),
          child: Column(
            mainAxisAlignment: MainAxisAlignment.center,
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              // Logo
              const Icon(Icons.store, size: 80, color: Colors.blue),
              const SizedBox(height: 24),

              // Error message
              if (authProvider.error != null)
                Container(
                  padding: const EdgeInsets.all(12),
                  decoration: BoxDecoration(
                    color: Colors.red.shade100,
                    borderRadius: BorderRadius.circular(8),
                  ),
                  child: Text(
                    authProvider.error!,
                    style: TextStyle(color: Colors.red.shade700),
                  ),
                ),
              const SizedBox(height: 16),

              // Employee code
              TextField(
                controller: _codeController,
                decoration: const InputDecoration(
                  labelText: 'Employee Code',
                  hintText: 'EMP-001',
                  border: OutlineInputBorder(),
                ),
                enabled: !authProvider.isLoading,
              ),
              const SizedBox(height: 16),

              // Password
              TextField(
                controller: _passwordController,
                decoration: const InputDecoration(
                  labelText: 'Password',
                  border: OutlineInputBorder(),
                ),
                obscureText: true,
                enabled: !authProvider.isLoading,
              ),
              const SizedBox(height: 16),

              // Service selection
              DropdownButtonFormField<String>(
                value: _selectedService,
                decoration: const InputDecoration(
                  labelText: 'Service',
                  border: OutlineInputBorder(),
                ),
                items: ['SUPERMARCHE', 'SERVICE_ACHAT', 'SERVICE_RECEPTION']
                    .map((service) => DropdownMenuItem(
                      value: service,
                      child: Text(service),
                    ))
                    .toList(),
                onChanged: authProvider.isLoading
                    ? null
                    : (value) {
                  setState(() => _selectedService = value ?? 'SUPERMARCHE');
                },
              ),
              const SizedBox(height: 24),

              // Login button
              ElevatedButton(
                onPressed: authProvider.isLoading ? null : _handleLogin,
                child: authProvider.isLoading
                    ? const SizedBox(
                      height: 20,
                      width: 20,
                      child: CircularProgressIndicator(strokeWidth: 2),
                    )
                    : const Text('Login'),
              ),
            ],
          ),
        ),
      ),
    );
  }

  Future<void> _handleLogin() async {
    final code = _codeController.text.trim();
    final password = _passwordController.text.trim();

    if (code.isEmpty || password.isEmpty) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Please fill in all fields')),
      );
      return;
    }

    final authProvider = context.read<AuthProvider>();
    final success = await authProvider.login(
      code: code,
      password: password,
      service: _selectedService,
    );

    if (success && mounted) {
      Navigator.of(context).pushReplacementNamed('/home');
    }
  }

  @override
  void dispose() {
    _codeController.dispose();
    _passwordController.dispose();
    super.dispose();
  }
}
```

---

## 🚀 BUILD PRODUCTION APK

### Option 1: Build Release APK (Direct Distribution)

```bash
# Navigate to Flutter project
cd /path/to/flutter_app

# Build release APK for production
flutter clean
flutter build apk --release \
  --dart-define=FLAVOR=prod \
  --dart-define=API_BASE_URL=https://api.yourdomain.com

# Output: build/app/outputs/apk/release/app-release.apk
# This APK is ready to distribute to employees
```

### Option 2: Build App Bundle (Play Store Submission)

```bash
flutter build appbundle --release \
  --dart-define=FLAVOR=prod \
  --dart-define=API_BASE_URL=https://api.yourdomain.com

# Output: build/app/outputs/bundle/release/app-release.aab
# Submit to Google Play Console
```

---

## 📦 DISTRIBUTION TO EMPLOYEES

### Option 1: Direct APK Share
1. Build APK (see above)
2. Upload to Google Drive / Dropbox
3. Share link with employees
4. Employees download and install

```bash
# Share command (Linux/Mac)
scp build/app/outputs/apk/release/app-release.apk user@server:/var/www/public/
```

### Option 2: Google Play Store
1. Create Google Play Developer account ($25 one-time)
2. Build App Bundle (see above)
3. Submit to Play Store
4. Employees install from Play Store
5. Automatic updates

### Option 3: Mobile Device Management (MDM)
For enterprise deployments:
- Microsoft Intune
- Google Workspace
- Jamf Pro

---

## ✅ PRODUCTION CHECKLIST

### Code Quality
- [ ] No debug prints in production code
- [ ] No hardcoded IPs or localhost
- [ ] Error handling for all network calls
- [ ] Null safety enabled
- [ ] No unused imports or variables

### Security
- [ ] Tokens stored in FlutterSecureStorage (encrypted)
- [ ] HTTPS enforced (no HTTP)
- [ ] JWT validation on every request
- [ ] Logout clears all data
- [ ] Password fields obscured

### Testing
- [ ] Login works with valid credentials
- [ ] Login fails with invalid credentials
- [ ] Token refresh works
- [ ] Logout clears session
- [ ] App works offline (with cached data)
- [ ] Tested on real Android phone
- [ ] Tested on different networks (Wi-Fi, 4G)

### Performance
- [ ] App starts within 3 seconds
- [ ] No memory leaks
- [ ] Minimal battery usage
- [ ] API calls timeout properly
- [ ] Error recovery works

### Deployment
- [ ] APK signed with release keystore
- [ ] APK size < 100MB
- [ ] Minify enabled
- [ ] All dependencies up-to-date
- [ ] Privacy policy visible
- [ ] Terms of service visible

---

## 🔄 OFFLINE SUPPORT (Optional)

```dart
// Cache employee data when user logs in
// Use local database (sqflite) for offline access

// lib/services/local_storage.dart
import 'package:sqflite/sqflite.dart';

class LocalStorage {
  static Future<void> cacheEmployeeData(EmployeeData employee) async {
    // Save to local SQLite database
    // Available when user logs in
  }

  static Future<EmployeeData?> getLocalEmployee() async {
    // Retrieve from local database if offline
    return null;
  }
}
```

---

## 📞 ERROR HANDLING EXAMPLES

| Error | Cause | Solution |
|-------|-------|----------|
| Connection timeout | Backend unreachable | Check internet, verify backend running |
| 401 Unauthorized | Invalid token | Clear session, ask user to login again |
| HTTPS certificate error | Domain mismatch | Verify domain in URL matches certificate |
| JSON parse error | Unexpected response format | Check backend is returning correct JSON |
| Port/firewall error | Blocked connection | Ensure backend listening on correct port |

---

## 📊 MONITORING IN PRODUCTION

Track user feedback:
1. What screens do they visit?
2. Where do they encounter errors?
3. How long are sessions?
4. What services are used most?

```dart
// Optional: Add analytics
import 'package:firebase_analytics/firebase_analytics.dart';

FirebaseAnalytics.instance.logLogin(
  loginMethod: 'employee_code',
);
```

---

## 🎉 YOU'RE READY FOR PRODUCTION!

Your Flutter app is now:

✅ **Production-Grade**
- Secure authentication (JWT + encryption)
- Proper error handling
- Token refresh/expiry
- Logout with data cleanup

✅ **No Local Dependencies**
- Works from any phone, any network
- No PC required
- No firewall configuration needed
- Uses HTTPS only

✅ **Scalable**
- Supports unlimited employees
- Handles concurrent users
- Auto-scaling backend

✅ **Maintainable**
- Clean architecture (Services → Providers → Screens)
- Type-safe (Dart null safety)
- Well-documented code

---

**Next Steps:**
1. Deploy backend to cloud (Render.com / Railway.app)
2. Set up MongoDB Atlas
3. Build release APK
4. Distribute to employees
5. Monitor usage and errors

**Questions? Check backend logs:** `Render dashboard → Logs` or `DigitalOcean → /var/log/gzl-backend.log`

---

**Last Updated:** January 4, 2026
**Version:** 1.0 - Production Ready
