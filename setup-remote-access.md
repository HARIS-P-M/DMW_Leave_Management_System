# Setup Remote Access for Mobile App

## Step-by-Step Instructions

### 1. Start Public Tunnel

Open Command Prompt and run:
```cmd
cd "D:\Consultancy Project\Dmw-leave-management-system"
lt --port 5000 --subdomain dmwleave2026
```

You'll get a URL like: `https://dmwleave2026.loca.lt`

### 2. Update Frontend Configuration

Edit `.env` file and replace:
```
VITE_API_URL=http://10.1.34.11:5000/api
```

With your tunnel URL:
```
VITE_API_URL=https://dmwleave2026.loca.lt/api
```

### 3. Update Backend CORS

Edit `backend/server.js` and add your tunnel URL to the CORS origins array:
```javascript
origin: [...existing origins, 'https://dmwleave2026.loca.lt'],
```

### 4. Update Backend Environment

Edit `backend/.env`:
```
FRONTEND_URL=https://dmwleave2026.loca.lt
```

### 5. Rebuild Application

```cmd
npm run build
npx cap sync android
```

### 6. Build APK (Without Android Studio)

```cmd
cd android
gradlew assembleDebug
```

The APK will be at: `android\app\build\outputs\apk\debug\app-debug.apk`

### 7. Transfer APK to Phone

- Email it to yourself
- Upload to Google Drive
- Use USB cable and copy to phone
- Use ADB: `adb install android\app\build\outputs\apk\debug\app-debug.apk`

### 8. Install on Phone

1. Enable "Unknown Sources" in phone settings
2. Open the APK file
3. Click Install

---

## Alternative: Using Ngrok (More Stable)

1. Download ngrok: https://ngrok.com/download
2. Extract and run:
```cmd
ngrok http 5000
```
3. Use the https URL shown (e.g., `https://abc123.ngrok.io`)
4. Follow steps 2-8 above with ngrok URL

---

## Troubleshooting

### Localtunnel shows "Invalid Host header"
Add to `vite.config.ts`:
```javascript
server: {
  allowedHosts: ['.loca.lt']
}
```

### Backend not accessible
- Ensure backend is running: `cd backend && npm start`
- Check Windows Firewall allows port 5000
- Verify tunnel is active

### App shows "Network Error"
- Check tunnel URL is correct in `.env`
- Ensure phone has internet connection  
- Visit tunnel URL in phone browser first (accept warning)
