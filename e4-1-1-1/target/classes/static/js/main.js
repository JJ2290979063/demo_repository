// =============================================
// Main Application Module
// Refactored with better structure and error handling
// =============================================

// --- Global State ---
let currentUser = null;
let currentArticleId = 1;

// --- User & Auth Module ---
const AuthModule = {
    async checkLoginStatus() {
        try {
            const data = await apiService.getCurrentUser();
            currentUser = data.data;
            this.updateLoginUI(currentUser);
        } catch (e) {
            console.log("User not logged in");
            currentUser = null;
        }
    },

    updateLoginUI(user) {
        const loginBtn = document.getElementById('login-btn');
        if (!loginBtn) return;

        // Clone to remove old event listeners
        const newBtn = loginBtn.cloneNode(true);
        loginBtn.parentNode.replaceChild(newBtn, loginBtn);
        const updatedLoginBtn = document.getElementById('login-btn');

        if (user) {
            const displayName = user.nickname || user.phoneOrEmail.split('@')[0];
            updatedLoginBtn.textContent = displayName;
            updatedLoginBtn.classList.remove('border-zhihu-blue', 'text-zhihu-blue', 'border');
            updatedLoginBtn.classList.add('bg-gray-100', 'text-gray-700', 'border-transparent');

            updatedLoginBtn.addEventListener('click', async (e) => {
                e.preventDefault();
                try {
                    await apiService.logout();
                    UIUtils.showToast('登出成功', 'success');
                    setTimeout(() => window.location.reload(), 1000);
                } catch (error) {
                    UIUtils.showToast('登出失败', 'error');
                }
            });
        } else {
            updatedLoginBtn.textContent = '登录';
            updatedLoginBtn.classList.add('border-zhihu-blue', 'text-zhihu-blue', 'border');
            updatedLoginBtn.classList.remove('bg-gray-100', 'text-gray-700', 'border-transparent');

            updatedLoginBtn.addEventListener('click', () => {
                UIUtils.showModal('login-modal');
            });
        }
    },

    async handleLoginOrRegister() {
        const phoneOrEmailInput = document.querySelector('#login-modal input[type="text"]');
        const passwordInput = document.querySelector('#login-modal input[type="password"]');
        const submitBtn = document.querySelector('#login-modal button.bg-zhihu-blue');

        const phoneOrEmail = phoneOrEmailInput.value.trim();
        const password = passwordInput.value.trim();

        if (!phoneOrEmail || !password) {
            UIUtils.showToast('请输入账号和密码', 'error');
            return;
        }

        UIUtils.showLoading(submitBtn);

        try {
            // Try login first
            let data;
            try {
                data = await apiService.login(phoneOrEmail, password);
            } catch (loginError) {
                // If login fails, try register
                try {
                    await apiService.register(phoneOrEmail, password);
                    data = await apiService.login(phoneOrEmail, password);
                    UIUtils.showToast('注册成功，已自动登录', 'success');
                } catch (registerError) {
                    throw registerError;
                }
            }

            currentUser = data.data;
            UIUtils.hideModal('login-modal');
            this.updateLoginUI(currentUser);
            UIUtils.showToast('登录成功', 'success');

            // Clear inputs
            phoneOrEmailInput.value = '';
            passwordInput.value = '';
        } catch (error) {
            UIUtils.showToast(error.message || '登录失败', 'error');
        } finally {
            UIUtils.hideLoading(submitBtn);
        }
    }
};

// --- Comments Module ---
const CommentModule = {
    async fetchComments(articleId) {
        try {
            const data = await apiService.getComments(articleId);
            this.renderComments(data.data);

            const titleEl = document.querySelector('#comment-modal h3');
            if (titleEl) {
                titleEl.textContent = `${data.data.length}条评论`;
            }
        } catch (error) {
            console.error('Failed to fetch comments:', error);
            UIUtils.showToast('加载评论失败', 'error');
        }
    },

    renderComments(comments) {
        const commentContainer = document.querySelector('#comment-modal .flex-1.overflow-y-auto');
        if (!commentContainer) return;

        commentContainer.innerHTML = '';

        if (comments.length === 0) {
            commentContainer.innerHTML = '<div class="text-center text-gray-400 py-8">暂无评论</div>';
            return;
        }

        comments.forEach(comment => {
            const commentHtml = this.createCommentHTML(comment);
            commentContainer.insertAdjacentHTML('beforeend', commentHtml);
        });
    },

    createCommentHTML(comment) {
        let replyHtml = '';
        if (comment.replyToUserName) {
            replyHtml = `<span class="text-gray-400 mx-1.5 text-[13px]">回复</span><span class="text-gray-500">${UIUtils.escapeHtml(comment.replyToUserName)}</span>`;
        }

        const dateStr = UIUtils.formatDate(comment.createTime);
        const avatarUrl = comment.avatarUrl || 'https://api.dicebear.com/7.x/avataaars/svg?seed=' + comment.userId;
        const userName = UIUtils.escapeHtml(comment.userName || '匿名用户');
        const content = UIUtils.escapeHtml(comment.content);
        const likeCount = comment.likeCount || 0;
        const likedClass = comment.liked ? 'text-zhihu-blue' : '';

        return `
            <div class="flex gap-3" data-comment-id="${comment.id}">
                <img src="${avatarUrl}" alt="avatar" class="w-7 h-7 rounded flex-shrink-0 bg-gray-200">
                <div class="flex-1">
                    <div class="flex justify-between items-center mb-1.5">
                        <div class="text-[14px]">
                            <span class="font-medium text-zhihu-text-main">${userName}</span>
                            ${replyHtml}
                        </div>
                        <span class="text-[13px] text-gray-400">${dateStr}</span>
                    </div>
                    <p class="text-[14px] text-zhihu-text-main leading-relaxed mb-2.5">${content}</p>
                    <div class="flex items-center text-[13px] text-gray-400 gap-4">
                        <button class="like-btn flex items-center gap-1 hover:text-gray-600 transition-colors ${likedClass}" onclick="CommentModule.likeComment(${comment.id})">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M2 8.5C2 7.12 3.12 6 4.5 6h2C7.88 6 9 7.12 9 8.5v9C9 18.88 7.88 20 6.5 20h-2C3.12 20 2 18.88 2 17.5v-9zM11.53 4.68C11.83 3.65 12.87 3 13.95 3h.14c1.23 0 2.22 1.05 2.1 2.28l-.34 3.72h3.4C20.65 9 22 10.35 22 12c0 .35-.06.69-.17 1l-2.07 6c-.36 1.05-1.36 1.76-2.47 1.76H11.5c-1.38 0-2.5-1.12-2.5-2.5V9.41c0-.66.26-1.3.73-1.77l1.8-1.8v-.01c0-.01-.01-.01-.01-.02.01-.02.01-.04.01-.06v-1.07z"/></svg>
                            <span class="like-count">${likeCount}</span>
                        </button>
                    </div>
                </div>
            </div>
        `;
    },

    async publishComment() {
        if (!currentUser) {
            UIUtils.showModal('login-modal');
            UIUtils.showToast('请先登录', 'error');
            return;
        }

        const input = document.querySelector('#comment-modal input[type="text"]');
        const publishBtn = document.getElementById('publish-btn');

        if (!input) return;

        const content = input.value.trim();
        if (!content) {
            UIUtils.showToast('请输入评论内容', 'error');
            return;
        }

        UIUtils.showLoading(publishBtn);

        try {
            await apiService.addComment(currentArticleId, content);
            input.value = '';

            // Reset button state
            publishBtn.classList.add('bg-[#8ec2fc]', 'cursor-not-allowed');
            publishBtn.classList.remove('bg-zhihu-blue', 'hover:bg-zhihu-blue-hover', 'cursor-pointer');

            UIUtils.showToast('评论成功', 'success');

            // Refresh comments
            await this.fetchComments(currentArticleId);
        } catch (error) {
            UIUtils.showToast(error.message || '评论失败', 'error');
        } finally {
            UIUtils.hideLoading(publishBtn);
        }
    },

    async likeComment(commentId) {
        if (!currentUser) {
            UIUtils.showModal('login-modal');
            UIUtils.showToast('请先登录', 'error');
            return;
        }

        try {
            await apiService.likeComment(commentId);

            const commentDiv = document.querySelector(`div[data-comment-id="${commentId}"]`);
            if (commentDiv) {
                const countSpan = commentDiv.querySelector('.like-count');
                const likeBtn = commentDiv.querySelector('.like-btn');

                countSpan.textContent = parseInt(countSpan.textContent) + 1;
                likeBtn.classList.add('text-zhihu-blue');
            }

            UIUtils.showToast('点赞成功', 'success');
        } catch (error) {
            UIUtils.showToast(error.message || '点赞失败', 'error');
        }
    }
};

// --- Modal Module ---
const ModalModule = {
    init() {
        // Login modal
        const loginModal = document.getElementById('login-modal');
        const closeModalBtn = document.getElementById('close-modal-btn');

        if (closeModalBtn) {
            closeModalBtn.addEventListener('click', () => UIUtils.hideModal('login-modal'));
        }

        if (loginModal) {
            loginModal.addEventListener('click', (e) => {
                if (e.target === loginModal) {
                    UIUtils.hideModal('login-modal');
                }
            });
        }

        // Comment modal
        const commentModal = document.getElementById('comment-modal');
        const closeCommentBtn = document.getElementById('close-comment-btn');

        if (closeCommentBtn) {
            closeCommentBtn.addEventListener('click', () => UIUtils.hideModal('comment-modal'));
        }

        if (commentModal) {
            commentModal.addEventListener('click', (e) => {
                if (e.target === commentModal) {
                    UIUtils.hideModal('comment-modal');
                }
            });
        }
    }
};

// --- Back to Top Module ---
const BackToTopModule = {
    init() {
        const backToTopBtn = document.getElementById('back-to-top');
        if (!backToTopBtn) return;

        const handleScroll = UIUtils.throttle(() => {
            if (window.scrollY > 300) {
                backToTopBtn.classList.remove('hidden');
            } else {
                backToTopBtn.classList.add('hidden');
            }
        }, 200);

        window.addEventListener('scroll', handleScroll);

        backToTopBtn.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }
};

// --- Event Handlers ---
const EventHandlers = {
    init() {
        // Comment trigger buttons (event delegation)
        document.addEventListener('click', (e) => {
            const btn = e.target.closest('button');

            if (btn && btn.classList.contains('comment-trigger-btn')) {
                e.preventDefault();
                UIUtils.showModal('comment-modal');
                CommentModule.fetchComments(currentArticleId);
            }
        });

        // Login/Register button - use event delegation
        document.addEventListener('click', (e) => {
            const loginBtn = e.target.closest('#login-modal button.bg-zhihu-blue');
            if (loginBtn && loginBtn.textContent.includes('注册/登录')) {
                e.preventDefault();
                AuthModule.handleLoginOrRegister();
            }
        });

        // Publish comment button
        const commentPublishBtn = document.getElementById('publish-btn');
        if (commentPublishBtn) {
            commentPublishBtn.onclick = () => CommentModule.publishComment();
        }

        // Comment input real-time validation
        const commentInput = document.querySelector('#comment-modal input[type="text"]');
        const commentPublishBtn2 = document.getElementById('publish-btn');

        if (commentInput && commentPublishBtn2) {
            commentInput.addEventListener('input', UIUtils.debounce((e) => {
                if (e.target.value.trim().length > 0) {
                    commentPublishBtn2.classList.remove('bg-[#8ec2fc]', 'cursor-not-allowed');
                    commentPublishBtn2.classList.add('bg-zhihu-blue', 'hover:bg-zhihu-blue-hover', 'cursor-pointer');
                } else {
                    commentPublishBtn2.classList.add('bg-[#8ec2fc]', 'cursor-not-allowed');
                    commentPublishBtn2.classList.remove('bg-zhihu-blue', 'hover:bg-zhihu-blue-hover', 'cursor-pointer');
                }
            }, 300));
        }

        // Enter key to submit comment
        if (commentInput) {
            commentInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    CommentModule.publishComment();
                }
            });
        }

        // Enter key to submit login - use event delegation
        document.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                const loginModal = document.getElementById('login-modal');
                if (loginModal && !loginModal.classList.contains('hidden')) {
                    const activeElement = document.activeElement;
                    if (activeElement && activeElement.closest('#login-modal')) {
                        e.preventDefault();
                        AuthModule.handleLoginOrRegister();
                    }
                }
            }
        });
    }
};

// --- Application Initialization ---
document.addEventListener('DOMContentLoaded', async () => {
    console.log('Application initializing...');

    // Initialize modules
    await AuthModule.checkLoginStatus();
    ModalModule.init();
    BackToTopModule.init();
    EventHandlers.init();

    console.log('Application initialized successfully');
});

