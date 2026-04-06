document.addEventListener('DOMContentLoaded', () => {
    // 1. 初始化鉴权和状态
    checkLoginStatus();

    // 2. 绑定模态框的打开和关闭事件
    const loginModal = document.getElementById('login-modal');
    const closeModalBtn = document.getElementById('close-modal-btn');
    const commentModal = document.getElementById('comment-modal');
    const closeCommentBtn = document.getElementById('close-comment-btn');

    // 登录弹窗关闭
    if (closeModalBtn) {
        closeModalBtn.addEventListener('click', () => {
            loginModal.classList.add('hidden');
            document.body.style.overflow = '';
        });
    }

    if (loginModal) {
        loginModal.addEventListener('click', (e) => {
            if (e.target === loginModal) {
                loginModal.classList.add('hidden');
                document.body.style.overflow = '';
            }
        });
    }

    // 评论弹窗关闭
    if (closeCommentBtn) {
        closeCommentBtn.addEventListener('click', () => {
            commentModal.classList.add('hidden');
            document.body.style.overflow = '';
        });
    }

    if (commentModal) {
        commentModal.addEventListener('click', (e) => {
            if (e.target === commentModal) {
                commentModal.classList.add('hidden');
                document.body.style.overflow = '';
            }
        });
    }

    // 3. 评论弹窗打开 (使用事件委托)
    document.addEventListener('click', (e) => {
        const btn = e.target.closest('button');
        if (btn && btn.classList.contains('comment-trigger-btn')) {
            e.preventDefault();
            if (commentModal) {
                commentModal.classList.remove('hidden');
                document.body.style.overflow = 'hidden';
                fetchComments(currentArticleId); // 拉取最新评论
            }
        }
    });

    // 4. 绑定登录/注册按钮
    const doLoginBtn = document.querySelector('#login-modal button.bg-zhihu-blue.text-white');
    if (doLoginBtn) {
        doLoginBtn.onclick = handleLoginOrRegister;
    }

    // 5. 绑定发表评论按钮
    const commentPublishBtn = document.getElementById('publish-btn');
    if (commentPublishBtn) {
        commentPublishBtn.onclick = publishComment;
    }

    // 6. 评论输入框实时监听
    const commentInput = commentModal ? commentModal.querySelector('input[type="text"]') : null;
    if (commentInput && commentPublishBtn) {
        commentInput.addEventListener('input', (e) => {
            if (e.target.value.trim().length > 0) {
                commentPublishBtn.classList.remove('bg-[#8ec2fc]', 'cursor-not-allowed');
                commentPublishBtn.classList.add('bg-zhihu-blue', 'hover:bg-zhihu-blue-hover', 'cursor-pointer');
            } else {
                commentPublishBtn.classList.add('bg-[#8ec2fc]', 'cursor-not-allowed');
                commentPublishBtn.classList.remove('bg-zhihu-blue', 'hover:bg-zhihu-blue-hover', 'cursor-pointer');
            }
        });
    }
    
    // 7. 返回顶部按钮
    const backToTopBtn = document.getElementById('back-to-top');
    if (backToTopBtn) {
        window.addEventListener('scroll', () => {
            if (window.scrollY > 300) {
                backToTopBtn.classList.remove('hidden');
            } else {
                backToTopBtn.classList.add('hidden');
            }
        });
        backToTopBtn.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }
});
