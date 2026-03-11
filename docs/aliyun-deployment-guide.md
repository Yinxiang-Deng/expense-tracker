# 阿里云 ECS 部署完全指南

本指南将帮助你将 expense-tracker 项目部署到阿里云 ECS 服务器上。

---

## 目录

1. [部署架构概览](#1-部署架构概览)
2. [前置准备](#2-前置准备)
3. [获取 ECS 服务器](#3-获取-ecs-服务器)
4. [配置服务器环境](#4-配置服务器环境)
5. [部署应用](#5-部署应用)
6. [验证部署](#6-验证部署)
7. [运维管理](#7-运维管理)
8. [可选配置](#8-可选配置)
9. [故障排查](#9-故障排查)
10. [费用说明](#10-费用说明)

---

## 1. 部署架构概览

```
                        互联网用户
                            │
                            │ HTTP (80)
                            ▼
┌─────────────────────────────────────────────────────────────────┐
│                      阿里云 ECS 服务器                           │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │                    Docker Compose                         │  │
│  │  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐       │  │
│  │  │  Frontend   │  │  Backend    │  │ PostgreSQL  │       │  │
│  │  │  (Nginx)    │─▶│  (Spring)   │─▶│  (数据库)   │       │  │
│  │  │   :80       │  │   :8080     │  │   :5432     │       │  │
│  │  └─────────────┘  └─────────────┘  └─────────────┘       │  │
│  └───────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
```

---

## 2. 前置准备

### 2.1 注册阿里云账号

1. 访问 [阿里云官网](https://www.aliyun.com/)
2. 点击右上角「免费注册」
3. 使用手机号或邮箱注册
4. 完成注册验证

### 2.2 完成实名认证

> ⚠️ **重要**：必须完成实名认证才能购买或试用云服务器

1. 登录阿里云控制台
2. 点击右上角头像 → 「实名认证」
3. 选择「个人实名认证」或「企业实名认证」
4. 按照提示完成认证（通常需要身份证或营业执照）
5. 等待审核通过（通常几分钟到几小时）

### 2.3 本地环境准备

确保你的电脑已安装：

**macOS/Linux:**
```bash
# SSH 客户端（系统自带）
ssh -V

# 可选：安装 Git（用于代码上传）
git --version
```

**Windows:**
- 安装 [Git Bash](https://git-scm.com/downloads) 或
- 使用 Windows Terminal + OpenSSH

---

## 3. 获取 ECS 服务器

### 选项 A：免费试用（推荐新手）

阿里云为新用户提供免费试用，非常适合测试和学习。

#### 步骤 1：访问免费试用页面

1. 访问 [阿里云免费试用](https://free.aliyun.com/)
2. 登录你的阿里云账号
3. 在「云服务器 ECS」区域点击「立即试用」

#### 步骤 2：配置试用实例

| 配置项 | 推荐选择 |
|-------|---------|
| 地域 | 华东1（杭州）或 华东2（上海） |
| 实例规格 | 2核2G 或 1核2G（按可用配置选择） |
| 操作系统 | Ubuntu 22.04 64位 |
| 试用时长 | 1个月 或 3个月（按可用选项选择） |

#### 步骤 3：完成申请

1. 确认配置信息
2. 点击「立即试用」
3. 设置实例登录密码（记住这个密码！）
4. 等待实例创建完成（约 1-3 分钟）

---

### 选项 B：购买新人特惠套餐（长期使用推荐）

如果你计划长期使用，新人特惠套餐性价比更高。

#### 步骤 1：访问新人特惠页面

1. 访问 [阿里云新人特惠](https://www.aliyun.com/activity/new)
2. 登录阿里云账号
3. 浏览「云服务器 ECS」优惠

#### 步骤 2：选择配置

| 配置项 | 推荐选择 | 说明 |
|-------|---------|------|
| 付费模式 | 包年包月 | 新人优惠通常针对包年 |
| 地域 | 华东1（杭州）或 华东2（上海） | 离用户近，延迟低 |
| 实例规格 | 2核2G 或 2核4G | 根据预算选择 |
| 操作系统 | Ubuntu 22.04 64位 | 推荐使用 |
| 系统盘 | 40GB SSD | 足够使用 |
| 带宽 | 1-3 Mbps 固定带宽 | 按需选择 |
| 购买时长 | 1年 | 折扣最大 |

#### 步骤 3：完成购买

1. 点击「立即购买」
2. 设置登录密码或 SSH 密钥
3. 确认订单并支付
4. 等待实例创建完成

---

### 获取服务器信息

无论选择哪种方式，创建完成后：

1. 进入 [ECS 控制台](https://ecs.console.aliyun.com/)
2. 在「实例」列表中找到你的服务器
3. 记录以下信息：

```
公网 IP 地址：____________（例如：47.96.123.45）
登录密码：________________（你设置的密码）
```

---

## 4. 配置服务器环境

### 4.1 配置安全组

安全组是云服务器的防火墙，需要开放必要端口。

#### 步骤 1：进入安全组配置

1. 在 ECS 控制台，点击左侧「网络与安全」→「安全组」
2. 找到你的实例所属安全组，点击「配置规则」

#### 步骤 2：添加入方向规则

点击「手动添加」，添加以下规则：

| 优先级 | 协议类型 | 端口范围 | 授权对象 | 描述 |
|-------|---------|---------|---------|------|
| 1 | TCP | 22/22 | 0.0.0.0/0 | SSH 远程连接 |
| 1 | TCP | 80/80 | 0.0.0.0/0 | HTTP Web 访问 |
| 1 | TCP | 443/443 | 0.0.0.0/0 | HTTPS 安全访问 |

> 💡 **提示**：22 端口（SSH）通常默认已开放

### 4.2 连接服务器

打开终端（Terminal），执行：

```bash
# 连接服务器（替换为你的公网 IP）
ssh root@<你的公网IP>

# 示例
ssh root@47.96.123.45
```

首次连接会提示确认指纹，输入 `yes` 继续，然后输入密码。

```
The authenticity of host '47.96.123.45 (47.96.123.45)' can't be established.
ED25519 key fingerprint is SHA256:xxxxxxxxxxxxx.
Are you sure you want to continue connecting (yes/no)? yes
root@47.96.123.45's password: <输入你的密码>
```

成功连接后会看到类似提示：
```
Welcome to Ubuntu 22.04.3 LTS (GNU/Linux 5.15.0-xx-generic x86_64)
root@iZ2ze123456:~#
```

### 4.3 安装 Docker
centOS下安装(https://help.aliyun.com/zh/simple-application-server/use-cases/manually-deploy-docker?spm=5176.smartservice_service_robot_chat_new.0.0.56693a98oC3llf)：
```bash
#删除Docker相关源
sudo rm -f /etc/yum.repos.d/docker*.repo
#卸载Docker和相关的软件包
sudo dnf -y remove docker-ce containerd.io docker-ce-rootless-extras docker-buildx-plugin docker-ce-cli docker-compose-plugin

#添加Docker软件包源
sudo wget -O /etc/yum.repos.d/docker-ce.repo http://mirrors.cloud.aliyuncs.com/docker-ce/linux/centos/docker-ce.repo
sudo sed -i 's|https://mirrors.aliyun.com|http://mirrors.cloud.aliyuncs.com|g' /etc/yum.repos.d/docker-ce.repo
#Alibaba Cloud Linux3专用的dnf源兼容插件
sudo dnf -y install dnf-plugin-releasever-adapter --repo alinux3-plus

#安装Docker社区版本，容器运行时containerd.io，以及Docker构建和Compose插件
sudo dnf -y install docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin

#启动Docker
sudo systemctl start docker
#设置Docker守护进程在系统启动时自动启动
sudo systemctl enable docker
```

Ubuntu在服务器上执行以下命令：

```bash
# 更新系统软件包
apt update && apt upgrade -y

# 安装 Docker（官方一键脚本）
curl -fsSL https://get.docker.com | sh

# 启动 Docker 并设置开机自启
systemctl start docker
systemctl enable docker

# 安装 Docker Compose 插件
apt install docker-compose-plugin -y

# 验证安装
docker --version
docker compose version
```

预期输出：
```
Docker version 24.x.x, build xxxxx
Docker Compose version v2.x.x
```

由于运营商网络原因，从Docker Hub拉取镜像会失败。配置镜像加速器可解决该问题[https://help.aliyun.com/zh/simple-application-server/use-cases/manually-deploy-docker?spm=5176.smartservice_service_robot_chat_new.0.0.56693a98oC3llf]
```
sudo mkdir -p /etc/docker
sudo tee /etc/docker/daemon.json <<-'EOF'
{
  "registry-mirrors": ["https://gob2ialr.mirror.aliyuncs.com","https://docker.1ms.run","https://docker.xuanyuan.me","https://docker.m.daocloud.io"]
}
EOF
sudo systemctl daemon-reload
sudo systemctl restart docker
```

### 4.4 安装开发环境（手动部署或调试时需要, docker部署不需要）

> 💡 **说明**：如果你只使用 Docker 部署，以下工具**不是必需的**，因为编译构建在 Docker 容器内完成。但如果你需要手动构建、调试或不使用 Docker 部署，则需要安装这些工具。

#### 4.4.1 安装 JDK 17（后端 Spring Boot 需要）

**Ubuntu/Debian:**
```bash
# 更新软件包列表
apt update

# 安装 OpenJDK 17
apt install openjdk-17-jdk -y

# 验证安装
java -version
javac -version

# 设置 JAVA_HOME 环境变量
echo 'export JAVA_HOME=/usr/lib/jvm/java-17-openjdk-amd64' >> ~/.bashrc
echo 'export PATH=$JAVA_HOME/bin:$PATH' >> ~/.bashrc
source ~/.bashrc

# 验证环境变量
echo $JAVA_HOME
```

**CentOS/RHEL/Alibaba Cloud Linux:**
```bash
# 安装 OpenJDK 17
yum install java-17-openjdk java-17-openjdk-devel -y

# 或使用 dnf（CentOS 8+/Alibaba Cloud Linux 3）
dnf install java-17-openjdk java-17-openjdk-devel -y

# 验证安装
java -version
javac -version

# 设置 JAVA_HOME 环境变量
echo 'export JAVA_HOME=/usr/lib/jvm/java-17-openjdk' >> ~/.bashrc
echo 'export PATH=$JAVA_HOME/bin:$PATH' >> ~/.bashrc
source ~/.bashrc
```

预期输出：
```
openjdk version "17.0.x" 2024-xx-xx
OpenJDK Runtime Environment (build 17.0.x+xx)
OpenJDK 64-Bit Server VM (build 17.0.x+xx, mixed mode, sharing)
```

#### 4.4.2 安装 Node.js 18+（前端 Angular 需要）

**方法一：使用 NodeSource 仓库（推荐）**

**Ubuntu/Debian:**
```bash
# 安装 NodeSource 仓库
curl -fsSL https://deb.nodesource.com/setup_18.x | bash -

# 安装 Node.js
apt install nodejs -y

# 验证安装
node -v
npm -v
```

**CentOS/RHEL/Alibaba Cloud Linux:**
```bash
# 安装 NodeSource 仓库
curl -fsSL https://rpm.nodesource.com/setup_18.x | bash -

# 安装 Node.js
yum install nodejs -y

# 或使用 dnf
dnf install nodejs -y

# 验证安装
node -v
npm -v
```

**方法二：使用 NVM（Node Version Manager，更灵活）**

```bash
# 安装 nvm
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.7/install.sh | bash

# 重新加载 shell 配置
source ~/.bashrc

# 安装 Node.js 18 LTS
nvm install 18

# 设置默认版本
nvm alias default 18

# 验证安装
node -v
npm -v
```

预期输出：
```
v18.x.x
9.x.x 或 10.x.x
```

#### 4.4.3 安装 Maven 3.9+（后端构建工具）

**Ubuntu/Debian:**
```bash
# 方法一：使用 apt（版本可能较旧）
apt install maven -y

# 方法二：手动安装最新版（推荐）
# 下载 Maven 3.9.6
cd /opt
wget https://dlcdn.apache.org/maven/maven-3/3.9.6/binaries/apache-maven-3.9.6-bin.tar.gz

# 解压
tar -xzf apache-maven-3.9.6-bin.tar.gz

# 创建软链接
ln -s /opt/apache-maven-3.9.6 /opt/maven

# 配置环境变量
echo 'export MAVEN_HOME=/opt/maven' >> ~/.bashrc
echo 'export PATH=$MAVEN_HOME/bin:$PATH' >> ~/.bashrc
source ~/.bashrc

# 清理下载文件
rm apache-maven-3.9.6-bin.tar.gz

# 验证安装
mvn -version
```

**CentOS/RHEL/Alibaba Cloud Linux:**
```bash
# 方法一：使用 yum/dnf（版本可能较旧）
yum install maven -y

# 方法二：手动安装最新版（推荐，步骤同上）
cd /opt
wget https://dlcdn.apache.org/maven/maven-3/3.9.6/binaries/apache-maven-3.9.6-bin.tar.gz
tar -xzf apache-maven-3.9.6-bin.tar.gz
ln -s /opt/apache-maven-3.9.6 /opt/maven
echo 'export MAVEN_HOME=/opt/maven' >> ~/.bashrc
echo 'export PATH=$MAVEN_HOME/bin:$PATH' >> ~/.bashrc
source ~/.bashrc
rm apache-maven-3.9.6-bin.tar.gz
mvn -version
```

预期输出：
```
Apache Maven 3.9.6 (bc0240f3c744dd6b6ec2920b3cd08dcc295161ae)
Maven home: /opt/maven
Java version: 17.0.x, vendor: Ubuntu, runtime: /usr/lib/jvm/java-17-openjdk-amd64
```

#### 4.4.4 安装 Git

**Ubuntu/Debian:**
```bash
apt install git -y
git --version
```

**CentOS/RHEL/Alibaba Cloud Linux:**
```bash
yum install git -y
# 或
dnf install git -y

git --version
```

#### 4.4.5 安装其他常用工具

**Ubuntu/Debian:**
```bash
# 编辑器和系统监控
apt install vim htop curl wget unzip -y

# 网络工具
apt install net-tools -y
```

**CentOS/RHEL/Alibaba Cloud Linux:**
```bash
# 编辑器和系统监控
yum install vim htop curl wget unzip -y

# 网络工具
yum install net-tools -y
```

#### 4.4.6 一键安装脚本

为方便起见，你可以使用以下一键安装脚本：

**Ubuntu/Debian 一键安装:**
```bash
#!/bin/bash
# Ubuntu/Debian 开发环境一键安装脚本

echo "=== 更新系统 ==="
apt update && apt upgrade -y

echo "=== 安装基础工具 ==="
apt install -y vim htop curl wget unzip net-tools git

echo "=== 安装 JDK 17 ==="
apt install -y openjdk-17-jdk
echo 'export JAVA_HOME=/usr/lib/jvm/java-17-openjdk-amd64' >> ~/.bashrc
echo 'export PATH=$JAVA_HOME/bin:$PATH' >> ~/.bashrc

echo "=== 安装 Node.js 18 ==="
curl -fsSL https://deb.nodesource.com/setup_18.x | bash -
apt install -y nodejs

echo "=== 安装 Maven ==="
cd /opt
wget -q https://dlcdn.apache.org/maven/maven-3/3.9.6/binaries/apache-maven-3.9.6-bin.tar.gz
tar -xzf apache-maven-3.9.6-bin.tar.gz
ln -s /opt/apache-maven-3.9.6 /opt/maven
echo 'export MAVEN_HOME=/opt/maven' >> ~/.bashrc
echo 'export PATH=$MAVEN_HOME/bin:$PATH' >> ~/.bashrc
rm apache-maven-3.9.6-bin.tar.gz

echo "=== 重新加载环境变量 ==="
source ~/.bashrc

echo "=== 验证安装 ==="
java -version
node -v
npm -v
mvn -version
git --version

echo "=== 安装完成 ==="
```

将脚本保存为 `setup-dev-env-ubuntu.sh` 并执行：
```bash
chmod +x setup-dev-env-ubuntu.sh
./setup-dev-env-ubuntu.sh
```

**CentOS/Alibaba Cloud Linux 一键安装:**
```bash
#!/bin/bash
# CentOS/Alibaba Cloud Linux 开发环境一键安装脚本

echo "=== 更新系统 ==="
yum update -y

echo "=== 安装基础工具 ==="
yum install -y vim htop curl wget unzip net-tools git

echo "=== 安装 JDK 17 ==="
yum install -y java-17-openjdk java-17-openjdk-devel
echo 'export JAVA_HOME=/usr/lib/jvm/java-17-openjdk' >> ~/.bashrc
echo 'export PATH=$JAVA_HOME/bin:$PATH' >> ~/.bashrc

echo "=== 安装 Node.js 18 ==="
curl -fsSL https://rpm.nodesource.com/setup_18.x | bash -
yum install -y nodejs

echo "=== 安装 Maven ==="
cd /opt
wget -q https://dlcdn.apache.org/maven/maven-3/3.9.6/binaries/apache-maven-3.9.6-bin.tar.gz
tar -xzf apache-maven-3.9.6-bin.tar.gz
ln -s /opt/apache-maven-3.9.6 /opt/maven
echo 'export MAVEN_HOME=/opt/maven' >> ~/.bashrc
echo 'export PATH=$MAVEN_HOME/bin:$PATH' >> ~/.bashrc
rm apache-maven-3.9.6-bin.tar.gz

echo "=== 重新加载环境变量 ==="
source ~/.bashrc

echo "=== 验证安装 ==="
java -version
node -v
npm -v
mvn -version
git --version

echo "=== 安装完成 ==="
```

将脚本保存为 `setup-dev-env-centos.sh` 并执行：
```bash
chmod +x setup-dev-env-centos.sh
./setup-dev-env-centos.sh
```

#### 4.4.7 验证所有环境

安装完成后，运行以下命令验证：

```bash
echo "=== Java ==="
java -version
echo $JAVA_HOME

echo "=== Node.js ==="
node -v
npm -v

echo "=== Maven ==="
mvn -version

echo "=== Git ==="
git --version

echo "=== Docker ==="
docker --version
docker compose version
```

所有工具都显示版本号即表示安装成功。

---

## 5. 部署应用

### 5.1 上传项目代码

有两种方式可以将代码上传到服务器：

#### 方式一：通过 Git 克隆（推荐）

如果你的代码在 GitHub/GitLab/Gitee：

```bash
# 在服务器上执行
cd /opt
git clone <你的仓库地址> expense-tracker
cd expense-tracker
```

#### 方式二：通过 SCP 直接上传

在你的**本地电脑**执行：

```bash
# 打包项目（排除 node_modules 等大文件）
cd /Users/I529775/Desktop
tar --exclude='expense-tracker/frontend/node_modules' \
    --exclude='expense-tracker/backend/target' \
    --exclude='expense-tracker/.git' \
    -czvf expense-tracker.tar.gz expense-tracker

# 上传到服务器
scp expense-tracker.tar.gz root@<你的公网IP>:/opt/

# 连接服务器并解压
ssh root@<你的公网IP>
cd /opt
tar -xzvf expense-tracker.tar.gz
rm expense-tracker.tar.gz
```

### 5.2 配置生产环境变量（可选但推荐）

为了安全，建议修改默认密码：

```bash
cd /opt/expense-tracker/docker

# 编辑 docker-compose.yml
vim docker-compose.yml
```

修改以下配置：
```yaml
# PostgreSQL 密码
POSTGRES_PASSWORD: <设置一个强密码>

# 后端数据库密码（与上面保持一致）
SPRING_DATASOURCE_PASSWORD: <与上面相同的密码>

# JWT 密钥（设置一个长随机字符串）
JWT_SECRET: <生成一个32位以上的随机字符串>
```

> 💡 **生成随机密码**：`openssl rand -base64 32`

### 5.3 启动服务

```bash
# 进入 docker 目录
cd /opt/expense-tracker/docker

# 构建并启动所有服务（后台运行）
docker compose up -d --build

# 查看构建日志（等待构建完成）
docker compose logs -f
```

首次构建需要下载镜像和编译，可能需要 5-10 分钟。

看到类似输出表示启动成功：
```
expense-tracker-backend   | Started ExpenseTrackerApplication in 8.xxx seconds
expense-tracker-frontend  | nginx: [notice] start worker processes
```

按 `Ctrl + C` 退出日志查看。

---

## 6. 验证部署

### 6.1 检查容器状态

```bash
docker compose ps
```

预期输出：
```
NAME                        STATUS              PORTS
expense-tracker-db          Up (healthy)        0.0.0.0:5432->5432/tcp
expense-tracker-backend     Up                  0.0.0.0:8080->8080/tcp
expense-tracker-frontend    Up                  0.0.0.0:80->80/tcp
```

确保所有服务状态为 `Up`。

### 6.2 访问应用

在浏览器中访问：

| 服务 | 地址 |
|-----|------|
| 前端应用 | `http://<你的公网IP>` |
| 后端 API | `http://<你的公网IP>:8080/api` |
| 健康检查 | `http://<你的公网IP>:8080/actuator/health` |

例如：`http://47.96.123.45`

### 6.3 测试功能

1. 打开前端页面
2. 注册一个新账号
3. 登录并添加一笔交易
4. 确认数据正常保存

---

## 7. 运维管理

### 7.1 常用命令

```bash
# 进入项目目录
cd /opt/expense-tracker/docker

# 查看所有容器状态
docker compose ps

# 查看实时日志
docker compose logs -f

# 查看特定服务日志
docker compose logs -f backend
docker compose logs -f frontend
docker compose logs -f postgres

# 重启所有服务
docker compose restart

# 重启特定服务
docker compose restart backend

# 停止所有服务
docker compose down

# 停止并删除数据（⚠️ 会丢失所有数据！）
docker compose down -v
```

### 7.2 更新应用

当代码有更新时：

```bash
cd /opt/expense-tracker

# 方式一：Git 拉取最新代码
git pull origin main

# 方式二：重新上传代码（覆盖旧文件）

# 重新构建并启动
cd docker
docker compose up -d --build
```

### 7.3 数据备份

定期备份数据库：

```bash
# 手动备份
docker exec expense-tracker-db pg_dump -U expense_user expense_tracker > backup_$(date +%Y%m%d).sql

# 恢复备份
docker exec -i expense-tracker-db psql -U expense_user expense_tracker < backup_20240101.sql
```

设置自动备份（可选）：

```bash
# 创建备份脚本
cat > /opt/backup.sh << 'EOF'
#!/bin/bash
BACKUP_DIR="/opt/backups"
mkdir -p $BACKUP_DIR
docker exec expense-tracker-db pg_dump -U expense_user expense_tracker > $BACKUP_DIR/backup_$(date +%Y%m%d_%H%M%S).sql
# 删除7天前的备份
find $BACKUP_DIR -name "backup_*.sql" -mtime +7 -delete
EOF

chmod +x /opt/backup.sh

# 添加定时任务（每天凌晨2点备份）
echo "0 2 * * * /opt/backup.sh" | crontab -
```

### 7.4 监控服务器

```bash
# 查看系统资源使用
htop

# 查看磁盘使用
df -h

# 查看 Docker 磁盘使用
docker system df

# 清理未使用的 Docker 资源
docker system prune -a
```

---

## 8. 可选配置

### 8.1 配置域名（需要备案）

如果你有域名并且已完成 ICP 备案：

#### 步骤 1：添加域名解析

1. 登录你的域名服务商控制台（阿里云/腾讯云/Cloudflare）
2. 添加 A 记录：
   - 主机记录：`@` 或 `expense`
   - 记录类型：A
   - 记录值：你的 ECS 公网 IP

#### 步骤 2：等待解析生效

通常需要几分钟到几小时。

验证解析：
```bash
ping expense.yourdomain.com
```

### 8.2 配置 HTTPS（推荐）

#### 步骤 1：申请免费 SSL 证书

阿里云提供免费 SSL 证书：

1. 访问 [SSL 证书控制台](https://yundunnext.console.aliyun.com/)
2. 点击「免费证书」→「创建证书」
3. 填写域名信息
4. 完成 DNS 验证
5. 下载证书（选择 Nginx 格式）

#### 步骤 2：上传证书到服务器

```bash
# 创建证书目录
mkdir -p /opt/expense-tracker/docker/ssl

# 将下载的证书上传到服务器
scp your_domain.pem root@<IP>:/opt/expense-tracker/docker/ssl/
scp your_domain.key root@<IP>:/opt/expense-tracker/docker/ssl/
```

#### 步骤 3：修改 Nginx 配置

创建新的 nginx-ssl.conf：

```nginx
server {
    listen 80;
    server_name your-domain.com;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name your-domain.com;

    ssl_certificate /etc/nginx/ssl/your_domain.pem;
    ssl_certificate_key /etc/nginx/ssl/your_domain.key;
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;

    root /usr/share/nginx/html;
    index index.html;

    location /api/ {
        proxy_pass http://backend:8080/api/;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    location / {
        try_files $uri $uri/ /index.html;
    }
}
```

#### 步骤 4：更新 docker-compose.yml

添加证书卷挂载和 443 端口：

```yaml
frontend:
  # ... 其他配置
  ports:
    - "80:80"
    - "443:443"
  volumes:
    - ./ssl:/etc/nginx/ssl:ro
```

#### 步骤 5：重启服务

```bash
docker compose up -d --build
```

---

## 9. 故障排查

### 问题 1：无法连接服务器

```bash
# 检查网络连通性
ping <你的公网IP>

# 检查 SSH 端口是否开放
telnet <你的公网IP> 22
```

**解决方案**：
- 确认安全组已开放 22 端口
- 确认 IP 地址正确
- 检查本地网络是否正常

### 问题 2：网站无法访问

```bash
# 在服务器上检查容器状态
docker compose ps

# 检查 80 端口是否监听
netstat -tlnp | grep 80

# 检查防火墙
ufw status
```

**解决方案**：
- 确认安全组已开放 80 端口
- 确认容器正常运行
- 查看前端日志：`docker compose logs frontend`

### 问题 3：后端 API 错误

```bash
# 查看后端日志
docker compose logs backend

# 检查数据库连接
docker exec expense-tracker-backend ping postgres
```

**解决方案**：
- 检查数据库密码配置是否一致
- 确认数据库容器正常运行
- 查看详细错误日志

### 问题 4：数据库连接失败

```bash
# 检查数据库容器状态
docker compose ps postgres

# 查看数据库日志
docker compose logs postgres

# 手动测试连接
docker exec -it expense-tracker-db psql -U expense_user -d expense_tracker
```

**解决方案**：
- 等待数据库完全启动（healthcheck 通过）
- 检查用户名和密码配置
- 确认数据库初始化成功

### 问题 5：构建失败

```bash
# 查看详细构建日志
docker compose build --progress=plain

# 清理缓存重新构建
docker compose build --no-cache
```

**解决方案**：
- 检查 Dockerfile 语法
- 确认网络可以访问外部仓库
- 检查磁盘空间：`df -h`

### 问题 6：磁盘空间不足

```bash
# 查看磁盘使用
df -h

# 清理 Docker 资源
docker system prune -a

# 清理日志文件
truncate -s 0 /var/lib/docker/containers/*/*-json.log
```

---

## 10. 费用说明

### 免费试用费用

| 项目 | 费用 |
|-----|------|
| ECS 试用 | ¥0（1-3个月） |
| 公网流量 | 按量计费或包含在试用内 |
| **合计** | **约 ¥0/月** |

### 新人特惠费用（参考）

| 项目 | 规格 | 月费用 |
|-----|------|-------|
| ECS 实例 | 2核2G | ¥8-10（首年特惠） |
| 系统盘 | 40G SSD | 包含在实例费用中 |
| 公网带宽 | 1Mbps | 包含在实例费用中 |
| **合计** | | **约 ¥99/年**（新人首年） |

### 续费费用（参考）

| 项目 | 规格 | 月费用 |
|-----|------|-------|
| ECS 实例 | 2核2G | ¥50-80 |
| 系统盘 | 40G SSD | ¥8 |
| 带宽 | 1Mbps | ¥23 |
| **合计** | | **约 ¥80-110/月** |

### 可选费用

| 项目 | 费用 |
|-----|------|
| 域名（.com） | ¥55-70/年 |
| 域名（.cn） | ¥29-39/年 |
| SSL 证书 | ¥0（阿里云免费证书） |
| ICP 备案 | ¥0（免费但需等待审批） |

---

## 快速参考

### 一键部署命令

```bash
# SSH 连接服务器
ssh root@<你的公网IP>

# 安装 Docker（如未安装）
curl -fsSL https://get.docker.com | sh && systemctl start docker && systemctl enable docker && apt install docker-compose-plugin -y

# 克隆或上传代码到 /opt/expense-tracker

# 启动服务
cd /opt/expense-tracker/docker && docker compose up -d --build

# 查看状态
docker compose ps
```

### 重要文件位置

| 文件/目录 | 位置 |
|----------|------|
| 项目根目录 | `/opt/expense-tracker` |
| Docker 配置 | `/opt/expense-tracker/docker/docker-compose.yml` |
| 数据库数据 | Docker volume: `expense-tracker-postgres-data` |
| Nginx 配置 | 容器内: `/etc/nginx/conf.d/default.conf` |

### 常用端口

| 服务 | 端口 | 说明 |
|-----|------|------|
| SSH | 22 | 远程连接 |
| HTTP | 80 | Web 访问 |
| HTTPS | 443 | 安全 Web 访问 |
| Backend API | 8080 | 后端 API（容器内部） |
| PostgreSQL | 5432 | 数据库（容器内部） |

---

## 总结

恭喜你完成了阿里云 ECS 部署！你的 expense-tracker 应用现在可以通过 `http://<你的公网IP>` 访问了。

如有问题，请参考 [故障排查](#9-故障排查) 部分，或查看 Docker 日志排查问题。