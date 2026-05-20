# Vibe Dashboard

AI 辅助编程看板工具 - 为 Vibe Coding 提供一站式项目管理界面。

## 功能特性

- 📁 **文件管理** - 项目文件树浏览，支持代码编辑
- 📝 **文档管理** - Markdown 文件预览和编辑
- 🗄️ **数据库管理** - 支持 MySQL、H2 等数据库，查看表结构
- 🌐 **原型预览** - HTML 文件预览，支持多种设备尺寸
- ▶️ **服务管理** - Java API / Web API 启动、停止、重启
- 🖥️ **集成终端** - 内置终端，以项目目录为工作区

## 快速开始

### 安装依赖

```bash
npm install
```

### 开发模式

```bash
npm run dev
```

### 构建

```bash
npm run build
```

## 项目配置

在项目根目录创建 `.vibe-dashboard.json` 配置文件：

```json
{
  "project": {
    "name": "My Project",
    "description": "项目描述"
  },
  "database": {
    "type": "mysql",
    "host": "localhost",
    "port": 3306,
    "username": "root",
    "password": "password",
    "database": "mydb"
  },
  "documents": {
    "path": "./docs",
    "files": ["README.md", "PRD.md"]
  },
  "prototype": {
    "path": "./prototype",
    "entry": "index.html"
  },
  "services": [
    {
      "name": "Backend API",
      "type": "java",
      "command": "./mvnw spring-boot:run",
      "port": 8080
    },
    {
      "name": "Frontend",
      "type": "web",
      "command": "npm run dev",
      "port": 5173
    }
  ],
  "sync": {
    "autoRefresh": true,
    "refreshInterval": 5000
  }
}
```

### 配置说明

#### project
- `name` - 项目名称
- `description` - 项目描述

#### database
- `type` - 数据库类型: `mysql`, `h2`, `postgresql`
- `host` - 数据库主机
- `port` - 数据库端口
- `username` - 用户名
- `password` - 密码
- `database` - 数据库名

#### documents
- `path` - 文档目录路径
- `files` - 文档文件列表

#### prototype
- `path` - 原型文件目录
- `entry` - 入口 HTML 文件

#### services
服务配置数组，每个服务包含：
- `name` - 服务名称
- `type` - 服务类型: `java`, `web`, `node`
- `command` - 启动命令
- `port` - 服务端口号（可选）
- `cwd` - 工作目录（可选，默认为项目根目录）
- `env` - 环境变量（可选）

#### sync
- `autoRefresh` - 自动刷新配置
- `refreshInterval` - 刷新间隔（毫秒）

## 界面布局

```
┌─────────────────────────────────────────────────────────────────────┐
│  [项目选择]  [刷新]  [设置]                                          │
├──────────┬──────────────────────────────┬───────────────────────────┤
│          │                              │                           │
│  📁 文件  │      📝 编辑器区域            │      🔍 预览面板          │
│  树形结构  │   (Monaco Editor)            │   ┌─────────────────┐    │
│          │                              │   │  📊 数据库表结构  │    │
│          │   支持多标签：                │   │  表列表          │    │
│          │   • code.ts                  │   │  字段详情         │    │
│          │   • README.md               │   └─────────────────┘    │
│          │   • index.html              │   ┌─────────────────┐    │
│          │                              │   │  🌐 HTML 预览    │    │
│          │   模式切换：                  │   │  iframe 嵌入     │    │
│          │   [代码] [Markdown]          │   └─────────────────┘    │
│          │                              │   ┌─────────────────┐    │
│          │                              │   │  ▶ 服务状态      │    │
│          │                              │   │  Backend: 🟢 8080│    │
│          │                              │   │  Frontend: 🟢 5173│   │
│          │                              │   └─────────────────┘    │
│          │                              │                           │
├──────────┴──────────────────────────────┴───────────────────────────┤
│  🖥 终端 (xterm.js) - 项目根目录为工作区                              │
│  $                                                                  │
└─────────────────────────────────────────────────────────────────────┘
```

## 快捷键

| 快捷键 | 功能 |
|--------|------|
| `Ctrl + S` | 保存当前文件 |
| `Ctrl + O` | 打开项目文件夹 |

## 技术栈

- **框架**: Electron + React + TypeScript
- **构建**: Vite
- **UI**: Ant Design
- **编辑器**: Monaco Editor
- **终端**: xterm.js
- **状态管理**: Zustand

## 开发计划

- [x] 基础框架搭建
- [x] 文件树组件
- [x] Monaco 编辑器集成
- [x] 数据库面板
- [x] 服务管理面板
- [x] HTML 预览面板
- [x] 终端组件
- [ ] 配置文件自动刷新
- [ ] 数据库查询功能
- [ ] 服务日志查看
- [ ] Markdown 预览模式

## License

MIT
