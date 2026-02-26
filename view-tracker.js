// View tracking database service
const fs = require('fs');
const path = require('path');

const DATABASE_FILE = path.join(__dirname, 'views-data.json');

class ViewTracker {
    constructor() {
        this.loadData();
    }

    loadData() {
        try {
            if (fs.existsSync(DATABASE_FILE)) {
                const data = fs.readFileSync(DATABASE_FILE, 'utf-8');
                this.views = JSON.parse(data);
            } else {
                this.views = {};
            }
        } catch (error) {
            console.error('Error loading views:', error.message);
            this.views = {};
            this.saveData();
        }
    }

    saveData() {
        try {
            fs.writeFileSync(DATABASE_FILE, JSON.stringify(this.views, null, 2), 'utf-8');
        } catch (error) {
            console.error('Error saving views:', error.message);
        }
    }

    // Get views for a user
    getViews(userId) {
        return this.views[userId] || { count: 0, lastViews: [] };
    }

    // Increment views for a user (called when someone visits the profile)
    incrementViews(userId) {
        if (!this.views[userId]) {
            this.views[userId] = { count: 0, lastViews: [] };
        }
        
        this.views[userId].count++;
        const timestamp = new Date().toISOString();
        this.views[userId].lastViews.push(timestamp);
        
        // Keep only last 100 views for analytics
        if (this.views[userId].lastViews.length > 100) {
            this.views[userId].lastViews = this.views[userId].lastViews.slice(-100);
        }
        
        this.saveData();
        return this.views[userId];
    }

    // Set manual view count (for admin purposes)
    setViews(userId, count) {
        this.views[userId] = {
            count: parseInt(count) || 0,
            lastViews: []
        };
        this.saveData();
        return this.views[userId];
    }

    // Get all users' views (leaderboard)
    getAllViews() {
        const sorted = Object.entries(this.views)
            .map(([userId, data]) => ({
                userId,
                count: data.count
            }))
            .sort((a, b) => b.count - a.count);
        return sorted;
    }
}

module.exports = new ViewTracker();
