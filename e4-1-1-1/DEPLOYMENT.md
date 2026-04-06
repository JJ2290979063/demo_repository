# 项目部署指南

## 一、本地开发环境部署

### 1.1 环境准备

**必需软件**:
- JDK 11 或更高版本
- MySQL 8.0 或更高版本
- Maven 3.6 或更高版本

**可选软件**:
- Redis 6.0+ (用于缓存)
- Git (版本控制)

### 1.2 数据库初始化

1. 启动 MySQL 服务
2. 创建数据库并导入表结构:

```bash
# 方式1: 使用命令行
mysql -u root -p < src/main/resources/sql/schema.sql

# 方式2: 使用 MySQL 客户端
mysql -u root -p
source /path/to/src/main/resources/sql/schema.sql
```

3. 验证表是否创建成功:

```sql
USE zhihu;
SHOW TABLES;
-- 应该看到: user, article, comment, comment_like, article_like
```

### 1.3 配置文件修改

编辑 `src/main/resources/application.properties`:

```properties
# 数据库配置
spring.datasource.url=jdbc:mysql://localhost:3306/zhihu?useUnicode=true&characterEncoding=utf-8&serverTimezone=Asia/Shanghai&useSSL=false&allowPublicKeyRetrieval=true
spring.datasource.username=你的数据库用户名
spring.datasource.password=你的数据库密码

# 如果使用 Redis
spring.redis.host=localhost
spring.redis.port=6379
spring.redis.password=你的Redis密码(如果有)
```

### 1.4 启动项目

**方式1: 使用 Maven**
```bash
mvn clean install
mvn spring-boot:run
```

**方式2: 使用 IDE**
- 在 IntelliJ IDEA 或 Eclipse 中打开项目
- 找到 `ZhihuApplication.java`
- 右键运行 `main` 方法

**方式3: 打包后运行**
```bash
mvn clean package
java -jar target/zhihuProject-1.0-SNAPSHOT.jar
```

### 1.5 验证部署

访问以下地址验证部署是否成功:
- 主页: http://localhost:8081/zhihu
- API文档: http://localhost:8081/swagger-ui.html
- 健康检查: http://localhost:8081/actuator/health

## 二、生产环境部署

### 2.1 配置优化

创建生产环境配置文件 `application-prod.properties`:

```properties
# 服务器配置
server.port=8081

# 数据库配置 (使用环境变量)
spring.datasource.url=${DB_URL}
spring.datasource.username=${DB_USERNAME}
spring.datasource.password=${DB_PASSWORD}

# 连接池配置
spring.datasource.hikari.minimum-idle=10
spring.datasource.hikari.maximum-pool-size=50
spring.datasource.hikari.idle-timeout=300000
spring.datasource.hikari.connection-timeout=20000

# 日志配置
logging.level.root=WARN
logging.level.zhihu=INFO
logging.file.name=/var/log/zhihu/application.log

# 关闭 Swagger (生产环境)
springdoc.swagger-ui.enabled=false

# 关闭 Actuator 敏感端点
management.endpoints.web.exposure.include=health,info
```

### 2.2 打包部署

```bash
# 打包
mvn clean package -Pprod

# 上传到服务器
scp target/zhihuProject-1.0-SNAPSHOT.jar user@server:/opt/zhihu/

# 在服务器上运行
java -jar -Dspring.profiles.active=prod zhihuProject-1.0-SNAPSHOT.jar
```

### 2.3 使用 Systemd 管理服务

创建服务文件 `/etc/systemd/system/zhihu.service`:

```ini
[Unit]
Description=Zhihu Application
After=syslog.target network.target

[Service]
User=zhihu
WorkingDirectory=/opt/zhihu
ExecStart=/usr/bin/java -jar -Dspring.profiles.active=prod /opt/zhihu/zhihuProject-1.0-SNAPSHOT.jar
SuccessExitStatus=143
Restart=always
RestartSec=10

Environment="DB_URL=jdbc:mysql://localhost:3306/zhihu"
Environment="DB_USERNAME=zhihu_user"
Environment="DB_PASSWORD=your_password"

[Install]
WantedBy=multi-user.target
```

启动服务:
```bash
sudo systemctl daemon-reload
sudo systemctl start zhihu
sudo systemctl enable zhihu
sudo systemctl status zhihu
```

## 三、Docker 部署

### 3.1 创建 Dockerfile

在项目根目录创建 `Dockerfile`:

```dockerfile
FROM openjdk:11-jre-slim

LABEL maintainer="your-email@example.com"

# 设置工作目录
WORKDIR /app

# 复制 jar 包
COPY target/zhihuProject-1.0-SNAPSHOT.jar app.jar

# 暴露端口
EXPOSE 8081

# 健康检查
HEALTHCHECK --interval=30s --timeout=3s --start-period=40s --retries=3 \
  CMD curl -f http://localhost:8081/actuator/health || exit 1

# 启动应用
ENTRYPOINT ["java", "-jar", "-Dspring.profiles.active=prod", "app.jar"]
```

### 3.2 创建 docker-compose.yml

```yaml
version: '3.8'

services:
  mysql:
    image: mysql:8.0
    container_name: zhihu-mysql
    environment:
      MYSQL_ROOT_PASSWORD: root_password
      MYSQL_DATABASE: zhihu
      MYSQL_USER: zhihu_user
      MYSQL_PASSWORD: zhihu_password
    ports:
      - "3306:3306"
    volumes:
      - mysql-data:/var/lib/mysql
      - ./src/main/resources/sql/schema.sql:/docker-entrypoint-initdb.d/schema.sql
    networks:
      - zhihu-network

  redis:
    image: redis:6-alpine
    container_name: zhihu-redis
    ports:
      - "6379:6379"
    networks:
      - zhihu-network

  app:
    build: .
    container_name: zhihu-app
    depends_on:
      - mysql
      - redis
    environment:
      DB_URL: jdbc:mysql://mysql:3306/zhihu?useUnicode=true&characterEncoding=utf-8&serverTimezone=Asia/Shanghai
      DB_USERNAME: zhihu_user
      DB_PASSWORD: zhihu_password
      REDIS_HOST: redis
      REDIS_PORT: 6379
    ports:
      - "8081:8081"
    networks:
      - zhihu-network
    restart: unless-stopped

volumes:
  mysql-data:

networks:
  zhihu-network:
    driver: bridge
```

### 3.3 构建和运行

```bash
# 构建镜像
docker-compose build

# 启动所有服务
docker-compose up -d

# 查看日志
docker-compose logs -f app

# 停止服务
docker-compose down

# 停止并删除数据
docker-compose down -v
```

## 四、Nginx 反向代理配置

### 4.1 安装 Nginx

```bash
# Ubuntu/Debian
sudo apt update
sudo apt install nginx

# CentOS/RHEL
sudo yum install nginx
```

### 4.2 配置反向代理

创建配置文件 `/etc/nginx/sites-available/zhihu`:

```nginx
upstream zhihu_backend {
    server localhost:8081;
}

server {
    listen 80;
    server_name your-domain.com;

    # 日志
    access_log /var/log/nginx/zhihu-access.log;
    error_log /var/log/nginx/zhihu-error.log;

    # 静态资源
    location /css/ {
        proxy_pass http://zhihu_backend;
        proxy_cache_valid 200 1d;
        expires 1d;
    }

    location /js/ {
        proxy_pass http://zhihu_backend;
        proxy_cache_valid 200 1d;
        expires 1d;
    }

    # API 接口
    location /api/ {
        proxy_pass http://zhihu_backend;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # 其他请求
    location / {
        proxy_pass http://zhihu_backend;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

启用配置:
```bash
sudo ln -s /etc/nginx/sites-available/zhihu /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

### 4.3 配置 HTTPS (可选)

使用 Let's Encrypt 免费证书:

```bash
# 安装 certbot
sudo apt install certbot python3-certbot-nginx

# 获取证书
sudo certbot --nginx -d your-domain.com

# 自动续期
sudo certbot renew --dry-run
```

## 五、监控和日志

### 5.1 日志管理

**查看应用日志**:
```bash
# Systemd 服务
sudo journalctl -u zhihu -f

# Docker
docker-compose logs -f app

# 文件日志
tail -f /var/log/zhihu/application.log
```

### 5.2 性能监控

访问 Spring Boot Actuator 端点:
- 健康检查: http://localhost:8081/actuator/health
- 应用信息: http://localhost:8081/actuator/info
- 指标数据: http://localhost:8081/actuator/metrics

## 六、常见问题排查

### 6.1 数据库连接失败

```bash
# 检查 MySQL 是否运行
sudo systemctl status mysql

# 测试连接
mysql -h localhost -u zhihu_user -p

# 检查防火墙
sudo ufw status
```

### 6.2 端口被占用

```bash
# 查看端口占用
sudo lsof -i :8081
sudo netstat -tulpn | grep 8081

# 杀死进程
sudo kill -9 <PID>
```

### 6.3 内存不足

调整 JVM 参数:
```bash
java -Xms512m -Xmx1024m -jar zhihuProject-1.0-SNAPSHOT.jar
```

## 七、备份和恢复

### 7.1 数据库备份

```bash
# 备份
mysqldump -u root -p zhihu > zhihu_backup_$(date +%Y%m%d).sql

# 恢复
mysql -u root -p zhihu < zhihu_backup_20240101.sql
```

### 7.2 自动备份脚本

创建 `/opt/scripts/backup.sh`:

```bash
#!/bin/bash
BACKUP_DIR="/opt/backups"
DATE=$(date +%Y%m%d_%H%M%S)
mysqldump -u root -p'password' zhihu > $BACKUP_DIR/zhihu_$DATE.sql
find $BACKUP_DIR -name "zhihu_*.sql" -mtime +7 -delete
```

添加到 crontab:
```bash
crontab -e
# 每天凌晨2点备份
0 2 * * * /opt/scripts/backup.sh
```

## 八、安全加固

### 8.1 防火墙配置

```bash
# 只开放必要端口
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw allow 22/tcp
sudo ufw enable
```

### 8.2 数据库安全

```sql
-- 创建专用数据库用户
CREATE USER 'zhihu_user'@'localhost' IDENTIFIED BY 'strong_password';
GRANT SELECT, INSERT, UPDATE, DELETE ON zhihu.* TO 'zhihu_user'@'localhost';
FLUSH PRIVILEGES;
```

### 8.3 应用安全

- 使用环境变量存储敏感信息
- 定期更新依赖包
- 启用 HTTPS
- 配置 CORS 白名单
- 限制 API 请求频率

## 九、性能优化建议

1. **数据库优化**
   - 定期分析慢查询
   - 优化索引
   - 配置查询缓存

2. **应用优化**
   - 启用 Redis 缓存
   - 使用连接池
   - 异步处理耗时操作

3. **服务器优化**
   - 调整 JVM 参数
   - 使用 CDN 加速静态资源
   - 配置 Nginx 缓存

## 十、总结

本部署指南涵盖了从本地开发到生产环境的完整部署流程。根据实际需求选择合适的部署方式，并做好监控和备份工作。
