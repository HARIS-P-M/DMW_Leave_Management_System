# Authentication Features Setup Guide

## New Features Added

1. **Forgot Password** - Email-based password reset functionality
2. **Google OAuth** - Sign up and login with Google account

---

## Backend Setup

### 1. Install Required NPM Packages

Navigate to the backend directory and install the new dependencies:

```bash
cd backend
npm install nodemailer passport passport-google-oauth20 express-session
```

**Packages Installed:**
- `nodemailer` - For sending password reset emails
- `passport` - Authentication middleware
- `passport-google-oauth20` - Google OAuth 2.0 strategy for Passport
- `express-session` - Session middleware for Passport

### 2. Configure Environment Variables

Update your `backend/.env` file with the following new variables:

```env
# Frontend URL
FRONTEND_URL=http://localhost:8100

# Email Configuration (for password reset)
# For Gmail: Use App Password (not regular password)
# Enable 2-factor authentication and generate App Password at: https://myaccount.google.com/apppasswords
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USERNAME=your-email@gmail.com
EMAIL_PASSWORD=your-app-password
EMAIL_FROM_NAME=DMW Leave Management

# Google OAuth Configuration
# Get credentials from: https://console.cloud.google.com/apis/credentials
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret
GOOGLE_CALLBACK_URL=http://localhost:5000/api/auth/google/callback

# Session Secret (Change this in production)
SESSION_SECRET=dmw-leave-management-secret-key-2026
```

### 3. Setup Gmail App Password (For Password Reset Emails)

1. Go to your Google Account: https://myaccount.google.com/
2. Enable 2-Step Verification
3. Go to App Passwords: https://myaccount.google.com/apppasswords
4. Select "Mail" and your device
5. Copy the 16-character app password
6. Use this app password in `EMAIL_PASSWORD` (not your regular Gmail password)

### 4. Setup Google OAuth Credentials

1. Go to Google Cloud Console: https://console.cloud.google.com/
2. Create a new project or select existing one
3. Enable Google+ API:
   - Go to "APIs & Services" > "Library"
   - Search for "Google+ API"
   - Click "Enable"
4. Create OAuth 2.0 Credentials:
   - Go to "APIs & Services" > "Credentials"
   - Click "Create Credentials" > "OAuth client ID"
   - Select "Web application"
   - Add authorized redirect URIs:
     - Development: `http://localhost:5000/api/auth/google/callback`
     - Production: `https://your-backend-domain.com/api/auth/google/callback`
   - Copy the Client ID and Client Secret
5. Update `.env` file with these credentials

---

## Frontend Setup

### 1. Update Environment Variables

Create or update `.env` file in the root directory:

```env
# Backend API URL
REACT_APP_API_URL=http://localhost:5000

# For production, use your deployed backend URL:
# REACT_APP_API_URL=https://your-backend-domain.com
```

### 2. No Additional NPM Packages Required

All necessary frontend packages are already included in the Ionic React setup.

---

## Database Schema Updates

The Employee model has been automatically updated with new fields:

```javascript
{
  // ... existing fields ...
  
  // New fields for OAuth
  googleId: String,
  authProvider: 'local' | 'google',
  
  // New fields for password reset
  resetPasswordToken: String,
  resetPasswordExpire: Date
}
```

**No manual database migration required** - Mongoose will automatically handle the schema updates.

---

## Testing the Features

### Test Forgot Password

1. Start both backend and frontend servers:
   ```bash
   # Terminal 1 - Backend
   cd backend
   npm run dev
   
   # Terminal 2 - Frontend
   npm start
   ```

2. Go to Login page: http://localhost:8100/login
3. Click "Forgot Password?"
4. Enter your email address
5. Check your email for the reset link
6. Click the link and enter new password
7. Login with new password

### Test Google OAuth

1. Make sure Google OAuth is properly configured in `.env`
2. Go to Login page: http://localhost:8100/login
3. Click "Continue with Google"
4. Select your Google account
5. Grant permissions
6. You should be automatically logged in and redirected to the dashboard

---

## New API Endpoints

### Password Reset Endpoints

```
POST /api/auth/forgot-password
Body: { email: string }
Response: { message: string }

PUT /api/auth/reset-password/:resetToken
Body: { password: string }
Response: { message: string, token: string }
```

### Google OAuth Endpoints

```
GET /api/auth/google
Redirects to Google OAuth consent screen

GET /api/auth/google/callback
Handles OAuth callback and redirects to frontend with token

GET /api/auth/google/failure
Handles OAuth failure
```

---

## New Frontend Routes

```
/reset-password/:resetToken - Password reset page
/auth/google/success - Google OAuth success handler
```

---

## Security Notes

### Email Security
- **Never commit `.env` file** with real credentials
- Use App Passwords for Gmail (not your actual password)
- Consider using a dedicated email service like SendGrid or AWS SES for production

### Google OAuth Security
- **Never commit** Client ID and Client Secret to version control
- Use different OAuth credentials for development and production
- Restrict authorized redirect URIs to only your domains
- Enable Google+ API for your project

### Password Reset Security
- Reset tokens expire after 10 minutes
- Tokens are hashed before storage in database
- One-time use tokens (automatically deleted after reset)
- Confirmation emails sent after successful password reset

---

## Troubleshooting

### Email Not Sending
- Verify App Password is correct (16 characters, no spaces)
- Check if 2-Step Verification is enabled on Google Account
- Verify EMAIL_HOST and EMAIL_PORT are correct
- Check spam folder for emails
- Test with a different email service (not Gmail) if issues persist

### Google OAuth Not Working
- Verify GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET are correct
- Check that redirect URI in Google Console matches exactly: `http://localhost:5000/api/auth/google/callback`
- Make sure Google+ API is enabled
- Clear browser cache and cookies
- Check browser console for errors

### Password Reset Link Expired
- Links expire after 10 minutes for security
- Request a new reset link if expired
- Check system time/timezone settings

### "Account uses Google sign-in" Error
- Occurs when trying to reset password for Google OAuth account
- Users who signed up with Google cannot reset password
- They must use "Continue with Google" to login

---

## Production Deployment

### Environment Variables for Production

Update these in your production environment:

```env
NODE_ENV=production
FRONTEND_URL=https://your-frontend-domain.com
GOOGLE_CALLBACK_URL=https://your-backend-domain.com/api/auth/google/callback
SESSION_SECRET=generate-a-secure-random-string
```

### Google OAuth Production Setup

1. Add production redirect URI in Google Console
2. Update `GOOGLE_CALLBACK_URL` in production `.env`
3. Ensure CORS is configured for production frontend URL

### Email Service for Production

Consider using:
- **SendGrid** - Free tier: 100 emails/day
- **AWS SES** - Very affordable, reliable
- **Mailgun** - Free tier: 5,000 emails/month
- **Postmark** - Good deliverability

Update EMAIL_* variables accordingly.

---

## Features Overview

### Forgot Password Flow

1. User clicks "Forgot Password?" on login page
2. Enters email address
3. Receives email with reset link (expires in 10 minutes)
4. Clicks link and enters new password
5. Receives confirmation email
6. Can now login with new password

### Google OAuth Flow

1. User clicks "Continue with Google" on login/signup page
2. Redirected to Google consent screen
3. Selects Google account and grants permissions
4. Redirected back to app with authentication
5. Automatically logged in
6. New accounts created with default department/designation
7. Existing accounts (by email) get linked to Google account

---

## Support

For issues or questions:
- Check the troubleshooting section above
- Review the NEW_FEATURES.md documentation
- Contact: dev@dmwcnc.com

---

## Version History

- **v2.1.0** (March 2026): Added Forgot Password and Google OAuth
- **v2.0.0** (March 2026): Added Service Tickets, Attendance, Task Management
- **v1.0.0**: Initial Leave Management System
