# API 接口文档

## 基础信息

- **Base URL**: `http://localhost:8081`
- **Content-Type**: `application/json`
- **认证方式**: Session Cookie

## 通用响应格式

所有接口返回统一的 JSON 格式：

```json
{
  "code": 200,
  "message": "Success",
  "data": 
}
```

**响应码说明**:
- `200`: 成功
- `400`: 请求参数错误
- `401`: 未登录
- `403`: 无权限
- `500`: 服务器内部错误

---

## 一、认证接口

### 1.1 用户注册

**接口**: `POST /api/auth/register`

**请求参数**:
```json
{
  "phoneOrEmail": "user@example.com",
  "password": "password123",
  "nickname": "用户昵称"
}
```

**参数说明**:
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| phoneOrEmail | String | 是 | 手机号或邮箱 |
| password | String | 是 | 密码（6-20位） |
| nickname | String | 否 | 昵称 |

**响应示例**:
```json
{
  "code": 200,
  "message": "注册成功",
  "data": {
    "id": 1,
    "phoneOrEmail": "user@example.com",
    "nickname": "用户昵称",
    "avatarUrl": "https://api.dicebear.com/7.x/avataaars/svg?seed=user@example.com",
    "status": 1,
    "createTime": "2024-01-01T10:00:00"
  }
}
```

**错误响应**:
```json
{
  "code": 400,
  "message": "用户已存在",
  "data": null
}
```

---

### 1.2 用户登录

**接口**: `POST /api/auth/login`

**请求参数**:
```json
{
  "phoneOrEmail": "user@example.com",
  "password": "password123"
}
```

**参数说明**:
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| phoneOrEmail | String | 是 | 手机号或邮箱 |
| password | String | 是 | 密码 |

**响应示例**:
```json
{
  "code": 200,
  "message": "登录成功",
  "data": {
    "id": 1,
    "phoneOrEmail": "user@example.com",
    "nickname": "用户昵称",
    "avatarUrl": "https://api.dicebear.com/7.x/avataaars/svg?seed=1",
    "status": 1,
    "createTime": "2024-01-01T10:00:00"
  }
}
```

**错误响应**:
```json
{
  "code": 400,
  "message": "用户不存在",
  "data": null
}
```

---

### 1.3 获取当前用户

**接口**: `GET /api/auth/currentUser`

**请求参数**: 无

**响应示例**:
```json
{
  "code": 200,
  "message": "Success",
  "data": {
    "id": 1,
    "phoneOrEmail": "user@example.com",
    "nickname": "用户昵称",
    "avatarUrl": "https://api.dicebear.com/7.x/avataaars/svg?seed=1",
    "status": 1,
    "createTime": "2024-01-01T10:00:00"
  }
}
```

**未登录响应**:
```json
{
  "code": 400,
  "message": "未登录",
  "data": null
}
```

---

### 1.4 用户登出

**接口**: `POST /api/auth/logout`

**请求参数**: 无

**响应示例**:
```json
{
  "code": 200,
  "message": "登出成功",
  "data": null
}
```

---

## 二、评论接口

### 2.1 获取评论列表

**接口**: `GET /api/comments/{articleId}`

**路径参数**:
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| articleId | Long | 是 | 文章ID |

**响应示例**:
```json
{
  "code": 200,
  "message": "Success",
  "data": [
    {
      "id": 1,
      "articleId": 1,
      "userId": 1,
      "userName": "用户昵称",
      "avatarUrl": "https://api.dicebear.com/7.x/avataaars/svg?seed=1",
      "content": "这是一条评论",
      "likeCount": 10,
      "parentCommentId": null,
      "replyToUserName": null,
      "liked": false,
      "createTime": "2024-01-01T10:00:00"
    }
  ]
}
```

---

### 2.2 分页获取评论

**接口**: `GET /api/comments/{articleId}/page`

**路径参数**:
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| articleId | Long | 是 | 文章ID |

**查询参数**:
| 参数 | 类型 | 必填 | 默认值 | 说明 |
|------|------|------|--------|------|
| page | Integer | 否 | 1 | 页码 |
| size | Integer | 否 | 20 | 每页数量 |

**请求示例**:
```
GET /api/comments/1/page?page=1&size=20
```

**响应示例**:
```json
{
  "code": 200,
  "message": "Success",
  "data": {
    "records": [
      {
        "id": 1,
        "articleId": 1,
        "userId": 1,
        "userName": "用户昵称",
        "avatarUrl": "https://api.dicebear.com/7.x/avataaars/svg?seed=1",
        "content": "这是一条评论",
        "likeCount": 10,
        "parentCommentId": null,
        "replyToUserName": null,
        "liked": false,
        "createTime": "2024-01-01T10:00:00"
      }
    ],
    "total": 100,
    "size": 20,
    "current": 1,
    "pages": 5
  }
}
```

---

### 2.3 发表评论

**接口**: `POST /api/comments/`

**请求头**: 需要登录

**请求参数**:
```json
{
  "articleId": 1,
  "content": "这是一条评论",
  "parentCommentId": null,
  "replyToUserId": null
}
```

**参数说明**:
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| articleId | Long | 是 | 文章ID |
| content | String | 是 | 评论内容 |
| parentCommentId | Long | 否 | 父评论ID（回复时填写） |
| replyToUserId | Long | 否 | 回复目标用户ID |

**响应示例**:
```json
{
  "code": 200,
  "message": "评论成功",
  "data": {
    "id": 1,
    "articleId": 1,
    "userId": 1,
    "userName": "用户昵称",
    "avatarUrl": "https://api.dicebear.com/7.x/avataaars/svg?seed=1",
    "content": "这是一条评论",
    "likeCount": 0,
    "parentCommentId": null,
    "replyToUserName": null,
    "createTime": "2024-01-01T10:00:00"
  }
}
```

**错误响应**:
```json
{
  "code": 400,
  "message": "请先登录",
  "data": null
}
```

---

### 2.4 点赞评论

**接口**: `POST /api/comments/{id}/like`

**请求头**: 需要登录

**路径参数**:
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| id | Long | 是 | 评论ID |

**请求参数**: 无

**响应示例**:
```json
{
  "code": 200,
  "message": "点赞成功",
  "data": null
}
```

**错误响应**:
```json
{
  "code": 400,
  "message": "已经点赞过了",
  "data": null
}
```

---

## 三、错误码说明

| 错误码 | 说明 | 常见原因 |
|--------|------|----------|
| 200 | 成功 | - |
| 400 | 请求错误 | 参数校验失败、业务逻辑错误 |
| 401 | 未认证 | 未登录或 Session 过期 |
| 403 | 无权限 | 没有操作权限 |
| 404 | 资源不存在 | 请求的资源不存在 |
| 500 | 服务器错误 | 服务器内部错误 |

---

## 四、使用示例

### 4.1 JavaScript (Fetch API)

```javascript
// 用户登录
async function login(phoneOrEmail, password) {
  const response = await fetch('http://localhost:8081/api/auth/login', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    credentials: 'include', // 包含 Cookie
    body: JSON.stringify({ phoneOrEmail, password })
  });
  
  const data = await response.json();
  return data;
}

// 发表评论
async function addComment(articleId, content) {
  const response = await fetch('http://localhost:8081/api/comments/', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    credentials: 'include',
    body: JSON.stringify({ articleId, content })
  });
  
  const data = await response.json();
  return data;
}

// 获取评论列表
async function getComments(articleId) {
  const response = await fetch(`http://localhost:8081/api/comments/${articleId}`, {
    credentials: 'include'
  });
  
  const data = await response.json();
  return data;
}
```

### 4.2 cURL

```bash
# 用户注册
curl -X POST http://localhost:8081/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"phoneOrEmail":"user@example.com","password":"password123"}'

# 用户登录
curl -X POST http://localhost:8081/api/auth/login \
  -H "Content-Type: application/json" \
  -c cookies.txt \
  -d '{"phoneOrEmail":"user@example.com","password":"password123"}'

# 发表评论（需要先登录）
curl -X POST http://localhost:8081/api/comments/ \
  -H "Content-Type: application/json" \
  -b cookies.txt \
  -d '{"articleId":1,"content":"这是一条评论"}'

# 获取评论列表
curl -X GET http://localhost:8081/api/comments/1 \
  -b cookies.txt
```

### 4.3 Postman

1. **设置 Base URL**: `http://localhost:8081`
2. **登录接口**:
   - Method: POST
   - URL: `/api/auth/login`
   - Body (JSON):
     ```json
     {
       "phoneOrEmail": "user@example.com",
       "password": "password123"
     }
     ```
3. **后续请求会自动携带 Cookie**

---

## 五、注意事项

1. **Session 管理**:
   - 登录后会创建 Session，Cookie 会自动保存
   - 所有需要认证的接口都需要携带 Cookie
   - Session 默认有效期为 30 分钟

2. **参数校验**:
   - 所有必填参数不能为空
   - 密码长度必须在 6-20 位之间
   - 邮箱格式必须正确

3. **防重复点赞**:
   - 同一用户对同一评论只能点赞一次
   - 重复点赞会返回错误

4. **XSS 防护**:
   - 前端会对用户输入进行 HTML 转义
   - 后端也会进行安全过滤

5. **CORS 配置**:
   - 默认允许 `http://localhost:3000` 和 `http://localhost:8081`
   - 生产环境需要配置正确的域名

---

## 六、Swagger 文档

访问 Swagger UI 查看完整的 API 文档：

**地址**: http://localhost:8081/swagger-ui.html

Swagger 提供了：
- 完整的接口列表
- 参数说明
- 在线测试功能
- 响应示例

---

## 七、更新日志

### v2.0 (2024)
- ✨ 添加分页查询接口
- ✨ 添加防重复点赞功能
- ✨ 优化响应格式
- ✨ 添加参数校验
- 🐛 修复点赞计数问题

### v1.0
- 🎉 初始版本发布
