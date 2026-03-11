# API 设计文档

## 概述

后端 API 采用 RESTful 风格设计，所有 API 以 `/api` 为前缀。

- 基础URL: `http://localhost:8080/api`
- 数据格式: JSON
- 认证方式: JWT Bearer Token

## 通用响应格式

### 成功响应

```json
{
  "code": 200,
  "message": "success",
  "data": { ... }
}
```

### 错误响应

```json
{
  "code": 400,
  "message": "错误描述",
  "errors": [
    {
      "field": "字段名",
      "message": "具体错误信息"
    }
  ]
}
```

### HTTP 状态码

| 状态码 | 说明 |
|--------|------|
| 200 | 成功 |
| 201 | 创建成功 |
| 400 | 请求参数错误 |
| 401 | 未认证 |
| 403 | 无权限 |
| 404 | 资源不存在 |
| 500 | 服务器内部错误 |

---

## 1. 认证模块 (Auth)

### 1.1 用户注册

**POST** `/api/auth/register`

**请求体:**

```json
{
  "username": "zhangsan",
  "email": "zhangsan@example.com",
  "password": "password123"
}
```

**验证规则:**
- username: 3-50字符，字母数字下划线
- email: 有效邮箱格式
- password: 最少6字符

**成功响应:** `201 Created`

```json
{
  "code": 201,
  "message": "注册成功",
  "data": {
    "id": 1,
    "username": "zhangsan",
    "email": "zhangsan@example.com",
    "createdAt": "2024-01-15T10:30:00"
  }
}
```

### 1.2 用户登录

**POST** `/api/auth/login`

**请求体:**

```json
{
  "username": "zhangsan",
  "password": "password123"
}
```

**成功响应:** `200 OK`

```json
{
  "code": 200,
  "message": "登录成功",
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiIs...",
    "tokenType": "Bearer",
    "expiresIn": 86400,
    "user": {
      "id": 1,
      "username": "zhangsan",
      "email": "zhangsan@example.com"
    }
  }
}
```

### 1.3 获取当前用户信息

**GET** `/api/auth/me`

**请求头:**

```
Authorization: Bearer {accessToken}
```

**成功响应:** `200 OK`

```json
{
  "code": 200,
  "message": "success",
  "data": {
    "id": 1,
    "username": "zhangsan",
    "email": "zhangsan@example.com",
    "createdAt": "2024-01-15T10:30:00"
  }
}
```

---

## 2. 分类模块 (Categories)

### 2.1 获取分类列表

**GET** `/api/categories`

**请求头:**

```
Authorization: Bearer {accessToken}
```

**查询参数:**

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| type | string | 否 | INCOME/EXPENSE，不传则返回全部 |

**成功响应:** `200 OK`

```json
{
  "code": 200,
  "message": "success",
  "data": [
    {
      "id": 1,
      "name": "餐饮",
      "type": "EXPENSE",
      "icon": "restaurant",
      "color": "#FF6B6B",
      "isDefault": true
    },
    {
      "id": 10,
      "name": "工资",
      "type": "INCOME",
      "icon": "account_balance_wallet",
      "color": "#2ECC71",
      "isDefault": true
    }
  ]
}
```

### 2.2 创建自定义分类

**POST** `/api/categories`

**请求头:**

```
Authorization: Bearer {accessToken}
```

**请求体:**

```json
{
  "name": "宠物",
  "type": "EXPENSE",
  "icon": "pets",
  "color": "#E74C3C"
}
```

**成功响应:** `201 Created`

```json
{
  "code": 201,
  "message": "分类创建成功",
  "data": {
    "id": 15,
    "name": "宠物",
    "type": "EXPENSE",
    "icon": "pets",
    "color": "#E74C3C",
    "isDefault": false
  }
}
```

### 2.3 更新分类

**PUT** `/api/categories/{id}`

**请求头:**

```
Authorization: Bearer {accessToken}
```

**请求体:**

```json
{
  "name": "宠物用品",
  "icon": "pets",
  "color": "#E74C3C"
}
```

**成功响应:** `200 OK`

### 2.4 删除分类

**DELETE** `/api/categories/{id}`

**请求头:**

```
Authorization: Bearer {accessToken}
```

**成功响应:** `200 OK`

**注意:** 只能删除用户自定义的分类，系统预设分类不可删除。

---

## 3. 交易记录模块 (Transactions)

### 3.1 获取交易记录列表

**GET** `/api/transactions`

**请求头:**

```
Authorization: Bearer {accessToken}
```

**查询参数:**

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| startDate | string | 否 | 开始日期 (YYYY-MM-DD) |
| endDate | string | 否 | 结束日期 (YYYY-MM-DD) |
| type | string | 否 | INCOME/EXPENSE |
| categoryId | number | 否 | 分类ID |
| page | number | 否 | 页码，默认0 |
| size | number | 否 | 每页数量，默认20 |

**成功响应:** `200 OK`

```json
{
  "code": 200,
  "message": "success",
  "data": {
    "content": [
      {
        "id": 1,
        "amount": 35.50,
        "type": "EXPENSE",
        "description": "午餐",
        "transactionDate": "2024-01-15",
        "category": {
          "id": 1,
          "name": "餐饮",
          "icon": "restaurant",
          "color": "#FF6B6B"
        },
        "createdAt": "2024-01-15T12:30:00"
      }
    ],
    "totalElements": 100,
    "totalPages": 5,
    "size": 20,
    "number": 0
  }
}
```

### 3.2 创建交易记录

**POST** `/api/transactions`

**请求头:**

```
Authorization: Bearer {accessToken}
```

**请求体:**

```json
{
  "amount": 35.50,
  "type": "EXPENSE",
  "categoryId": 1,
  "description": "午餐 - 麦当劳",
  "transactionDate": "2024-01-15"
}
```

**验证规则:**
- amount: 必填，大于0
- type: 必填，INCOME 或 EXPENSE
- categoryId: 必填，有效的分类ID
- transactionDate: 必填，有效日期

**成功响应:** `201 Created`

```json
{
  "code": 201,
  "message": "记录创建成功",
  "data": {
    "id": 101,
    "amount": 35.50,
    "type": "EXPENSE",
    "description": "午餐 - 麦当劳",
    "transactionDate": "2024-01-15",
    "category": {
      "id": 1,
      "name": "餐饮",
      "icon": "restaurant",
      "color": "#FF6B6B"
    },
    "createdAt": "2024-01-15T12:30:00"
  }
}
```

### 3.3 获取单条记录

**GET** `/api/transactions/{id}`

**请求头:**

```
Authorization: Bearer {accessToken}
```

**成功响应:** `200 OK`

### 3.4 更新交易记录

**PUT** `/api/transactions/{id}`

**请求头:**

```
Authorization: Bearer {accessToken}
```

**请求体:**

```json
{
  "amount": 40.00,
  "categoryId": 1,
  "description": "午餐 - 麦当劳（更新）",
  "transactionDate": "2024-01-15"
}
```

**成功响应:** `200 OK`

### 3.5 删除交易记录

**DELETE** `/api/transactions/{id}`

**请求头:**

```
Authorization: Bearer {accessToken}
```

**成功响应:** `200 OK`

---

## 4. 统计模块 (Statistics)

### 4.1 获取月度汇总

**GET** `/api/statistics/monthly-summary`

**请求头:**

```
Authorization: Bearer {accessToken}
```

**查询参数:**

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| year | number | 否 | 年份，默认当前年 |
| month | number | 否 | 月份(1-12)，默认当前月 |

**成功响应:** `200 OK`

```json
{
  "code": 200,
  "message": "success",
  "data": {
    "year": 2024,
    "month": 1,
    "totalIncome": 15000.00,
    "totalExpense": 8500.00,
    "balance": 6500.00
  }
}
```

### 4.2 获取分类统计

**GET** `/api/statistics/by-category`

**请求头:**

```
Authorization: Bearer {accessToken}
```

**查询参数:**

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| startDate | string | 是 | 开始日期 (YYYY-MM-DD) |
| endDate | string | 是 | 结束日期 (YYYY-MM-DD) |
| type | string | 否 | INCOME/EXPENSE |

**成功响应:** `200 OK`

```json
{
  "code": 200,
  "message": "success",
  "data": [
    {
      "category": {
        "id": 1,
        "name": "餐饮",
        "icon": "restaurant",
        "color": "#FF6B6B"
      },
      "total": 2500.00,
      "count": 45,
      "percentage": 29.41
    },
    {
      "category": {
        "id": 2,
        "name": "交通",
        "icon": "directions_car",
        "color": "#4ECDC4"
      },
      "total": 1200.00,
      "count": 20,
      "percentage": 14.12
    }
  ]
}
```

### 4.3 获取每日统计

**GET** `/api/statistics/daily`

**请求头:**

```
Authorization: Bearer {accessToken}
```

**查询参数:**

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| startDate | string | 是 | 开始日期 (YYYY-MM-DD) |
| endDate | string | 是 | 结束日期 (YYYY-MM-DD) |

**成功响应:** `200 OK`

```json
{
  "code": 200,
  "message": "success",
  "data": [
    {
      "date": "2024-01-01",
      "income": 0,
      "expense": 150.00
    },
    {
      "date": "2024-01-02",
      "income": 0,
      "expense": 85.00
    },
    {
      "date": "2024-01-03",
      "income": 15000.00,
      "expense": 200.00
    }
  ]
}
```

---

## 5. 错误码说明

| 错误码 | 说明 |
|--------|------|
| AUTH_001 | 用户名已存在 |
| AUTH_002 | 邮箱已被注册 |
| AUTH_003 | 用户名或密码错误 |
| AUTH_004 | Token已过期 |
| AUTH_005 | 无效的Token |
| CAT_001 | 分类不存在 |
| CAT_002 | 无权操作此分类 |
| CAT_003 | 系统分类不可删除 |
| TXN_001 | 交易记录不存在 |
| TXN_002 | 无权操作此记录 |

---

## 6. Swagger/OpenAPI

项目集成了 SpringDoc OpenAPI，启动后访问以下地址查看交互式 API 文档：

- Swagger UI: `http://localhost:8080/swagger-ui.html`
- OpenAPI JSON: `http://localhost:8080/v3/api-docs`