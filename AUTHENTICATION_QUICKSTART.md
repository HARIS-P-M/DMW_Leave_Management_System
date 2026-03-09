# Authentication Features - Quick Start Guide

## 🎉 What's New

Your DMW Leave Management System now has two powerful authentication features:

1. **Forgot Password** ✉️ - Users can reset their password via email
2. **Google OAuth** 🔐 - Sign up and login with Google account

---

## 🚀 Quick Setup (5 Minutes)

### Step 1: Install Backend Dependencies

```bash
cd backend
npm install nodemailer passport passport-google-oauth20 express-session
```

### Step 2: Configure Environment Variables

Add these to your `backend/.env` file:

```env
# Frontend URL
FRONTEND_URL=http://localhost:8100

# Email Configuration (Gmail)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USERNAME=your-email@gmail.com
EMAIL_PASSWORD=your-gmail-app-password
EMAIL_FROM_NAME=DMW Leave Management

# Google OAuth (Get from console.cloud.google.com)
GOOGLE_CLIENT_ID=your-client-id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your-client-secret
GOOGLE_CALLBACK_URL=http://localhost:5000/api/auth/google/callback

# Session Secret
SESSION_SECRET=dmw-leave-management-secret-key-2026
```

### Step 3: Setup Gmail App Password

1. Go to https://myaccount.google.com/
2. Enable 2-Step Verification
3. Go to https://myaccount.google.com/apppasswords
4. Generate an App Password for "Mail"
5. Copy the 16-character password (no spaces)
6. Use it in `EMAIL_PASSWORD`

### Step 4: Setup Google OAuth

1. Go to https://console.cloud.google.com/
2. Create a project or select existing
3. Enable "Google+ API"
4. Create OAuth 2.0 credentials (Web application)
5. Add authorized redirect URI: `http://localhost:5000/api/auth/google/callback`
6. Copy Client ID and Client Secret to `.env`

### Step 5: Start Your Servers

```bash
# Terminal 1 - Backend
cd backend
npm run dev

# Terminal 2 - Frontend  
npm start
```

---

## ✅ Test the Features

### Test Forgot Password

1. Go to http://localhost:8100/login
2. Click "Forgot Password?"
3. Enter your email
4. Check your inbox (might be in spam)
5. Click the reset link
6. Enter new password
7. Login with new password

### Test Google OAuth

1. Go to http://localhost:8100/login
2. Click "Continue with Google"
3. Select your Google account
4. You're automatically logged in!

---

## 📁 New Files Created

### Backend (4 files)
- `backend/models/Employee.js` - Updated with OAuth fields
- `backend/controllers/authController.js` - Added forgot/reset password, Google OAuth
- `backend/routes/authRoutes.js` - Added new auth routes
- `backend/config/passport.js` - Google OAuth configuration
- `backend/utils/sendEmail.js` - Email utility
- `backend/server.js` - Updated with passport middleware

### Frontend (8 files)
- `src/components/ForgotPassword.tsx` - Forgot password component
- `src/components/ForgotPassword.css` - Styling
- `src/pages/ResetPassword.tsx` - Reset password page
- `src/pages/ResetPassword.css` - Styling
- `src/pages/GoogleAuthSuccess.tsx` - OAuth callback handler
- `src/pages/GoogleAuthSuccess.css` - Styling
- `src/pages/Login.tsx` - Updated with new buttons
- `src/pages/Signup.tsx` - Updated with Google OAuth
- `src/App.tsx` - Added new routes

---

## 🔐 Security Features

### Forgot Password
- ✅ Tokens expire after 10 minutes
- ✅ One-time use tokens (auto-deleted)
- ✅ Tokens hashed (SHA-256) in database
- ✅ Email confirmation after reset
- ✅ Prevents reset for OAuth accounts

### Google OAuth
- ✅ OAuth 2.0 protocol
- ✅ No password stored for OAuth users
- ✅ Automatic account linking by email
- ✅ Secure session management

---

## 🎨 UI Features

### Login Page
- "Forgot Password?" link
- "Continue with Google" button
- Clean divider ("OR")
- Google icon branding

### Signup Page
- "Sign up with Google" button
- Same professional styling
- OAuth error handling

### Forgot Password
- Beautiful card design
- Email validation
- Success confirmation
- Link expiry notice

### Reset Password
- Password strength indicator
- Show/hide password toggle
- Success animation
- Auto-redirects to login

---

## 📧 Email Templates

Beautiful HTML emails are sent for:
1. **Password Reset Request** - With reset link and 10-minute expiry notice
2. **Password Reset Confirmation** - Confirming successful password change

Emails include:
- DMW branding
- Professional styling
- Clear instructions
- Security warnings

---

## 🌐 Google OAuth Account Creation

When a user signs up with Google:

```javascript
{
  employeeId: "EMP1732526400000",  // Auto-generated
  name: "John Doe",                 // From Google
  email: "john@gmail.com",          // From Google
  department: "Not Assigned",       // Needs HR update
  designation: "Not Assigned",      // Needs HR update
  phoneNumber: "0000000000",        // Placeholder
  authProvider: "google",           // OAuth marker
  googleId: "123456789",            // Google user ID
  role: "employee"                  // Default role
}
```

---

## 🔧 Troubleshooting

### Email Not Sending?
- Check Gmail App Password (16 characters, no spaces)
- Verify 2-Step Verification is enabled
- Check spam folder
- Test with different email

### Google OAuth Not Working?
- Verify Client ID and Secret are correct
- Check redirect URI matches exactly
- Make sure Google+ API is enabled
- Clear browser cache

### Password Reset Link Expired?
- Links expire after 10 minutes (security)
- Request a new link
- Check system time/timezone

---

## 📊 API Endpoints Added

### Password Reset
```
POST /api/auth/forgot-password
PUT  /api/auth/reset-password/:token
```

### Google OAuth
```
GET /api/auth/google
GET /api/auth/google/callback
GET /api/auth/google/failure
```

---

## 🎯 What's Next?

Your system is now production-ready with:
- ✅ Leave Management (existing)
- ✅ Service Tickets (v2.0)
- ✅ Attendance Tracking (v2.0)
- ✅ Task Management (v2.0)
- ✅ Password Reset (v2.1)
- ✅ Google OAuth (v2.1)

### Recommended Next Steps:
1. Configure production email service (SendGrid/AWS SES)
2. Setup Google OAuth production redirect URIs
3. Add more OAuth providers (Microsoft, Apple)
4. Implement 2FA for local accounts
5. Add email verification for new signups

---

## 📚 Documentation

- **Detailed Setup**: See `AUTH_SETUP.md`
- **All Features**: See `NEW_FEATURES.md`
- **API Reference**: See `API_REFERENCE.md`

---

## 💡 Tips

1. **For Testing**: Use a real Gmail account for email testing
2. **For Production**: Switch to SendGrid or AWS SES for reliability
3. **For Security**: Change SESSION_SECRET in production
4. **For Users**: Google OAuth is the fastest signup method!

---

## ⚠️ Important Notes

- **Never commit `.env` files** to Git
- Use different OAuth credentials for dev/production
- Keep App Passwords secure (treat like passwords)
- Monitor email sending limits (Gmail: 500/day)

---

## 🆘 Need Help?

Check these files:
- `AUTH_SETUP.md` - Complete setup guide
- `NEW_FEATURES.md` - Feature documentation
- Backend logs for error details
- Browser console for frontend errors

---

## 🎊 Congratulations!

You now have enterprise-grade authentication in your DMW Leave Management System!

**Test both features now and enjoy the seamless experience! 🚀**
