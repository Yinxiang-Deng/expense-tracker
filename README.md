# 记账App (Expense Tracker)

个人记账应用，帮助用户跟踪收支、设置预算、查看统计报表。

## 技术栈

- **后端**: Spring Boot 3.2 + JDK 21 + PostgreSQL/H2
- **前端**: Angular 17 + Angular Material
- **认证**: JWT

## 快速启动

### 环境要求

- JDK 21
- Node.js 18+
- Maven 3.8+
- PostgreSQL 15+ (可选，开发环境默认用H2)

### 启动后端

```bash
cd backend
mvn spring-boot:run -Dspring-boot.run.profiles=dev #使用H2数据库，不加-Dspring-boot.run.profiles=dev则默认使用postgres
```
或者使用jar方式启动
生成可执行的JAR包（例如：mvn clean package或 ./gradlew build）
执行java -jar your-app.jar

后端启动后访问:
- API: http://localhost:8080
- H2控制台: http://localhost:8080/h2-console

### 启动前端

```bash
cd frontend
npm install    # 首次运行需要安装依赖
npm start
```

前端启动后访问: http://localhost:4200

### 停止服务

在终端中按 `Ctrl + C` 即可停止前端或后端服务。

## 功能

- ✅ 用户注册/登录
- ✅ 分类管理（收入/支出分类）
- ✅ 记账管理（添加/编辑/删除交易记录）
- ✅ 预算管理（设置月度预算）
- ✅ 统计分析（月度收支统计）
- ✅ 仪表盘（概览）

## 使用方法

1. 访问 http://localhost:4200/register 注册账户
2. 使用注册的用户名和密码登录
3. 在"记账"页面点击"新增记录"添加交易
4. 在"分类"页面管理收支分类
5. 在"预算"页面设置月度预算
6. 在"统计"页面查看收支报表

## 项目结构

```
expense-tracker/
├── backend/                 # Spring Boot后端
│   ├── src/main/java/
│   │   └── com/expensetracker/
│   │       ├── config/      # 配置类
│   │       ├── controller/  # 控制器
│   │       ├── dto/         # 数据传输对象
│   │       ├── entity/      # 实体类
│   │       ├── repository/  # 数据访问层
│   │       ├── security/    # 安全配置
│   │       └── service/     # 服务层
│   └── src/main/resources/
│       └── application*.yml # 配置文件
├── frontend/                # Angular前端
│   └── src/app/
│       ├── core/           # 核心模块
│       ├── pages/          # 页面组件
│       └── shared/         # 共享组件
└── docs/                   # 文档
```

## 生产部署

### 本地 Docker 部署

使用 Docker Compose 进行本地部署:

```bash
cd docker
docker compose up -d --build
```

这将启动 PostgreSQL 数据库、后端服务和前端服务。

启动后访问: http://localhost

详细说明请参考: [Docker 部署指南](docs/docker-deployment-guide.md)

### 阿里云部署

将应用部署到阿里云 ECS 服务器:

```bash
# 1. 获取阿里云 ECS 服务器（免费试用或新人特惠）
# 2. SSH 连接服务器并安装 Docker
# 3. 上传代码并启动服务
cd /opt/expense-tracker/docker
docker compose up -d --build
```

详细说明请参考: [阿里云部署指南](docs/aliyun-deployment-guide.md)

### 代码更新
执行脚本：
```bash
. ./update.sh
```

如果只改了前端
```bash
docker compose up -d --build frontend
```
如果只改了后端
```bash
docker compose up -d --build backend
```

#### 停止 Docker 服务

```bash
cd docker

# 停止所有容器（保留数据）
docker compose down

# 停止所有容器并删除数据卷（清除所有数据）
docker compose down -v

# 查看容器状态
docker compose ps

# 查看日志
docker compose logs -f
```

## 文档

- [API 文档](docs/api.md)
- [数据库设计](docs/database.md)
- [Docker 部署指南](docs/docker-deployment-guide.md)
- [阿里云部署指南](docs/aliyun-deployment-guide.md)
