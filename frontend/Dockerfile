# ============================================
# expense-tracker 前端 Dockerfile
# 多阶段构建：构建阶段 + Nginx 运行阶段
# ============================================

# ============================================
# 阶段 1: 构建阶段 (Builder)
# 使用 Node.js 构建 Angular 应用
# ============================================
FROM node:20-alpine AS builder

# 设置工作目录
WORKDIR /build

# 复制 package.json 和 lock 文件 (利用 Docker 层缓存)
COPY package*.json ./

# 安装依赖
RUN npm ci

# 复制源代码
COPY . .

# 构建生产版本
RUN npm run build -- --configuration production

# ============================================
# 阶段 2: 运行阶段 (Nginx)
# 使用 Nginx 作为静态文件服务器
# ============================================
FROM nginx:alpine

# 添加标签信息
LABEL maintainer="expense-tracker team"
LABEL version="1.0.0"
LABEL description="Expense Tracker Frontend"

# 删除默认 Nginx 配置
RUN rm /etc/nginx/conf.d/default.conf

# 复制自定义 Nginx 配置
COPY nginx.conf /etc/nginx/conf.d/default.conf

# 从构建阶段复制构建产物
COPY --from=builder /build/dist/expense-tracker-frontend/browser /usr/share/nginx/html

# 暴露端口
EXPOSE 80

# 启动 Nginx
CMD ["nginx", "-g", "daemon off;"]