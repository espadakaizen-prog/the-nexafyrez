// Authentication Module - Support Discord & Google

class AuthManager {
    constructor() {
        try {
            // Force clear corrupted data from old sessions (before charset fix)
            const dataVersion = localStorage.getItem('auth_data_version');
            if (dataVersion !== '2') {
                console.warn('⚠️ Clearing old auth data (encoding fix applied)...');
                localStorage.removeItem(CONFIG.STORAGE_KEYS.ACCESS_TOKEN);
                localStorage.removeItem(CONFIG.STORAGE_KEYS.USER_DATA);
                localStorage.removeItem(CONFIG.STORAGE_KEYS.AUTH_PROVIDER);
                localStorage.setItem('auth_data_version', '2');
            }

            this.accessToken = localStorage.getItem(CONFIG.STORAGE_KEYS.ACCESS_TOKEN);
            this.userData = JSON.parse(localStorage.getItem(CONFIG.STORAGE_KEYS.USER_DATA)) || null;
            this.provider = localStorage.getItem(CONFIG.STORAGE_KEYS.AUTH_PROVIDER) || null;
        } catch (e) {
            console.warn('⚠️ Corrupted auth data in localStorage, clearing...');
            localStorage.removeItem(CONFIG.STORAGE_KEYS.ACCESS_TOKEN);
            localStorage.removeItem(CONFIG.STORAGE_KEYS.USER_DATA);
            localStorage.removeItem(CONFIG.STORAGE_KEYS.AUTH_PROVIDER);
            this.accessToken = null;
            this.userData = null;
            this.provider = null;
        }
    }

    /**
     * Discord Login
     */
    getDiscordLoginUrl() {
        if (!CONFIG || !CONFIG.DISCORD) {
            throw new Error('Discord config not loaded');
        }
        const params = new URLSearchParams({
            client_id: CONFIG.DISCORD.CLIENT_ID,
            redirect_uri: CONFIG.REDIRECT_URI,
            response_type: 'code',
            scope: CONFIG.DISCORD.SCOPES.join(' ')
        });
        const url = `${CONFIG.DISCORD.OAUTH_URL}?${params.toString()}`;
        console.log('🔗 Discord OAuth URL:', url);
        return url;
    }

    loginWithDiscord() {
        try {
            const url = this.getDiscordLoginUrl();
            console.log('🔐 Redirecting to Discord login...');
            window.location.href = url;
        } catch (error) {
            console.error('❌ Discord login failed:', error);
            throw error;
        }
    }

    /**
     * Check if user is authenticated
     */
    isAuthenticated() {
        return !!this.accessToken && !!this.userData;
    }

    /**
     * Get current user data
     */
    getUserData() {
        return this.userData;
    }

    /**
     * Get authentication provider
     */
    getProvider() {
        return this.provider;
    }

    /**
     * Handle OAuth callback
     */
    async handleCallback() {
        const accessToken = localStorage.getItem(CONFIG.STORAGE_KEYS.ACCESS_TOKEN);
        const userData = localStorage.getItem(CONFIG.STORAGE_KEYS.USER_DATA);
        const provider = localStorage.getItem(CONFIG.STORAGE_KEYS.AUTH_PROVIDER);

        if (accessToken && userData && provider) {
            this.accessToken = accessToken;
            this.userData = JSON.parse(userData);
            this.provider = provider;
            console.log(`✅ OAuth callback handled - authenticated with ${provider}`);
            return true;
        }

        console.log('ℹ️ No authentication data from callback');
        console.log('  - accessToken:', !!accessToken);
        console.log('  - userData:', !!userData);
        console.log('  - provider:', !!provider);
        return false;
    }

    /**
     * Logout user
     */
    logout() {
        this.accessToken = null;
        this.userData = null;
        this.provider = null;
        localStorage.removeItem(CONFIG.STORAGE_KEYS.ACCESS_TOKEN);
        localStorage.removeItem(CONFIG.STORAGE_KEYS.USER_DATA);
        localStorage.removeItem(CONFIG.STORAGE_KEYS.AUTH_PROVIDER);
    }

    /**
     * Get user's avatar URL
     */
    getAvatarUrl() {
        if (!this.userData) return null;
        
        // Discord avatar
        if (this.userData.avatar) {
            const size = 256;
            const format = this.userData.avatar.startsWith('a_') ? 'gif' : 'png';
            return `https://cdn.discordapp.com/avatars/${this.userData.id}/${this.userData.avatar}.${format}?size=${size}`;
        }
        
        // Fallback
        return 'https://cdn.discordapp.com/embed/avatars/0.png';
    }

    /**
     * Get user's display name
     */
    getUserTag() {
        if (!this.userData) return null;
        
        // Discord: username or username#discriminator
        if (this.userData.discriminator && this.userData.discriminator !== '0') {
            return `${this.userData.username}#${this.userData.discriminator}`;
        }
        return this.userData.username;
    }
}

// Create global instances
var discordAuth = new AuthManager();
var authManager = discordAuth; // Alias
