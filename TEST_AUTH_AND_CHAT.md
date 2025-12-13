# Testing Authentication & AI Chat

## Quick Test Setup

### Option 1: Create Test User with Session

```bash
# Run this to create a test user and session
mongosh --eval "
use('gwan_db');

// Get an existing seeded user
var user = db.users.findOne({email: 'alex.demo@example.com'});

if (!user) {
  print('No users found. Run seed script first: python /app/backend/seed_data.py');
} else {
  // Create a test session token
  var sessionToken = 'test_session_' + Date.now();
  
  db.user_sessions.insertOne({
    user_id: user.user_id,
    session_token: sessionToken,
    expires_at: new Date(Date.now() + 7*24*60*60*1000),
    created_at: new Date()
  });
  
  print('✅ Test session created!');
  print('');
  print('📋 Copy this command and run in BROWSER CONSOLE:');
  print('');
  print('document.cookie=\"session_token=' + sessionToken + '; path=/; max-age=604800\"; window.location.href=\"/\";');
  print('');
  print('User: ' + user.name + ' (' + user.email + ')');
}
"
```

### Option 2: Full Google OAuth Test

1. Go to: `https://your-preview-url/login`
2. Click "Continue with Google"
3. Sign in with Google
4. Should redirect back with session

---

## Testing AI Chat

### After logging in:

1. **Home Page**: Click floating Gwan icon (bottom right)
2. **Send test message**: "Hi Gwan! How am I doing with my goals?"
3. **Expected**: Real AI response that mentions YOUR actual goals

**Verify AI is Working:**
- ❌ Template: "I'm here for you! What's on your mind?"
- ✅ Real AI: "Hey Alex! Looking at your Morning Workout and Meditation goals..."

### Test Chat Persistence:

1. Send multiple messages
2. AI should remember conversation context
3. Responses should be unique each time

---

## Troubleshooting

### Chat Still Shows Templates?

**Check Backend Logs:**
```bash
tail -f /var/log/supervisor/backend.err.log
```

**Test Backend Directly:**
```bash
# Get your session token from MongoDB
TOKEN=$(mongosh --quiet --eval "use('gwan_db'); db.user_sessions.findOne({},{_id:0,session_token:1}).session_token")

# Test chat endpoint
curl -X POST http://localhost:8001/api/chat/message \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"message": "Hello Gwan!", "history": []}'
```

**Check Anthropic Key:**
```bash
grep ANTHROPIC /app/backend/.env
```

### Onboarding Keeps Appearing?

**Check User's onboardingComplete Status:**
```bash
mongosh --eval "
use('gwan_db');
db.users.find({}, {_id:0, name:1, email:1, onboardingComplete:1}).pretty();
"
```

**Manually Mark Complete:**
```bash
mongosh --eval "
use('gwan_db');
db.users.updateOne(
  {email: 'your-email@example.com'},
  {\$set: {onboardingComplete: true}}
);
print('✅ Onboarding marked complete');
"
```

### Goals Not Loading?

**Check Browser Console** (F12):
- Look for API errors
- Check Network tab for `/api/goals` request

**Check Database:**
```bash
mongosh --eval "
use('gwan_db');
print('Goals in database:');
db.goals.find({}, {_id:0, name:1, user_id:1, emoji:1}).pretty();
"
```

---

## What Should Happen

### First Time Login (New User):
1. Login with Google → AuthCallback
2. Onboarding: Name, Avatar, First Goal
3. Complete → `onboardingComplete: true` in DB
4. Home page with your goal

### Returning User:
1. Login → AuthCallback
2. ✅ Loads existing user from DB
3. ✅ Skips onboarding (already complete)
4. ✅ Loads your goals from DB
5. ✅ Home page with all your data

### Chat Flow:
1. Click Gwan icon
2. Type message
3. Frontend calls `/api/chat/message` with history
4. Backend calls Anthropic with user context
5. Real AI response appears

---

## Success Checklist

- [ ] Can login with Google
- [ ] Onboarding appears ONLY ONCE
- [ ] Goals persist after reload
- [ ] Chat uses real AI (unique responses)
- [ ] AI mentions your actual goals
- [ ] Conversation has context memory
- [ ] No template responses in chat
