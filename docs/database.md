# 数据库设计文档

## 概述

本项目使用 PostgreSQL 16.x 作为数据库，采用 JPA/Hibernate 进行 ORM 映射。

## ER 图

```
┌──────────────┐       ┌──────────────┐       ┌──────────────┐
│    users     │       │  categories  │       │ transactions │
├──────────────┤       ├──────────────┤       ├──────────────┤
│ id (PK)      │──┐    │ id (PK)      │──┐    │ id (PK)      │
│ username     │  │    │ user_id (FK) │◄─┼────│ user_id (FK) │
│ email        │  │    │ name         │  │    │ category_id  │◄─┐
│ password     │  └───►│ type         │  │    │ amount       │  │
│ created_at   │       │ icon         │  │    │ type         │  │
│ updated_at   │       │ color        │  │    │ description  │  │
└──────────────┘       │ is_default   │  │    │ trans_date   │  │
                       │ created_at   │  │    │ created_at   │  │
                       └──────────────┘  │    │ updated_at   │  │
                                         │    └──────────────┘  │
                                         └──────────────────────┘
```

## 表结构详情

### 1. users (用户表)

存储用户账户信息。

| 字段名 | 类型 | 约束 | 说明 |
|--------|------|------|------|
| id | BIGSERIAL | PRIMARY KEY | 主键，自增 |
| username | VARCHAR(50) | NOT NULL, UNIQUE | 用户名 |
| email | VARCHAR(100) | NOT NULL, UNIQUE | 邮箱 |
| password | VARCHAR(255) | NOT NULL | 密码（BCrypt加密） |
| created_at | TIMESTAMP | NOT NULL, DEFAULT NOW() | 创建时间 |
| updated_at | TIMESTAMP | NOT NULL, DEFAULT NOW() | 更新时间 |

**索引：**
- `idx_users_username` - 用户名索引
- `idx_users_email` - 邮箱索引

```sql
CREATE TABLE users (
    id BIGSERIAL PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    email VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_users_username ON users(username);
CREATE INDEX idx_users_email ON users(email);
```

### 2. categories (分类表)

存储收支分类信息，支持系统预设分类和用户自定义分类。

| 字段名 | 类型 | 约束 | 说明 |
|--------|------|------|------|
| id | BIGSERIAL | PRIMARY KEY | 主键，自增 |
| user_id | BIGINT | FOREIGN KEY, NULL | 用户ID（NULL表示系统预设） |
| name | VARCHAR(50) | NOT NULL | 分类名称 |
| type | VARCHAR(10) | NOT NULL | 类型：INCOME/EXPENSE |
| icon | VARCHAR(50) | | 图标名称 |
| color | VARCHAR(20) | | 颜色代码 |
| is_default | BOOLEAN | DEFAULT FALSE | 是否为默认分类 |
| created_at | TIMESTAMP | NOT NULL, DEFAULT NOW() | 创建时间 |

**索引：**
- `idx_categories_user_id` - 用户ID索引
- `idx_categories_type` - 类型索引

```sql
CREATE TABLE categories (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT REFERENCES users(id) ON DELETE CASCADE,
    name VARCHAR(50) NOT NULL,
    type VARCHAR(10) NOT NULL CHECK (type IN ('INCOME', 'EXPENSE')),
    icon VARCHAR(50),
    color VARCHAR(20),
    is_default BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_categories_user_id ON categories(user_id);
CREATE INDEX idx_categories_type ON categories(type);
```

### 3. transactions (交易记录表)

存储用户的收支记录。

| 字段名 | 类型 | 约束 | 说明 |
|--------|------|------|------|
| id | BIGSERIAL | PRIMARY KEY | 主键，自增 |
| user_id | BIGINT | FOREIGN KEY, NOT NULL | 用户ID |
| category_id | BIGINT | FOREIGN KEY, NOT NULL | 分类ID |
| amount | DECIMAL(12,2) | NOT NULL | 金额 |
| type | VARCHAR(10) | NOT NULL | 类型：INCOME/EXPENSE |
| description | VARCHAR(255) | | 描述/备注 |
| transaction_date | DATE | NOT NULL | 交易日期 |
| created_at | TIMESTAMP | NOT NULL, DEFAULT NOW() | 创建时间 |
| updated_at | TIMESTAMP | NOT NULL, DEFAULT NOW() | 更新时间 |

**索引：**
- `idx_transactions_user_id` - 用户ID索引
- `idx_transactions_category_id` - 分类ID索引
- `idx_transactions_date` - 交易日期索引
- `idx_transactions_user_date` - 用户+日期复合索引（常用查询优化）

```sql
CREATE TABLE transactions (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    category_id BIGINT NOT NULL REFERENCES categories(id),
    amount DECIMAL(12,2) NOT NULL,
    type VARCHAR(10) NOT NULL CHECK (type IN ('INCOME', 'EXPENSE')),
    description VARCHAR(255),
    transaction_date DATE NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_transactions_user_id ON transactions(user_id);
CREATE INDEX idx_transactions_category_id ON transactions(category_id);
CREATE INDEX idx_transactions_date ON transactions(transaction_date);
CREATE INDEX idx_transactions_user_date ON transactions(user_id, transaction_date);
```

## 预设分类数据

系统启动时自动插入的默认分类：

### 支出分类 (EXPENSE)

| 名称 | 图标 | 颜色 |
|------|------|------|
| 餐饮 | restaurant | #FF6B6B |
| 交通 | directions_car | #4ECDC4 |
| 购物 | shopping_cart | #45B7D1 |
| 住房 | home | #96CEB4 |
| 娱乐 | sports_esports | #FFEAA7 |
| 医疗 | local_hospital | #DDA0DD |
| 教育 | school | #98D8C8 |
| 通讯 | phone | #F7DC6F |
| 其他支出 | more_horiz | #BDC3C7 |

### 收入分类 (INCOME)

| 名称 | 图标 | 颜色 |
|------|------|------|
| 工资 | account_balance_wallet | #2ECC71 |
| 奖金 | card_giftcard | #27AE60 |
| 投资收益 | trending_up | #1ABC9C |
| 兼职 | work | #16A085 |
| 其他收入 | more_horiz | #7DCEA0 |

```sql
-- 插入预设支出分类
INSERT INTO categories (user_id, name, type, icon, color, is_default) VALUES
(NULL, '餐饮', 'EXPENSE', 'restaurant', '#FF6B6B', TRUE),
(NULL, '交通', 'EXPENSE', 'directions_car', '#4ECDC4', TRUE),
(NULL, '购物', 'EXPENSE', 'shopping_cart', '#45B7D1', TRUE),
(NULL, '住房', 'EXPENSE', 'home', '#96CEB4', TRUE),
(NULL, '娱乐', 'EXPENSE', 'sports_esports', '#FFEAA7', TRUE),
(NULL, '医疗', 'EXPENSE', 'local_hospital', '#DDA0DD', TRUE),
(NULL, '教育', 'EXPENSE', 'school', '#98D8C8', TRUE),
(NULL, '通讯', 'EXPENSE', 'phone', '#F7DC6F', TRUE),
(NULL, '其他支出', 'EXPENSE', 'more_horiz', '#BDC3C7', TRUE);

-- 插入预设收入分类
INSERT INTO categories (user_id, name, type, icon, color, is_default) VALUES
(NULL, '工资', 'INCOME', 'account_balance_wallet', '#2ECC71', TRUE),
(NULL, '奖金', 'INCOME', 'card_giftcard', '#27AE60', TRUE),
(NULL, '投资收益', 'INCOME', 'trending_up', '#1ABC9C', TRUE),
(NULL, '兼职', 'INCOME', 'work', '#16A085', TRUE),
(NULL, '其他收入', 'INCOME', 'more_horiz', '#7DCEA0', TRUE);
```

## 常用查询

### 1. 获取用户本月收支汇总

```sql
SELECT 
    type,
    SUM(amount) as total
FROM transactions
WHERE user_id = :userId
    AND transaction_date >= DATE_TRUNC('month', CURRENT_DATE)
    AND transaction_date < DATE_TRUNC('month', CURRENT_DATE) + INTERVAL '1 month'
GROUP BY type;
```

### 2. 获取用户某月按分类统计

```sql
SELECT 
    c.name as category_name,
    c.icon,
    c.color,
    t.type,
    SUM(t.amount) as total
FROM transactions t
JOIN categories c ON t.category_id = c.id
WHERE t.user_id = :userId
    AND t.transaction_date >= :startDate
    AND t.transaction_date < :endDate
GROUP BY c.id, c.name, c.icon, c.color, t.type
ORDER BY total DESC;
```

### 3. 获取用户最近N条记录

```sql
SELECT 
    t.*,
    c.name as category_name,
    c.icon,
    c.color
FROM transactions t
JOIN categories c ON t.category_id = c.id
WHERE t.user_id = :userId
ORDER BY t.transaction_date DESC, t.created_at DESC
LIMIT :limit;
```

## 数据库迁移

项目使用 Flyway 进行数据库版本管理，迁移脚本位于：
`backend/src/main/resources/db/migration/`

命名规范：`V{version}__{description}.sql`

例如：
- `V1__create_users_table.sql`
- `V2__create_categories_table.sql`
- `V3__create_transactions_table.sql`
- `V4__insert_default_categories.sql`