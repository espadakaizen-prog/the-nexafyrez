# 🚀 Netlify Deployment Guide

## Complete Setup for Netlify Hosting

### Step 1: Update Discord Developer Portal

1. Go to [Discord Developer Portal](https://discord.com/developers/applications)
2. Select your app: **1473422909610655927**
3. Go to **OAuth2** → **Redirects**
4. Add your Netlify redirect URI:
   ```
   https://your-netlify-domain.netlify.app/callback
   ```
   > Replace `your-netlify-domain` with your actual Netlify project name
5. Save changes

---

### Step 2: Netlify Environment Variables

1. Go to your Netlify dashboard: https://app.netlify.com
2. Select your project
3. Go to **Site settings** → **Environment**
4. Add these environment variables:

   ```
   CLIENT_ID=1473422909610655927
   CLIENT_SECRET=K0-GlgpfknT7R0LoahHx9Sn5x3aq8aF9
   ```

5. Click **Save**

---

### Step 3: Deploy to Netlify

Choose one of these methods:

#### Option A: Git Deployment (Recommended)
1. Push your code to GitHub
2. In Netlify, click **Connect Git**
3. Select your repository
4. Set build command: `echo 'Netlify Build'`
5. Set publish directory: `.`
6. Click **Deploy**

#### Option B: Drag & Drop
1. Zip your entire project folder
2. Go to Netlify and drag the zip into the drop zone
3. Netlify will automatically deploy

#### Option C: Netlify CLI
```bash
npm install -g netlify-cli
netlify deploy --prod
```

---

### Step 4: Verify Deployment

1. Visit your Netlify site
2. Click **Discord Login**
3. You should be redirected to Discord auth
4. After login, you should see the **Profile Dashboard** ✅
5. Click **View Profile** to see your profile card with live view count

---

### Features on Netlify:

✅ **Discord OAuth** - `/callback` function handles auth  
✅ **View Tracking** - `/api/track-view` increments views  
✅ **Get Views** - `/api/get-views` retrieves view count  
✅ **Set Views** - `/api/set-views` manually sets views  
✅ **Profile Display** - Full profile with decorations & activity  
✅ **Real-time Updates** - Lanyard API integration  

---

### Netlify File Structure:

```
.netlify/
├── functions/
│   ├── oauth-callback.js    → Discord auth handler
│   ├── track-view.js         → Increment views API
│   ├── get-views.js          → Get view count API
│   └── set-views.js          → Set view count API
netlify.toml                  → Build & redirect configuration
```

---

### Troubleshooting:

**Issue: "Invalid OAuth redirect_uri"**
- Make sure Discord portal has the correct redirect URI
- Format: `https://your-domain.netlify.app/callback`

**Issue: Views not appearing**
- Check that `/api/track-view` is being called
- Open browser DevTools → Network tab → look for `/api/track-view` requests

**Issue: Login loop**
- Clear localStorage: `localStorage.clear()` in console
- Ensure `auth_provider` is set to `'discord'`

---

### Your Netlify URLs:

- **Site**: `https://your-domain.netlify.app`
- **Login**: `https://your-domain.netlify.app/`
- **OAuth Callback**: `https://your-domain.netlify.app/callback`
- **API Track**: `https://your-domain.netlify.app/api/track-view?userId=XXX`

---

### Need Help?

- [Netlify Functions Docs](https://docs.netlify.com/functions/overview/)
- [Discord OAuth Docs](https://discord.com/developers/docs/topics/oauth2)

🎉 You're ready to deploy!
