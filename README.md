# OhMyOpenAgent 配置编辑器

OhMyOpenAgent / OpenCode 的 Web 图形化配置管理工具。支持可视化编辑 Agent 模型分配、Category 路由策略和 Provider 配置。

## 功能

- **Agent 配置** — 可视化编辑每个 Agent 的主模型、Variant 和降级模型（Fallback）
- **Category 配置** — 按任务类型（visual-engineering / ultrabrain / deep 等）配置模型路由
- **OpenCode 配置** — 查看 Provider 和插件列表，管理插件增删
- **原始 JSON 编辑** — 直接编辑 JSON 配置文件，支持格式化校验
- **可用模型浏览** — 展示所有 Provider 模型和 OpenCode Zen 免费模型
- **Ctrl+S 快捷键** — 随时随地保存配置

## 快速开始

```bash
# 安装依赖
npm install

# 启动服务
npm start
```

启动后访问 **http://localhost:3456**

## 项目结构

```
omo-config-editor/
├── server.js            # Express 后端，提供 API 和静态文件
├── package.json
├── 启动.bat             # Windows 一键启动（自动释放 3456 端口）
└── public/
    ├── index.html       # 页面结构
    ├── style.css        # 暗色开发者风主题样式
    └── app.js           # 前端交互逻辑
```

## 配置说明

工具会读取以下配置文件：

| 文件 | 路径 | 说明 |
|------|------|------|
| `oh-my-openagent.json` | `~/.config/opencode/` | Agent 和 Category 配置 |
| `opencode.json` | `~/.config/opencode/` | Provider 和插件配置 |

保存配置后需重启 OpenCode 生效。

## 使用场景

- 快速切换 Agent 使用的模型，无需手写 JSON
- 测试不同模型的降级策略组合
- 管理 OpenCode 插件列表
- 浏览当前可用的所有 Provider 模型
