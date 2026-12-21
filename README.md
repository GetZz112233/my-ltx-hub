# Jasna-LTX 资源库 (1:1 独立复刻与自动同步版)

本工程是针对 `Jasna-LTX 资源库` 的 1:1 完整技术复刻，具备**零维护、全自动定时同步、纯前端极速响应、暗黑设计系统与下载器直接联动**的能力。

---

## 🌟 核心功能特性

1. **1:1 暗黑拟物视觉规范**：
   - 极深碳黑底色 (`#0c0c0e`)、高质感卡片 (`#141418`) 与品牌粉红强调色 (`#e83e8c`)。
   - 左侧女优分类抽屉实时统计，右侧自适应栅格卡片流。
2. **纯前端零延迟检索**：
   - 支持番号、女优、片商、日文/中文标题拼音模糊检索。
   - 多维度即时排序（评分、日期、入库时间、体积、番号、随机排序）。
   - 无限滚动触底平滑加载（`IntersectionObserver`）。
3. **下载中枢与集成设置**：
   - 一键复制 ed2k / 磁力链接，支持精简文件名。
   - 批量导出面板（一键复制全部链接、统计累计下载总容量）。
   - 直连 **Aria2 RPC**、**115 云下载**。
4. **全自动云端同步（无需手动干预）**：
   - 内置 `scripts/sync.js` 同步引擎，自动比对源头最新发布的 LTX 压制种子。
   - 内置 `.github/workflows/sync.yml`，在 GitHub Actions 云端**每 6 小时自动巡检一次**，发现新资源自动入库并触发 Cloudflare 自动部署。

---

## 🚀 目录结构

```
jasna-ltx/
├── index.html                  # 1:1 纯前端单页应用
├── css/
│   └── style.css               # 原版 CSS 变量、毛玻璃与暗黑样式
├── js/
│   └── app.js                  # 极速搜索、过滤、排序与下载联动引擎
├── data/
│   └── movies.json             # 核心数据库（包含资源详情、评分、字幕与时间戳）
├── scripts/
│   └── sync.js                 # 全自动数据更新同步引擎
├── functions/
│   └── api/                    # /api/* 处理器（由 src/worker.js 调用）
├── src/
│   └── worker.js               # Cloudflare Worker 入口：静态资源 + API 路由
├── .github/
│   └── workflows/
│       └── sync.yml            # GitHub Actions 云端定时作业
├── wrangler.toml               # Cloudflare Workers 配置（静态资源 + KV）
└── README.md
```

---

## 🛠️ 上线与自动同步配置步骤（大白话教程）

### 第一步：推送到你的 GitHub

1. 在 [GitHub](https://github.com/) 上新建一个空仓库（例如名为 `my-ltx-hub`）。
2. 在本地终端进入本目录，执行以下命令推送到 GitHub：
   ```bash
   git init
   git add .
   git commit -m "feat: init Jasna-LTX replica"
   git branch -M main
   git remote add origin https://github.com/你的用户名/my-ltx-hub.git
   git push -u origin main
   ```

### 第二步：在 Cloudflare Workers 绑定上线（推荐方式）

> 本站点现在以 **Workers + Static Assets** 的方式部署，`npx wrangler deploy` 是正确命令。
> 不要再用 `wrangler pages deploy`，也不要把这个仓库连接到 Pages 项目。

1. 登录 [Cloudflare 控制台](https://dash.cloudflare.com/)。
2. 进入 **Workers 和 Pages**，选择 **创建** -> **Worker** -> **连接到 Git**，选中 `my-ltx-hub` 仓库。
3. 构建配置：
   - **构建命令**：留空（本项目是纯静态文件，不需要构建）
   - **部署命令**：`npx wrangler deploy`（默认值即可，它会读取根目录的 `wrangler.toml`）
   - **根目录**：留空
4. 确认 `wrangler.toml` 里的 `name`（当前为 `jasna-ltx`）与 Cloudflare 上这个 Worker 的名称一致，然后保存并部署。
   - 部署成功后，公网网址形如 `https://jasna-ltx.<你的子域>.workers.dev`。
5. 首次部署后，还需要在 Worker 的 **设置 -> 变量和密钥** 中添加运行时密钥：
   - `GITHUB_TOKEN`：用于 `/api/sync` 手动触发更新，需有当前仓库的 Actions 写权限。
   - KV 绑定 `LTX_KV` 已写在 `wrangler.toml` 中，部署时会自动创建/更新。

本地预览与手动部署（可选，需 Node.js 22.19 或更新版本）：

```bash
npm install
npm run dev       # 本地预览，含 /api 路由
npm run deploy    # 手动部署到 Cloudflare（需先 npx wrangler login）
```

### 第三步：享受全自动同步

- 从此之后，**你完全不需要任何手动操作**！
- 位于 `.github/workflows/sync.yml` 的 GitHub 定时机器人会在云端每 6 小时自动运行 `sync.js`。
- 一旦检测到有新片发布，机器人会自动更新数据并提交到你的 GitHub。
- Cloudflare Workers 会自动检测到 GitHub 变动，完成新资源的自动上线发布！
