# 🚀 Netlify Deployment Guide

## Prerequisites
- Discord Developer Application (with Client ID and Secret)
- Netlify Account
- Git Repository

## Step 1: Update Discord OAuth Settings

1. Go to [Discord Developer Portal](https://discord.com/developers/applications)
2. Select your application
3. Go to **OAuth2 → General**
4. Under "Redirects", add your Netlify URL:
   ```
   https://YOUR-SITE-NAME.netlify.app/.netlify/functions/oauth-callback
   ```
5. **Save Changes**

Important: You may need to add both URLs:
- `http://localhost:3000/callback` (for local testing)
- `https://YOUR-SITE-NAME.netlify.app/.netlify/functions/oauth-callback` (for Netlify)

## Step 2: Set Netlify Environment Variables

In your Netlify Site Settings → Build & Deploy → Environment:

```
CLIENT_ID=1473422909610655927
CLIENT_SECRET=your_client_secret_here
REDIRECT_URI=https://YOUR-SITE-NAME.netlify.app/.netlify/functions/oauth-callback
```

Get your secrets:
1. Go to Discord Developer Portal
2. OAuth2 → General
3. Copy: **Client ID** and **Client Secret**

## Step 3: Deploy to Netlify

### Option A: Using Git (Recommended)
```bash
git add .
git commit -m "Update Netlify OAuth setup"
git push origin main
```
Netlify auto-deploys from your repo.

### Option B: Manual Deploy (using Netlify CLI)
```bash
npm install -g netlify-cli
netlify deploy --prod
```

## Step 4: Test the Login Flow

1. Open your Netlify site: `https://YOUR-SITE-NAME.netlify.app`
2. Click **Login with Discord**
3. Authorize the application
4. You should be redirected to the dashboard
5. Fill in your profile information
6. Click **View Profile** to see your profile

## Troubleshooting

### "Dashboard won't open after login"
- ✅ Check Discord redirect URI matches exactly
- ✅ Check environment variables are set in Netlify
- ✅ Open DevTools (F12) → Console and check for errors

### "OAuth Error"
- Make sure CLIENT_SECRET is correct
- Check the Discord redirect URI

### "Cannot find module in Netlify function"
- The `.netlify/functions/` folder must exist
- Functions need to be deployed with `netlify deploy --prod`

## For Local Testing

Local development uses `http://localhost:3000/callback` with your Node.js server:

```bash
node server.js
# Then visit http://localhost:3000
```

To switch between local and Netlify:
- **Local**: Uses server.js and processes OAuth directly
- **Netlify**: Uses `.netlify/functions/oauth-callback.js` 

The app automatically detects which environment you're in!

## Important Notes

- CLIENT_SECRET should **never** be in your code
- Always use Netlify Environment Variables for secrets
- The `.netlify/functions/` folder is automatically deployed as serverless functions
