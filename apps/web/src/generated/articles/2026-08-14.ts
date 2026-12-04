import type { DiaryArticle } from '../../features/diary/diary-types';

export default {
  "wordCount": 3909,
  "readingMinutes": 14,
  "id": "2026-08-14",
  "title": "8/14项目结构、Docker 与 Rust 的理解",
  "description": "记录博客与 Chatbot 项目的结构优化，以及对 Docker 和 Rust 的学习理解",
  "publishedAt": "2026-08-14",
  "draft": false,
  "html": "<h3 id=\"项目结构docker-与-rust-的理解\">项目结构、Docker 与 Rust 的理解</h3>\n<h3 id=\"1-blog-项目的重新优化结构\">1. Blog 项目的重新优化结构</h3>\n<p>主要在完善个人博客项目，目标不是单纯把页面做得好看一点，而是希望把它整理成一个后续能持续记录、维护和迭代的个人技术博客。</p>\n<p>刚开始上手优化的时候，感觉目录结构和页面风格都比较杂。文件虽然不算特别多，但页面、组件、样式、接口和文档混在一起后，后续想改一个功能时不太容易判断应该放在哪里。于是我先从项目结构入手，对目录职责、文件命名和文档位置做了整理。比如把不同应用按职责区分，博客前端、留言板接口、文档和测试分别归类；同时统一了组件、变量和文件的命名方式，这一点也是需要重点培养的习惯，之前写文件代码都是想到取啥名，后面还是要严格遵守命名习惯，让后面自己回来看代码时也能更容易理解。\n后续命名需要遵循核心目标是：一致、易读、便于工具处理。常见约定方法像是。</p>\n<p>将原先的 Astro 前端改造为 Vite + React + TypeScript，同时保留 GitHub Pages 静态部署方式：</p>\n<pre><code class=\"language-text\">astro-blog/\n├─ apps/\n│  ├─ web/                              # React + Vite 博客前端\n│  │  ├─ public/                        # 图标、GitHub Pages 404 回退页\n│  │  ├─ scripts/\n│  │  │  └─ generate-diary-content.ts   # Markdown 转文章数据\n│  │  ├─ src/\n│  │  │  ├─ app/                        # 路由、页面、基础布局\n│  │  │  ├─ content/diary/              # Markdown 日记原文\n│  │  │  ├─ features/                   # 日记、留言板等业务模块\n│  │  │  ├─ generated/                  # 构建生成的文章数据\n│  │  │  ├─ site/                       # 网站配置、导航、页脚、主题\n│  │  │  ├─ styles/                     # 全局与文章样式\n│  │  │  └─ main.tsx                    # React 入口\n│  │  ├─ tests/                         # 前端测试\n│  │  ├─ index.html\n│  │  ├─ package.json\n│  │  ├─ tsconfig.json\n│  │  └─ vite.config.ts\n│  │\n│  └─ guestbook-api/                    # 留言板后端（后续继续完善）\n│\n├─ .github/\n│  └─ workflows/\n│     └─ deploy.yml                      # GitHub Pages 自动部署\n│\n├─ docs/                                # 架构、设计与迁移文档\n├─ README.md\n└─ AGENTS.md\n</code></pre>\n<p>React 主要负责页面的内容和交互，比如文章列表、文章详情、导航这些页面；Vite 主要负责在本地启动项目和打包发布，所以平时改完代码能比较快看到效果。项目里的文章是用 Markdown 写的，再通过脚本生成网站要用的数据，最后打包成静态网页部署到 GitHub Pages。Vite 的原理可以理解成：把开发和打包这两件事分开，并尽量减少等待。开发时，Vite 会在本地启动一个服务器，把浏览器需要的代码按模块提供出来。修改某个组件后，它会找到这个组件以及相关部分，只更新必要内容，浏览器不需要每次都重新加载整个网站。</p>\n<h3 id=\"2-chatbot-项目的优化结构\">2. Chatbot 项目的优化结构</h3>\n<h4 id=\"21-packages-的职责\">2.1 packages 的职责</h4>\n<p>周二说明之后意识到其实还是有很多的问题存在，像是 <code>packages/</code> 下面具体应该是放啥，其实本质上我也不是很清楚。后续再了解之后知道了，一般来说 <code>packages/</code> 下应该放的是：多个应用共享的 UI 组件、多个应用共享的 API Client。</p>\n<p>它们之间都有一些共同的特征，像是是否被至少两个应用使用，或明确会成为独立能力；有没有稳定的对外 API 接口；是不是能独立版本化和维护。</p>\n<p>而我目前项目下的 <code>packages/</code> 只有一个模块，它不是共享组件库，而是一个完整的 React/Vite 网站起始模板，Rust API 会读取它的文件内容，用来生成新项目。从职责和依赖关系来看，应该不需要单独保留 <code>packages/</code>，因为目前来说只有 Rust API 使用这个模板，它也不需要独立发布。这个模板也不能单独脱离 API 运行，更合理的结构应该是：</p>\n<pre><code class=\"language-text\">apps/api/resources/templates/react-vite/\n</code></pre>\n<p>这样更符合“谁拥有、谁维护、谁使用”的原则。</p>\n<h4 id=\"22-docker-的位置和理解\">2.2 Docker 的位置和理解</h4>\n<p>除此之外就是 Docker 的问题，刚开始我对 Docker 的理解比较模糊，只知道它似乎和部署有关，能把程序做成镜像，方便在服务器上运行。最初我将 Docker 放到 <code>platform</code> 下面，认为 Docker 只是部署平台的一部分。</p>\n<p>但实际上，<code>Dockerfile</code>、<code>compose.yaml</code> 和 <code>.dockerignore</code> 更接近服务本身：它们定义了服务如何构建、依赖什么环境、暴露什么端口、怎样启动。当服务代码发生变化时，Docker 配置往往也需要同步修改。把它放在服务或项目根目录附近，降低遗漏 Docker 构建更新的风险。</p>\n<p>后续也是多学习了一下 Docker，Docker 不只是一个方便部署的镜像工具，更重要的是它能把应用的运行环境标准化、可复现化。它把代码、运行时、依赖和启动方式描述清楚，让开发、测试和部署环境尽可能一致。</p>\n<p>简单来说，像是我之前启动一个项目需要分别执行：</p>\n<pre><code class=\"language-bash\">cargo run\nnpm run dev\n</code></pre>\n<p>之类的。如果后续还需要加入更多的服务，类似于 PostgreSQL 等等，都是要分别手动启动。使用 Docker Compose 后，可以将这些服务及其网络、端口、环境变量、数据卷统一定义，一条命令启动完整环境。</p>\n<p>这也让我理解了为什么 Docker 配置文件应该放在项目根目录，而不是单独放在 <code>platform</code> 目录下。</p>\n<p>优化后的项目结构：</p>\n<pre><code class=\"language-text\">chatbot-demo/\n├─ apps/\n│  ├─ api/                         # Rust 后端 API\n│  │  ├─ src/\n│  │  │  ├─ app/                   # 应用启动、路由、状态\n│  │  │  ├─ domain/                # 领域模型\n│  │  │  ├─ features/\n│  │  │  │  ├─ deployment/         # 部署相关功能\n│  │  │  │  └─ sites/              # 站点生成与管理\n│  │  │  ├─ integrations/          # 外部服务集成\n│  │  │  ├─ templates/             # 模板生成逻辑\n│  │  │  ├─ main.rs\n│  │  │  ├─ metadata.rs\n│  │  │  └─ quality.rs\n│  │  ├─ resources/\n│  │  │  └─ templates/\n│  │  │     └─ react-vite/         # 生成站点使用的 React 模板\n│  │  ├─ Cargo.toml\n│  │  ├─ Cargo.lock\n│  │  ├─ Dockerfile\n│  │  └─ .dockerignore\n│  │\n│  └─ web/                         # Next.js 前端\n│     ├─ app/                       # 页面与路由\n│     ├─ components/                # 通用组件\n│     ├─ features/forge/            # Forge 业务模块\n│     ├─ hooks/                     # React Hooks\n│     ├─ lib/                       # 工具函数与客户端\n│     ├─ scripts/                   # 前端脚本\n│     ├─ tests/                     # 前端测试\n│     ├─ package.json\n│     ├─ package-lock.json\n│     ├─ Dockerfile\n│     └─ next.config.mjs\n│\n├─ platform/\n│  ├─ gateway/\n│  │  └─ config/                    # Caddy 网关配置\n│  └─ scripts/                      # 启动、代理、质量检查脚本\n│\n├─ quality/                         # 质量检查场景与报告目录\n├─ docs/                            # 项目文档\n├─ skills/                          # 项目使用的设计技能包\n├─ runtime/                         # 本地运行时数据，不提交\n│\n├─ docker-compose.yml               # 整个项目的一键启动入口\n├─ README.md\n└─ .gitignore\n</code></pre>\n<h4 id=\"23-docker-应该如何使用\">2.3 Docker 应该如何使用</h4>\n<p>要想使用需要包含以下四个配置分别是：Dockerfile 服务如何构建、如何启动，compose.yaml多个服务如何一键协作启动、.dockerignore哪些文件不应打入镜像、.env / .env.example 运行配置和敏感信息如何管理。\n2.3.1首先是Dockerfile就像是构建说明书，告诉Docker从什么基础环境开始、复制哪些代码、执行哪些构建命令，以及容器启动后运行什么。\n以Rust 示例：</p>\n<pre><code class=\"language-text\"># 使用带 Rust 编译器的基础镜像\nFROM rust:1.85 AS builder\n\n# 容器内的工作目录\nWORKDIR /app\n\n# 复制后端代码\nCOPY backend/ .\n\n# 编译 Release 可执行文件\nRUN cargo build --release\n\n# 第二阶段：使用更小的运行镜像\nFROM debian:bookworm-slim\n\nWORKDIR /app\n\n# 只从编译阶段拿最终程序，不带编译器和源码\nCOPY --from=builder /app/target/release/backend /app/backend\n\n# 程序监听的端口，仅作说明\nEXPOSE 8080\n\n# 容器启动时执行的命令\nCMD [&quot;/app/backend&quot;]\n</code></pre>\n<p>2.3.2compose.yaml就像是系统说明书，把多个容器组织到一起例如：</p>\n<pre><code class=\"language-yaml\">services:\n  db:\n    image: postgres:16\n    environment:\n      POSTGRES_USER: ${POSTGRES_USER}\n      POSTGRES_PASSWORD: ${POSTGRES_PASSWORD}\n      POSTGRES_DB: ${POSTGRES_DB}\n    ports:\n      - &quot;5432:5432&quot;\n    volumes:\n      - postgres_data:/var/lib/postgresql/data\n\n  backend:\n    build:\n      context: .\n      dockerfile: backend/Dockerfile\n    environment:\n      DATABASE_URL: postgresql://${POSTGRES_USER}:${POSTGRES_PASSWORD}@db:5432/${POSTGRES_DB}\n    ports:\n      - &quot;8080:8080&quot;\n    depends_on:\n      - db\n\nvolumes:\n  postgres_data:\n</code></pre>\n<p>像是这份这份 compose.yaml 定义了一套由 PostgreSQL 和后端服务组成的开发环境：db 服务使用 PostgreSQL 16，并从 .env 读取数据库账号、密码和库名，将电脑的 5432 映射到容器端口，同时通过 postgres_data 卷持久保存数据；backend 服务则根据项目根目录下的 backend/Dockerfile 构建镜像，将电脑的 8080 映射到后端容器的 8080，并使用 DATABASE_URL 通过 Docker 内部服务名 db:5432 连接数据库，depends_on 表示 Compose 会先启动数据库容器再启动后端容器。\n2.3.3\n.env 与 .env.example不同电脑、不同环境的配置不同；密码更不能写进代码或 Dockerfile。因此使用环境变量。</p>\n<pre><code class=\"language-text\">POSTGRES_USER=appuser\nPOSTGRES_PASSWORD=your-local-password\nPOSTGRES_DB=appdb\n</code></pre>\n<p>Compose 中的 ${POSTGRES_USER} 会读取这里的值。还有就是.env是自己实际使用的本地配置，记得加入 .gitignore，不能提交\n2.3.4.dockerignore\n.dockerignore 主要就是告诉Docker哪些文件不要进入镜像，用于排除不该打进镜像的内容：</p>\n<pre><code class=\"language-text\"># Git 与编辑器文件\n.git\n.gitignore\n.vscode\n.idea\n\n# 密钥与本地配置\n.env\n.env.*\n#等等...\n</code></pre>\n<p>不把 .env、密钥等敏感信息打进镜像，还有就是避免将开发垃圾文件或旧构建产物混入正式镜像。</p>\n<h4 id=\"24-docker-和-postgresql\">2.4 Docker 和 PostgreSQL</h4>\n<p>在了解 Docker 的过程中，我发现它不仅用于打包和部署服务，也很适合快速启动 PostgreSQL 这类开发依赖。以前如果要使用数据库，可能需要在本机单独安装、配置版本和账号密码；而使用 Docker 后，可以通过统一的配置快速启动一个隔离的 PostgreSQL 环境，并通过数据卷保留数据库数据。</p>\n<p>Docker 和 PostgreSQL 是相互配合的，Docker 解决 PostgreSQL 的启动、运行环境和版本统一问题，PostgreSQL 则负责业务数据的存储、查询和管理。这也是后续着重学习的方向。</p>\n<h4 id=\"25-caddy\">2.5 caddy</h4>\n<p>对 Caddy 进行了一些了解：\nCaddy是一个Web 服务器和反向代理工具。它通常部署在业务服务之前，对外负责域名访问、HTTPS、安全连接和请求转发；后端应用只需要专注业务逻辑，例如运行在 8080、3000 之类的内部端口。\n我认为 Caddy 最突出的作用是用较少配置得到正确的默认结果。传统方案里，配置 HTTPS 往往还要额外申请证书、编写续期脚本、处理 HTTP 跳转和重载服务；Caddy 把这些整合为默认能力。只要域名解析正确、80 和 443 端口开放，它通常可以自动申请和续期证书。\n与 Nginx 相比，Caddy 的优势在于配置更简洁、自动 HTTPS 体验更好、适合快速上线和日常维护。Nginx 的优势则是生态成熟、资料丰富、并发等，如果是小中型项目、独立服务、快速部署的话我认为可以优先考虑 Caddy。\n还需要了解一下Cadyy一些基础配置，像是本项目也有用写到的配置反向代理:</p>\n<pre><code>http://example.localhost {\n\thandle /api/* {\n\t\treverse_proxy 127.0.0.1:4173\n\t}\n\n\thandle /healthz {\n\t\treverse_proxy 127.0.0.1:4173\n\t}\n\n\thandle {\n\t\treverse_proxy 127.0.0.1:3000\n\t}\n}\n\nhttp://*.example.localhost {\n\treverse_proxy 127.0.0.1:4173\n}\n</code></pre>\n<p>简单来说，Caddy 在这里相当于一个本地流量分发器：主域名下的 API 和健康检查请求去 4173，普通页面请求去 3000，而所有子域名请求统一去 4173。其中 reverse_proxy 就是反向代理，浏览器以为自己访问的是 example.localhost，实际上 Caddy 在后台替它访问了 127.0.0.1:3000 或 127.0.0.1:4173。\n除此之外Caddy还有一些常用功能的配置例如：\n多服务负载均衡</p>\n<pre><code>api.example.com {\n    reverse_proxy 127.0.0.1:8081 127.0.0.1:8082 127.0.0.1:8083 {\n        lb_policy round_robin\n        health_uri /actuator/health\n    }\n}\n</code></pre>\n<p>Caddy 会以轮询方式向多个后端实例分发请求，并检查健康状态。\n使用已有 HTTPS 证书,本地或内网 HTTPS等。</p>\n<h3 id=\"3-rust-的理解\">3. Rust 的理解</h3>\n<p>Rust 虽然说是过了一遍，但是也是一知半解，这几天也是一直在思考 Rust 的特质是啥，和其他语言的区别是啥。也是一遍学习一遍思考，在继续学习的过程中，我开始把 Rust 和自己比较熟悉的 C++ 放在一起思考。两者都强调性能，也都可以用于系统编程，但它们在内存管理和并发安全方面采取了不同的思路。</p>\n<p>我注意到以下几个问题的区别。</p>\n<h4 id=\"内存泄漏\">内存泄漏</h4>\n<p>像是内存泄漏问题，程序申请了一块内存，但后来找不到它了，也没有释放它。在 C++ 中：</p>\n<pre><code class=\"language-cpp\">void work() {\n    int* p = new int(42);\n}\n</code></pre>\n<p><code>p</code> 是一个指针变量，函数结束后指针没了，但堆上的 <code>42</code> 还占着内存。反复调用 <code>work()</code>，内存会越来越少。正确的写法应该是要加上 <code>delete</code>，但人工 <code>delete</code> 很容易漏掉、重复释放，或者在异常路径下没有执行。</p>\n<p>在 Rust 中：</p>\n<pre><code class=\"language-rust\">fn work() {\n    let value = Box::new(42);\n}\n</code></pre>\n<p>当 <code>value</code> 离开作用域时，Rust 自动释放 <code>Box</code> 里的内存。这就涉及到 Rust 自身的特殊默认规则了，在生命周期结束的时候释放数据。我觉得这也算是 Rust 严谨的一个特性，Rust 能避免大多数由忘记释放造成的内存泄漏。</p>\n<h4 id=\"使用已释放内存\">使用已释放内存</h4>\n<p>除此之外还有类似于使用已释放内存，像是 C++：</p>\n<pre><code class=\"language-cpp\">int* p = new int(42);\ndelete p;\n\nstd::cout &lt;&lt; *p;\n</code></pre>\n<p>使用已释放内存，它可能打印垃圾值，也可能直接崩溃。</p>\n<p>但是在 Rust：</p>\n<pre><code class=\"language-rust\">let value = Box::new(42);\ndrop(value);\n\nprintln!(&quot;{value}&quot;);\n</code></pre>\n<p>直接会编译错误，Rust 知道 <code>value</code> 已经被销毁，因此禁止再次使用。</p>\n<h4 id=\"数据竞争\">数据竞争</h4>\n<p>还有就是数据竞争的问题，多个线程同时访问同一份数据时，其中至少有一个线程会修改数据，而访问过程又没有经过正确同步。</p>\n<pre><code class=\"language-cpp\">int counter = 0;\n\nvoid add() {\n    counter = counter + 1;\n}\n\nthread1(add);\nthread2(add);\n</code></pre>\n<p>表面上看，两个线程各自加一次，结果应该是 <code>2</code>。但实际上，最终结果可能只有 <code>1</code>，多个线程执行这些步骤时，顺序可能交错。由于线程调度是不确定的，这种问题有时出现，有时不出现，因此非常难以测试和定位。</p>\n<p>在 C++ 中，这种问题一般的解法是加锁，需要自己使用互斥锁来解决，但是是否安全主要依赖程序自己判断。如果忘记加锁，或者某个代码路径没有正确加锁，编译器通常不会主动阻止。</p>\n<p>Rust 则会限制这种行为，像是：</p>\n<pre><code class=\"language-rust\">use std::thread;\n\nfn main() {\n    let mut counter = 0;\n\n    thread::scope(|scope| {\n        scope.spawn(|| {\n            counter += 1;\n        });\n\n        scope.spawn(|| {\n            counter += 1;\n        });\n    });\n}\n</code></pre>\n<p>Rust 会拒绝这段代码，因为两个线程都想获得 <code>counter</code> 的可变访问权。编译器无法确认它们之间是否安全，因此直接报错。如果 Rust 程序确实需要让多个线程共享并修改数据，就必须明确使用同步工具：<code>Arc</code> 和 <code>Mutex</code>。当初看到并发章节的时候也是不太理解这些为啥要这么写，现在也是有点理解了。</p>\n<p>因此，Rust 并不是禁止多线程共享数据，而是要求明确表达共享和修改的方式。</p>\n<p>所以 Rust 语言来说不是绝对不会出错，而是把很多 C++ 中要靠经验、规范和代码审查保证的问题，提前变成了编译器可以检查的问题。从而规避掉一些在真实生产环境下才会暴露的问题。</p>\n<h3 id=\"资料来源\">资料来源</h3>\n<p><a href=\"https://zh.wikipedia.org/wiki/%E9%A7%9D%E5%B3%B0%E5%BC%8F%E5%A4%A7%E5%B0%8F%E5%AF%AB\">驼峰命名法</a>\n<a href=\"https://docs.docker.com/get-started/docker-overview/\">Docker 官方概览</a>\n<a href=\"https://zh.wikipedia.org/wiki/Caddy\">Caddy 介绍</a>、<a href=\"https://caddyserver.com/docs/\">官方文档</a>\n<a href=\"https://rustwiki.org/zh-CN/book/ch16-03-shared-state.html?highlight=Arc#mutex%E7%9A%84-api\">Rust 并发共享状态</a></p>\n",
  "headings": [
    {
      "depth": 3,
      "slug": "项目结构docker-与-rust-的理解",
      "text": "项目结构、Docker 与 Rust 的理解"
    },
    {
      "depth": 3,
      "slug": "1-blog-项目的重新优化结构",
      "text": "1. Blog 项目的重新优化结构"
    },
    {
      "depth": 3,
      "slug": "2-chatbot-项目的优化结构",
      "text": "2. Chatbot 项目的优化结构"
    },
    {
      "depth": 4,
      "slug": "21-packages-的职责",
      "text": "2.1 packages 的职责"
    },
    {
      "depth": 4,
      "slug": "22-docker-的位置和理解",
      "text": "2.2 Docker 的位置和理解"
    },
    {
      "depth": 4,
      "slug": "23-docker-应该如何使用",
      "text": "2.3 Docker 应该如何使用"
    },
    {
      "depth": 4,
      "slug": "24-docker-和-postgresql",
      "text": "2.4 Docker 和 PostgreSQL"
    },
    {
      "depth": 4,
      "slug": "25-caddy",
      "text": "2.5 caddy"
    },
    {
      "depth": 3,
      "slug": "3-rust-的理解",
      "text": "3. Rust 的理解"
    },
    {
      "depth": 4,
      "slug": "内存泄漏",
      "text": "内存泄漏"
    },
    {
      "depth": 4,
      "slug": "使用已释放内存",
      "text": "使用已释放内存"
    },
    {
      "depth": 4,
      "slug": "数据竞争",
      "text": "数据竞争"
    },
    {
      "depth": 3,
      "slug": "资料来源",
      "text": "资料来源"
    }
  ]
} satisfies DiaryArticle;
