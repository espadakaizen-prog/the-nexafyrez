# Google OAuth Setup Guide

This guide will help you enable Google login for your NexaFyrez dashboard.

## Step 1: Create a Google Cloud Project

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Sign in with your Google account
3. Click on the project dropdown at the top
4. Click **NEW PROJECT**
5. Enter a project name (e.g., "ab view box hide pura aur aise hoga agar hide on kr daga toh sirf avatar aur deco aur activity show ho aur box hide ho jya yeh image dekho aise ho ya ek dam hide and view real hoga aur activity real jo joo ham dc pr kr rhe hoga vo waha") and click **CREATE**
6. Wait for the project to be created

## Step 2: Enable Google+ API

1. In the left sidebar, click **APIs & Services** → **Library**
2. Search for "Google+ API"
3. Click on it and press **ENABLE**

## Step 3: Create OAuth Credentials

1. Go to **APIs & Services** → **Credentials**
2. Click **+ CREATE CREDENTIALS** → **OAuth client ID**
3. If prompted to configure the OAuth consent screen first:
   - Click **CONFIGURE CONSENT SCREEN**
   - Select **External** as User Type
   - Click **CREATE**
   - Fill in the basic information:
     - App name: "NexaFyrez"
     - User support email: Your email
     - Developer contact: Your email
   - Click **SAVE AND CONTINUE** through all steps
4. Back to Credentials, click **+ CREATE CREDENTIALS** → **OAuth client ID**
5. Select **Web application** as Application type
6. Under "Authorized redirect URIs", add:
   - `http://localhost:3000/google-callback` (for local development)
   - `https://yourdomain.com/google-callback` (for production)
7. Click **CREATE**
8. Copy your **Client ID** and **Client Secret**

## Step 4: Add Credentials to Environment

1. Open the `.env` file in your project root:
   ```
   GOOGLE_CLIENT_ID=YOUR_GOOGLE_CLIENT_ID.apps.googleusercontent.com
   GOOGLE_CLIENT_SECRET=YOUR_GOOGLE_CLIENT_SECRET_HERE
   GOOGLE_REDIRECT_URI=http://localhost:3000/google-callback
   ```

2. Replace the placeholder values with your actual credentials

## Step 5: Update Configuration (Optional)

If you're using a custom domain, also update `config.js`:
```javascript
GOOGLE: {
    CLIENT_ID: 'your-client-id.apps.googleusercontent.com',
    OAUTH_URL: 'https://accounts.google.com/o/oauth2/v2/auth',
    SCOPES: 'openid profile email'
},
GOOGLE_REDIRECT_URI: window.location.origin + '/google-callback',
```

## Step 6: Restart Your Server

Kill the running server and restart:
```bash
node server.js
```

## Testing

1. Open http://localhost:3000
2. You should now see a "Login with Google" button
3. Click it to test the Google login flow
4. After successful login, you'll be redirected to the dashboard

## Troubleshooting

### Error: "Invalid Client"
- Verify your Client ID and Client Secret are correct
- Make sure the redirect URI in .env matches the one in Google Cloud Console

### Error: "Redirect URI mismatch"
- Check that `GOOGLE_REDIRECT_URI` in .env matches exactly what's in Google Cloud Console
- For localhost, make sure it's `http://` not `https://`

### User data not loading
- Check browser console for errors
- Verify the Google API is enabled in your Google Cloud project
- Make sure scopes include `openid profile email`

## For Production Deployment

When deploying to production:
1. Update the redirect URI in Google Cloud Console to your domain
2. Update `GOOGLE_REDIRECT_URI` in `.env` to your production domain
3. Update `config.js` if needed for your domain
4. Restart your server

## Security Notes

- Never commit your `.env` file with real credentials to version control
- Use the `.gitignore` file to exclude `.env`
- Keep your Client Secret private - never expose it in frontend code
- The server.js backend keeps the Client Secret safe

---

Need help? Check the [Google OAuth Documentation](https://developers.google.com/identity/protocols/oauth2)
