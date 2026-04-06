package zhihu.service;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import zhihu.model.Comment;
import java.util.List;

public interface CommentService {
    Comment addComment(Comment comment);
    List<Comment> getComments(Long articleId);
    Page<Comment> getComments(Long articleId, Page<Comment> page);
    Comment getCommentById(Long id);
    void likeComment(Long commentId, Long userId);
    boolean hasUserLikedComment(Long commentId, Long userId);
}
