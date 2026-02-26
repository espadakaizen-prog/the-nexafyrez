// OAuth Configuration for Discord
// Discord: https://discord.com/developers/applications

const CONFIG = {
    // Discord OAuth
    DISCORD: {
        CLIENT_ID: '1473422909610655927',
        OAUTH_URL: 'https://discord.com/api/oauth2/authorize',
        SCOPES: ['identify', 'email']
    },
    
    // APIs
    DISCORD_API_BASE: 'https://discord.com/api/v10',
    
    // Redirect URIs - Netlify functions handle OAuth callback
    REDIRECT_URI: (() => {
        if (window.location.origin.includes('localhost')) {
            return 'http://localhost:3000/callback';
        }
        // On Netlify: use Netlify function
        return window.location.origin + '/callback';
    })(),
    
    // Local storage keys
    STORAGE_KEYS: {
        ACCESS_TOKEN: 'access_token',
        USER_DATA: 'user_data',
        AUTH_PROVIDER: 'auth_provider', // 'discord' only
        SELECTED_DECORATIONS: 'selected_decorations'
    }
};

// Available decorations in the system
const DECORATIONS = [
    { id: 'snow', icon: '❄️', name: 'Snow' },
    { id: 'stars', icon: '⭐', name: 'Stars' },
    { id: 'hearts', icon: '❤️', name: 'Hearts' },
    { id: 'flowers', icon: '🌸', name: 'Flowers' },
    { id: 'bubbles', icon: '🫧', name: 'Bubbles' },
    { id: 'fireworks', icon: '🎆', name: 'Fireworks' },
    { id: 'rain', icon: '🌧️', name: 'Rain' },
    { id: 'lightning', icon: '⚡', name: 'Lightning' },
    { id: 'confetti', icon: '🎉', name: 'Confetti' },
    { id: 'leaves', icon: '🍂', name: 'Leaves' }
];
