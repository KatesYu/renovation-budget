# 装修预算管家 · 多人协作版

家庭共享的装修预算管理工具。Node.js + Express + Server-Sent Events 实时同步。

## 核心特性

- **多人实时协作**：任何家人修改，其他人几秒内看到
- **数据持久化**：JSON 文件存储，肉眼可见，一目了然
- **自动备份**：每 24 小时自动备份，保留最近 30 份，重置前也会自动备份
- **一键 Docker 部署**：绿联 UGOS Pro 原生支持，几步点点就行
- **移动端友好**：手机浏览器打开一样好用
- **导入导出**：JSON 备份 / CSV 表格 / 打印 PDF

---

## 在绿联 UGOS Pro 上部署

### 方案 A · 用 UGOS Pro 的 Docker 管理器（推荐，最简单）

#### 1. 准备文件

在 NAS 文件管理器里建一个目录，比如：

```
/volume1/docker/renovation-budget/
```

把这些文件上传进去：

```
renovation-budget/
├── Dockerfile
├── docker-compose.yml
├── package.json
├── server.js
├── .dockerignore
├── public/
│   └── index.html
└── data/          ← 空目录，服务会自动写入
```

#### 2. 在 Docker 里构建

打开 **UGOS Pro → 应用中心 → Docker**（或"容器工作台"），新版 UGOS Pro 的 Docker 界面类似 Synology。

**方式 1（界面操作）：**

- 进入"项目"或"Compose"标签
- 点"新建项目"
- 项目名：`renovation-budget`
- 路径：`/volume1/docker/renovation-budget`
- 来源：选"从路径导入 compose.yml"
- 点"立即部署" / "构建并启动"

**方式 2（如果 UGOS Pro 支持 SSH）：**

```bash
ssh admin@你的NAS_IP
cd /volume1/docker/renovation-budget
sudo docker compose up -d --build
```

首次构建需要 1-2 分钟（下载 Node.js 基础镜像）。

#### 3. 验证运行

浏览器访问：`http://你的NAS局域网IP:3000`

看到装修预算管家的界面就成功了。

### 方案 B · 不用 Docker，直接跑 Node.js

如果你装了 UGOS Pro 的 Node.js 包（通过应用中心安装）：

```bash
# SSH 登录 NAS
cd /volume1/docker/renovation-budget
npm install
node server.js
```

要让它开机自启，可以加到 UGOS 的"任务计划"里（触发器：开机启动，命令：`cd /volume1/docker/renovation-budget && node server.js`）。

**Docker 方式更推荐**，因为它自动重启、隔离干净、方便升级。

---

## 配置反向代理（绑域名+HTTPS）

你已经有公网 IP + DDNS + 反代，加一条规则就行。

### 如果你用的是 nginx

```nginx
server {
    listen 443 ssl http2;
    server_name budget.yourdomain.com;

    ssl_certificate     /path/to/fullchain.pem;
    ssl_certificate_key /path/to/privkey.pem;

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;

        # 关键：SSE 需要禁用缓冲
        proxy_buffering off;
        proxy_cache off;
        proxy_read_timeout 24h;
    }
}
```

### 如果你用的是 Caddy（推荐，HTTPS 零配置）

```caddyfile
budget.yourdomain.com {
    reverse_proxy 127.0.0.1:3000 {
        flush_interval -1
    }
}
```

### 如果你用的是 UGOS Pro 自带的反代

登录 UGOS → 控制面板 → 应用门户 / 反向代理：

- 来源：`budget.yourdomain.com`（或你想要的子域名）
- 协议：HTTPS（选你的证书）
- 目标：`http://127.0.0.1:3000` 或 `http://局域网IP:3000`
- **关键：找到"HTTP 协议版本"设为 HTTP/1.1，禁用缓冲（如果有此选项）**

---

## 使用与维护

### 给家人发链接

部署成功后，把网址发到家庭群：

```
https://budget.yourdomain.com
```

所有人打开这个网址就能看到同一份预算数据，实时同步。

### 查看数据

数据存在 `/volume1/docker/renovation-budget/data/` 目录：

- `state.json` — 当前所有数据（纯文本 JSON，文件管理器可以直接查看）
- `backups/backup-YYYY-MM-DD*.json` — 每日自动备份

你可以随时用文件管理器打开 `state.json` 查看内容，或者下载备份。

### 手动备份（省心做法）

给 NAS 的"任务计划"加一条：

- 每天凌晨 3 点
- 把 `/volume1/docker/renovation-budget/data/` 打包压缩到另一个目录
- 这样即使 NAS 数据盘出问题，数据也在别的地方

### 升级 / 修改代码

改完代码后：

```bash
cd /volume1/docker/renovation-budget
docker compose up -d --build
```

或者在 UGOS Pro Docker 界面点"重新构建"。

### 查看日志

```bash
docker logs renovation-budget
docker logs -f renovation-budget   # 实时跟踪
```

UGOS Pro Docker 界面通常也有"日志"标签。

### 停止 / 启动

```bash
docker compose down         # 停止
docker compose up -d        # 启动
docker compose restart      # 重启
```

---

## 常见问题

**Q: 局域网能访问但公网访问很慢/卡顿？**

检查反向代理的 SSE 缓冲设置。nginx 必须 `proxy_buffering off;`，Caddy 用 `flush_interval -1`。不禁用缓冲的话，数据会被反代缓冲导致实时同步失效。

**Q: 家人改了东西我看不到新数据？**

1. 看右上角"连接状态"圆点：绿色=正常，黄色=重连中，红色=离线
2. 如果是黄色/红色，刷新网页
3. 如果一直连不上，检查 NAS 上 Docker 容器是否在跑：`docker ps | grep budget`

**Q: 怎么加密码保护？**

告诉我一声，我给你加一个简单的密码门。目前是开放访问版本。

**Q: 数据丢了怎么恢复？**

`/app/data/backups/` 里有历史备份（在NAS上是 `/volume1/docker/renovation-budget/data/backups/`）：

```bash
# 恢复某个备份到当前数据
cd /volume1/docker/renovation-budget/data
cp backups/backup-2026-05-12T08-30-00.json state.json
docker restart renovation-budget
```

**Q: 想换一个端口？**

改 `docker-compose.yml` 里的 `ports`，比如 `"8888:3000"`，就改成从外部 8888 访问。然后 `docker compose up -d` 重启。

**Q: 内存占用大吗？**

Node.js + Express 空载约 30-50MB，家用预算管理场景几乎无资源消耗。

---

## 文件清单

| 文件 | 作用 |
|------|------|
| `server.js` | 后端主程序 |
| `public/index.html` | 前端单文件（所有 CSS/JS 内联） |
| `package.json` | Node.js 依赖声明 |
| `Dockerfile` | Docker 镜像构建脚本 |
| `docker-compose.yml` | 容器编排配置 |
| `.dockerignore` | 构建时忽略的文件 |
| `data/` | 数据存储目录（持久化） |
| `data/state.json` | 当前数据 |
| `data/backups/` | 自动备份目录 |

---

## 安全提示

你当前选择了**开放访问**（无密码）。由于暴露到公网：

1. **域名保密**：别把网址公开到群聊/朋友圈等容易被爬虫抓到的地方
2. **定期备份**：服务器每日自动备份，但建议再加一层 NAS 级的备份到云盘
3. **观察日志**：偶尔看看 `docker logs` 里有没有异常的高频请求

想加密码保护随时告诉我，10行代码的事。

---

## 技术栈

- 后端：Node.js 20 + Express 4
- 存储：JSON 文件（原子写入 + 串行化队列）
- 实时推送：Server-Sent Events
- 前端：原生 HTML/CSS/JS（无框架）
- 容器：Docker + docker-compose
