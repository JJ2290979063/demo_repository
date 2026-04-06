package zhihu.model;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableField;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.util.Date;

@Data
@TableName("comment")
public class Comment {
    @TableId(type = IdType.AUTO)
    private Long id;

    private Long articleId;

    private Long userId;

    private String content;

    private Integer likeCount;

    private Long parentCommentId;

    private Long rootCommentId;

    private Long replyToUserId;

    private Integer status;

    private Date createTime;

    private Date updateTime;

    // Transient fields (not in database)
    @TableField(exist = false)
    private String userName;

    @TableField(exist = false)
    private String avatarUrl;

    @TableField(exist = false)
    private String replyToUserName;

    @TableField(exist = false)
    private Boolean liked;
}
