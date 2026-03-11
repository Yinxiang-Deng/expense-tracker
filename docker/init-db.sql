-- 数据库初始化脚本
-- 此脚本在PostgreSQL容器首次启动时自动执行

-- 创建扩展（如果需要）
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 注意：表结构由Spring Boot + Flyway自动创建
-- 此文件可用于添加额外的数据库配置

-- 授予权限
GRANT ALL PRIVILEGES ON DATABASE expense_tracker TO expense_user;