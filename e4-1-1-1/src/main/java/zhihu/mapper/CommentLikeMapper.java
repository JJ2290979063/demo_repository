package zhihu.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import org.apache.ibatis.annotations.Mapper;
import zhihu.model.CommentLike;

@Mapper
public interface CommentLikeMapper extends BaseMapper<CommentLike> {
}
