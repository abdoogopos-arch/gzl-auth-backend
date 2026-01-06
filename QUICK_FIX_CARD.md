# QUICK REFERENCE - BACKEND FIX

**Status:** ❌ Express not running (Missing env vars)
**Fix Time:** 13 minutes
**Difficulty:** Easy (configuration only)

---

## THE PROBLEM IN 3 SENTENCES

1. You request `/health` endpoint on your backend
2. Server returns HTTP 404 plain text (not JSON 200)
3. This proves Express is NOT running

---

## WHY IT'S BROKEN IN 3 SENTENCES

1. `config/index.js` validates: MONGODB_URI, JWT_SECRET, JWT_REFRESH_SECRET exist
2. They are NOT set in Render environment
3. Validation fails → process exits → app.listen() never runs

---

## THE FIX IN 3 STEPS

**Step 1:** Get 3 values:
- `MONGODB_URI` from MongoDB Atlas
- `JWT_SECRET` = random 32+ chars
- `JWT_REFRESH_SECRET` = different random 32+ chars

**Step 2:** Add to Render:
- Render → gzl-auth-backend → Settings → Environment
- Click "Add Environment Variable" 3 times
- Paste the 3 values

**Step 3:** Verify:
- Wait 3 minutes for redeploy
- Test: `curl https://gzl-auth-backend.onrender.com/health`
- Should return: `{"status":"OK"}`

---

## DETAILED FIX

### GET VALUES (5 minutes)

**MONGODB_URI:**
```
1. MongoDB Atlas → Database → Connect
2. Click Drivers → Node.js
3. Copy connection string
4. Replace <username>, <password>, <cluster> with your actual values
5. Example: mongodb+srv://admin:Pass%40@cluster0.abc.mongodb.net/gzl_auth?...
```

**JWT_SECRET & JWT_REFRESH_SECRET:**
```
PowerShell:
$s = -join ((65..90) + (97..122) + (48..57) | Get-Random -Count 32 | % {[char]$_})
Write-Host $s

Do this 2 times, copy each result
```

### ADD TO RENDER (5 minutes)

```
1. https://dashboard.render.com
2. Click: gzl-auth-backend
3. Click: Settings tab
4. Scroll: To "Environment" section
5. Click: "Add Environment Variable"
6. Enter: KEY = MONGODB_URI, VALUE = [your connection string]
7. Click: "Add Environment Variable" (repeat for JWT_SECRET)
8. Enter: KEY = JWT_SECRET, VALUE = [random string 1]
9. Click: "Add Environment Variable" (repeat for JWT_REFRESH_SECRET)
10. Enter: KEY = JWT_REFRESH_SECRET, VALUE = [random string 2]
11. Click: SAVE (at bottom right)
```

### WAIT & TEST (3 minutes)

```
1. Click: Logs tab
2. Wait for: "Your service is live" message
3. Run: curl.exe https://gzl-auth-backend.onrender.com/health
4. Expect: {"status":"OK","timestamp":"..."}
```

---

## PROOF OF SUCCESS

```
curl.exe https://gzl-auth-backend.onrender.com/health

✅ Success:
HTTP/2 200
content-type: application/json
{"status":"OK","timestamp":"2026-01-05T14:30:45.123Z"}

❌ Still broken:
HTTP/2 404
content-type: text/html
```

---

## WHAT IF IT DOESN'T WORK

| Symptom | Fix |
|---------|-----|
| Still 404 after waiting | Wait 5 more minutes, check Logs |
| Logs say "Missing env variables" | Go to Settings → Environment, verify all 3 variables are there |
| Logs say "MongoDB connection failed" | Verify MONGODB_URI has actual username, password, cluster name |
| Password has @ or ! or special chars | Replace @ with %40, ! with %21 in connection string |

---

## VERIFICATION COMMANDS

```powershell
# Test 1: Health endpoint
curl.exe https://gzl-auth-backend.onrender.com/health

# Test 2: Login endpoint
$body = '{"code":"EMP-001","password":"test","service":"SUPERMARCHE"}'
curl.exe -X POST https://gzl-auth-backend.onrender.com/api/auth/login `
  -H "Content-Type: application/json" -d $body

# Expected: JSON response (not 404)

# Test 3: Check if Express is running
curl.exe -i https://gzl-auth-backend.onrender.com/health | Select-Object -First 5
# Expected first line: HTTP/2 200 (not HTTP/2 404)
```

---

## KEY POINTS

- ✅ Code is correct (no code changes needed)
- ✅ Render configuration is correct (build/start commands fine)
- ❌ Environment variables are missing (must add 3)
- ✅ This is a 5-minute fix (configuration only)
- ✅ After fix, backend will be production-ready

---

## NEXT STEPS

1. Start "GET VALUES" section immediately
2. Add values to Render
3. Test with curl
4. Done

No Flutter changes needed until backend is verified working.

---

**Time to working backend: 13 minutes from now**
