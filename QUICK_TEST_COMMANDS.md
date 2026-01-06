# Quick Test Commands - Backend Verification

## After Setting Environment Variables in Render

### Test 1: Health Endpoint (Basic Test)
```powershell
curl.exe -i https://gzl-auth-backend.onrender.com/health
```

**✅ Expected (Server Working):**
```
HTTP/2 200
...
{"status":"OK","timestamp":"2024-01-15T..."}
```

**❌ Not Expected (Server Not Running):**
```
HTTP/2 404
...
plain text error page
```

---

### Test 2: Login Endpoint (Authentication Test)
```powershell
curl.exe -X POST https://gzl-auth-backend.onrender.com/api/auth/login `
  -H "Content-Type: application/json" `
  -d '{"code":"test_code","password":"test","service":"pos"}'
```

**✅ Expected (Server Running, even with wrong credentials):**
```json
{
  "success": false,
  "message": "Invalid credentials"
}
```

**❌ Not Expected:**
```
404 plain text
```

---

### Test 3: Verify Database Connection (From Logs)
In Render Dashboard → Logs, look for:

```
✅ MongoDB connected successfully
✅ Routes mounted: /api/auth, /api/employees
🚀 GZL Auth Backend Server running
✅ Server ready to handle authentication requests
```

---

### Test 4: Check Environment Variables Are Set
In Render Dashboard → Settings → Environment, confirm these exist:
- [ ] MONGODB_URI (starts with mongodb+srv://)
- [ ] JWT_SECRET (32+ characters)
- [ ] JWT_REFRESH_SECRET (32+ characters)

---

## Testing Order

1. **First:** Add env vars to Render
2. **Wait:** 2-3 minutes for redeploy
3. **Check:** Render Logs for startup messages
4. **Test:** Health endpoint
5. **If health works:** Test login endpoint
6. **If both work:** Backend is ready for Flutter

---

## Troubleshooting One-Liner Tests

```powershell
# Simple request without response body (just headers)
curl.exe -i https://gzl-auth-backend.onrender.com/health

# Request with response body (pretty JSON if possible)
curl.exe https://gzl-auth-backend.onrender.com/health | ConvertFrom-Json | ConvertTo-Json

# Check response status code only
(curl.exe -i https://gzl-auth-backend.onrender.com/health).Split([Environment]::NewLine)[0]

# Full request with error details
curl.exe -v https://gzl-auth-backend.onrender.com/health
```

---

## Service Name

**Important:** Your backend service is called:
```
gzl-auth-backend.onrender.com
```

**NOT:**
```
gzl-pos-mobil.onrender.com
```

Make sure Flutter app uses the correct URL!
