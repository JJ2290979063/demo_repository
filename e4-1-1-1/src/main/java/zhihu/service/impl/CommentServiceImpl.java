package zhihu.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.QueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import zhihu.exception.BusinessException;
import zhihu.mapper.CommentLikeMapper;
import zhihu.mapper.CommentMapper;
import zhihu.mapper.UserMapper;
import zhihu.model.Comment;
import zhihu.model.CommentLike;
import zhihu.model.User;
import zhihu.service.CommentService;

import java.util.Date;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Slf4j
@Service
public class CommentServiceImpl implements CommentService {

    @Autowired
    private CommentMapper commentMapper;

    @Autowired
    private CommentLikeMapper commentLikeMapper;

    @Autowired
    private UserMapper userMapper;

    @Override
    @Transactional
    public Comment addComment(Comment comment) {
        log.info("Adding comment for article: {}, user: {}", comment.getArticleId(), comment.getUserId());

        comment.setCreateTime(new Date());
        comment.setStatus(1);
        if (comment.getLikeCount() == null) {
            comment.setLikeCount(0);
        }

        // If it's a reply, validate parent comment and set reply info
        if (comment.getParentCommentId() != null) {
            Comment parent = commentMapper.selectById(comment.getParentCommentId());
            if (parent == null) {
                throw new BusinessException("父评论不存在");
            }
            comment.setReplyToUserId(parent.getUserId());
            // Set root comment ID for nested replies
            comment.setRootCommentId(parent.getRootCommentId() != null ? parent.getRootCommentId() : parent.getId());
        }

        commentMapper.insert(comment);
        log.info("Comment added successfully: {}", comment.getId());

        // Populate user info
        return enrichCommentWithUserInfo(comment, null);
    }

    @Override
    public Page<Comment> getComments(Long articleId, Page<Comment> page) {
        log.info("Fetching comments for article: {}, page: {}", articleId, page.getCurrent());

        QueryWrapper<Comment> queryWrapper = new QueryWrapper<>();
        queryWrapper.eq("article_id", articleId)
                    .eq("status", 1)
                    .orderByAsc("create_time");

        Page<Comment> commentPage = commentMapper.selectPage(page, queryWrapper);

        // Enrich comments with user info
        List<Comment> enrichedComments = commentPage.getRecords().stream()
                .map(comment -> enrichCommentWithUserInfo(comment, null))
                .collect(Collectors.toList());

        commentPage.setRecords(enrichedComments);
        return commentPage;
    }

    @Override
    public List<Comment> getComments(Long articleId) {
        log.info("Fetching all comments for article: {}", articleId);

        QueryWrapper<Comment> queryWrapper = new QueryWrapper<>();
        queryWrapper.eq("article_id", articleId)
                    .eq("status", 1)
                    .orderByAsc("create_time");

        List<Comment> comments = commentMapper.selectList(queryWrapper);

        // Enrich comments with user info
        return comments.stream()
                .map(comment -> enrichCommentWithUserInfo(comment, null))
                .collect(Collectors.toList());
    }

    @Override
    public Comment getCommentById(Long id) {
        return commentMapper.selectById(id);
    }

    @Override
    @Transactional
    public void likeComment(Long commentId, Long userId) {
        log.info("User {} liking comment {}", userId, commentId);

        Comment comment = commentMapper.selectById(commentId);
        if (comment == null) {
            throw new BusinessException("评论不存在");
        }

        // Check if already liked
        QueryWrapper<CommentLike> queryWrapper = new QueryWrapper<>();
        queryWrapper.eq("comment_id", commentId)
                    .eq("user_id", userId);

        if (commentLikeMapper.selectCount(queryWrapper) > 0) {
            throw new BusinessException("已经点赞过了");
        }

        // Add like record
        CommentLike like = new CommentLike();
        like.setCommentId(commentId);
        like.setUserId(userId);
        like.setCreateTime(new Date());
        commentLikeMapper.insert(like);

        // Increment like count
        comment.setLikeCount(comment.getLikeCount() + 1);
        commentMapper.updateById(comment);

        log.info("Comment liked successfully");
    }

    @Override
    public boolean hasUserLikedComment(Long commentId, Long userId) {
        if (userId == null) {
            return false;
        }

        QueryWrapper<CommentLike> queryWrapper = new QueryWrapper<>();
        queryWrapper.eq("comment_id", commentId)
                    .eq("user_id", userId);

        return commentLikeMapper.selectCount(queryWrapper) > 0;
    }

    /**
     * Enrich comment with user information
     */
    private Comment enrichCommentWithUserInfo(Comment comment, Long currentUserId) {
        // Get commenter info
        User user = userMapper.selectById(comment.getUserId());
        if (user != null) {
            comment.setUserName(user.getNickname() != null ? user.getNickname() : user.getPhoneOrEmail().split("@")[0]);
            comment.setAvatarUrl(user.getAvatarUrl());
        }

        // Get reply target user info
        if (comment.getReplyToUserId() != null) {
            User replyToUser = userMapper.selectById(comment.getReplyToUserId());
            if (replyToUser != null) {
                comment.setReplyToUserName(replyToUser.getNickname() != null ? replyToUser.getNickname() : replyToUser.getPhoneOrEmail().split("@")[0]);
            }
        }

        // Check if current user has liked this comment
        if (currentUserId != null) {
            comment.setLiked(hasUserLikedComment(comment.getId(), currentUserId));
        }

        return comment;
    }
}
