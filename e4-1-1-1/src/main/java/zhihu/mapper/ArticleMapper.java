package zhihu.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import org.apache.ibatis.annotations.Mapper;
import zhihu.model.Article;

@Mapper
public interface ArticleMapper extends BaseMapper<Article> {
}
