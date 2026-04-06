package zhihu.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import org.apache.ibatis.annotations.Mapper;
import zhihu.model.Comment;

@Mapper
public interface CommentMapper extends BaseMapper<Comment> {
}
