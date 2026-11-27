# X/Twitter Internal API Reference

> ⚠️ **警告**: 这些是未公开的内部 API，随时可能变化。仅供学习研究，使用风险自负。

## 认证

### 必需的请求头

```http
GET /i/api/graphql/{queryId}/{operationName}
Host: x.com
Authorization: Bearer AAAAAAAAAAAAAAAAAAAAANRILgAAAAAAnNwIzUejRCOuH5E6I8xnZz4puTs%3D1Zv7ttfk8LF81IUq16cHjhLTvJu4FA33AGWWjCpTnA
X-Csrf-Token: {csrf_token_from_cookie}
X-Twitter-Active-User: yes
X-Twitter-Auth-Type: OAuth2Session
X-Twitter-Client-Language: en
Cookie: auth_token={auth_token}; ct0={csrf_token}
```

### Token 获取

```javascript
// CSRF Token (ct0)
const csrfToken = document.cookie
   .split(';')
   .find(c => c.trim().startsWith('ct0='))
   ?.split('=')[1];

// Auth Token
const authToken = document.cookie
   .split(';')
   .find(c => c.trim().startsWith('auth_token='))
   ?.split('=')[1];

// Bearer Token (固定值，从网页版提取)
const bearerToken = 'AAAAAAAAAAAAAAAAAAAAANRILgAAAAAAnNwIzUejRCOuH5E6I8xnZz4puTs%3D1Zv7ttfk8LF81IUq16cHjhLTvJu4FA33AGWWjCpTnA';
```

## GraphQL API 端点

### 基础 URL

```
https://x.com/i/api/graphql/{queryId}/{operationName}
https://api.x.com/1.1/{endpoint}
```

### 常用操作

#### 1. 获取用户信息

```
GET /i/api/graphql/{queryId}/UserByScreenName

Variables:
{
  "screen_name": "username",
  "withSafetyModeUserFields": true
}

Features:
{
  "hidden_profile_likes_enabled": true,
  "responsive_web_graphql_exclude_directive_enabled": true,
  "verified_phone_label_enabled": false,
  "subscriptions_verification_info_verified_since_enabled": true,
  "highlights_tweets_tab_ui_enabled": true
}
```

**QueryId (可能变化)**: `G3KGOASz96M-Qu0nwmGXNg`

#### 2. 获取用户时间线

```
GET /i/api/graphql/{queryId}/UserTweets

Variables:
{
  "userId": "123456789",
  "count": 20,
  "includePromotedContent": false,
  "withQuickPromoteEligibilityTweetFields": false,
  "withVoice": false,
  "withV2Timeline": true
}
```

**QueryId**: `V1ze5q3ijDS1VeLwLY0m7g`

#### 3. 获取推文详情

```
GET /i/api/graphql/{queryId}/TweetDetail

Variables:
{
  "focalTweetId": "1234567890123456789",
  "with_rux_injections": false,
  "includePromotedContent": false,
  "withCommunity": true,
  "withQuickPromoteEligibilityTweetFields": true,
  "withBirdwatchNotes": true,
  "withVoice": true,
  "withV2Timeline": true
}
```

**QueryId**: `VVqpgi39UjEsvH28SN1t5A`

#### 4. 检查用户关系

```
GET /1.1/friendships/show.json?source_id={userId1}&target_id={userId2}

Response:
{
  "relationship": {
    "source": {
      "id_str": "123456789",
      "screen_name": "user1",
      "following": true,
      "followed_by": false,
      "blocking": false,
      "blocked_by": false,
      "muting": false
    },
    "target": {
      "id_str": "987654321",
      "screen_name": "user2",
      "following": false,
      "followed_by": true
    }
  }
}
```

#### 5. 屏蔽用户

```
POST /1.1/blocks/create.json

Body:
{
  "user_id": "123456789"
}
```

#### 6. 取消屏蔽

```
POST /1.1/blocks/destroy.json

Body:
{
  "user_id": "123456789"
}
```

#### 7. 获取屏蔽列表

```
GET /1.1/blocks/list.json?cursor=-1&count=100

Response:
{
  "users": [...],
  "next_cursor": 1234567890,
  "next_cursor_str": "1234567890",
  "previous_cursor": 0,
  "previous_cursor_str": "0"
}
```

## REST API v1.1 端点

### 用户操作

```
POST /1.1/friendships/create.json         # 关注
POST /1.1/friendships/destroy.json        # 取关
POST /1.1/mutes/users/create.json         # 静音
POST /1.1/mutes/users/destroy.json        # 取消静音
POST /1.1/blocks/create.json              # 屏蔽
POST /1.1/blocks/destroy.json             # 取消屏蔽
GET  /1.1/friendships/show.json           # 关系查询
```

### 推文操作

```
POST /1.1/favorites/create.json           # 点赞
POST /1.1/favorites/destroy.json          # 取消点赞
POST /1.1/statuses/retweet/:id.json       # 转发
POST /1.1/statuses/unretweet/:id.json     # 取消转发
POST /1.1/statuses/update.json            # 发推
POST /1.1/statuses/destroy/:id.json       # 删推
```

## GraphQL Query ID 更新记录

> Query ID 会定期变化，需要从网页版重新提取

### 如何获取最新 Query ID

1. 打开 Chrome DevTools
2. 访问 x.com
3. Network 标签，过滤 `graphql`
4. 执行相应操作（如查看用户资料）
5. 查看请求 URL 中的 `{queryId}`

**示例**：
```
https://x.com/i/api/graphql/G3KGOASz96M-Qu0nwmGXNg/UserByScreenName?...
                            ^^^^^^^^^^^^^^^^^^^^^^
                            这就是 Query ID
```

### 自动提取 Query ID

```javascript
// 拦截 fetch 请求
const originalFetch = window.fetch;
window.fetch = function(...args) {
   const url = args[0];
   if (typeof url === 'string' && url.includes('/graphql/')) {
      const match = url.match(/\/graphql\/([^\/]+)\/(\w+)/);
      if (match) {
         const [, queryId, operationName] = match;
         console.log(`[QueryID] ${operationName}: ${queryId}`);
      }
   }
   return originalFetch.apply(this, args);
};
```

## 响应数据结构

### User Object

```typescript
interface User {
   rest_id: string;
   legacy: {
      screen_name: string;
      name: string;
      description: string;
      profile_image_url_https: string;
      followers_count: number;
      friends_count: number;
      statuses_count: number;
      created_at: string;
      verified: boolean;
      protected: boolean;
   };
}
```

### Tweet Object

```typescript
interface Tweet {
   rest_id: string;
   legacy: {
      full_text: string;
      created_at: string;
      favorite_count: number;
      retweet_count: number;
      reply_count: number;
      user_id_str: string;
      in_reply_to_status_id_str?: string;
      in_reply_to_user_id_str?: string;
   };
   core: {
      user_results: {
         result: User;
      };
   };
}
```

### Timeline Response

```typescript
interface TimelineResponse {
   data: {
      user: {
         result: {
            timeline_v2: {
               timeline: {
                  instructions: Array<{
                     type: string;
                     entries?: Array<{
                        content: {
                           itemContent?: {
                              tweet_results: {
                                 result: Tweet;
                              };
                           };
                        };
                     }>;
                  }>;
               };
            };
         };
      };
   };
}
```

## 速率限制

### 限制情况

- **未认证**: 非常严格，几乎不可用
- **已认证**: 相对宽松，但仍有限制
- **返回 429**: Too Many Requests

### 应对策略

1. **请求间隔**: 至少 1000ms
2. **指数退避**: 429 后等待时间翻倍
3. **尊重 rate-limit 头**:
   ```
   x-rate-limit-limit: 180
   x-rate-limit-remaining: 179
   x-rate-limit-reset: 1638360000
   ```

### 示例代码

```typescript
class RateLimiter {
   private lastRequest = 0;
   private minDelay = 1000;

   async throttle(): Promise<void> {
      const now = Date.now();
      const elapsed = now - this.lastRequest;
      
      if (elapsed < this.minDelay) {
         await new Promise(r => setTimeout(r, this.minDelay - elapsed));
      }
      
      this.lastRequest = Date.now();
   }

   handleRateLimit(retryAfter: number): void {
      this.minDelay = Math.min(retryAfter * 1000, 60000);
   }
}
```

## 风险规避

### 检测机制

X/Twitter 可能检测：
- 请求频率过高
- User-Agent 异常
- 行为模式不像人类
- 短时间大量操作

### 安全建议

1. **模拟人类行为**
   - 随机化延迟
   - 不要并发请求
   - 添加随机停顿

2. **使用浏览器环境**
   - 通过 Tampermonkey 执行
   - 继承浏览器 cookies
   - 使用浏览器原生 fetch

3. **渐进式测试**
   - 从小规模开始
   - 监控响应状态
   - 逐步增加频率

4. **错误处理**
   - 429 → 停止并等待
   - 403 → 检查认证
   - 404 → 资源不存在或私密

## 社区资源

### 开源项目

- [twitter-api-client](https://github.com/PLhery/node-twitter-api-v2) - Node.js 官方 API 客户端
- [twscrape](https://github.com/vladkens/twscrape) - Python GraphQL 爬虫
- [twikit](https://github.com/d60/twikit) - Python 异步客户端
- [TwitterInternalAPIDocument](https://github.com/fa0311/TwitterInternalAPIDocument) - API 文档

### 文档和分析

- [x-mcp reverse engineering](https://git.nite07.com/nite/x-mcp/src/branch/main/docs/reverse-engineering.md)
- [Twitter GraphQL API 分析](https://twitterapi.io/blog/twitter-graphql-api)

## 更新日志

### 2026-11-27
- 初始文档
- 添加常用 API 端点
- 添加认证和速率限制指南

### 已知变更

- **2024-11-21**: SearchTimeline query ID 更新
- **2025-05**: 添加 `x-client-transaction-id` 头（后来移除）
- **2026-11**: 多个 GraphQL operation 的 query ID 更新

---

**注意**: 此文档仅供教育和研究目的。使用内部 API 可能违反 Twitter/X 服务条款。
