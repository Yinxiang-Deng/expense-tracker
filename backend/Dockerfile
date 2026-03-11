# ============================================
# expense-tracker 后端 Dockerfile
# 多阶段构建：构建阶段 + 运行阶段
# ============================================

# ============================================
# 阶段 1: 构建阶段 (Builder)
# 使用完整的 JDK 来编译项目
# ============================================
FROM eclipse-temurin:21-jdk-alpine AS builder

# 安装 Maven 构建工具
RUN apk add --no-cache maven

# 设置工作目录
WORKDIR /build

# 复制 pom.xml 文件 (利用 Docker 层缓存)
# 依赖不变时，这一层可以被缓存，加快后续构建
COPY pom.xml .

# 下载所有依赖（离线模式准备）
RUN mvn dependency:go-offline -B

# 复制源代码
COPY src ./src

# 构建应用（跳过测试以加快速度）
RUN mvn clean package -DskipTests

# ============================================
# 阶段 2: 运行阶段 (Runtime)
# 使用精简的 JRE 来运行应用
# ============================================
FROM eclipse-temurin:21-jre-alpine

# 添加标签信息
LABEL maintainer="expense-tracker team"
LABEL version="1.0.0"
LABEL description="Expense Tracker Backend Service"

# 创建非 root 用户 (安全最佳实践)
RUN addgroup -S appgroup && adduser -S appuser -G appgroup

# 设置工作目录
WORKDIR /app

# 从构建阶段复制 JAR 文件
COPY --from=builder /build/target/*.jar app.jar

# 更改文件所有权
RUN chown -R appuser:appgroup /app

# 切换到非 root 用户运行
USER appuser

# 暴露应用端口
EXPOSE 8080

# JVM 优化参数 (可通过环境变量覆盖)
ENV JAVA_OPTS="-Xms256m -Xmx512m -XX:+UseG1GC"

# 健康检查
HEALTHCHECK --interval=30s --timeout=10s --start-period=60s --retries=3 \
    CMD wget --no-verbose --tries=1 --spider http://localhost:8080/actuator/health || exit 1

# 启动命令
ENTRYPOINT ["sh", "-c", "java $JAVA_OPTS -jar app.jar"]