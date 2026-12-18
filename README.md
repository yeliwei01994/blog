# YE / ARCHIVE

叶厉为的个人技术博客与工程档案库。前端采用 **React 19 + Vite + TypeScript + Three.js** 构建为静态网站，核心首页以 **60fps 实时 3D 无尽哥特档案书库（Endless Gothic Archive Library）** 为舞台，并全站统一为「暗黑哥特书库 × 复古羊皮纸典籍」视觉体系。

- **主站地址（Cloudflare Workers 全球 CDN，推荐）**：[`https://blog.yeliwei01994.workers.dev/`](https://blog.yeliwei01994.workers.dev/)
- **备用镜像（GitHub Pages）**：[`https://yeliwei01994.github.io/blog/`](https://yeliwei01994.github.io/blog/)

---

## 核心特性

### 1. 四幕 60fps 实时 3D 书库首页
- **Blender Cycles 烘焙 3D 资产（WebP + Draco 轻量化，零外网 CDN）**：
  - 使用本地 Draco 压缩 GLB 模型（`apps/web/public/models/endless-library.glb`，已压缩至 **5.44 MB**，内嵌 29 张 WebP 分级烘焙与法线贴图）及本地 Draco 解码器（`apps/web/public/draco/`），全部路径经 `withBase()` 适配根路径与子路径部署。
  - 内置 PMREM 金属环境反射、程序化暗黑哥特石板地 PBR、克制 `UnrealBloomPass` 电影泛光、后墙大玫瑰彩窗斜射丁达尔月光束、4 座主火盆与 20 座锻铁壁挂火盆 GLSL 动态火焰及火星粒子、480 颗全厅立体飘浮光尘与鼠标真 3D 镜头视差。
- **场景探索与纯代码音效互动**：
  - **提灯探馆（仅第 1 幕）**：鼠标化作柔和暖金提灯火灵在 3D 空间游走，照亮暗处书架与石柱；扫过一、二楼全纵深书架时触发霍格沃茨式「提灯扫书感应」微动波浪。
  - **随手抽书读日记**：左右前景书架各 5 本（共 10 本）带暗金微光呼吸的藏书绑定真实日记，悬停向外抽出并浮现标题，点击直接打开羊皮纸阅读器定位该篇。
  - **点灭火盆与切换大殿氛围**：点击 4 座主火盆或 20 座壁挂火炬可独立点灭/重燃；点击后墙大玫瑰彩窗可在「银蓝月夜 / 暮光绯红 / 秘境鎏金」3 种大殿光影间平滑切换。
  - **纯代码 Web Audio 音效**（默认静音，顶栏 `SOUND` 开关）：零外部音频文件，实时合成大殿环境火声、点灭呼啸、玫瑰窗钟鸣、翻书纸张沙沙声与典籍召唤共鸣。
- **第一幕 · 书库入口（Entrance）**：
  - 极简英文主标题 `YE / ARCHIVE` 与副标 `Vision · Deep Learning · Agent Systems`，支持滚轮、键盘（`↑`/`↓`/`PageUp`/`PageDown`）、触屏轻扫及右侧进度点一格一格切换场景。
  - 离开第一幕推入书库时，首页标题触发 **1000ms 灰烬燃烧消退（Ember & Ash Dissolve）** 特效，沿燃烧锋面迸发 210 颗炽热火星与灰烬碎屑粒子。
- **第二幕 · 祭坛真 3D 古籍（Altar Codex）**：
  - 贴合 3D 祭坛古籍真实曲面的高分辨率 `CanvasTexture` 双页排版（《博德之门 3》官方设定集风格左对齐衬线版式），展示 `PROFILE`（Tokai University、研究方向与技术栈）与 `SELECTED WORK`（代表项目）。
  - 镜头停靠后触发 **3 张弯曲 3D 羊皮纸页翻书动画**、78 颗暖金星尘迸发与扫光显墨效果，支持 3D 射线直接点击左右页底部链接跳转。
- **第三幕 · 5 本悬浮 3D 专题典籍（Floating Tomes）**：
  - 5 本独立命名的 3D 皮质烫金典籍（`视觉算法` / `系统与架构` / `Rust & React` / `Agent 与深度学习` / `排障手记`）从书架错峰优雅滑翔落位；
  - 悬停时通过 3D `Raycaster` 射线拾取向前浮出并泛起暗金边光；点击后播放 **1.1 秒飞近居中 → 3D 翻书 → 推镜暖金转场**。
- **第四幕 · 复古羊皮纸双页阅读器（Open Codex Reader）**：
  - 承接 3D 翻书无缝展开复古羊皮纸双页典籍，左侧为该卷日记目录，右侧**原地异步加载完整日记正文**、本地图片与深炭黑曜石代码窗口，支持防竞态切换、`Esc` / `← BACK TO LIBRARY` 返回并复位 3D 典籍。
- **稳健降级与无障碍支持**：
  - 自动适配 `prefers-reduced-motion: reduce`；当浏览器不支持 WebGL 或运行中触发 `webglcontextlost` 时，自动释放资源并平滑切换至保留的 3 张静态降级帧（`frame-001/040/072.webp`），保证全部内容与导航始终可用。

### 2. 全站统一子页面（Dark Gothic Archive × Parchment Codex）
- **`ARCHIVE`（`/diary/`）**：复古羊皮纸索引卡，支持 **5 卷专题快速筛选** 与关键词/日期搜索联动。
- **独立文章页（`/diary/:id/`）**：羊皮纸卷轴正文、暗金高亮目录（TOC）、带语言标签/行号/一键复制的深炭代码窗口。
- **`ABOUT`（`/about/`）**：BG3 设定集双页羊皮纸档案页。
- **`GUESTBOOK`（`/guestbook/`）**：复古羊皮纸「书库访客登记簿（Visitor's Ledger）」，对接独立 Node + PostgreSQL 留言板 API。

---

## 技术栈

| 层级 | 技术方案 |
| :--- | :--- |
| 前端框架 | React 19、React Router、TypeScript、Vite |
| 实时 3D 与特效 | Three.js（`GLTFLoader`、`DRACOLoader`、`PMREMGenerator`、`EffectComposer` / `UnrealBloomPass`）、自定义 GLSL Shader、2D Canvas 粒子 |
| 3D 资产管线 | Blender 5.3（Cycles 材质与法线烘焙、Draco 压缩导出） |
| 内容系统 | Markdown（Frontmatter）+ 构建期静态内容生成脚本 |
| 质量保障 | Vitest + Testing Library + JSDOM（14 个测试文件、57 项用例）+ `tsc --noEmit` |
| 留言板后端 | Node.js + PostgreSQL（位于 `apps/guestbook-api/`） |
| 部署 | Cloudflare Workers Static Assets（主站，全球 CDN）+ GitHub Pages（备用镜像） |

---

## 本地运行

需要 Node.js `22.12` 或更高版本。以下命令均在仓库根目录执行：

```bash
# 安装前端依赖
npm --prefix apps/web ci

# 启动前端开发服务器（自动生成日记内容）
npm --prefix apps/web run dev
```

开发地址通常为 `http://localhost:5173/blog/`。

> **Windows 提示**：如果 `5173` 端口被系统保留（出现 `EACCES: permission denied`），可指定其他端口启动：
> ```bash
> npm --prefix apps/web run dev -- --port 4321
> ```

### 前端常用命令

```bash
# 将 Markdown 日记生成给 React 使用的文章数据
npm --prefix apps/web run generate:content

# 运行全部前端单元测试
npm --prefix apps/web run test -- --run

# TypeScript 静态类型检查
npm --prefix apps/web run check

# 生成 GitHub Pages 生产构建（输出至 apps/web/dist/）
npm --prefix apps/web run build

# 一键执行构建 + 全部测试 + 类型检查
npm --prefix apps/web run verify

# 预览生产构建产物
npm --prefix apps/web run preview
```

### 留言板 API（可选）

位于 `apps/guestbook-api/`，本地开发服务器读取该目录下的 `.env` 并连接 PostgreSQL；单元测试使用注入的查询客户端，无需数据库即可运行：

```bash
npm --prefix apps/guestbook-api run dev
npm --prefix apps/guestbook-api test
npm --prefix apps/guestbook-api run check
```

---

## 写一篇日记

复制 `apps/web/src/content/diary/_template.md`，重命名后开始写作：

```yaml
---
title: "文章标题"
description: "用于日记列表和文章页简介。"
publishedAt: 2026-08-14
updatedAt: 2026-08-14
draft: false
---
```

- `draft: true` 的日记不会生成到公开文章数据中。
- 保存 Markdown 后执行 `npm --prefix apps/web run generate:content` 刷新即可生效（`dev` 和 `build` 会自动执行）。
- 全部公开日记会由 `apps/web/src/features/library/library-engine.ts` 按关键词优先级自动归入 5 卷典籍（视觉算法 / 系统与架构 / Rust & React / Agent 与深度学习 / 排障手记），确保每篇日记唯一归档、无遗漏。
- 封面文件可放在 `apps/web/public/images/`，在 frontmatter 的 `cover` 中填写从站点根开始的路径。

---

## 项目结构

```text
apps/
├─ web/                                   React 19 + Vite + Three.js 静态博客
│  ├─ public/
│  │  ├─ draco/                           本地 Draco WASM/JS 解码器（零外网 CDN）
│  │  ├─ frames/library/                  3 张静态降级帧（001 / 040 / 072，无 WebGL 时启用）
│  │  └─ models/endless-library.glb       WebP + Draco 压缩 3D 书库模型（5.44 MB）
│  ├─ scripts/                            Markdown 内容生成脚本
│  ├─ src/
│  │  ├─ app/                             路由、页面与基础布局
│  │  ├─ content/diary/                   Markdown 日记源文件
│  │  ├─ features/
│  │  │  ├─ diary/                        日记列表与文章阅读组件
│  │  │  ├─ guestbook/                    留言板表单与列表
│  │  │  └─ library/                      3D 无尽书库核心模块
│  │  │     ├─ LibraryJourney.tsx         4 幕状态机、切幕交互、音效开关与第 4 幕羊皮纸阅读器
│  │  │     ├─ LibraryScene3D.ts          60fps Three.js 引擎、提灯/火盆/彩窗氛围与 5 卷召唤
│  │  │     ├─ AltarBook.ts               第 2 幕真 3D 祭坛古籍翻书与 BG3 风格书页绘制
│  │  │     ├─ library-shelves.ts         书架随手抽书读日记与提灯扫书波浪感应
│  │  │     ├─ library-audio.ts           纯代码 Web Audio 环境火声与交互音效合成
│  │  │     ├─ hero-burn.ts               第 1 幕首页标题灰烬燃烧消退粒子特效
│  │  │     ├─ library-engine.ts          5 卷专题自动归类引擎
│  │  │     ├─ library-camera.json        3 幕相机、5 本典籍双姿态与光源坐标
│  │  │     └─ library-journey.css        3D 书库与羊皮纸阅读器独立样式
│  │  ├─ generated/                       构建生成的文章数据
│  │  ├─ site/                            站点配置、URL 适配与通用导航/页脚
│  │  └─ styles/
│  │     ├─ global.css                    基础设计变量与排版基线
│  │     ├─ editorial.css                 原有编辑部排版基线
│  │     └─ codex-pages.css               子页面暗黑书库 × 复古羊皮纸主题样式
│  └─ tests/                              前端单元测试（57 项）
├─ guestbook-api/                         Node.js + PostgreSQL 留言板 API
└─ wrangler.jsonc                         Cloudflare Workers 静态资源部署配置
```

---

## 部署说明

### 1. Cloudflare Workers Static Assets（当前主站）
- 访问地址：[`https://blog.yeliwei01994.workers.dev/`](https://blog.yeliwei01994.workers.dev/)
- 仓库根目录已配置 `wrangler.jsonc`（指向 `./apps/web/dist`，开启 `single-page-application` 路由回退，支持刷新任意子页面不 404）。
- 在 Cloudflare Workers & Pages 中关联本 GitHub 仓库后，每次推送到 `main` 自动构建发布：
  - **Build command**：`npm --prefix apps/web ci && npm --prefix apps/web run build`
  - **Deploy command**：`npx wrangler deploy`
  - **环境变量**：`BASE_PATH=/`、`NODE_VERSION=22`

### 2. GitHub Pages（备用镜像）
- 访问地址：[`https://yeliwei01994.github.io/blog/`](https://yeliwei01994.github.io/blog/)
- 仓库内置 `.github/workflows/deploy.yml`。推送或合并到 `main` 后，GitHub Actions 会自动安装前端依赖、生成 Markdown 内容、运行 Vite 生产构建，并发布 `apps/web/dist/`（默认 `BASE_PATH=/blog/`，站点根路径配置位于 `apps/web/vite.config.ts`）。
