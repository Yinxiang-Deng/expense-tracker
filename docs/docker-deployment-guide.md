# Docker 部署完全指南

本指南将帮助你从零开始理解 Docker 部署，并一步步完成 expense-tracker 项目的 Docker 化部署。

---

## 目录

1. [什么是 Docker？](#1-什么是-docker)
2. [Docker 核心概念](#2-docker-核心概念)
3. [为什么使用 Docker 部署？](#3-为什么使用-docker-部署)
4. [Docker 部署架构](#4-docker-部署架构)
5. [准备工作](#5-准备工作)
6. [创建 Dockerfile](#6-创建-dockerfile)
7. [Docker Compose 编排](#7-docker-compose-编排)
8. [一步步完成部署](#8-一步步完成部署)
9. [常用 Docker 命令](#9-常用-docker-命令)
10. [故障排查](#10-故障排查)

---

## 1. 什么是 Docker？

### 通俗解释

想象一下，你开发了一个应用，它在你的电脑上运行得很好。但当你把它交给同事或部署到服务器时，却出现了各种问题：
- "我电脑上没装这个库"
- "版本不对"
- "配置文件路径不一样"

**Docker 就像一个"集装箱"**，它把你的应用程序和它需要的所有东西（运行环境、依赖库、配置文件等）打包在一起。无论在哪台电脑上，只要有 Docker，打开这个"集装箱"就能运行。

```
┌─────────────────────────────────────────────────────────────┐
│                    传统部署方式                              │
├─────────────────────────────────────────────────────────────┤
│  开发电脑          测试服务器          生产服务器            │
│  ┌───────┐        ┌───────┐          ┌───────┐             │
│  │ App   │   →    │ App   │    →     │ App   │             │
│  │ Java  │        │ Java? │          │ Java? │             │
│  │ Node  │        │ Node? │          │ Node? │             │
│  │ 配置A │        │ 配置B │          │ 配置C │             │
│  └───────┘        └───────┘          └───────┘             │
│      ✓               ✗                  ✗                   │
│   "在我电脑上能跑"   "环境不一致"      "配置不对"           │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│                    Docker 部署方式                           │
├─────────────────────────────────────────────────────────────┤
│  开发电脑          测试服务器          生产服务器            │
│  ┌───────┐        ┌───────┐          ┌───────┐             │
│  │Docker │   →    │Docker │    →     │Docker │             │
│  │┌─────┐│        │┌─────┐│          │┌─────┐│             │
│  ││容器 ││        ││容器 ││          ││容器 ││             │
│  │└─────┘│        │└─────┘│          │└─────┘│             │
│  └───────┘        └───────┘          └───────┘             │
│      ✓               ✓                  ✓                   │
│        完全相同的运行环境，到处都能跑                        │
└─────────────────────────────────────────────────────────────┘
```

---

## 2. Docker 核心概念

### 2.1 镜像 (Image)

**镜像就像一个"安装包"或"模板"**

- 包含运行应用所需的一切：代码、运行时环境、库、配置等
- 只读的，不能被修改
- 可以分享给别人使用

```
镜像示例：
┌──────────────────────────────────┐
│        expense-tracker:1.0       │  ← 你创建的镜像
├──────────────────────────────────┤
│  你的 Java 应用代码              │
│  Spring Boot 框架                │
│  各种依赖 JAR 包                 │
│  配置文件                        │
├──────────────────────────────────┤
│        eclipse-temurin:21        │  ← 基础镜像 (Java 运行环境)
├──────────────────────────────────┤
│        Alpine Linux              │  ← 操作系统层
└──────────────────────────────────┘
```

### 2.2 容器 (Container)

**容器是镜像的"运行实例"**

- 从镜像创建的、正在运行的环境
- 相互隔离，互不影响
- 可以启动、停止、删除

```
一个镜像可以创建多个容器：

      镜像 (Image)
    ┌─────────────┐
    │ nginx:latest│
    └──────┬──────┘
           │
    ┌──────┴──────┐──────────┐
    │             │          │
    ▼             ▼          ▼
┌───────┐    ┌───────┐   ┌───────┐
│容器 1 │    │容器 2 │   │容器 3 │
│端口80 │    │端口81 │   │端口82 │
└───────┘    └───────┘   └───────┘
```

### 2.3 Dockerfile

**Dockerfile 是创建镜像的"配方"**

- 一个文本文件，包含构建镜像的指令
- 定义了如何一步步构建你的应用镜像

```dockerfile
# 这是一个简单的 Dockerfile 示例

# FROM: 基于哪个基础镜像
FROM eclipse-temurin:21-jre-alpine

# WORKDIR: 设置工作目录
WORKDIR /app

# COPY: 复制文件到镜像中
COPY target/app.jar app.jar

# EXPOSE: 声明容器会使用的端口
EXPOSE 8080

# CMD: 容器启动时执行的命令
CMD ["java", "-jar", "app.jar"]
```

### 2.4 Docker Compose

**Docker Compose 是"多容器管理器"**

- 用于定义和运行多个容器
- 通过一个 YAML 文件配置所有服务
- 一条命令启动所有服务

```
expense-tracker 项目需要的容器：

┌─────────────────────────────────────────────────────────────┐
│                    Docker Compose                            │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐          │
│  │  Frontend   │  │  Backend    │  │  PostgreSQL │          │
│  │  (Angular)  │──│  (Spring)   │──│  (Database) │          │
│  │  端口:80    │  │  端口:8080  │  │  端口:5432  │          │
│  └─────────────┘  └─────────────┘  └─────────────┘          │
│         ↑                ↑                ↑                  │
│         └────────────────┴────────────────┘                  │
│                    一条命令全部启动                           │
│              docker-compose up -d                            │
└─────────────────────────────────────────────────────────────┘
```

### 2.5 数据卷 (Volume)

**数据卷用于持久化存储数据**

- 容器删除后数据还在
- 多个容器可以共享数据卷

```
┌─────────────────┐
│   PostgreSQL    │
│     容器        │
│ /var/lib/data ──┼──→ Volume: postgres_data
└─────────────────┘         ↓
                    主机磁盘持久存储
                    (容器删了数据还在)
```

---

## 3. 为什么使用 Docker 部署？

| 传统部署 | Docker 部署 |
|---------|------------|
| 需要在服务器安装 Java、Node.js、PostgreSQL | 只需安装 Docker |
| 环境配置可能不一致 | 环境完全一致 |
| 升级/回滚复杂 | 换个镜像版本即可 |
| 多个应用可能冲突 | 容器隔离，互不影响 |
| 扩展困难 | 轻松启动多个实例 |

---

## 4. Docker 部署架构

### expense-tracker 项目的 Docker 架构

```
                    用户浏览器
                        │
                        │ HTTP (80/443)
                        ▼
┌─────────────────────────────────────────────────────────────┐
│                      Nginx (反向代理)                        │
│                      frontend 容器                           │
│                        端口: 80                              │
├─────────────────────────────────────────────────────────────┤
│  静态资源 (Angular)  │      /api/* 转发                      │
│       ↓              │         ↓                            │
│   直接返回 HTML/JS   │   代理到 Backend                      │
└─────────────────────────────────────────────────────────────┘
                                 │
                                 │ HTTP (8080)
                                 ▼
┌─────────────────────────────────────────────────────────────┐
│                    Spring Boot 后端                          │
│                    backend 容器                              │
│                      端口: 8080                              │
├─────────────────────────────────────────────────────────────┤
│  REST API  │  业务逻辑  │  数据访问                          │
└─────────────────────────────────────────────────────────────┘
                                 │
                                 │ TCP (5432)
                                 ▼
┌─────────────────────────────────────────────────────────────┐
│                      PostgreSQL 数据库                       │
│                      postgres 容器                           │
│                        端口: 5432                            │
├─────────────────────────────────────────────────────────────┤
│   数据存储   │   postgres_data (Volume)                     │
└─────────────────────────────────────────────────────────────┘
```

---

## 5. 准备工作

### 5.1 安装 Docker

**macOS:**
```bash
# 使用 Homebrew 安装
brew install --cask docker

# 或者直接下载 Docker Desktop
# https://www.docker.com/products/docker-desktop
```

**验证安装:**
```bash
# 查看 Docker 版本
docker --version

# 查看 Docker Compose 版本
docker compose version

# 运行测试容器
docker run hello-world
```

### 5.2 项目文件结构

```
expense-tracker/
├── backend/                    # 后端代码
│   ├── Dockerfile              # 后端镜像构建文件 (需创建)
│   ├── pom.xml
│   └── src/
├── frontend/                   # 前端代码
│   ├── Dockerfile              # 前端镜像构建文件 (需创建)
│   ├── nginx.conf              # Nginx 配置 (需创建)
│   └── src/
├── docker/
│   ├── docker-compose.yml      # 容器编排文件 (已存在，需更新)
│   └── init-db.sql
└── docs/
```

---

## 6. 创建 Dockerfile

### 6.1 后端 Dockerfile (backend/Dockerfile)

```dockerfile
# ============================================
# 阶段 1: 构建阶段
# ============================================
FROM eclipse-temurin:21-jdk-alpine AS builder

# 安装 Maven
RUN apk add --no-cache maven

# 设置工作目录
WORKDIR /build

# 复制 pom.xml 并下载依赖 (利用 Docker 缓存)
COPY pom.xml .
RUN mvn dependency:go-offline -B

# 复制源代码
COPY src ./src

# 构建应用 (跳过测试以加快速度)
RUN mvn clean package -DskipTests

# ============================================
# 阶段 2: 运行阶段
# ============================================
FROM eclipse-temurin:21-jre-alpine

# 创建非 root 用户 (安全最佳实践)
RUN addgroup -S appgroup && adduser -S appuser -G appgroup

# 设置工作目录
WORKDIR /app

# 从构建阶段复制 JAR 文件
COPY --from=builder /build/target/*.jar app.jar

# 更改文件所有权
RUN chown -R appuser:appgroup /app

# 切换到非 root 用户
USER appuser

# 暴露端口
EXPOSE 8080

# JVM 优化参数
ENV JAVA_OPTS="-Xms256m -Xmx512m"

# 启动命令
ENTRYPOINT ["sh", "-c", "java $JAVA_OPTS -jar app.jar"]
```

**Dockerfile 指令解释:**

| 指令 | 作用 |
|-----|------|
| `FROM` | 指定基础镜像 |
| `WORKDIR` | 设置工作目录 |
| `COPY` | 复制文件到镜像 |
| `RUN` | 执行命令 |
| `EXPOSE` | 声明端口 |
| `ENV` | 设置环境变量 |
| `USER` | 切换用户 |
| `ENTRYPOINT` | 容器启动命令 |

### 6.2 前端 Dockerfile (frontend/Dockerfile)

```dockerfile
# ============================================
# 阶段 1: 构建阶段
# ============================================
FROM node:20-alpine AS builder

# 设置工作目录
WORKDIR /build

# 复制 package.json 和 package-lock.json
COPY package*.json ./

# 安装依赖
RUN npm ci

# 复制源代码
COPY . .

# 构建生产版本
RUN npm run build -- --configuration production

# ============================================
# 阶段 2: 运行阶段 (Nginx)
# ============================================
FROM nginx:alpine

# 删除默认配置
RUN rm /etc/nginx/conf.d/default.conf

# 复制自定义 Nginx 配置
COPY nginx.conf /etc/nginx/conf.d/default.conf

# 从构建阶段复制构建产物
COPY --from=builder /build/dist/expense-tracker-frontend/browser /usr/share/nginx/html

# 暴露端口
EXPOSE 80

# 启动 Nginx
CMD ["nginx", "-g", "daemon off;"]
```

### 6.3 Nginx 配置 (frontend/nginx.conf)

```nginx
server {
    listen 80;
    server_name localhost;
    root /usr/share/nginx/html;
    index index.html;

    # Gzip 压缩
    gzip on;
    gzip_types text/plain text/css application/json application/javascript text/xml application/xml;

    # 静态资源缓存
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }

    # API 请求代理到后端
    location /api/ {
        proxy_pass http://backend:8080/api/;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # SPA 路由支持 (Angular 路由)
    location / {
        try_files $uri $uri/ /index.html;
    }
}
```

---

## 7. Docker Compose 编排

### 完整的 docker-compose.yml

```yaml
version: '3.8'

services:
  # ==========================================
  # PostgreSQL 数据库
  # ==========================================
  postgres:
    image: postgres:16-alpine
    container_name: expense-tracker-db
    environment:
      POSTGRES_DB: expense_tracker
      POSTGRES_USER: expense_user
      POSTGRES_PASSWORD: expense_password
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data
      - ./init-db.sql:/docker-entrypoint-initdb.d/init-db.sql:ro
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U expense_user -d expense_tracker"]
      interval: 10s
      timeout: 5s
      retries: 5
    restart: unless-stopped
    networks:
      - expense-network

  # ==========================================
  # 后端服务 (Spring Boot)
  # ==========================================
  backend:
    build:
      context: ../backend
      dockerfile: Dockerfile
    container_name: expense-tracker-backend
    environment:
      SPRING_PROFILES_ACTIVE: docker
      SPRING_DATASOURCE_URL: jdbc:postgresql://postgres:5432/expense_tracker
      SPRING_DATASOURCE_USERNAME: expense_user
      SPRING_DATASOURCE_PASSWORD: expense_password
    ports:
      - "8080:8080"
    depends_on:
      postgres:
        condition: service_healthy
    restart: unless-stopped
    networks:
      - expense-network

  # ==========================================
  # 前端服务 (Angular + Nginx)
  # ==========================================
  frontend:
    build:
      context: ../frontend
      dockerfile: Dockerfile
    container_name: expense-tracker-frontend
    ports:
      - "80:80"
    depends_on:
      - backend
    restart: unless-stopped
    networks:
      - expense-network

  # ==========================================
  # pgAdmin (可选 - 数据库管理工具)
  # ==========================================
  pgadmin:
    image: dpage/pgadmin4:latest
    container_name: expense-tracker-pgadmin
    environment:
      PGADMIN_DEFAULT_EMAIL: admin@example.com
      PGADMIN_DEFAULT_PASSWORD: admin123
    ports:
      - "5050:80"
    depends_on:
      - postgres
    restart: unless-stopped
    networks:
      - expense-network
    profiles:
      - tools

# ==========================================
# 数据卷
# ==========================================
volumes:
  postgres_data:
    driver: local

# ==========================================
# 网络
# ==========================================
networks:
  expense-network:
    driver: bridge
```

**docker-compose.yml 关键配置解释:**

| 配置项 | 作用 |
|-------|------|
| `services` | 定义所有容器服务 |
| `build` | 指定 Dockerfile 位置 |
| `image` | 使用现有镜像 |
| `environment` | 设置环境变量 |
| `ports` | 端口映射 (主机:容器) |
| `volumes` | 数据卷挂载 |
| `depends_on` | 服务依赖关系 |
| `healthcheck` | 健康检查 |
| `networks` | 容器网络 |
| `profiles` | 可选服务配置 |

---

## 8. 一步步完成部署

### 步骤 1: 确认 Docker 正在运行

```bash
# 检查 Docker 状态
docker info

# 如果没有运行，启动 Docker Desktop (macOS)
open -a Docker
```

### 步骤 2: 进入项目目录

```bash
cd /Users/I529775/Desktop/expense-tracker
```

### 步骤 3: 构建并启动所有服务

```bash
# 进入 docker 目录
cd docker

# 构建并启动所有容器 (后台运行)
docker compose up -d --build

# 查看构建日志
docker compose logs -f
```

### 步骤 4: 验证服务状态

```bash
# 查看运行中的容器
docker compose ps

# 期望输出:
# NAME                        STATUS
# expense-tracker-db          Up (healthy)
# expense-tracker-backend     Up
# expense-tracker-frontend    Up
```

### 步骤 5: 访问应用

| 服务 | 地址 |
|-----|------|
| 前端应用 | http://localhost |
| 后端 API | http://localhost:8080 |
| Swagger 文档 | http://localhost:8080/swagger-ui.html |
| pgAdmin (可选) | http://localhost:5050 |

### 步骤 6: 查看日志

```bash
# 查看所有服务日志
docker compose logs

# 查看特定服务日志
docker compose logs backend
docker compose logs frontend
docker compose logs postgres

# 实时跟踪日志
docker compose logs -f backend
```

### 步骤 7: 停止服务

```bash
# 停止所有服务
docker compose down

# 停止并删除数据卷 (会丢失数据!)
docker compose down -v
```

---

## 9. 常用 Docker 命令

### 镜像操作

```bash
# 查看本地镜像
docker images

# 构建镜像
docker build -t my-app:1.0 .

# 删除镜像
docker rmi my-app:1.0

# 拉取镜像
docker pull nginx:alpine
```

### 容器操作

```bash
# 查看运行中的容器
docker ps

# 查看所有容器
docker ps -a

# 进入容器内部
docker exec -it expense-tracker-backend sh

# 查看容器日志
docker logs expense-tracker-backend

# 停止容器
docker stop expense-tracker-backend

# 启动容器
docker start expense-tracker-backend

# 删除容器
docker rm expense-tracker-backend
```

### Docker Compose 操作

```bash
# 启动服务
docker compose up -d

# 停止服务
docker compose down

# 重新构建并启动
docker compose up -d --build

# 查看服务状态
docker compose ps

# 查看日志
docker compose logs -f

# 重启特定服务
docker compose restart backend

# 启动包含可选服务 (如 pgAdmin)
docker compose --profile tools up -d
```

---

## 10. 故障排查

### 常见问题 1: 端口被占用

```bash
# 检查端口占用
lsof -i :8080
lsof -i :5432

# 解决: 停止占用端口的进程，或修改 docker-compose.yml 中的端口映射
```

### 常见问题 2: 数据库连接失败

```bash
# 检查 postgres 容器状态
docker compose ps postgres

# 查看 postgres 日志
docker compose logs postgres

# 确认网络连通性
docker exec expense-tracker-backend ping postgres
```

### 常见问题 3: 构建失败

```bash
# 清理 Docker 缓存重新构建
docker compose build --no-cache

# 查看详细构建日志
docker compose build --progress=plain
```

### 常见问题 4: 容器无法启动

```bash
# 查看容器日志
docker compose logs backend

# 检查容器退出原因
docker inspect expense-tracker-backend | grep -A 10 "State"
```

---

## 总结

Docker 部署的核心流程:

```
1. 编写 Dockerfile (定义如何构建镜像)
       ↓
2. 编写 docker-compose.yml (定义多个服务如何协作)
       ↓
3. docker compose up -d --build (一键启动所有服务)
       ↓
4. 访问应用，查看日志，监控状态
```

掌握这些概念后，你就可以:
- 将任何应用 Docker 化
- 轻松部署到任何支持 Docker 的环境
- 实现开发、测试、生产环境的一致性