# 知乎项目 (Zhihu Project)

一个基于 Spring Boot + MyBatis Plus + MySQL 的知乎风格问答社区项目。

## 项目简介

本项目是一个仿知乎的问答社区系统，实现了用户注册登录、文章浏览、评论互动、点赞等核心功能。

## 技术栈

### 后端
- **框架**: Spring Boot 2.7.15
- **语言**: Java 11
- **数据库**: MySQL 8.0.33
- **ORM**: MyBatis-Plus 3.5.3
- **安全**: Spring Security + BCrypt 密码加密
- **缓存**: Redis (可选)
- **API文档**: SpringDoc OpenAPI 3.0
- **日志**: SLF4J + Logback
- **模板引擎**: Thymeleaf

### 前端
- **基础**: HTML5 + CSS3 + JavaScript (ES6+)
- **样式**: Tailwind CSS (CDN)
- **模块化**: 原生 JavaScript 模块化设计

## 功能特性

### 已实现功能
- ✅ 用户注册/登录/登出
- ✅ 密码加密存储 (BCrypt)
- ✅ Session 会话管理
- ✅ 文章浏览
- ✅ 评论发表
- ✅ 评论点赞（防重复点赞）
- ✅ 评论回复（支持嵌套回复）
- ✅ 全局异常处理
- ✅ 参数校验
- ✅ API 文档 (Swagger)
- ✅ 日志记录
- ✅ XSS 防护
- ✅ CORS 跨域配置

### 待扩展功能
- ⬜ JWT Token 认证
- ⬜ Redis 缓存热门评论
- ⬜ 文章发布/编辑功能
- ⬜ 图片上传（头像、文章图片）
- ⬜ 搜索功能（Elasticsearch）
- ⬜ 关注/粉丝系统
- ⬜ 消息通知系统
- ⬜ 点赞文章功能
- ⬜ 收藏功能

## 项目结构

```
e4-1-1-1/
├── src/
│   ├── main/
│   │   ├── java/zhihu/
│   │   │   ├── config/              # 配置类
│   │   │   │   ├── SecurityConfig.java      # Spring Security 配置
│   │   │   │   └── OpenApiConfig.java       # Swagger 配置
│   │   │   ├── controller/          # 控制器
│   │   │   │   ├── AuthController.java      # 认证接口
│   │   │   │   ├── CommentController.java   # 评论接口
│   │   │   │   └── PageController.java      # 页面路由
│   │   │   ├── dto/                 # 数据传输对象
│   │   │   │   ├── ApiResponse.java         # 统一响应格式
│   │   │   │   ├── LoginRequest.java        # 登录请求
│   │   │   │   ├── RegisterRequest.java     # 注册请求
│   │   │   │   └── CommentRequest.java      # 评论请求
│   │   │   ├── exception/           # 异常处理
│   │   │   │   ├── BusinessException.java   # 业务异常
│   │   │   │   └── GlobalExceptionHandler.java  # 全局异常处理
│   │   │   ├── mapper/              # MyBatis Mapper
│   │   │   │   ├── UserMapper.java
│   │   │   │   ├── CommentMapper.java
│   │   │   │   ├── CommentLikeMapper.java
│   │   │   │   └── ArticleMapper.java
│   │   │   ├── model/               # 实体类
│   │   │   │   ├── User.java
│   │   │   │   ├── Comment.java
│   │   │   │   ├── CommentLike.java
│   │   │   │   └── Article.java
│   │   │   ├── service/             # 服务接口
│   │   │   │   ├── UserService.java
│   │   │   │   └── CommentService.java
│   │   │   ├── service/impl/        # 服务实现
│   │   │   │   ├── UserServiceImpl.java
│   │   │   │   └── CommentServiceImpl.java
│   │   │   └── ZhihuApplication.java  # 启动类
│   │   └── resources/
│   │       ├── static/
│   │       │   ├── css/
│   │       │   │   └── style.css
│   │       │   └── js/
│   │       │       ├── main.js          # 主应用逻辑
│   │       │       ├── api.js           # API 服务封装
│   │       │       └── utils.js         # 工具函数
│   │       ├── templates/
│   │       │   └── zhihu.html           # 主页面
│   │       ├── sql/
│   │       │   ├── schema.sql           # 数据库结构
│   │       │   └── migration.sql        # 数据迁移脚本
│   │       └── application.properties   # 配置文件
│   └── test/
├── pom.xml
├── README.md                            # 项目说明
└── OPTIMIZATION.md                      # 优化说明文档
```

## 快速开始

### 环境要求
- JDK 11+
- MySQL 8.0+
- Maven 3.6+
- Redis (可选)

### 安装步骤

1. **克隆项目**
```bash
git clone <repository-url>
cd e4-1-1-1
```

2. **创建数据库**
```bash
mysql -u root -p < src/main/resources/sql/schema.sql
```

3. **配置数据库**

编辑 `src/main/resources/application.properties`:
```properties
spring.datasource.url=jdbc:mysql://localhost:3306/zhihu?useUnicode=true&characterEncoding=utf-8&serverTimezone=Asia/Shanghai
spring.datasource.username=your_username
spring.datasource.password=your_password
```

4. **构建项目**
```bash
mvn clean install
```

5. **运行项目**
```bash
mvn spring-boot:run
```

或者直接运行：
```bash
java -jar target/zhihuProject-1.0-SNAPSHOT.jar
```

6. **访问应用**
- 主页: http://localhost:8081/zhihu
- API文档: http://localhost:8081/swagger-ui.html

## API 接口

### 认证接口
- `POST /api/auth/register` - 用户注册
- `POST /api/auth/login` - 用户登录
- `POST /api/auth/logout` - 用户登出
- `GET /api/auth/currentUser` - 获取当前用户信息

### 评论接口
- `GET /api/comments/{articleId}` - 获取文章的所有评论
- `GET /api/comments/{articleId}/page` - 分页获取评论
- `POST /api/comments/` - 发表评论
- `POST /api/comments/{id}/like` - 点赞评论

详细的 API 文档请访问 Swagger UI: http://localhost:8081/swagger-ui.html

## 数据库设计

### 核心表结构

#### user (用户表)
```sql
CREATE TABLE user (
    id bigint PRIMARY KEY AUTO_INCREMENT,
    phone_or_email varchar(255) NOT NULL UNIQUE,
    password varchar(255) NOT NULL,
    nickname varchar(100),
    avatar_url varchar(500),
    status tinyint DEFAULT 1,
    create_time datetime DEFAULT CURRENT_TIMESTAMP,
    update_time datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

#### comment (评论表)
```sql
CREATE TABLE comment (
    id bigint PRIMARY KEY AUTO_INCREMENT,
    article_id bigint NOT NULL,
    user_id bigint NOT NULL,
    content text NOT NULL,
    like_count int DEFAULT 0,
    parent_comment_id bigint,
    root_comment_id bigint,
    reply_to_user_id bigint,
    status tinyint DEFAULT 1,
    create_time datetime DEFAULT CURRENT_TIMESTAMP,
    update_time datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    KEY idx_article_id (article_id),
    KEY idx_user_id (user_id)
);
```

#### comment_like (评论点赞表)
```sql
CREATE TABLE comment_like (
    id bigint PRIMARY KEY AUTO_INCREMENT,
    comment_id bigint NOT NULL,
    user_id bigint NOT NULL,
    create_time datetime DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY uk_comment_user (comment_id, user_id)
);
```

完整的数据库设计请查看 `src/main/resources/sql/schema.sql`

## 开发指南

### 代码规范
- 使用 Lombok 简化代码（@Data, @Slf4j 等）
- 统一异常处理（GlobalExceptionHandler）
- RESTful API 设计规范
- 日志记录关键操作
- 参数校验（@Valid, @NotBlank 等）

### 安全性
- 密码使用 BCrypt 加密存储
- 防止 SQL 注入（MyBatis 参数化查询）
- XSS 防护（前端 HTML 转义）
- CSRF 防护（Spring Security）
- Session 管理

### 性能优化
- 数据库索引优化
- 分页查询避免全表扫描
- 防重复点赞（唯一索引）
- 连接池配置（HikariCP）

## 测试

### 测试账号
- 邮箱: test@example.com
- 密码: password123

### 运行测试
```bash
mvn test
```

## 部署

### 打包
```bash
mvn clean package
```

### 运行
```bash
java -jar target/zhihuProject-1.0-SNAPSHOT.jar
```

### Docker 部署 (待完善)
```dockerfile
FROM openjdk:11-jre-slim
COPY target/zhihuProject-1.0-SNAPSHOT.jar app.jar
EXPOSE 8081
ENTRYPOINT ["java", "-jar", "/app.jar"]
```

## 常见问题

### 1. 数据库连接失败
- 检查 MySQL 服务是否启动
- 确认数据库配置是否正确
- 检查防火墙设置

### 2. 密码加密后无法登录
- 确保使用 BCrypt 加密
- 旧数据需要重新加密或重置密码

### 3. Session 失效
- 检查 Session 配置
- 确保 Cookie 正常工作
- 检查跨域配置

### 4. Swagger 无法访问
- 确认 SpringDoc 依赖已添加
- 检查 Security 配置是否放行 /swagger-ui/**

## 项目优化

本项目经过全面优化，详细的优化说明请查看 [OPTIMIZATION.md](OPTIMIZATION.md)

主要优化包括：
- ✅ 安全性提升（密码加密、参数校验、XSS防护）
- ✅ 代码质量改善（模块化、异常处理、日志记录）
- ✅ 数据库优化（索引、外键、防重复）
- ✅ 用户体验优化（Toast、Loading、防抖节流）
- ✅ 可维护性提高（文档、注释、规范）

## 贡献指南

欢迎提交 Issue 和 Pull Request！

1. Fork 本项目
2. 创建特性分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 开启 Pull Request

## 许可证

MIT License

## 更新日志

### v2.0 (2024)
- ✨ 添加 Spring Security 安全框架
- ✨ 实现 BCrypt 密码加密
- ✨ 添加全局异常处理
- ✨ 添加参数校验
- ✨ 优化数据库设计（索引、外键、防重复点赞）
- ✨ 前端代码模块化重构
- ✨ 添加 API 文档 (Swagger)
- ✨ 添加日志记录
- ✨ 用户体验优化（Toast、Loading、防抖节流）
- 🐛 修复点赞重复问题
- 🐛 修复 XSS 安全漏洞

### v1.0
- 🎉 初始版本发布
- ✨ 基础用户认证
- ✨ 评论功能
- ✨ 点赞功能

## 联系方式

如有问题或建议，欢迎联系。
