# 🎯 Quick Deploy to Render (5 Minutes)

## TL;DR - Deploy Backend in 5 Steps

### Step 1: Push Code to GitHub
```bash
cd c:\Users\PC\Desktop\ssm\gzl_auth_backend
git add .
git commit -m "Deploy to Render"
git push origin main
```

### Step 2: Go to Render
- Visit **https://render.com**
- Sign up with GitHub
- Click **New Web Service**
- Select your `gzl_auth_backend` repo

### Step 3: Configure Service
```
Name: gzl-auth-backend
Environment: Node
Build Command: npm install
Start Command: npm start
Instance Type: Free (or Starter)
```

### Step 4: Add Environment Variables
Click **Environment Variables** and add:

```
NODE_ENV=production
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/gzl_auth
JWT_SECRET=your_generated_secret_here
JWT_REFRESH_SECRET=your_refresh_secret_here
JWT_EXPIRY=8h
LOG_LEVEL=info
CORS_ORIGIN=https://gzl-auth-backend.onrender.com
```

**Get MongoDB URI from Atlas:**
- MongoDB Atlas → Your Cluster → Connect → Drivers → Copy string
- Replace `<username>` and `<password>` with Atlas user

**Generate JWT secrets:**
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### Step 5: Deploy
Click **Create Web Service** → Wait 2-5 minutes → 🟢 Live!

---

## ✅ Verify Backend is LIVE

### Test 1: Browser
Open in browser:
```
https://your-render-url.onrender.com/health
```

Should see:
```json
{"status":"OK","timestamp":"2026-01-04T10:30:00Z"}
```

### Test 2: Login Test
```bash
curl -X POST https://your-render-url.onrender.com/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "code": "EMP-001",
    "password": "SecurePass123",
    "service": "SUPERMARCHE"
  }'
```

Should return:
```json
{
  "success": true,
  "token": "eyJhbGc...",
  "employee": {"code": "EMP-001", ...}
}
```

### Test 3: Phone
On your Android phone:
- Open browser
- Go to: `https://your-render-url.onrender.com/health`
- Should load ✅

---

## 📌 Your Production URL

Once deployed, your backend is at:
```
https://your-service-name.onrender.com
```

**Save this URL!** You'll use it in the Flutter APK.

---

## 🚀 Next: Build Flutter APK

```bash
flutter build apk --release \
  --dart-define=FLAVOR=prod \
  --dart-define=API_BASE_URL=https://your-render-url.onrender.com
```

Then distribute `build/app/outputs/flutter-apk/app-release.apk` to employees.

---

## ❌ Common Issues

| Issue | Fix |
|-------|-----|
| 502 Bad Gateway | Check Render logs; verify `npm start` works locally |
| CORS Error | Update `CORS_ORIGIN` in Render to your Render URL |
| MongoDB fails | Add Render IP to Atlas Network Access (0.0.0.0/0) |
| Token generation fails | Generate new JWT_SECRET and update Render env |

See **DEPLOY_ONLINE_STEP1.md** for full troubleshooting.

