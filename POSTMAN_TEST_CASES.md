# learn 项目 Postman 接口测试用例

## 1. 项目简介

本项目是一个基于 Spring Boot 3 的本地生活点评类后端系统，业务覆盖用户登录、店铺查询、附近商户、热门排行、点评发布、点赞收藏、Feed 流、优惠券秒杀等场景。

技术栈：

- Spring Boot 3.5.x
- MyBatis-Plus
- MySQL
- Redis
- JWT（jjwt 0.12.5）
- Lombok
- Hutool
- LangChain4j（AI 内容审核 + AI Agent）

核心模块：

- 用户模块：验证码登录、密码登录、JWT + Redis 会话、双拦截器 Token 刷新、踢人下线
- 店铺模块：店铺 CRUD、缓存查询、附近商户（GEO）、热门排行（ZSet）
- 博客点评模块：发布点评、查询详情、点赞/取消点赞、收藏/取消收藏、Feed 流
- 优惠券模块：普通券、秒杀券、秒杀下单、一人一单、库存扣减
- AI Agent 模块：自然语言智能问答，自动调用后端工具查店铺、看评价、做推荐

## 2. 项目亮点，可用于简历

1. 使用 Redis 缓存店铺详情，并结合空值缓存、互斥锁、随机过期时间，缓解缓存穿透、缓存击穿和缓存雪崩问题。
2. 使用 Redis GEO 实现附近商户查询，支持根据经纬度按距离返回门店列表。
3. 使用 Redis ZSet 实现热门店铺排行和博客 Feed 流，提升排序类场景的查询效率。
4. 使用 JWT + Redis 管理登录态，结合 RefreshTokenInterceptor + LoginInterceptor 双拦截器实现 Token 静默刷新和登录校验，支持服务端主动踢人下线。
5. 秒杀链路使用 Redis 分布式锁、数据库条件更新、事务控制和 DB 二次校验，实现防超卖和一人一单。
6. 秒杀扣库存采用 `WHERE stock > 0` 的原子更新方式，体现乐观锁/CAS 思想，避免高并发下库存扣成负数。
7. 点赞、收藏使用 Redis Set 进行用户行为判断，并结合数据库关系表持久化用户行为。
8. 使用 LangChain4j + AOP 实现 AI 内容审核，在点评发布前自动拦截违规内容。
9. 使用 LangChain4j AiServices + DeepSeek function calling 实现 Tool-using AI Agent，支持自然语言智能问答、自动调用后端服务（附近搜索、店铺详情、评价查询、热门排行），并汇总为自然语言回复。

简历描述示例：

> 基于 Spring Boot + MyBatis-Plus + Redis + MySQL 实现本地生活点评系统，包含用户登录、店铺查询、附近商户、点评互动、Feed 流、优惠券秒杀和 AI Agent 智能问答等功能。使用 Redis 缓存、GEO、ZSet、Set、分布式锁和数据库事务解决高并发读写、排行、用户行为去重和秒杀一致性问题。采用双拦截器架构实现 JWT Token 无感刷新，基于 LangChain4j AiServices + DeepSeek 实现 Tool-using AI Agent，支持自然语言驱动后端工具调用。

## 3. Postman 环境变量

建议在 Postman 新建环境 `learn-local`，配置以下变量：

| 变量名 | 示例值 | 说明 |
| --- | --- | --- |
| `baseUrl` | `http://localhost:8080` | 项目基础地址 |
| `phone` | `13800138000` | 测试手机号 |
| `phone2` | `13800138001` | 并发测试用第二个手机号 |
| `code` | （空） | 验证码，调用发送验证码后自动填充 |
| `token` | （空） | 登录后保存 JWT |
| `token2` | （空） | 第二个用户的 JWT |
| `shopId` | （空） | 店铺 ID，新增店铺后手动设置 |
| `blogId` | （空） | 点评 ID，发布点评后自动填充 |
| `voucherId` | （空） | 秒杀券 ID，新增后手动设置 |
| `userId` | （空） | 当前登录用户 ID |

### 通用请求头

需要登录的接口，在 Headers 中加入：

| Key | Value |
| --- | --- |
| `Authorization` | `Bearer {{token}}` |
| `Content-Type` | `application/json` |

### 通用响应结构

```json
{
  "code": 200,
  "msg": "success",
  "data": {}
}
```

- `code = 200`：成功
- `code = 401`：未登录或 Token 失效
- `code = 500`：业务异常

### 接口认证一览

| 接口 | 需要 Token | 说明 |
| --- | --- | --- |
| `POST /user/code` | 否 | 发送验证码 |
| `POST /user/login` | 否 | 登录 |
| `GET /user/me` | 是 | 获取当前用户 |
| `POST /user/refresh` | 是 | 刷新 Token |
| `POST /user/logout` | 是 | 退出登录 |
| `DELETE /user/kickout/{userId}` | 是 | 踢人下线 |
| `POST /shop` | 否 | 新增店铺 |
| `PUT /shop` | 否 | 修改店铺 |
| `DELETE /shop/{id}` | 否 | 删除店铺 |
| `GET /shop/{id}` | 否 | 查询店铺详情 |
| `GET /shop/list` | 否 | 店铺列表 |
| `GET /shop/nearby` | 否 | 附近商户 |
| `GET /shop/hot` | 否 | 热门店铺 |
| `POST /blog` | 是 | 发布点评 |
| `GET /blog/{id}` | 是 | 查询点评详情 |
| `PUT /blog/like/{blogId}` | 是 | 点赞 |
| `DELETE /blog/like/{blogId}` | 是 | 取消点赞 |
| `PUT /blog/fav/{blogId}` | 是 | 收藏 |
| `DELETE /blog/fav/{blogId}` | 是 | 取消收藏 |
| `GET /blog/list/{shopId}` | 是 | 根据商户查点评 |
| `GET /blog/feed` | 是 | Feed 流 |
| `GET /blog/liked` | 是 | 我点赞过的 |
| `GET /blog/fav` | 是 | 我收藏过的 |
| `POST /voucher` | 否 | 添加普通券 |
| `POST /voucher/seckill` | 否 | 添加秒杀券 |
| `POST /voucher/seckill/{voucherId}` | 是 | 秒杀下单 |
| `GET /voucher/list/{shopId}` | 否 | 查询商户可用券 |
| `POST /agent/chat` | 否 | AI Agent 智能问答 |

---

## 4. 用户模块

### 4.1 发送验证码

```http
POST {{baseUrl}}/user/code?phone={{phone}}
```

不需要 Token。接口会直接返回验证码（测试环境）。

**Postman Tests：**

```javascript
pm.test("发送验证码成功", function () {
  pm.response.to.have.status(200);
  const res = pm.response.json();
  pm.expect(res.code).to.eql(200);
  pm.expect(res.data).to.be.a("string").and.have.lengthOf(6);
  pm.environment.set("code", res.data);
});
```

**异常场景：**

| 场景 | 参数 | 预期 |
| --- | --- | --- |
| 手机号为空 | `phone=` | `code = 500`，提示"手机号不能为空" |
| 手机号格式错误 | `phone=12345` | `code = 500`，提示"手机格式错误" |

---

### 4.2 验证码登录

```http
POST {{baseUrl}}/user/login
Content-Type: application/json
```

**Body：**

```json
{
  "phone": "{{phone}}",
  "code": "{{code}}"
}
```

**Postman Tests：**

```javascript
pm.test("验证码登录成功并保存 token", function () {
  pm.response.to.have.status(200);
  const res = pm.response.json();
  pm.expect(res.code).to.eql(200);
  pm.expect(res.data).to.be.a("string");
  pm.environment.set("token", res.data);
});
```

**说明：**

- 新用户首次验证码登录会自动注册，默认密码为 `user.default-password`（默认 `123456`）
- 登录成功后旧 Token 会被踢掉（单点登录）

---

### 4.3 密码登录

```http
POST {{baseUrl}}/user/login
Content-Type: application/json
```

**Body：**

```json
{
  "phone": "{{phone}}",
  "password": "123456"
}
```

**Postman Tests：**

```javascript
pm.test("密码登录成功并保存 token", function () {
  pm.response.to.have.status(200);
  const res = pm.response.json();
  pm.expect(res.code).to.eql(200);
  pm.environment.set("token", res.data);
});
```

**异常场景：**

| 场景 | Body | 预期 |
| --- | --- | --- |
| 用户不存在 | `{"phone": "19900000000", "password": "xxx"}` | `code = 500`，提示"用户不存在" |
| 密码错误 | `{"phone": "{{phone}}", "password": "wrong"}` | `code = 500`，提示"密码错误" |
| 缺少登录凭据 | `{"phone": "{{phone}}"}` | `code = 500`，提示"请提供验证码或密码" |

---

### 4.4 获取当前用户

```http
GET {{baseUrl}}/user/me
Authorization: Bearer {{token}}
```

**Postman Tests：**

```javascript
pm.test("获取当前用户成功", function () {
  pm.response.to.have.status(200);
  const res = pm.response.json();
  pm.expect(res.code).to.eql(200);
  pm.expect(res.data).to.have.property("id");
  pm.expect(res.data).to.have.property("phone");
  pm.expect(res.data).to.have.property("nickName");
  pm.environment.set("userId", res.data.id);
});
```

**异常场景：**

| 场景 | 预期 |
| --- | --- |
| 不带 Token | `code = 401`，提示"请先登录" |
| 带已过期 Token（Redis 也过期） | `code = 401` |

---

### 4.5 刷新 Token

```http
POST {{baseUrl}}/user/refresh
Authorization: Bearer {{token}}
```

**说明：**

- 调用后生成新 Token 并存入 Redis，旧 Token 立即失效
- 响应 body 中的 `data` 即为新 Token，Postman 脚本会自动替换环境变量 `{{token}}`
- 同时也会检查响应头 `X-Refreshed-Token`（拦截器静默刷新场景）

**Postman Tests：**

```javascript
pm.test("刷新 Token 成功并替换旧 token", function () {
  pm.response.to.have.status(200);
  const res = pm.response.json();
  pm.expect(res.code).to.eql(200);
  if (res.data) {
    pm.environment.set("token", res.data);
    console.log("Token 已刷新（来自响应体）");
  } else {
    const newToken = pm.response.headers.get("X-Refreshed-Token");
    if (newToken) {
      pm.environment.set("token", newToken);
      console.log("Token 已刷新（来自响应头）");
    }
  }
});
```

**异常场景：**

| 场景 | 预期 |
| --- | --- |
| 不带 Token | `code = 401` |
| Redis 中会话已过期 | `code = 401` |

---

### 4.6 退出登录

```http
POST {{baseUrl}}/user/logout
Authorization: Bearer {{token}}
```

**预期：**

- 返回 `code = 200`
- 再调用 `/user/me` 应返回 401

---

### 4.7 踢人下线

```http
DELETE {{baseUrl}}/user/kickout/{{userId}}
Authorization: Bearer {{token}}
```

**说明：**

- 删除 Redis 中目标用户的 Token，使其下次请求被拦截
- 需要已登录用户调用

---

## 5. 店铺模块

店铺模块接口不需要 Token。

### 5.1 新增店铺

```http
POST {{baseUrl}}/shop
Content-Type: application/json
```

**Body：**

```json
{
  "name": "星河咖啡",
  "address": "上海市浦东新区世纪大道 100 号",
  "typeId": 1,
  "tags": "咖啡,甜品,下午茶",
  "avatar": "https://example.com/shop/avatar.jpg",
  "score": 4.8,
  "priceAvg": 45,
  "sold": 1200,
  "longitude": 121.506,
  "latitude": 31.245,
  "status": 1
}
```

**说明：**

- 传入经纬度时，自动写入 Redis GEO 用于附近商户查询
- 新增成功后需从数据库查 ID 并手动设置环境变量 `shopId`

---

### 5.2 修改店铺

```http
PUT {{baseUrl}}/shop
Content-Type: application/json
```

**Body：**

```json
{
  "id": "{{shopId}}",
  "name": "星河咖啡 Pro",
  "address": "上海市浦东新区世纪大道 100 号",
  "typeId": 1,
  "tags": "咖啡,甜品,下午茶,轻食",
  "avatar": "https://example.com/shop/avatar.jpg",
  "score": 4.9,
  "priceAvg": 48,
  "sold": 1300,
  "longitude": 121.506,
  "latitude": 31.245,
  "status": 1
}
```

**说明：**

- 修改后删除旧缓存，新数据写入 Redis 缓存和 GEO

---

### 5.3 查询店铺详情

```http
GET {{baseUrl}}/shop/{{shopId}}
```

**测试重点：**

- 第一次查询：走数据库并写入 Redis 缓存
- 第二次查询：命中 Redis 缓存（观察 MyBatis-Plus 日志，第二次无 SQL 输出）
- 查询不存在的 ID（如 99999）：写入空值缓存，防缓存穿透

---

### 5.4 按类型分页查询店铺

```http
GET {{baseUrl}}/shop/list?typeId=1&page=1&size=10
```

不传 typeId 查询全部：

```http
GET {{baseUrl}}/shop/list?page=1&size=10
```

---

### 5.5 查询附近商户

```http
GET {{baseUrl}}/shop/nearby?longitude=121.506&latitude=31.245&typeId=1&limit=10
```

**说明：**

- 依赖 Redis GEO 数据（新增店铺时写入）
- `limit` 可选

---

### 5.6 查询热门店铺

```http
GET {{baseUrl}}/shop/hot?typeId=1&limit=10
```

**说明：**

- 优先从 Redis ZSet 查询排行榜
- Redis 无数据时从数据库按销量降序查询并回填 Redis

---

### 5.7 删除店铺

```http
DELETE {{baseUrl}}/shop/{{shopId}}
```

**说明：**

- 删除数据库记录 + Redis 缓存 + 空值缓存 + GEO 数据

---

## 6. 优惠券模块

### 6.1 添加普通优惠券

```http
POST {{baseUrl}}/voucher
Content-Type: application/json
```

**Body：**

```json
{
  "shopId": "{{shopId}}",
  "title": "满 100 减 20",
  "subTitle": "普通优惠券",
  "rules": "每人限领一张，不与其他优惠同享",
  "payValue": 8000,
  "actualValue": 10000,
  "stock": 100,
  "beginTime": "2026-05-15T00:00:00",
  "endTime": "2026-12-31T23:59:59"
}
```

**说明：**

- `payValue`：实付金额（单位：分），8000 = 80.00 元
- `actualValue`：券面值（单位：分），10000 = 100.00 元
- 后端自动设置 `type = 1`（普通券）、`status = 1`

---

### 6.2 添加秒杀优惠券

```http
POST {{baseUrl}}/voucher/seckill
Content-Type: application/json
```

**Body：**

```json
{
  "shopId": "{{shopId}}",
  "title": "9.9 元秒杀咖啡券",
  "subTitle": "限时秒杀",
  "rules": "每人限购一张，过期不退",
  "payValue": 990,
  "actualValue": 4500,
  "stock": 20,
  "beginTime": "2026-05-15T00:00:00",
  "endTime": "2026-12-31T23:59:59"
}
```

**说明：**

- 后端自动设置 `type = 2`（秒杀券）、`status = 1`
- 库存同步到 Redis：`seckill:stock:{voucherId}`
- 新增后从数据库查 ID，手动设置环境变量 `voucherId`

---

### 6.3 查询商户可用优惠券

```http
GET {{baseUrl}}/voucher/list/{{shopId}}
```

**预期：**

- 返回该商户下状态正常、在有效期内的优惠券列表

---

### 6.4 秒杀下单

```http
POST {{baseUrl}}/voucher/seckill/{{voucherId}}
Authorization: Bearer {{token}}
```

**Postman Tests：**

```javascript
pm.test("秒杀下单成功", function () {
  pm.response.to.have.status(200);
  const res = pm.response.json();
  pm.expect(res.code).to.eql(200);
  pm.expect(res.data).to.have.property("id");
});
```

**正常流程：**

1. 首次下单返回 `code = 200`，包含订单信息
2. 库存 -1（Redis + DB 双重扣减）

**异常场景：**

| 场景 | 预期 |
| --- | --- |
| 已抢购过，再次下单 | `code = 500`，提示"每人限购一单" |
| 库存为 0 时下单 | `code = 500`，提示"库存不足" |
| 优惠券不在有效期内 | `code = 500` |
| 不带 Token | `code = 401` |

**测试重点：**

- Redis Set 快速判断用户是否已抢购
- Redis 分布式锁控制并发
- DB 二次校验一人一单
- `stock = stock - 1 WHERE stock > 0` 防止超卖
- 扣库存和创建订单在同一事务中

---

## 7. 博客点评模块

所有 `/blog/*` 接口需要登录，Headers 加 `Authorization: Bearer {{token}}`。

### 7.1 发布点评

```http
POST {{baseUrl}}/blog
Authorization: Bearer {{token}}
Content-Type: application/json
```

**Body：**

```json
{
  "shopId": "{{shopId}}",
  "title": "这家咖啡店很适合学习",
  "images": "https://example.com/1.jpg,https://example.com/2.jpg",
  "content": "环境安静，咖啡味道不错，下午人会稍微多一点。"
}
```

**Postman Tests：**

```javascript
pm.test("发布点评成功并保存 blogId", function () {
  pm.response.to.have.status(200);
  const res = pm.response.json();
  pm.expect(res.code).to.eql(200);
  pm.expect(res.data).to.have.property("id");
  pm.environment.set("blogId", res.data.id);
});
```

**AI 审核说明：**

- 该接口有 `@AiContentReview` 注解，AOP 切面会在发布前调用 DeepSeek 审核内容
- 当前默认关闭（`ai.moderation.enabled: false`）
- 启用方式 —— 修改 `application.yml`：

```yaml
ai:
  moderation:
    enabled: true
    fail-open: true
    base-url: https://api.deepseek.com
    api-key: sk-c4b248f6dd5842f49e0699484316ed03
    model-name: deepseek-v4-pro
```

- `fail-open: true`：AI 调用失败时放行，避免审核故障阻塞正常发布
- 审核不通过返回 `code = 500`，提示具体违规原因

**异常场景：**

| 场景 | 预期 |
| --- | --- |
| 标题和正文都为空 | `code = 500`，提示"点评内容不能为空" |
| AI 审核启用且内容违规 | `code = 500`，提示违规原因 |
| 不带 Token | `code = 401` |

---

### 7.2 查询点评详情

```http
GET {{baseUrl}}/blog/{{blogId}}
Authorization: Bearer {{token}}
```

**预期：**

- 返回点评详情、作者昵称/头像、店铺名、点赞数、评论数
- `isLiked`：当前用户是否已点赞
- `isFav`：当前用户是否已收藏

**异常场景：**

| 场景 | 预期 |
| --- | --- |
| 点评不存在 | `code = 500`，提示"点评不存在" |

---

### 7.3 点赞

```http
PUT {{baseUrl}}/blog/like/{{blogId}}
Authorization: Bearer {{token}}
```

**说明：**

- 幂等操作，已点赞则直接返回成功
- Redis Set 记录点赞用户 + DB 持久化
- 点赞数原子 +1

---

### 7.4 取消点赞

```http
DELETE {{baseUrl}}/blog/like/{{blogId}}
Authorization: Bearer {{token}}
```

**说明：**

- 幂等操作，未点赞则直接返回成功
- 点赞数 -1（不小于 0）

---

### 7.5 收藏

```http
PUT {{baseUrl}}/blog/fav/{{blogId}}
Authorization: Bearer {{token}}
```

**说明：**

- 幂等操作，已收藏则直接返回成功
- Redis Set 记录收藏用户 + DB 持久化

---

### 7.6 取消收藏

```http
DELETE {{baseUrl}}/blog/fav/{{blogId}}
Authorization: Bearer {{token}}
```

**说明：**

- 幂等操作，未收藏则直接返回成功

---

### 7.7 根据商户查询点评

```http
GET {{baseUrl}}/blog/list/{{shopId}}?page=1&size=10
Authorization: Bearer {{token}}
```

**预期：**

- 分页返回该商户下状态正常的点评，按创建时间倒序

---

### 7.8 Feed 流

```http
GET {{baseUrl}}/blog/feed?lastId=0&limit=10
Authorization: Bearer {{token}}
```

**说明：**

- `lastId = 0`：首次拉取，从最新开始
- `lastId = 上次返回的最后一条 blogId`：加载更多
- 从 Redis ZSet 按时间戳倒序拉取，Redis 无数据时回退数据库

---

### 7.9 我点赞过的点评

```http
GET {{baseUrl}}/blog/liked?page=1&size=10
Authorization: Bearer {{token}}
```

---

### 7.10 我收藏过的点评

```http
GET {{baseUrl}}/blog/fav?page=1&size=10
Authorization: Bearer {{token}}
```

---

## 8. AI Agent 智能问答模块

`POST /agent/chat` 是一个基于 LangChain4j AiServices + DeepSeek function calling 的智能 Agent。用户用自然语言提问，Agent 自动决定调用哪些后端工具来获取数据，最后汇总成自然语言回复。

### 架构说明

```
用户自然语言
  ↓
POST /agent/chat
  ↓
AgentService (AiServices 代理)
  ↓ 自动决定调用哪些 Tool
  ├─ searchNearbyShops  → IShopService.queryNearbyShop()
  ├─ getShopDetail      → IShopService.queryShopById()
  ├─ searchHotShops     → IShopService.queryHotShop()
  ├─ searchShopsByType  → IShopService.queryShopByType()
  ├─ getShopReviews     → IBlogService.queryBlogByShop()
  └─ getLatestFeed      → IBlogService.queryFeed()
  ↓
汇总 → 自然语言回复 + 工具调用记录
```

### 配置

Agent 复用 `ai.moderation` 的连接配置（base-url、api-key、model-name），行为参数在 `application.yml`：

```yaml
ai:
  agent:
    max-tool-iterations: 5
    temperature: 0.3
```

---

### 8.1 基础连通测试

```http
POST {{baseUrl}}/agent/chat
Content-Type: application/json
```

**Body：**

```json
{"message": "你好，你是谁？"}
```

**预期：** 返回 AI 自我介绍。

**Postman Tests：**

```javascript
pm.test("Agent 基础连通", function () {
  pm.response.to.have.status(200);
  const res = pm.response.json();
  pm.expect(res.code).to.eql(200);
  pm.expect(res.data.reply).to.be.a("string");
  console.log("Agent:", res.data.reply);
});
```

---

### 8.2 查询店铺详情 + 评价

```http
POST {{baseUrl}}/agent/chat
Content-Type: application/json
```

**Body：**

```json
{"message": "id为1的店铺怎么样？帮我看看详情和评价"}
```

**预期：** Agent 自动调用 `getShopDetail(1)` + `getShopReviews(1)`，汇总返回。

---

### 8.3 附近搜索推荐

```http
POST {{baseUrl}}/agent/chat
Content-Type: application/json
```

**Body：**

```json
{"message": "推荐附近的好咖啡店"}
```

**预期：** Agent 调用 `searchNearbyShops(121.47, 31.23, typeId=2)`（默认上海坐标），返回咖啡店列表并说明理由。

---

### 8.4 热门排行推荐

```http
POST {{baseUrl}}/agent/chat
Content-Type: application/json
```

**Body：**

```json
{"message": "有什么好吃的火锅店推荐？要评分高的"}
```

**预期：** Agent 调用 `searchHotShops(typeId=1)`，按销量排行推荐。

---

### 8.5 多轮组合查询

```http
POST {{baseUrl}}/agent/chat
Content-Type: application/json
```

**Body：**

```json
{"message": "我想找一家安静的咖啡店学习，帮我推荐几家并看看评价如何"}
```

**预期：** Agent 先搜索咖啡类店铺 → 对 Top 结果逐一查详情 + 查评价 → 汇总分析推荐。

---

### 8.6 对比两家店铺

```http
POST {{baseUrl}}/agent/chat
Content-Type: application/json
```

**Body：**

```json
{"message": "帮我对比一下1号店和2号店，哪个更值得去"}
```

**预期：** Agent 调用 `getShopDetail(1)` + `getShopDetail(2)` + 分别查评价 → 对比分析。

---

### 8.7 查看最新动态

```http
POST {{baseUrl}}/agent/chat
Content-Type: application/json
```

**Body：**

```json
{"message": "最近有什么新鲜事？看看最新评价"}
```

**预期：** Agent 调用 `getLatestFeed(0, 10)`，展示最新点评。

---

### 8.8 响应格式

成功：

```json
{
  "code": 200,
  "data": {
    "reply": "为您推荐以下咖啡店：\n1. 星河咖啡 - 评分4.8，人均45元...",
    "toolsCalled": ["searchNearbyShops", "getShopDetail"]
  }
}
```

失败：

```json
{
  "code": 500,
  "msg": "抱歉，处理你的请求时出现了问题：...",
  "data": null
}
```

**异常场景：**

| 场景 | Body | 预期 |
| --- | --- | --- |
| 空消息 | `{"message": ""}` | `code = 500`，提示"消息不能为空" |
| AI 服务不可用 | 正常消息 | `code = 500`，返回错误描述 |

---

### 8.9 控制台日志

每次 Agent 请求会在控制台输出完整调用链：

```
Agent 收到消息: 推荐附近的好咖啡店
Tool: searchNearbyShops lng=121.47, lat=31.23, typeId=null, limit=10
Agent 回复完成，调用了 1 个工具
```

---

## 9. 推荐测试流程

```
 1. POST /user/code              → 获取验证码
 2. POST /user/login             → 验证码登录，保存 token
 3. GET  /user/me                → 验证登录态，保存 userId
 4. POST /shop                   → 新增店铺，查库设置 shopId
 5. GET  /shop/{id}              → 查询两次，观察第二次命中缓存
 6. GET  /shop/nearby            → 验证 Redis GEO 附近商户
 7. GET  /shop/hot               → 验证热门排行
 8. POST /blog                   → 发布点评，自动保存 blogId
 9. GET  /blog/{id}              → 查询点评详情
10. PUT  /blog/like/{blogId}     → 点赞（重复调用验证幂等）
11. DELETE /blog/like/{blogId}   → 取消点赞
12. PUT  /blog/fav/{blogId}      → 收藏（重复调用验证幂等）
13. DELETE /blog/fav/{blogId}    → 取消收藏
14. GET  /blog/feed              → 验证 Feed 流
15. GET  /blog/liked             → 我点赞过的
16. GET  /blog/fav               → 我收藏过的
17. POST /voucher/seckill        → 新增秒杀券，查库设置 voucherId
18. POST /voucher/seckill/{id}   → 秒杀下单
19. 重复步骤 18                    → 验证一人一单
20. POST /user/refresh           → 测试 Token 刷新
21. POST /user/logout            → 退出登录
22. GET  /user/me                → 验证 401
23. POST /agent/chat             → AI Agent 基础连通："你好"
24. POST /agent/chat             → 附近推荐："推荐附近的好咖啡店"
25. POST /agent/chat             → 详情+评价："1号店怎么样"
26. POST /agent/chat             → 热门排行："有什么好吃的火锅店"
27. POST /agent/chat             → 对比分析："对比1号和2号店"
```

---

## 10. 秒杀并发测试建议

### 10.1 Postman Runner 并发测试

1. 准备 2 个手机号，分别登录获取不同 Token
2. 在 Collection Runner 中配置多次迭代
3. 同时请求：

```http
POST {{baseUrl}}/voucher/seckill/{{voucherId}}
Authorization: Bearer {{token}}
```

### 10.2 观察点

- 成功订单数 ≤ 库存数
- 同一用户重复请求只能成功一次
- `tb_voucher.stock` 不应小于 0
- `tb_voucher_order` 中同一 `(user_id, voucher_id)` 不重复

### 10.3 验证 SQL

```sql
-- 查看剩余库存
SELECT id, stock FROM tb_voucher WHERE id = ?;

-- 查看订单数（应 ≤ 库存）
SELECT voucher_id, COUNT(*) FROM tb_voucher_order
WHERE voucher_id = ?
GROUP BY voucher_id;

-- 检查是否有重复下单
SELECT user_id, voucher_id, COUNT(*) FROM tb_voucher_order
WHERE voucher_id = ?
GROUP BY user_id, voucher_id
HAVING COUNT(*) > 1;
```

### 10.4 建议兜底

```sql
ALTER TABLE tb_voucher_order
ADD UNIQUE KEY uk_user_voucher (user_id, voucher_id);
```

---

## 11. 注意事项

1. 项目默认端口 `8080`，数据库 `review`，Redis `localhost:6379`
2. 双拦截器模式下，Token 过期但 Redis 会话未过期时，响应头 `X-Refreshed-Token` 会携带新 Token，前端应自动替换
3. 点赞/收藏是独立接口：`PUT` 执行操作，`DELETE` 取消操作，均幂等，不是 toggle
4. 店铺、优惠券新增后不返回 ID，需从数据库查询后手动设置 Postman 环境变量
5. AI 审核默认关闭，启用需设置 `ai.moderation.enabled: true`
6. 秒杀券时间字段格式为 `2026-05-15T00:00:00`（ISO 8601），金额单位为分
7. 优惠券 `payValue` 和 `actualValue` 单位是**分**，`990` = 9.90 元
