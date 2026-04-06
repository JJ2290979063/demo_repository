// =============================================
// API Service Module
// Handles all HTTP requests to backend
// =============================================

const API_BASE_URL = '';

class ApiService {
    constructor() {
        this.baseURL = API_BASE_URL;
    }

    async request(url, options = {}) {
        const config = {
            ...options,
            headers: {
                'Content-Type': 'application/json',
                ...options.headers,
            },
            credentials: 'include', // Include cookies for session
        };

        try {
            const response = await fetch(this.baseURL + url, config);
            const data = await response.json();

            if (data.code !== 200) {
                throw new Error(data.message || 'Request failed');
            }

            return data;
        } catch (error) {
            console.error('API request failed:', error);
            throw error;
        }
    }

    // Auth APIs
    async login(phoneOrEmail, password) {
        return this.request('/api/auth/login', {
            method: 'POST',
            body: JSON.stringify({ phoneOrEmail, password }),
        });
    }

    async register(phoneOrEmail, password) {
        return this.request('/api/auth/register', {
            method: 'POST',
            body: JSON.stringify({ phoneOrEmail, password }),
        });
    }

    async logout() {
        return this.request('/api/auth/logout', {
            method: 'POST',
        });
    }

    async getCurrentUser() {
        return this.request('/api/auth/currentUser');
    }

    // Comment APIs
    async getComments(articleId) {
        return this.request(`/api/comments/${articleId}`);
    }

    async addComment(articleId, content, parentCommentId = null) {
        return this.request('/api/comments/', {
            method: 'POST',
            body: JSON.stringify({ articleId, content, parentCommentId }),
        });
    }

    async likeComment(commentId) {
        return this.request(`/api/comments/${commentId}/like`, {
            method: 'POST',
        });
    }
}

// Export singleton instance
const apiService = new ApiService();
