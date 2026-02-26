// Main Application Logic

class App {
    constructor() {
        // In-memory video/audio data (localStorage can't hold large files)
        this.currentVideoData = localStorage.getItem('custom_bg_video') || null;
        this.currentAudioData = localStorage.getItem('custom_bg_audio') || null;

        this.loginSection = document.getElementById('loginSection');
        this.dashboardWrapper = document.getElementById('dashboardWrapper');
        this.dashboardSection = document.getElementById('dashboardSection');
        this.discordLoginBtn = document.getElementById('discordLoginBtn');
        this.logoutBtn = document.getElementById('logoutBtn');
        this.copyLinkBtn = document.getElementById('copyLinkBtn');
        this.decorationsList = document.getElementById('decorationsList');
        this.selectedDecoDisplay = document.getElementById('selectedDecoDisplay');
        this.userName = document.getElementById('userName');
        this.userAvatar = document.getElementById('userAvatar');
        this.userTag = document.getElementById('userTag');
        
        // Media controls
        this.bgVideo = document.getElementById('bgVideo');
        this.bgAudio = document.getElementById('bgAudio');
        this.videoToggle = document.getElementById('videoToggle');
        this.audioToggle = document.getElementById('audioToggle');
        this.videoVolume = document.getElementById('videoVolume');
        this.audioVolume = document.getElementById('audioVolume');
        this.videoUpload = document.getElementById('videoUpload');
        this.audioUpload = document.getElementById('audioUpload');
        this.videoUploadStatus = document.getElementById('videoUploadStatus');
        this.audioUploadStatus = document.getElementById('audioUploadStatus');

        // Customization controls
        this.effectRain = document.getElementById('effectRain');
        this.effectNight = document.getElementById('effectNight');
        this.effectBlur = document.getElementById('effectBlur');
        this.effectRetro = document.getElementById('effectRetro');
        this.cardColor = document.getElementById('cardColor');
        this.cardOpacity = document.getElementById('cardOpacity');
        this.cardBorderColor = document.getElementById('cardBorderColor');
        this.boxColor = document.getElementById('boxColor');
        this.boxBlur = document.getElementById('boxBlur');
        this.nameColor = document.getElementById('nameColor');
        this.widgetInvisible = document.getElementById('widgetInvisible');
        this.showDiscordDecoration = document.getElementById('showDiscordDecoration');
        this.removeVideoBtn = document.getElementById('removeVideoBtn');
        this.removeAudioBtn = document.getElementById('removeAudioBtn');
        this.customDescription = document.getElementById('customDescription');
        this.profileViews = document.getElementById('profileViews');
        
        // Sidebar elements
        this.sidebarAvatar = document.getElementById('sidebarAvatar');
        this.sidebarUserName = document.getElementById('sidebarUserName');
        this.sidebarUserTag = document.getElementById('sidebarUserTag');
        
        // Init data
        this.selectedDecorations = [];
        this.activeDecorations = [];
        this.loadFromStorage();
        
        this.init();
    }

    loadFromStorage() {
        try {
            this.selectedDecorations = JSON.parse(localStorage.getItem(CONFIG.STORAGE_KEYS.SELECTED_DECORATIONS)) || [];
            this.activeDecorations = JSON.parse(localStorage.getItem('active_decorations')) || [];
        } catch (e) {
            this.selectedDecorations = [];
            this.activeDecorations = [];
        }
    }

    init() {
        console.log('🚀 App initializing...');
        this.attachEventListeners();
        console.log('✅ Event listeners attached');
        
        // Check if authenticated and show appropriate section
        setTimeout(() => {
            this.handleAuthentication();
        }, 100);
    }

    attachEventListeners() {
        // Discord Login
        if (this.discordLoginBtn) {
            this.discordLoginBtn.addEventListener('click', () => {
                console.log('Discord login button clicked');
                try {
                    console.log('loginUrl:', discordAuth.getDiscordLoginUrl());
                    discordAuth.loginWithDiscord();
                } catch (error) {
                    console.error('❌ Discord login error:', error);
                    alert('Login failed: ' + error.message);
                }
            });
        } else {
            console.error('❌ Discord login button not found!');
        }

        // View Profile - sidebar link
        const viewProfileLink = document.getElementById('viewProfileLink');
        if (viewProfileLink) {
            viewProfileLink.addEventListener('click', (e) => {
                e.preventDefault();
                this.openProfileInNewTab();
            });
        }

        // Copy Link - sidebar button
        const copyLinkBtn = document.getElementById('copyLinkSidebarBtn');
        if (copyLinkBtn) {
            copyLinkBtn.addEventListener('click', (e) => {
                e.preventDefault();
                const profileUrl = window.location.origin + '/profile/' + (discordAuth.getUserData()?.username || 'user');
                navigator.clipboard.writeText(profileUrl).then(() => {
                    alert('Profile link copied to clipboard!');
                }).catch(() => {
                    alert('Failed to copy link');
                });
            });
        }

        // Logout
        this.logoutBtn.addEventListener('click', () => {
            discordAuth.logout();
            this.showLoginSection();
        });

        // Media controls
        this.videoToggle.addEventListener('change', (e) => {
            this.bgVideo.style.opacity = e.target.checked ? '0.5' : '0';
        });

        this.audioToggle.addEventListener('change', (e) => {
            this.bgAudio.muted = !e.target.checked;
            if (e.target.checked) {
                this.bgAudio.play().catch(() => {
                    console.log('Audio autoplay prevented');
                });
            }
        });

        this.videoVolume.addEventListener('input', (e) => {
            this.bgVideo.style.opacity = (e.target.value / 200);
        });

        this.audioVolume.addEventListener('input', (e) => {
            this.bgAudio.volume = e.target.value / 100;
        });

        // File uploads
        this.videoUpload.addEventListener('change', (e) => {
            this.handleVideoUpload(e);
        });

        this.audioUpload.addEventListener('change', (e) => {
            this.handleAudioUpload(e);
        });

        // Setup event listeners for customization controls if they exist
        if (document.getElementById('saveBtn')) {
            document.getElementById('saveBtn').addEventListener('click', () => this.saveChanges());
        }
        if (document.getElementById('cancelBtn')) {
            document.getElementById('cancelBtn').addEventListener('click', () => this.cancelChanges());
        }

        // Character count for description with live updates
        if (this.customDescription) {
            const updateCharCount = (e) => {
                const count = e.target.value.length;
                const charCounter = document.querySelector('.char-current');
                if (charCounter) {
                    charCounter.textContent = count;
                }
                document.getElementById('charCount').textContent = count;
            };
            this.customDescription.addEventListener('input', updateCharCount);
        }

        // Live view count display
        if (this.profileViews) {
            const updateLiveViewCount = (e) => {
                const views = e.target.value;
                const liveViewCount = document.getElementById('liveViewCount');
                if (liveViewCount) {
                    liveViewCount.textContent = views;
                }
            };
            this.profileViews.addEventListener('input', updateLiveViewCount);
            this.profileViews.addEventListener('change', updateLiveViewCount);
        }

        // Auto-save indicator
        const showAutoSaveIndicator = () => {
            const indicator = document.getElementById('autoSaveIndicator');
            if (indicator) {
                indicator.style.animation = 'none';
                setTimeout(() => {
                    indicator.style.animation = 'slideIn 0.4s ease-out';
                }, 10);
            }
        };

        if (this.customDescription) {
            this.customDescription.addEventListener('change', showAutoSaveIndicator);
        }
        if (this.profileViews) {
            this.profileViews.addEventListener('change', showAutoSaveIndicator);
        }
    }

    updateLiveStats() {
        // Update live character count display
        if (this.customDescription) {
            const count = this.customDescription.value.length;
            const charCounter = document.querySelector('.char-current');
            if (charCounter) charCounter.textContent = count;
            document.getElementById('charCount').textContent = count;
        }
        
        // Update live view count display
        if (this.profileViews) {
            const views = this.profileViews.value;
            const liveViewCount = document.getElementById('liveViewCount');
            if (liveViewCount) liveViewCount.textContent = views;
        }
    }

    async handleAuthentication() {
        console.log('🔐 Checking authentication...');
        
        // Reinitialize auth manager to pick up any new localStorage data from redirect
        discordAuth = new AuthManager();
        console.log('✅ Re-initialized auth manager');
        
        // Check for URL parameters (OAuth callback)
        const params = new URL(window.location).searchParams;
        const hasCode = params.has('code');
        const hasError = params.has('error');
        
        if (hasError) {
            const error = params.get('error');
            console.error('❌ OAuth error:', error);
            alert('Login failed: ' + error);
            this.showLoginSection();
            return;
        }
        
        if (hasCode) {
            console.log('📝 OAuth code found in URL - server will exchange it');
            // Server.js or serverless function handles the token exchange
            // Wait for localStorage to be updated
            for (let i = 0; i < 10; i++) {
                await new Promise(r => setTimeout(r, 200));
                const token = localStorage.getItem(CONFIG.STORAGE_KEYS.ACCESS_TOKEN);
                if (token) {
                    console.log('✅ Token received and stored');
                    // Reinitialize once more after getting token
                    discordAuth = new AuthManager();
                    this.showDashboardSection();
                    return;
                }
            }
            console.error('❌ No token received after waiting');
        }
        
        // Debug: Check what's in localStorage
        const token = localStorage.getItem(CONFIG.STORAGE_KEYS.ACCESS_TOKEN);
        const userData = localStorage.getItem(CONFIG.STORAGE_KEYS.USER_DATA);
        const provider = localStorage.getItem(CONFIG.STORAGE_KEYS.AUTH_PROVIDER);
        console.log('📦 LocalStorage state:');
        console.log('  Token:', token ? '✅ Set' : '❌ Missing');
        console.log('  UserData:', userData ? '✅ Set' : '❌ Missing');
        console.log('  Provider:', provider);
        
        // Handle normal authentication check
        const authCheckResult = await discordAuth.handleCallback();
        
        console.log('🔍 Auth check - Authenticated:', discordAuth.isAuthenticated());
        if (discordAuth.isAuthenticated()) {
            console.log('✅ User authenticated, showing dashboard');
            this.showDashboardSection();
        } else {
            console.log('❌ User not authenticated, showing login');
            this.showLoginSection();
        }
    }

    showLoginSection() {
        this.loginSection.classList.remove('hidden');
        if (this.dashboardWrapper) {
            this.dashboardWrapper.classList.add('hidden');
        }
    }

    showDashboardSection() {
        this.loginSection.classList.add('hidden');
        if (this.dashboardWrapper) {
            this.dashboardWrapper.classList.remove('hidden');
        }
        this.loadUserProfile();
        this.loadDecorations();
        this.displaySelectedDecorations();
        this.updateLiveStats();
        this.connectLanyard();
        this.loadDiscordDecoration();
    }

    loadUserProfile() {
        const userData = discordAuth.getUserData();
        if (userData) {
            this.userName.textContent = userData.username;
            this.userTag.textContent = `@${userData.username}${userData.discriminator !== '0' ? '#' + userData.discriminator : ''}`;
            const avatarUrl = discordAuth.getAvatarUrl();
            if (avatarUrl) {
                this.userAvatar.src = avatarUrl;
                if (this.sidebarAvatar) {
                    this.sidebarAvatar.src = avatarUrl;
                }
                // Set dashboard activity avatar
                const dashAvatar = document.getElementById('dashActivityAvatar');
                if (dashAvatar) dashAvatar.src = avatarUrl;
            }
            if (this.sidebarUserName) {
                this.sidebarUserName.textContent = userData.global_name || userData.username;
            }
            if (this.sidebarUserTag) {
                this.sidebarUserTag.textContent = `@${userData.username}`;
            }
        }
    }

    // ═══ LANYARD WEBSOCKET FOR LIVE DISCORD STATUS ═══
    connectLanyard() {
        const userData = discordAuth.getUserData();
        if (!userData || !userData.id) return;

        const userId = userData.id;
        console.log('🔗 Connecting to Lanyard for user:', userId);

        // First, fetch initial data via REST
        fetch(`https://api.lanyard.rest/v1/users/${userId}`)
            .then(r => r.json())
            .then(res => {
                if (res && res.success && res.data) {
                    this.updateDashboardStatus(res.data.discord_status);
                    this.updateDashboardActivity(res.data);
                }
            })
            .catch(err => console.warn('Lanyard REST error:', err));

        // Then connect WebSocket for live updates
        try {
            const ws = new WebSocket('wss://api.lanyard.rest/socket');
            ws.onopen = () => {
                ws.send(JSON.stringify({ op: 2, d: { subscribe_to_id: userId } }));
                console.log('✅ Lanyard WebSocket connected');
            };
            ws.onmessage = (ev) => {
                try {
                    const msg = JSON.parse(ev.data);
                    if (msg.op === 1) {
                        // Heartbeat
                        setInterval(() => {
                            ws.send(JSON.stringify({ op: 3 }));
                        }, msg.d.heartbeat_interval);
                    }
                    if (msg.t === 'INIT_STATE' || msg.t === 'PRESENCE_UPDATE') {
                        this.updateDashboardStatus(msg.d.discord_status);
                        this.updateDashboardActivity(msg.d);
                    }
                } catch (e) {
                    console.warn('Lanyard WS parse error:', e);
                }
            };
            ws.onerror = () => console.warn('Lanyard WebSocket error');
            ws.onclose = () => {
                console.log('Lanyard WebSocket closed, reconnecting in 5s...');
                setTimeout(() => this.connectLanyard(), 5000);
            };
        } catch (e) {
            console.warn('Lanyard WebSocket failed:', e);
        }
    }

    updateDashboardStatus(status) {
        if (!status) status = 'offline';
        const statusClass = 'status-' + status;

        // Update all status dots
        const dots = [
            document.getElementById('sidebarStatusDot'),
            document.getElementById('topbarStatusDot'),
            document.getElementById('dashStatusDot')
        ];
        dots.forEach(dot => {
            if (dot) {
                dot.className = dot.className.replace(/status-\w+/g, '').trim();
                dot.classList.add(statusClass);
            }
        });
    }

    updateDashboardActivity(data) {
        if (!data) return;

        const activities = data.activities || [];
        const username = data.discord_user?.global_name || data.discord_user?.username || discordAuth.getUserData()?.username || 'User';
        let activityText = 'No active status';
        let gameText = '';

        if (activities.length > 0) {
            const customStatus = activities.find(a => a.type === 4);
            const game = activities.find(a => a.type === 0);
            const music = activities.find(a => a.type === 2);

            if (customStatus) {
                activityText = customStatus.state || customStatus.name || 'Custom Status';
            }
            if (game) {
                gameText = '🎮 Playing ' + game.name + (game.details ? ' - ' + game.details : '');
            } else if (music) {
                gameText = '🎧 Listening to ' + (music.details || music.name) + (music.state ? ' by ' + music.state : '');
            }
        }

        // Update sidebar activity
        const sidebarActivity = document.getElementById('sidebarActivity');
        if (sidebarActivity) sidebarActivity.textContent = gameText || activityText;

        // Update topbar activity
        const topbarText = document.getElementById('topbarActivityText');
        if (topbarText) topbarText.textContent = gameText || activityText;

        // Update dashboard activity widget
        const dashName = document.getElementById('dashActivityName');
        const dashDetail = document.getElementById('dashActivityDetail');
        const dashGame = document.getElementById('dashActivityGame');
        if (dashName) dashName.textContent = username;
        if (dashDetail) dashDetail.textContent = activityText;
        if (dashGame) dashGame.textContent = gameText;

        // Update avatar from Lanyard if available
        if (data.discord_user?.avatar) {
            const format = data.discord_user.avatar.startsWith('a_') ? 'gif' : 'png';
            const liveAvatarUrl = `https://cdn.discordapp.com/avatars/${data.discord_user.id}/${data.discord_user.avatar}.${format}?size=256`;
            const dashAvatar = document.getElementById('dashActivityAvatar');
            if (dashAvatar) dashAvatar.src = liveAvatarUrl;
            if (this.sidebarAvatar) this.sidebarAvatar.src = liveAvatarUrl;
            if (this.userAvatar) this.userAvatar.src = liveAvatarUrl;
        }
    }

    // ═══ DISCORD AVATAR DECORATION (uses OAuth data, NO Lanyard needed) ═══
    loadDiscordDecoration() {
        const userData = discordAuth.getUserData();
        if (!userData || !userData.id) return;

        const avatarUrl = discordAuth.getAvatarUrl();
        const previewContainer = document.getElementById('discordDecorationDisplay');

        // First try: use decoration data already stored from OAuth login
        const decoData = userData.avatar_decoration_data;
        if (decoData && decoData.asset) {
            this._showDecoration(decoData, avatarUrl, previewContainer);
            return;
        }

        // Fallback: fetch from our server API (refreshes from Discord)
        fetch(`/api/user-profile?userId=${userData.id}`)
            .then(r => r.json())
            .then(data => {
                if (data.decoration_url && data.avatar_decoration_data) {
                    this._showDecoration(data.avatar_decoration_data, avatarUrl, previewContainer);
                } else {
                    this._showNoDecoration(previewContainer);
                }
            })
            .catch(() => this._showNoDecoration(previewContainer));
    }

    _showDecoration(decoData, avatarUrl, previewContainer) {
        const decoUrl = `https://cdn.discordapp.com/avatar-decoration-presets/${decoData.asset}.png?size=160&passthrough=true`;

        const sidebarDeco = document.getElementById('sidebarDecorationImg');
        if (sidebarDeco) { sidebarDeco.src = decoUrl; sidebarDeco.style.display = 'block'; }

        const dashDeco = document.getElementById('dashDecorationImg');
        if (dashDeco) { dashDeco.src = decoUrl; dashDeco.style.display = 'block'; }

        if (previewContainer) {
            previewContainer.innerHTML = `
                <div class="deco-preview-avatar-wrap">
                    <img src="${avatarUrl}" alt="Avatar" class="deco-preview-avatar" />
                    <img src="${decoUrl}" alt="Decoration" class="deco-preview-ring" />
                </div>
                <div class="deco-preview-info">
                    <h3>💎 Discord Decoration</h3>
                    <p>Your Discord avatar decoration is active!</p>
                </div>
            `;
        }
    }

    _showNoDecoration(previewContainer) {
        if (previewContainer) {
            previewContainer.innerHTML = `
                <div class="no-decoration-msg">
                    <span>💎</span>
                    <span>No Discord decoration active. Get one from the Discord Shop!</span>
                </div>
            `;
        }
    }




    loadDecorations() {
        this.decorationsList.innerHTML = '';
        
        DECORATIONS.forEach(decoration => {
            const item = document.createElement('div');
            item.className = 'decoration-item';
            if (this.selectedDecorations.includes(decoration.id)) {
                item.classList.add('selected');
            }
            
            item.innerHTML = `
                <div class="decoration-icon">${decoration.icon}</div>
                <div class="decoration-name">${decoration.name}</div>
            `;
            
            item.addEventListener('click', () => {
                this.toggleDecoration(decoration.id, item);
            });
            
            this.decorationsList.appendChild(item);
        });
    }

    toggleDecoration(decorationId, element) {
        const index = this.selectedDecorations.indexOf(decorationId);
        
        if (index > -1) {
            this.selectedDecorations.splice(index, 1);
            element.classList.remove('selected');
        } else {
            this.selectedDecorations.push(decorationId);
            element.classList.add('selected');
        }
        
        localStorage.setItem(
            CONFIG.STORAGE_KEYS.SELECTED_DECORATIONS,
            JSON.stringify(this.selectedDecorations)
        );
        
        this.displaySelectedDecorations();
    }

    displaySelectedDecorations() {
        this.selectedDecoDisplay.innerHTML = '';
        
        if (this.selectedDecorations.length === 0) {
            this.selectedDecoDisplay.innerHTML = '<p class="placeholder">No decorations selected</p>';
            return;
        }
        
        this.selectedDecorations.forEach(decorationId => {
            const decoration = DECORATIONS.find(d => d.id === decorationId);
            if (!decoration) return;
            
            const badge = document.createElement('div');
            badge.className = 'decoration-badge';
            
            const isChecked = this.activeDecorations.includes(decorationId);

            badge.innerHTML = `
                <div class="decoration-header">
                    <span>${decoration.icon} ${decoration.name}</span>
                    <button class="remove-btn">×</button>
                </div>
                <label class="toggle-switch">
                    <input type="checkbox" class="toggle-input" data-id="${decorationId}" ${isChecked ? 'checked' : ''}>
                    <span class="toggle-slider"></span>
                </label>
            `;
            
            badge.querySelector('.remove-btn').addEventListener('click', () => {
                this.toggleDecoration(decorationId, {classList: {remove: () => {}}});
                this.activeDecorations = this.activeDecorations.filter(id => id !== decorationId);
            });

            const toggleInput = badge.querySelector('.toggle-input');
            toggleInput.addEventListener('change', (e) => {
                if (e.target.checked) {
                    if (!this.activeDecorations.includes(decorationId)) {
                        this.activeDecorations.push(decorationId);
                    }
                } else {
                    this.activeDecorations = this.activeDecorations.filter(id => id !== decorationId);
                }
            });
            
            this.selectedDecoDisplay.appendChild(badge);
        });
    }

    saveChanges() {
        // Effects
        localStorage.setItem('effect_rain', this.effectRain.checked);
        localStorage.setItem('effect_night', this.effectNight.checked);
        localStorage.setItem('effect_blur', this.effectBlur.checked);
        localStorage.setItem('effect_retro', this.effectRetro.checked);

        // Card Style
        localStorage.setItem('card_color', this.cardColor.value);
        localStorage.setItem('card_opacity', this.cardOpacity.value);
        localStorage.setItem('card_border_color', this.cardBorderColor.value);
        localStorage.setItem('name_color', this.nameColor.value);
        localStorage.setItem('box_color', this.boxColor.value);
        localStorage.setItem('box_blur', this.boxBlur.value);
        
        // Other Customization
        localStorage.setItem('widget_invisible', this.widgetInvisible.checked);
        localStorage.setItem('show_discord_decoration', this.showDiscordDecoration.checked);
        localStorage.setItem('video_toggle', this.videoToggle.checked);
        localStorage.setItem('audio_toggle', this.audioToggle.checked);
        localStorage.setItem('video_volume', this.videoVolume.value);
        localStorage.setItem('audio_volume', this.audioVolume.value);

        // Profile Info
        localStorage.setItem('custom_description', this.customDescription.value);
        localStorage.setItem('profile_views', this.profileViews.value);

        // Active Decorations
        localStorage.setItem('active_decorations', JSON.stringify(this.activeDecorations));

        this.updateLiveStats();
        alert('Changes saved successfully!');
    }

    cancelChanges() {
        if (confirm('Discard unsaved changes?')) {
            this.effectRain.checked = localStorage.getItem('effect_rain') === 'true';
            this.effectNight.checked = localStorage.getItem('effect_night') === 'true';
            this.effectBlur.checked = localStorage.getItem('effect_blur') === 'true';
            this.effectRetro.checked = localStorage.getItem('effect_retro') === 'true';

            this.cardColor.value = localStorage.getItem('card_color') || '#ffffff';
            this.cardOpacity.value = localStorage.getItem('card_opacity') || '85';
            this.cardBorderColor.value = localStorage.getItem('card_border_color') || '#ffffff';
            this.nameColor.value = localStorage.getItem('name_color') || '#ffffff';
            this.boxColor.value = localStorage.getItem('box_color') || '#1a1a2e';
            this.boxBlur.value = localStorage.getItem('box_blur') || '10';
            this.widgetInvisible.checked = localStorage.getItem('widget_invisible') === 'true';
            this.showDiscordDecoration.checked = localStorage.getItem('show_discord_decoration') !== 'false';
            this.videoToggle.checked = localStorage.getItem('video_toggle') !== 'false';
            this.audioToggle.checked = localStorage.getItem('audio_toggle') !== 'false';
            this.videoVolume.value = localStorage.getItem('video_volume') || '0';
            this.audioVolume.value = localStorage.getItem('audio_volume') || '50';

            this.customDescription.value = localStorage.getItem('custom_description') || '';
            this.profileViews.value = localStorage.getItem('profile_views') || '0';

            try {
                this.activeDecorations = JSON.parse(localStorage.getItem('active_decorations')) || [];
            } catch (e) {
                this.activeDecorations = [];
            }
            this.displaySelectedDecorations();
            this.updateLiveStats();
        }
    }

    handleVideoUpload(event) {
        const file = event.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (e) => {
            this.bgVideo.src = e.target.result;
            this.currentVideoData = e.target.result;
            try {
                localStorage.setItem('custom_bg_video', e.target.result);
            } catch (err) {
                console.warn('Video too large for localStorage, stored in memory only');
            }
            this.videoUploadStatus.textContent = '✅ Video uploaded!';
            this.removeVideoBtn.classList.remove('hidden');
            setTimeout(() => {
                this.videoUploadStatus.textContent = '';
            }, 3000);
        };
        reader.readAsDataURL(file);
    }

    handleAudioUpload(event) {
        const file = event.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (e) => {
            this.bgAudio.src = e.target.result;
            this.currentAudioData = e.target.result;
            try {
                localStorage.setItem('custom_bg_audio', e.target.result);
            } catch (err) {
                console.warn('Audio too large for localStorage, stored in memory only');
            }
            this.audioUploadStatus.textContent = '✅ Music uploaded!';
            this.removeAudioBtn.classList.remove('hidden');
            setTimeout(() => {
                this.audioUploadStatus.textContent = '';
            }, 3000);
        };
        reader.readAsDataURL(file);
    }

    removeVideo() {
        if (confirm('Remove uploaded video?')) {
            this.currentVideoData = null;
            localStorage.removeItem('custom_bg_video');
            this.videoUpload.value = '';
            this.removeVideoBtn.classList.add('hidden');
            this.videoUploadStatus.textContent = '🗑️ Video removed';
            setTimeout(() => { this.videoUploadStatus.textContent = ''; }, 3000);
        }
    }

    removeAudio() {
        if (confirm('Remove uploaded music?')) {
            this.currentAudioData = null;
            localStorage.removeItem('custom_bg_audio');
            this.audioUpload.value = '';
            this.removeAudioBtn.classList.add('hidden');
            this.audioUploadStatus.textContent = '🗑️ Music removed';
            setTimeout(() => { this.audioUploadStatus.textContent = ''; }, 3000);
        }
    }

    openProfileInNewTab() {
        const userData = discordAuth.getUserData();
        if (!userData) {
            alert('Please login with Discord first to view your profile.');
            return;
        }

        try {
            // Fetch real views from server
            fetch(`/api/get-views?userId=${userData.id}`)
                .then(r => r.json())
                .then(data => {
                    const realViews = data.count || 0;
                    
                    // Update localStorage with server data
                    localStorage.setItem('profile_views', realViews.toString());
                    this.profileViews.value = realViews;
                    this.updateLiveStats();
                    
                    // Continue with profile generation
                    this._generateAndOpenProfile(userData, realViews);
                })
                .catch(error => {
                    console.warn('Could not fetch views from server:', error);
                    // Fall back to localStorage
                    let currentViews = parseInt(localStorage.getItem('profile_views') || '0');
                    currentViews++;
                    localStorage.setItem('profile_views', currentViews.toString());
                    this.profileViews.value = currentViews;
                    this._generateAndOpenProfile(userData, currentViews);
                });
        } catch (error) {
            console.error('Profile error:', error);
            alert('Failed to generate profile');
        }
    }

    _generateAndOpenProfile(userData, profileViews) {
        const customBgVideo = this.currentVideoData || localStorage.getItem('custom_bg_video');
        const customBgAudio = this.currentAudioData || localStorage.getItem('custom_bg_audio');
        const customDescription = localStorage.getItem('custom_description') || '';
        
        const effects = {
            rain: localStorage.getItem('effect_rain') === 'true',
            night: localStorage.getItem('effect_night') === 'true',
            blur: localStorage.getItem('effect_blur') === 'true',
            retro: localStorage.getItem('effect_retro') === 'true',
            widgetInvisible: localStorage.getItem('widget_invisible') === 'true',
            showDiscordDecoration: localStorage.getItem('show_discord_decoration') !== 'false'
        };

        const cardStyle = {
            color: localStorage.getItem('card_color') || '#ffffff',
            opacity: localStorage.getItem('card_opacity') || '85',
            borderColor: localStorage.getItem('card_border_color') || '#ffffff',
            nameColor: localStorage.getItem('name_color') || '#ffffff',
            boxColor: localStorage.getItem('box_color') || '#1a1a2e',
            boxBlur: localStorage.getItem('box_blur') || '10',
            widgetInvisible: localStorage.getItem('widget_invisible') === 'true',
            showDiscordDecoration: localStorage.getItem('show_discord_decoration') !== 'false'
        };

        let effectsHTML = '';
        if (effects.rain) effectsHTML += '<div class="rain-container"></div>';
        if (effects.night) effectsHTML += '<div class="night-overlay"></div>';
        if (effects.retro) effectsHTML += '<div class="retro-overlay"><div class="scanlines"></div></div>';

        const minimalView = cardStyle.widgetInvisible === true;
        const avatarUrl = discordAuth.getAvatarUrl() + '?v=' + Date.now();
        const userTag = discordAuth.getUserTag();

        // Get decoration URL from OAuth data (stored in localStorage)
        let decorationUrl = '';
        if (userData.avatar_decoration_data && userData.avatar_decoration_data.asset) {
            decorationUrl = `https://cdn.discordapp.com/avatar-decoration-presets/${userData.avatar_decoration_data.asset}.png?size=160&passthrough=true`;
        }
        
        let profileHTML;
        
        if (minimalView) {
            profileHTML = this._generateMinimalProfile(userData, profileViews, customBgVideo, customBgAudio, customDescription, effectsHTML, avatarUrl, decorationUrl);
        } else {
            profileHTML = this._generateRegularProfile(userData, customBgVideo, customBgAudio, effectsHTML, avatarUrl, userTag, decorationUrl);
        }
        
        try {
            const blob = new Blob([profileHTML], { type: 'text/html;charset=utf-8' });
            const blobUrl = URL.createObjectURL(blob);
            const profileWindow = window.open(blobUrl, '_blank');

            if (!profileWindow || profileWindow.closed || typeof profileWindow.closed === 'undefined') {
                alert('Popup blocked! Please allow popups for this site to view your profile.');
                URL.revokeObjectURL(blobUrl);
            } else {
                profileWindow.onload = () => {
                    setTimeout(() => URL.revokeObjectURL(blobUrl), 100);
                };
            }
        } catch (error) {
            console.error('Profile Error:', error);
            alert('⚠️ An error occurred. Check console for details.');
        }
    }

    _generateMinimalProfile(userData, profileViews, customBgVideo, customBgAudio, customDescription, effectsHTML, avatarUrl, decorationUrl) {
        const userId = userData.id;
        const displayName = userData.global_name || userData.username;
        const decoStyle = decorationUrl ? 'display:block' : 'display:none';
        const trackingScript = `fetch('/api/track-view?userId=${userId}').then(r=>r.json()).then(d=>{console.log('View tracked:',d.count);}).catch(()=>{});`;
        
        const lanyardScript = `
        const USER_ID='${userId}';
        const statusDot=document.getElementById('statusDot');
        const activityName=document.getElementById('activityName');
        const activityStatus=document.getElementById('activityStatus');
        const decoRing=document.getElementById('decoRing');
        
        function setStatus(s){if(!s)s='offline';statusDot.className='status-dot status-'+s;}
        function setActivity(data){
            if(!data)return;
            const acts=data.activities||[];
            const u=data.discord_user;
            if(u&&u.global_name)activityName.textContent=u.global_name;
            if(u&&u.avatar){
                const fmt=u.avatar.startsWith('a_')?'gif':'png';
                const url='https://cdn.discordapp.com/avatars/'+u.id+'/'+u.avatar+'.'+fmt+'?size=256';
                document.querySelectorAll('.avatar,.activity-avatar').forEach(img=>{img.src=url;});
            }
            if(u&&u.avatar_decoration_data&&u.avatar_decoration_data.asset&&decoRing){
                decoRing.src='https://cdn.discordapp.com/avatar-decoration-presets/'+u.avatar_decoration_data.asset+'.png?size=160&passthrough=true';
                decoRing.style.display='block';
            }
            let detail='';
            if(acts.length>0){
                const cs=acts.find(a=>a.type===4);
                const gm=acts.find(a=>a.type===0);
                const mu=acts.find(a=>a.type===2);
                if(cs)detail=cs.state||cs.name||'';
                if(gm)detail='\u{1F3AE} '+gm.name+(gm.details?' - '+gm.details:'');
                else if(mu)detail='\u{1F3A7} '+(mu.details||mu.name)+(mu.state?' by '+mu.state:'');
            }
            activityStatus.textContent=detail||'No active status';
        }
        // Fallback timeout
        setTimeout(()=>{
            if(activityName.textContent==='Loading...')activityName.textContent='${displayName.replace(/'/g, "\\'")}';
            if(activityStatus.textContent==='Initializing...')activityStatus.textContent='Offline';
        },5000);
        // REST fetch
        fetch('https://api.lanyard.rest/v1/users/'+USER_ID).then(r=>r.json()).then(res=>{
            if(res&&res.success&&res.data){setStatus(res.data.discord_status);setActivity(res.data);}
            else{activityName.textContent='${displayName.replace(/'/g, "\\'")}';
            activityStatus.textContent='Offline';}
        }).catch(()=>{activityName.textContent='${displayName.replace(/'/g, "\\'")}';
            activityStatus.textContent='Offline';});
        // WebSocket
        try{
            const ws=new WebSocket('wss://api.lanyard.rest/socket');
            let hbInterval;
            ws.onopen=()=>ws.send(JSON.stringify({op:2,d:{subscribe_to_id:USER_ID}}));
            ws.onmessage=(ev)=>{
                const msg=JSON.parse(ev.data);
                if(msg.op===1){hbInterval=setInterval(()=>ws.send(JSON.stringify({op:3})),msg.d.heartbeat_interval);}
                if(msg.t==='INIT_STATE'||msg.t==='PRESENCE_UPDATE'){setStatus(msg.d.discord_status);setActivity(msg.d);}
            };
            ws.onclose=()=>{if(hbInterval)clearInterval(hbInterval);};
        }catch(e){}
        `;
        
        const audioScript = `const audio=document.getElementById('bgAudio');const slider=document.getElementById('audioSlider');if(audio&&slider){audio.volume=0.5;audio.play().catch(()=>{document.addEventListener('click',()=>audio.play(),{once:true});});slider.addEventListener('input',(e)=>{audio.volume=e.target.value/100;});}`;
        
        return `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"><title>${userData.username} - Profile</title><link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Noto+Sans:wght@400;500;600;700&family=Poppins:wght@400;500;600;700&display=swap" rel="stylesheet"><style>*{margin:0;padding:0;box-sizing:border-box}body{font-family:'Inter','Noto Sans',sans-serif;background:#0b0b0d;color:#fff;display:flex;align-items:center;justify-content:center;min-height:100vh;overflow:hidden;position:relative}.audio-bar{position:fixed;top:0;left:0;right:0;background:linear-gradient(135deg,rgba(79,172,254,0.2),rgba(0,242,254,0.2));backdrop-filter:blur(10px);padding:12px 20px;border-bottom:1px solid rgba(79,172,254,0.3);z-index:1000;display:flex;align-items:center;gap:15px}.audio-icon{font-size:1.2em}.audio-slider{flex:1;height:4px;background:rgba(79,172,254,0.2);border-radius:2px;cursor:pointer;-webkit-appearance:none}.audio-slider::-webkit-slider-thumb{appearance:none;-webkit-appearance:none;width:12px;height:12px;background:#4facfe;border-radius:50%;cursor:pointer;box-shadow:0 0 10px rgba(79,172,254,0.5)}.views-badge{position:fixed;right:20px;top:20px;background:rgba(88,101,242,0.1);border:1px solid rgba(88,101,242,0.3);padding:8px 16px;border-radius:20px;font-size:0.9em;color:#fff;backdrop-filter:blur(10px);z-index:100;display:flex;align-items:center;gap:6px}.views-number{font-weight:600;color:#4facfe}.bg-video{position:fixed;inset:0;object-fit:cover;z-index:0;opacity:0.6}.container{position:relative;z-index:10;display:flex;flex-direction:column;align-items:center;gap:16px;text-align:center;max-width:500px;margin-top:60px}.avatar-wrap{position:relative;width:180px;height:180px}.avatar{width:180px;height:180px;border-radius:50%;border:5px solid rgba(79,172,254,0.4);box-shadow:0 0 30px rgba(79,172,254,0.3);object-fit:cover;position:relative;z-index:1}.deco-ring{position:absolute;top:-12px;left:-12px;width:206px;height:206px;pointer-events:none;z-index:2;object-fit:contain}.user-info{display:flex;align-items:center;gap:8px;justify-content:center;flex-wrap:wrap}.display-name{font-size:1.6em;font-weight:700;background:linear-gradient(135deg,#4facfe,#00f2fe);-webkit-background-clip:text;-webkit-text-fill-color:transparent}.username{font-size:1em;color:#aaa}.verified{width:24px;height:24px;background:#5865f2;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:0.8em;color:#fff}.description{font-size:1em;background:linear-gradient(135deg,rgba(79,172,254,0.1),rgba(0,242,254,0.1));border-left:3px solid #4facfe;padding:12px 16px;margin:12px 0;line-height:1.6;border-radius:8px;color:#e0e0ff;max-width:420px;word-break:break-word;backdrop-filter:blur(5px)}.activity-display{display:flex;align-items:center;gap:12px;background:rgba(0,0,0,0.5);backdrop-filter:blur(10px);padding:12px 16px;border-radius:12px;min-width:280px;border:1px solid rgba(79,172,254,0.2)}.activity-avatar{width:48px;height:48px;border-radius:50%;border:2px solid rgba(79,172,254,0.3);object-fit:cover}.activity-info{display:flex;flex-direction:column;text-align:left;gap:2px;flex:1}.activity-name{font-weight:600;color:#fff;display:flex;align-items:center;gap:6px}.activity-status{font-size:0.85em;color:#aaa}.status-dot{width:10px;height:10px;border-radius:50%;display:inline-block}.status-online{background:#43b581;box-shadow:0 0 8px rgba(67,181,129,0.6)}.status-idle{background:#faa61a;box-shadow:0 0 8px rgba(250,166,26,0.6)}.status-dnd{background:#f04747;box-shadow:0 0 8px rgba(240,71,71,0.6)}.status-offline{background:#747f8d}</style></head><body>${customBgAudio ? '<div class="audio-bar"><span class="audio-icon">\u{1F3B5}</span><input type="range" class="audio-slider" min="0" max="100" value="50" id="audioSlider"></div>' : ''}${customBgVideo ? '<video class="bg-video" autoplay muted loop><source src="' + customBgVideo + '" type="video/mp4"></video>' : ''}${customBgAudio ? '<audio id="bgAudio" style="display:none;"><source src="' + customBgAudio + '" type="audio/mpeg"></audio>' : ''}<div class="views-badge"><span>\u{1F441}\u{FE0F}</span><span class="views-number">${profileViews}</span><span>views</span></div>${effectsHTML}<div class="container"><div class="avatar-wrap"><img src="${avatarUrl}" alt="Avatar" class="avatar"><img id="decoRing" src="${decorationUrl || ''}" alt="" class="deco-ring" style="${decoStyle}"></div><div class="user-info"><span class="display-name">${displayName}</span><div class="verified">\u2713</div><span class="username">@${userData.username}</span></div>${customDescription ? '<div class="description">' + customDescription + '</div>' : ''}<div class="activity-display"><img src="${avatarUrl}" alt="" class="activity-avatar"><div class="activity-info"><div class="activity-name"><span id="activityName">Loading...</span><span class="status-dot status-offline" id="statusDot"></span></div><div class="activity-status"><span id="activityStatus">Initializing...</span></div></div></div></div><script>${trackingScript}${customBgAudio ? audioScript : ''}${lanyardScript}</script></body></html>`;
    }

    _generateRegularProfile(userData, customBgVideo, customBgAudio, effectsHTML, avatarUrl, userTag, decorationUrl) {
        const userId = userData.id;
        const displayName = userData.global_name || userData.username;
        const decoStyle = decorationUrl ? 'display:block' : 'display:none';
        const trackingScript = `fetch('/api/track-view?userId=${userId}').then(r=>r.json()).then(d=>{console.log('View tracked:',d.count);}).catch(()=>{});`;
        
        const lanyardScript = `
        const USER_ID='${userId}';
        const statusDot=document.getElementById('statusDot');
        const activityText=document.getElementById('activityText');
        const decoRing=document.getElementById('decoRing');
        
        function setStatus(s){if(!s)s='offline';statusDot.className='status-dot status-'+s;}
        function setActivity(data){
            if(!data)return;
            const acts=data.activities||[];
            const u=data.discord_user;
            if(u&&u.avatar){
                const fmt=u.avatar.startsWith('a_')?'gif':'png';
                const url='https://cdn.discordapp.com/avatars/'+u.id+'/'+u.avatar+'.'+fmt+'?size=256';
                document.querySelectorAll('.avatar,.widget-avatar').forEach(img=>{img.src=url;});
            }
            if(u&&u.avatar_decoration_data&&u.avatar_decoration_data.asset&&decoRing){
                decoRing.src='https://cdn.discordapp.com/avatar-decoration-presets/'+u.avatar_decoration_data.asset+'.png?size=160&passthrough=true';
                decoRing.style.display='block';
            }
            let detail='';
            if(acts.length>0){
                const cs=acts.find(a=>a.type===4);
                const gm=acts.find(a=>a.type===0);
                const mu=acts.find(a=>a.type===2);
                if(cs)detail=cs.state||cs.name||'';
                if(gm)detail='\u{1F3AE} '+gm.name+(gm.details?' - '+gm.details:'');
                else if(mu)detail='\u{1F3A7} '+(mu.details||mu.name)+(mu.state?' by '+mu.state:'');
            }
            activityText.textContent=detail||'No active status';
        }
        setTimeout(()=>{
            if(activityText.textContent==='Loading activity...')activityText.textContent='Offline';
        },5000);
        fetch('https://api.lanyard.rest/v1/users/'+USER_ID).then(r=>r.json()).then(res=>{
            if(res&&res.success&&res.data){setStatus(res.data.discord_status);setActivity(res.data);}
            else{activityText.textContent='Offline';}
        }).catch(()=>{activityText.textContent='Offline';});
        try{
            const ws=new WebSocket('wss://api.lanyard.rest/socket');
            let hbInterval;
            ws.onopen=()=>ws.send(JSON.stringify({op:2,d:{subscribe_to_id:USER_ID}}));
            ws.onmessage=(ev)=>{
                const msg=JSON.parse(ev.data);
                if(msg.op===1){hbInterval=setInterval(()=>ws.send(JSON.stringify({op:3})),msg.d.heartbeat_interval);}
                if(msg.t==='INIT_STATE'||msg.t==='PRESENCE_UPDATE'){setStatus(msg.d.discord_status);setActivity(msg.d);}
            };
            ws.onclose=()=>{if(hbInterval)clearInterval(hbInterval);};
        }catch(e){}
        `;
        
        const audioScript = `const audio=document.getElementById('bgAudio');if(audio){audio.volume=0.5;audio.play().catch(()=>{document.addEventListener('click',()=>audio.play(),{once:true})});}`;
        
        return `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"><title>${userData.username} - Profile</title><link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Noto+Sans:wght@400;500;600;700&family=Poppins:wght@400;500;600;700&display=swap" rel="stylesheet"><style>*{margin:0;padding:0;box-sizing:border-box}body{font-family:'Inter','Noto Sans',sans-serif;background:#0b0b0d;color:#fff;display:flex;align-items:center;justify-content:center;min-height:100vh;overflow:hidden;position:relative}.bg-video{position:fixed;inset:0;object-fit:cover;z-index:0;opacity:0.5}audio{position:fixed;bottom:30px;right:30px;z-index:100;width:320px;background:rgba(0,0,0,0.7);padding:10px;border-radius:8px;border:1px solid rgba(79,172,254,0.3)}.card{position:relative;z-index:10;background:rgba(10,22,40,0.85);backdrop-filter:blur(15px);border:1px solid rgba(79,172,254,0.3);border-radius:24px;padding:48px 40px;max-width:520px;width:100%;text-align:center;box-shadow:0 20px 60px rgba(0,0,0,0.4)}.avatar-wrap{position:relative;width:160px;height:160px;margin:0 auto 24px}.avatar{width:160px;height:160px;border-radius:50%;border:4px solid rgba(79,172,254,0.5);box-shadow:0 10px 30px rgba(79,172,254,0.3);object-fit:cover;position:relative;z-index:1}.deco-ring{position:absolute;top:-12px;left:-12px;width:186px;height:186px;pointer-events:none;z-index:2;object-fit:contain}h1{font-size:2.2em;font-weight:700;margin-bottom:8px;background:linear-gradient(135deg,#4facfe,#00f2fe);-webkit-background-clip:text;-webkit-text-fill-color:transparent}.tag{color:#5865f2;font-size:1em;margin-bottom:20px;display:flex;align-items:center;justify-content:center;gap:6px}.verified{width:20px;height:20px;background:#5865f2;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:0.7em;color:#fff}.widget{display:flex;align-items:center;gap:12px;background:rgba(0,0,0,0.3);padding:12px 16px;border-radius:12px;margin:20px auto;max-width:100%}.widget-avatar{width:48px;height:48px;border-radius:50%;overflow:hidden;border:2px solid #5865f2;object-fit:cover}.widget-info{display:flex;flex-direction:column;text-align:left;gap:2px}.widget-name{font-weight:600;color:#fff;display:flex;align-items:center;gap:6px}.widget-status{font-size:0.85em;color:#aaa}.status-dot{width:8px;height:8px;border-radius:50%;display:inline-block}.status-online{background:#43b581;box-shadow:0 0 6px rgba(67,181,129,0.6)}.status-idle{background:#faa61a;box-shadow:0 0 6px rgba(250,166,26,0.6)}.status-dnd{background:#f04747;box-shadow:0 0 6px rgba(240,71,71,0.6)}.status-offline{background:#747f8d}</style></head><body>${customBgVideo ? '<video class="bg-video" autoplay muted loop><source src="' + customBgVideo + '" type="video/mp4"></video>' : ''}${customBgAudio ? '<audio controls autoplay id="bgAudio"><source src="' + customBgAudio + '" type="audio/mpeg"></audio>' : ''}${effectsHTML}<div class="card"><div class="avatar-wrap"><img src="${avatarUrl}" alt="Avatar" class="avatar"><img id="decoRing" src="${decorationUrl || ''}" alt="" class="deco-ring" style="${decoStyle}"></div><h1>${displayName}</h1><div class="tag">@${userTag}<div class="verified">\u2713</div></div><div class="widget"><img src="${avatarUrl}" alt="" class="widget-avatar"><div class="widget-info"><div class="widget-name"><span id="widgetName">${userData.username}</span><span class="status-dot status-offline" id="statusDot"></span></div><div class="widget-status"><span id="activityText">Loading activity...</span></div></div></div></div><script>${trackingScript}${customBgAudio ? audioScript : ''}${lanyardScript}</script></body></html>`;
    }

    copyProfileLink() {
        const userData = discordAuth.getUserData();
        if (!userData) {
            alert('Please login first!');
            return;
        }
        const profileUrl = `https://discord.com/users/${userData.id}`;
        navigator.clipboard.writeText(profileUrl).then(() => {
            const btn = this.copyLinkBtn;
            const original = btn.textContent;
            btn.textContent = '✅ Copied!';
            setTimeout(() => { btn.textContent = original; }, 2000);
        }).catch(() => {
            alert('Copy failed! Link: ' + profileUrl);
        });
    }
}

// Initialize app when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    window.app = new App();
});
