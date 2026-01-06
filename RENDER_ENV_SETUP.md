# Render Environment Variables Setup - CRITICAL

> **STATUS:** This is the step that was causing 404 errors. Express was not starting because MONGODB_URI was missing.

## Problem Diagnosed

Your backend returns **404 plain text** (not JSON) because Express never starts. This happens because:

1. ❌ `connectDB()` was called synchronously without `await`
2. ❌ MONGODB_URI environment variable was not set in Render
3. ❌ Connection failed, `process.exit(1)` killed the service
4. ❌ `app.listen()` never reached - Express never started
5. ❌ Render returns default 404 page instead of Express routes

## Solution: Set Environment Variables in Render

### Step 1: Go to Render Dashboard

1. Open: https://dashboard.render.com
2. Find: **gzl-auth-backend** (Web Service)
3. Click on it to open the service details

### Step 2: Navigate to Environment Settings

1. Click **Settings** in the top menu
2. Scroll down to **Environment**
3. Click **Add Environment Variable**

### Step 3: Add Required Variables

Add these **three variables** (must be exact):

#### Variable 1: MONGODB_URI
```
Key:   MONGODB_URI
Value: mongodb+srv://USERNAME:PASSWORD@CLUSTER.mongodb.net/gzl_auth?retryWrites=true&w=majority
```

**How to get this:**
1. Go to MongoDB Atlas: https://cloud.mongodb.com
2. Database → Connect → Drivers → copy connection string
3. Replace `<USERNAME>`, `<PASSWORD>`, `<CLUSTER>` with your actual values
4. Paste into Render

**Example (NOT real credentials):**
```
mongodb+srv://admin:MySecurePass123@cluster0.abc123.mongodb.net/gzl_auth?retryWrites=true&w=majority
```

#### Variable 2: JWT_SECRET
```
Key:   JWT_SECRET
Value: aB3cD9eF2gH4iJ5kL6mN7oP8qR9sT0u1vW2xY3z
```

**How to generate:**
- Use this online tool: https://www.uuidgenerator.net/ (copy the UUID, remove hyphens, repeat it twice)
- OR use terminal: `openssl rand -hex 32`
- OR just use a strong random string: `YourVerySecureRandomStringOf32CharactersOrMore123456789`

**IMPORTANT:** Use a different random string than your original placeholder. At least 32 characters.

#### Variable 3: JWT_REFRESH_SECRET
```
Key:   JWT_REFRESH_SECRET
Value: zY8xW7vU6tS5rQ4pO3nM2lK1jI0hG9f8eD7cC6bB5aA4
```

**How to generate:**
- Use a different random string than JWT_SECRET
- Same requirements: 32+ characters, random, alphanumeric

### Step 4: Verify and Deploy

1. After adding all 3 variables, click **Save**
2. Render auto-deploys when environment variables change
3. Wait 2-3 minutes for new build to complete
4. Check the **Logs** tab - you should see:
   ```
   🔄 Initializing database connection...
   ✅ MongoDB connected successfully
   ✅ Routes mounted: /api/auth, /api/employees
   🚀 GZL Auth Backend Server running
   ```

### Step 5: Test the Server

Run this command in Windows Terminal/PowerShell:

```powershell
# Test if health endpoint returns JSON (not plain text)
curl.exe -i https://gzl-auth-backend.onrender.com/health

# Expected response (HTTP 200, JSON):
# HTTP/2 200
# {
#   "status": "OK",
#   "timestamp": "2024-01-15T10:30:45.123Z"
# }
```

If you get **JSON response with status 200** → ✅ **Backend is now working!**

If you get **404 plain text** → ❌ Environment variables not set correctly (go back to Step 1-3)

## What These Variables Do

| Variable | Purpose | Format |
|----------|---------|--------|
| `MONGODB_URI` | Connects to MongoDB Atlas database | Connection string with credentials |
| `JWT_SECRET` | Signs authentication tokens | 32+ random characters |
| `JWT_REFRESH_SECRET` | Signs refresh tokens | 32+ random characters |

## Security Notes

⚠️ **NEVER**:
- Commit these values to GitHub
- Share with anyone
- Use simple passwords like "password123"
- Reuse across multiple services

✅ **DO**:
- Use strong random strings
- Store securely in Render dashboard only
- Rotate periodically in production
- Use MongoDB Atlas IP allowlist (add Render IPs)

## Troubleshooting

### If health endpoint still returns 404:

1. Check Render Logs for errors:
   - "MONGODB_URI is not set" → Add the variable
   - "Cannot connect to MongoDB" → Verify connection string is correct
   - "IP not whitelisted" → Go to MongoDB Atlas, add Render IP

2. Check variables are saved:
   - Render Dashboard → Settings → Environment
   - Confirm all 3 variables appear with values (not blank)

3. Wait for deployment to complete:
   - Render Logs should show "Your service is live"
   - New deployment should appear in "Recent Deployments"

### If you get "Connection timeout" error:

This means MongoDB Atlas is not accepting connections from Render:

1. Go to MongoDB Atlas
2. Network Access → IP Allowlist
3. Add Render's IP:
   - Either add Render service's public IP
   - Or add `0.0.0.0/0` for testing (NOT production)

### If JWT_SECRET errors appear:

1. Ensure both JWT_SECRET and JWT_REFRESH_SECRET are set (not just one)
2. Both must be 32+ characters
3. They must be different from each other
4. Save and let Render redeploy

## Next Step

Once health endpoint returns JSON 200:
1. ✅ Backend is working
2. Update Flutter app to use `https://gzl-auth-backend.onrender.com`
3. Rebuild mobile APK
4. Test login from Flutter app

See: [FLUTTER_FINAL_FIX.md](FLUTTER_FINAL_FIX.md) for mobile app changes.
