# Chimera Login & Routing Diagnostic Summary

## Current Status

### What We Fixed
1. ✅ **ProtectedRoute** - Now checks localStorage as fallback during hydration
2. ✅ **AuthCallback** - Simplified with 100ms delay for localStorage
3. ✅ **Login Page** - Cleaned up unnecessary hasHydrated logic
4. ✅ **Backend HTML Redirect** - Changed from HTTP 302 to HTML redirect
5. ✅ **Dev Bypass Button** - Added for testing routing without OAuth

### What Still Needs Testing
1. ❓ **Actual Google OAuth Flow** - Need to test real login
2. ❓ **Database Schema** - Needs to be applied in Supabase
3. ❓ **API Endpoints** - Need valid JWT to work

## The Full Flow

### Login Flow:
```
1. User clicks "Continue with Google"
   ↓
2. Redirects to: http://localhost:5000/api/auth/google
   ↓
3. Google OAuth consent screen
   ↓
4. Google redirects to: http://localhost:5000/api/auth/google/callback
   ↓
5. Backend creates user in Supabase auth.users table
   ↓
6. Backend saves Google tokens to user_tokens table
   ↓
7. Backend generates JWT token
   ↓
8. Backend sends HTML page that redirects to:
   http://localhost:5173/auth/callback?token=JWT&user={...}
   ↓
9. Frontend AuthCallback component:
   - Parses token and user from URL
   - Saves to Zustand store
   - Store auto-persists to localStorage
   - Waits 100ms
   - Navigates to /inbox
   ↓
10. ProtectedRoute checks:
    - Store token? ✅ Allow
    - LocalStorage token? ✅ Allow
    - Neither? ❌ Redirect to /login
   ↓
11. Inbox loads and makes API calls:
    - POST /api/sync/trigger - Start Gmail sync
    - GET /api/threads - Fetch threads
```

### API Endpoints (All require JWT auth):

**Authentication:**
- GET /api/auth/google - Start OAuth
- GET /api/auth/google/callback - OAuth callback
- GET /api/auth/me - Get current user

**Sync:**
- POST /api/sync/trigger?maxResults=50 - Trigger Gmail sync
- GET /api/sync/status - Get sync job status

**Threads:**
- GET /api/threads?limit=50&offset=0 - List threads
- GET /api/threads/:id - Get single thread
- GET /api/threads/:id/summary?type=scribe - Get summary
- POST /api/threads/:id/summarize - Generate scribe summary
- POST /api/threads/:id/deep-analyze - Generate council summary
- PATCH /api/threads/:id/mark-read - Mark as read
- POST /api/threads/:id/archive - Archive thread

## Database Requirements

The backend expects these tables in Supabase:

1. **auth.users** (Supabase built-in)
   - Created via `supabase.auth.admin.createUser()`

2. **user_tokens** (Custom table)
   - Stores Google OAuth tokens (access_token, refresh_token)
   - Columns: user_id, provider, access_token, refresh_token, expires_at

3. **threads** (Custom table)
   - Stores email thread metadata
   - Columns: user_id, gmail_thread_id, subject, snippet, participants, labels, last_message_at, unread, starred

4. **emails** (Custom table)
   - Stores individual emails within threads
   - Columns: thread_id, gmail_message_id, from_email, from_name, to_emails, subject, body_text, body_html, timestamp

5. **summaries** (Custom table)
   - Stores AI-generated summaries
   - Columns: thread_id, type (scribe/council), content, word_count, agent_metadata

**⚠️ CRITICAL:** Run `database-migration.sql` in Supabase SQL Editor!

## Troubleshooting Steps

### Step 1: Apply Database Schema
```sql
-- Run database-migration.sql in Supabase SQL Editor
-- This creates all required tables with correct column names
```

### Step 2: Test Google Login
1. Clear localStorage: `localStorage.clear()`
2. Click "Continue with Google"
3. Watch browser console for logs
4. Watch backend terminal for logs
5. Should see AuthCallback logs if redirect works

### Step 3: Check What's Failing

If you get stuck at login page:
- Check backend logs - is redirect being sent?
- Check browser Network tab - is /auth/callback being hit?
- Check console - any AuthCallback logs?

If you reach inbox but see errors:
- Check Network tab - which API call is failing?
- Check response - 401 = bad token, 404 = missing endpoint, 500 = server error
- Check backend logs - are requests reaching the server?

### Step 4: Debug with Dev Bypass

The dev bypass button creates a fake token that won't work for API calls, but will test routing:

1. Click "[DEV] Bypass Login"
2. Should navigate to /inbox
3. Inbox will load but API calls will fail
4. This confirms routing works, just need real token

## Expected Behavior After Fixes

✅ **Login Page → OAuth → Callback → Inbox**
- Should redirect seamlessly
- No login loop
- No blank screens

✅ **Inbox Page**
- Should load (even if empty)
- Should show "Syncing..." state
- Should display errors clearly if API fails

## Common Issues & Solutions

### "Login loop" - redirects back to login
**Cause:** ProtectedRoute not finding token during hydration
**Fix:** ✅ Already fixed - now checks localStorage as fallback

### "Blank screen after login"
**Cause:** AuthCallback component not rendering
**Fix:** ✅ Changed to HTML redirect instead of HTTP 302

### "401 Unauthorized on API calls"
**Cause:** JWT token invalid or expired
**Solution:**
- Check backend JWT_SECRET matches
- Check token is being sent in Authorization header
- Check user exists in database

### "Database errors"
**Cause:** Tables don't exist or have wrong schema
**Solution:** Run database-migration.sql

### "Can't sync emails"
**Cause:** Google OAuth tokens not saved or expired
**Solution:**
- Check user_tokens table has refresh_token
- Check expires_at is in future
- Check Google API credentials are correct

## Next Steps

1. ✅ Run `database-migration.sql` in Supabase
2. 🔄 Test actual Google login
3. 🔄 Verify inbox loads
4. 🔄 Test email sync
5. 🔄 Test AI summaries

## Environment Variables Checklist

Backend (.env):
- ✅ SUPABASE_URL
- ✅ SUPABASE_SERVICE_KEY
- ✅ GOOGLE_CLIENT_ID
- ✅ GOOGLE_CLIENT_SECRET
- ✅ GOOGLE_CALLBACK_URL
- ✅ JWT_SECRET
- ✅ FRONTEND_URL
- ❓ AI_SERVICE_URL (for summaries)
- ❓ REDIS_HOST (for Bull queue)

Frontend (.env):
- ✅ VITE_API_URL=http://localhost:5000
