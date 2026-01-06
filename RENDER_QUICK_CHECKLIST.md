# ⚡ RENDER DEVOPS - QUICK ACTION CHECKLIST

## 🎯 DO THIS RIGHT NOW (In Order)

### ACTION 1: Verify Service Type (2 minutes)

**Go to:** https://dashboard.render.com

**Look for:** Service named `gzl-auth-backend` (or similar)

**Check:** Top-left corner shows `(Web Service)` NOT `(Static Site)`

✅ **If Web Service:** Continue to ACTION 2  
❌ **If Static Site:** STOP - Delete it and create Web Service instead

---

### ACTION 2: Verify Build & Start Commands (2 minutes)

**Click:** Settings tab (right side)

**Scroll:** Find "Build & Deploy" section

**Check:**
```
Build Command:  npm install     ✅
Start Command:  npm start       ✅
```

✅ **If correct:** Continue to ACTION 3  
❌ **If wrong:** Click "Edit" and fix them, then Save

---

### ACTION 3: Check Environment Variables Exist (3 minutes)

**Click:** Settings tab

**Scroll:** Find "Environment" section (below Build & Deploy)

**Count variables:**
- [ ] NODE_ENV
- [ ] PORT
- [ ] MONGODB_URI ⚠️ CRITICAL
- [ ] JWT_SECRET ⚠️ CRITICAL
- [ ] JWT_REFRESH_SECRET ⚠️ CRITICAL
- [ ] CORS_ORIGIN
- [ ] JWT_EXPIRY
- [ ] LOG_LEVEL

✅ **If all 8 present:** Continue to ACTION 4  
❌ **If any missing:** Click "Add Environment Variable" and add them

---

### ACTION 4: Verify Secrets Are Set (2 minutes)

**Check MONGODB_URI:**
- Not blank ✅
- Looks like: `mongodb+srv://username:password@cluster.mongodb.net/...` ✅

**Check JWT_SECRET:**
- Not blank ✅
- 32+ characters long ✅
- Not just "secret" or "password" ✅

**Check JWT_REFRESH_SECRET:**
- Not blank ✅
- 32+ characters long ✅

✅ **If all set:** Continue to ACTION 5  
❌ **If any blank:** Add them (see RENDER_CONFIG_REFERENCE.md for how to get/generate)

---

### ACTION 5: Restart Service (2 minutes)

**Click:** Settings tab

**Scroll:** Bottom of page

**Find:** "Restart Service" button (red or yellow)

**Click:** Restart Service

**Wait:** 2-3 minutes (watch service status)

✅ **If status turns 🟢 Live:** Continue to ACTION 6  
❌ **If status stays 🔴 Failed:** Go to ACTION 6 anyway (check logs)

---

### ACTION 6: Check Startup Logs (3 minutes)

**Click:** Logs tab

**Scroll:** To bottom (most recent logs)

**Look for:**
```
✅ MongoDB connected successfully
✅ Routes mounted: /api/auth, /api/employees
✅ Server ready to handle authentication requests
```

✅ **If you see all three:** Backend is working! Go to ACTION 7  
❌ **If you see errors:** Note them (see RENDER_DEVOPS_GUIDE.md for fixes)

---

### ACTION 7: Test Health Endpoint (2 minutes)

**Open browser:** Type in address bar:
```
https://gzl-auth-backend.onrender.com/health
```

**Look at page:** Should show JSON:
```json
{"status":"OK","timestamp":"2026-01-05T..."}
```

✅ **If you see JSON:** Backend is ALIVE! Go to ACTION 8  
❌ **If you see "Not Found" text:** Service is still down, check logs again

---

### ACTION 8: Check Service Name vs App Config (5 minutes)

**Know this:**
- Render service name: `gzl-auth-backend`
- Mobile app points to: `https://gzl-pos-mobil.onrender.com`
- **These don't match!**

**Fix ONE of these:**

**Option A: Update Flutter config (Recommended)**
- Edit: `lib/config/api_config.dart`
- Change: `defaultValue: 'https://gzl-auth-backend.onrender.com'`
- Rebuild: `flutter build apk --release`

**Option B: Rename Render service**
- Render Settings → Change service name to `gzl-pos-mobil`
- Auto-redeploys
- URL becomes: `https://gzl-pos-mobil.onrender.com`

✅ **Do one of these:** Continue to ACTION 9

---

### ACTION 9: Test Again (2 minutes)

**After choosing Option A or B:**

**Test health again:**
```
https://gzl-auth-backend.onrender.com/health
(or https://gzl-pos-mobil.onrender.com/health if you renamed)
```

✅ **If JSON response:** SUCCESS! Render is configured correctly  
❌ **If 404:** URL mismatch still exists, check service name

---

## ✅ IF YOU COMPLETED ALL 9 ACTIONS

**Result:**
- ✅ Service type is Web Service
- ✅ Build/Start commands correct
- ✅ All environment variables set
- ✅ MONGODB_URI and JWT_SECRET configured
- ✅ Service is 🟢 Live
- ✅ Logs show successful startup
- ✅ Health endpoint returns 200 OK
- ✅ Service name matches app config

**Your backend is now properly configured on Render!**

---

## 🚨 IF YOU GET STUCK

### Symptom: Service shows 🔴 Failed

**Check logs (ACTION 6):**

If logs say:
- `MongoDB connection failed` → Fix MONGODB_URI
- `JWT_SECRET missing` → Set JWT_SECRET
- `Cannot find module 'express'` → Check build logs, rebuild

---

### Symptom: Health endpoint returns 404 text

**Service is NOT running:**
1. Check service status is 🟢 Live
2. Check Logs for startup errors
3. Check MONGODB_URI is set (most common issue)
4. Restart service

---

### Symptom: Mobile app still gets 404

**Three possibilities:**
1. Service name doesn't match app URL (ACTION 8)
2. Service is still down (check Logs)
3. App is hitting wrong URL (check Flutter config)

---

## 📞 REFERENCE DOCUMENTS

For detailed explanations, see:
- **RENDER_DEVOPS_GUIDE.md** - Full guide with all details
- **RENDER_CONFIG_REFERENCE.md** - How to get MONGODB_URI, generate JWT_SECRET
- **BACKEND_DIAGNOSTIC_RENDER.md** - Troubleshooting guide
- **BACKEND_QUICK_FIX.md** - Quick summary

---

## ⏱️ TIME ESTIMATE

- **All 9 actions:** 25-30 minutes
- **If you hit errors:** Add 10-15 minutes for troubleshooting
- **Total:** 30-45 minutes max

---

**Start with ACTION 1. Don't skip steps.**
