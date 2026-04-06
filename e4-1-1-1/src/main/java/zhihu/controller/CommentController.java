package zhihu.controller;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import zhihu.dto.ApiResponse;
import zhihu.dto.CommentRequest;
import zhihu.exception.BusinessException;
import zhihu.model.Comment;
import zhihu.model.User;
import zhihu.service.CommentService;

import javax.servlet.http.HttpSession;
import javax.validation.Valid;
import java.util.List;

@Slf4j
@RestController
@RequestMapping("/api/comments")
@Tag(name = "评论接口", description = "评论相关的增删改查接口")
public class CommentController {

    @Autowired
    private CommentService commentService;

    @Operation(summary = "获取评论列表", description = "获取指定文章的所有评论")
    @GetMapping("/{articleId}")
    public ApiResponse<List<Comment>> getComments(@PathVariable Long articleId) {
        return ApiResponse.success(commentService.getComments(articleId));
    }

    @Operation(summary = "分页获取评论", description = "分页获取指定文章的评论")
    @GetMapping("/{articleId}/page")
    public ApiResponse<Page<Comment>> getCommentsPage(
            @PathVariable Long articleId,
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "20") int size) {
        Page<Comment> commentPage = new Page<>(page, size);
        return ApiResponse.success(commentService.getComments(articleId, commentPage));
    }

    @Operation(summary = "发表评论", description = "用户发表新评论或回复")
    @PostMapping("/")
    public ApiResponse<Comment> addComment(@Valid @RequestBody CommentRequest request, HttpSession session) {
        User user = (User) session.getAttribute("user");
        if (user == null) {
            throw new BusinessException("请先登录");
        }

        Comment comment = new Comment();
        comment.setArticleId(request.getArticleId());
        comment.setUserId(user.getId());
        comment.setContent(request.getContent());
        comment.setParentCommentId(request.getParentCommentId());
        comment.setReplyToUserId(request.getReplyToUserId());

        Comment newComment = commentService.addComment(comment);
        return ApiResponse.success("评论成功", newComment);
    }

    @Operation(summary = "点赞评论", description = "用户点赞指定评论")
    @PostMapping("/{id}/like")
    public ApiResponse<Void> likeComment(@PathVariable Long id, HttpSession session) {
        User user = (User) session.getAttribute("user");
        if (user == null) {
            throw new BusinessException("请先登录");
        }

        commentService.likeComment(id, user.getId());
        return ApiResponse.success("点赞成功", null);
    }
}
