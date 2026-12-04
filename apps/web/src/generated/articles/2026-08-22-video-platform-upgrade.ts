import type { DiaryArticle } from '../../features/diary/diary-types';

export default {
  "wordCount": 3770,
  "readingMinutes": 13,
  "id": "2026-08-22-video-platform-upgrade",
  "title": "Docker、Nginx、Redis 与 MySQL：视频事件检索平台升级思路",
  "description": "把这周对 Docker、Nginx、Redis 和 MySQL 的学习，整理成视频事件检索平台的升级思路。",
  "publishedAt": "2026-08-22",
  "draft": false,
  "html": "<h3 id=\"本周总结\">本周总结</h3>\n<p>这周主要在补 Docker、Nginx、Redis 和 MySQL。17 号先看的 Nginx，刚开始其实还是从“浏览器访问一个网页，到底是谁把网页返回回来”这个问题开始的，后面才慢慢看到 HTTP 服务、反向代理、负载均衡和并发这些内容。18、19 号看 MySQL，内容比较多，从数据页、B+ 树和 Buffer Pool，一直看到事务、Undo Log、Redo Log、Binlog，期间也记了一些慢查询、锁和分页的问题。20 号看 Redis，主要是缓存、数据结构、Stream、发布订阅，还有缓存失效这些问题。21 号看 Docker，镜像、容器、Dockerfile、网络、数据卷和 Compose 基本都过了一遍。</p>\n<p>以前看这些东西，很多时候是看完一个算一个，知道一些命令和概念就过去了。这次我一直在拿自己的项目对照。Nginx 那篇里，我就在想前端和 API 为什么不应该直接互相暴露；MySQL 看到索引和事务时，我会想到以后事件列表怎么查、人工复核时怎么同时改几张表；Redis 看到 Stream 时，就会想到视频处理不能让一个接口一直等着；Docker 看到网络和数据卷时，又会想到这些服务启动以后怎么互相找到，MySQL 的数据怎么保留下来。</p>\n<p>我以前容易把学习变成记东西：Nginx 记 <code>location</code>，Redis 记 <code>SET</code>、<code>GET</code>，Docker 记 <code>pull</code>、<code>run</code> 和 <code>exec</code>。这些命令当然要会，但只记命令的话，过几天就容易忘，也不知道实际该用在什么地方。放到这个项目里以后，问题就具体了：视频处理要花很长时间，接口是不是不应该一直等？任务进度应该放在哪里？事件结果放在哪里？容器重新创建以后数据库还在不在？这些问题反而让我开始知道前面那些概念到底是为了解决什么。</p>\n<p>现在我大概能把这条流程想明白了。用户从前端上传视频，请求先经过 Nginx，再到 API。API 创建一个任务以后就返回，不负责一直处理完整个视频，后面的抽帧、检测和事件生成交给 Worker。Worker 处理的时候，把进度临时放到 Redis；任务最后成功还是失败、生成了哪些事件，再写到 MySQL；视频和截图则放到文件存储。虽然这些现在还只是升级计划，并不是项目已经完成的功能，但至少每一部分应该放在哪里，已经没有之前那么模糊了。</p>\n<p>把这些东西放回视频事件检索项目以后，我现在比较认可的做法就是先把任务和服务分开。用户上传视频以后，API 只创建任务，把任务放到 Redis 里，Worker 再去做抽帧、检测、跟踪和生成事件。处理过程中的进度可以放 Redis，任务最后是什么状态、产生了哪些事件、证据在哪里、使用了哪个模型版本，这些还是要放 MySQL。Nginx 负责让前端、API 和媒体文件从一个入口访问，Docker Compose 负责先把这些服务在本地跑起来。</p>\n<p>视频分析这里最明显的问题就是耗时。上传一个视频以后，抽帧、检测、跟踪和大模型分析都不是马上能结束的。如果 API 一直等到视频处理完才返回，用户要等很久，失败以后也不好重新处理。所以这部分应该拆开，API 只负责接收上传和创建任务，Worker 负责后面的处理。这个想法其实就是从 Redis 的队列和 Docker 里服务分工这些内容里慢慢联系出来的。</p>\n<p>Redis Stream 在这里就是把任务先放下来，交给后面的 Worker 处理。前端拿到 <code>job_id</code> 后可以去看进度，Worker 失败以后也有机会重试。不过任务放进队列并不代表问题就解决了，还要考虑同一个任务被处理两次怎么办，Worker 处理到一半退出怎么办，用户取消任务以后 Worker 要不要继续，以及 Redis 暂时连不上时 API 应该怎么返回。这些问题我现在还没有全部做完，但至少已经知道后面不能漏掉。</p>\n<p>这周看 MySQL 和 Redis 时，我对两者怎么分工也更清楚了。任务进度、缓存结果和去重标记变化很快，放 Redis 比较合适；但视频任务最后成功还是失败、事件什么时候发生、对应哪张截图、人工有没有确认，这些以后都要查，不能只放 Redis。前端查看任务时可以先读 Redis 的进度，但 Redis 重启以后，系统还是要能从 MySQL 找到任务结果。简单说，Redis 适合放“现在正在发生的事情”，MySQL 适合放“以后还要查的结果”。</p>\n<p>视频文件和业务数据也不能混在一起。数据库里保存文件地址、哈希、大小、时长和关联关系就够了，真正的视频、截图和短片段放到 volume、MinIO 或其他对象存储里。规则和 Prompt 以后肯定会改，所以历史事件还要记下当时用的版本。Worker 如果重试，同一个视频也不能一直生成重复事件，这部分需要用任务 ID 和事件指纹做去重。以前我可能会先把这些内容都塞进一个地方，学完 MySQL、Redis 和 Docker 以后，才发现这样做后面会很难维护。</p>\n<p>目前这套升级还没有真正全部做出来，YOLO、FFmpeg、Worker 和大模型接口都只是计划中的部分。这周先把它们之间的关系想清楚了：哪些事情由 API 做，哪些事情放到后台处理，哪些数据必须保存，哪些地方可以先用 Mock 顶上。比起一开始就做页面，我觉得先把这些问题想明白，后面接真实功能时少返工一些。</p>\n<p>升级计划里还有实时 RTSP、自然语言检索、向量检索和大模型报告，这些我都想做，但现在还不能一起上。如果任务状态、事件数据和文件访问都没跑顺，就直接接模型，出了问题也不知道是哪里的问题。所以我准备先用 Mock Detector 和 Mock Analyzer 把创建任务、投递任务、消费任务、保存事件和查询事件走通，再一点点换成 FFmpeg、真实检测模型和大模型分析。</p>\n<p>我现在的想法比较简单：先把服务跑起来，再看哪里真的需要扩展。</p>\n<h2 id=\"四项技术在项目中的分工\">四项技术在项目中的分工</h2>\n<h3 id=\"nginx统一访问入口\">Nginx：统一访问入口</h3>\n<p>Nginx 放在浏览器和内部服务之间，对外提供一个统一的访问地址：</p>\n<pre><code class=\"language-text\">浏览器\n  ↓\nNginx\n  ├── /       → React 前端\n  ├── /api/   → Rust API\n  └── /media/ → 图片、截图和视频片段\n</code></pre>\n<p>这样浏览器不需要知道 API、Worker、文件存储分别运行在哪个端口。Nginx 负责静态资源、API 反向代理和媒体访问，后续还可以继续增加上传大小、请求超时、访问日志和负载均衡等配置。</p>\n<p>对于视频项目，<code>/media/</code> 需要单独考虑权限和访问方式。开发阶段可以访问本地 volume，后续使用 MinIO 或兼容 S3 的对象存储，并通过受控路径或短期签名 URL 返回资源。</p>\n<h3 id=\"mysql保存核心业务数据\">MySQL：保存核心业务数据</h3>\n<p>MySQL 负责保存需要长期存在、能够查询和审计的数据。视频和图片本身不直接放进 MySQL，但视频任务、事件和处理结果需要持久化保存。</p>\n<p>升级计划中，MySQL 可以先设计这些表：</p>\n<table>\n<thead>\n<tr>\n<th>表</th>\n<th>作用</th>\n</tr>\n</thead>\n<tbody><tr>\n<td><code>video_jobs</code></td>\n<td>视频来源、状态、进度和错误信息</td>\n</tr>\n<tr>\n<td><code>events</code></td>\n<td>事件类型、时间范围、严重程度和置信度</td>\n</tr>\n<tr>\n<td><code>event_rules</code></td>\n<td>区域、停留时长和冷却规则</td>\n</tr>\n<tr>\n<td><code>prompt_versions</code></td>\n<td>Prompt 版本和启用状态</td>\n</tr>\n<tr>\n<td><code>model_versions</code></td>\n<td>检测模型和分析模型版本</td>\n</tr>\n<tr>\n<td><code>event_reviews</code></td>\n<td>人工确认、忽略和修改记录</td>\n</tr>\n</tbody></table>\n<p>事件检索主要会使用事件类型、严重程度、状态和时间范围，因此这些字段需要根据真实查询建立索引。完整检测结果和大模型输出可以先放在 JSON 字段里，等查询需求稳定后，再决定是否拆成独立表。</p>\n<p>这周学习事务和日志后，我也意识到，任务状态、事件生成和人工复核之间需要保持一致。例如事件确认时，更新 <code>events</code> 和写入 <code>event_reviews</code> 应该放在同一个事务里，不能只完成一半。</p>\n<h3 id=\"redis处理异步任务和短期状态\">Redis：处理异步任务和短期状态</h3>\n<p>Redis 在这个项目中不是 MySQL 的替代品，而是负责变化快、访问频繁或适合异步处理的内容：</p>\n<pre><code class=\"language-text\">vision:queue:video-analysis       视频分析任务\nvision:job:{id}:progress           任务实时进度\nvision:event-search:{query_hash}  高频检索缓存\nvision:dedup:{job_id}:{fingerprint} 事件去重标记\n</code></pre>\n<p>视频分析可能需要 FFmpeg、目标检测、跟踪和大模型分析，如果让 API 一直等待，接口会被长任务占用。因此 API 只负责创建任务，Worker 从 Redis Stream 中消费任务：</p>\n<pre><code class=\"language-text\">用户上传视频\n  ↓\nRust API 创建 video_job\n  ↓\nRedis Stream 投递分析任务\n  ↓\nWorker 异步处理\n  ↓\nRedis 更新进度\n  ↓\nMySQL 保存最终任务和事件\n</code></pre>\n<p>这也是我这周学习 Redis Stream 后对项目最直接的应用。发布订阅适合实时通知，但不保存历史消息；Stream 更适合需要消费记录、失败重试和消费者组的任务队列。</p>\n<p>Redis 只保存进度、队列和缓存，最终业务数据仍然写入 MySQL。Worker 还需要具备幂等性：同一个任务重复执行时，不能无限生成重复事件。可以根据任务 ID、事件类型、时间范围和目标轨迹生成事件指纹，用于去重。</p>\n<h3 id=\"docker统一多服务环境\">Docker：统一多服务环境</h3>\n<p>Docker 负责把应用和运行环境封装起来，Compose 负责在本地或测试环境统一启动多个服务。项目升级后，第一版服务可以包括：</p>\n<pre><code class=\"language-text\">nginx     统一入口\nfrontend  React 前端\napi       Rust API\nworker    视频分析任务\nmysql     任务和事件数据库\nredis     队列、进度和缓存\nminio     视频和图片文件存储\n</code></pre>\n<p>服务之间通过 Docker 网络使用服务名通信，例如 API 连接 <code>mysql:3306</code> 和 <code>redis:6379</code>，内部服务不需要暴露到公网。MySQL 必须使用数据卷保存数据，视频文件也应该使用独立的文件存储或 volume。</p>\n<p>Compose 适合目前的开发和测试阶段。现阶段没有必要直接引入 Kubernetes；等真正遇到多机调度、自动扩缩容和高可用需求时，再单独评估 Swarm 或 Kubernetes。</p>\n<h2 id=\"四项技术如何串成一条任务链路\">四项技术如何串成一条任务链路</h2>\n<p>结合升级计划，系统的主要流程可以整理为：</p>\n<pre><code class=\"language-text\">浏览器\n  ↓\nNginx\n  ↓\nRust API\n  ├── MySQL：创建和查询任务\n  └── Redis Stream：投递异步任务\n          ↓\n      Rust Worker\n       ├── FFmpeg 抽帧与切片\n       ├── Detector 目标检测\n       ├── Tracker 目标跟踪\n       ├── Event Rule Engine 生成事件\n       └── Vision Analyzer 分析和摘要\n          ↓\n      MySQL + 文件存储\n</code></pre>\n<p>一次视频任务可以分成几个阶段：</p>\n<ol>\n<li>用户上传视频，API 检查类型和大小，保存文件并创建 <code>video_jobs</code>。</li>\n<li>API 把任务写入 Redis Stream，立即返回 <code>job_id</code>，不让 HTTP 请求一直等待。</li>\n<li>Worker 读取视频元数据，完成抽帧、检测、跟踪和规则判断。</li>\n<li>系统保存事件的时间范围、置信度、关键帧、短视频片段和版本信息。</li>\n<li>MySQL 保存最终任务和事件，Redis 保存短期进度，前端展示处理状态。</li>\n<li>用户按事件类型、时间范围、严重程度和关键词检索，并进行人工复核。</li>\n</ol>\n<p>第一阶段应该由规则引擎决定是否产生事件，大模型只负责解释、摘要和建议。这样规则可以被测试和复现，也不会让大模型直接决定高风险动作。大模型不可用时，基础事件仍然可以生成，并标记为 <code>analysis_pending</code> 或 <code>fallback</code>。</p>\n<h2 id=\"升级时需要注意的边界\">升级时需要注意的边界</h2>\n<p>这次学习也让我提前看到了一些不能忽略的问题：</p>\n<ul>\n<li>MySQL 是核心数据来源，Redis 故障不能导致已经保存的事件丢失。</li>\n<li>MySQL 数据必须使用 volume，容器删除和数据删除要明确区分。</li>\n<li>Worker 需要支持重试、取消和幂等，避免重复生成事件。</li>\n<li>视频上传需要限制类型、大小和处理目录，防止路径穿越和磁盘被占满。</li>\n<li>视频和图片二进制不放进 MySQL 或 Redis。</li>\n<li>检测模型、规则和 Prompt 都要保存版本，保证历史事件可以审计。</li>\n<li>低置信度事件进入人工复核，大模型不能直接控制生产设备。</li>\n<li>自然语言检索只能转换成结构化过滤条件，不能让模型直接拼接 SQL。</li>\n</ul>\n<h2 id=\"下一步的开发计划\">下一步的开发计划</h2>\n<p>我准备先完成最小闭环，再逐步增加真实能力。</p>\n<h3 id=\"第一阶段工程骨架\">第一阶段：工程骨架</h3>\n<ul>\n<li>初始化 Rust workspace、React 工程和 Compose。</li>\n<li>完成 Nginx、API、MySQL 和 Redis 的连接。</li>\n<li>建立 <code>VideoJob</code>、<code>Event</code>、<code>Detection</code> 和 <code>AnalysisResult</code> 类型。</li>\n<li>使用 Mock Detector 和 Mock Analyzer。</li>\n<li>跑通“创建任务 → 生成模拟事件 → 检索 → 查看详情”。</li>\n</ul>\n<h3 id=\"第二阶段视频处理链路\">第二阶段：视频处理链路</h3>\n<ul>\n<li>接入视频上传和文件存储。</li>\n<li>使用 FFmpeg 获取元数据、抽帧和切片。</li>\n<li>使用 Redis Stream 驱动 Worker。</li>\n<li>把任务状态、错误和进度保存下来。</li>\n</ul>\n<h3 id=\"第三阶段规则和证据\">第三阶段：规则和证据</h3>\n<ul>\n<li>实现区域进入、停留、越界和冷却规则。</li>\n<li>生成关键帧和事件短视频片段。</li>\n<li>完成失败重试、事件去重和 MySQL 检索。</li>\n</ul>\n<h3 id=\"第四阶段大模型和检索优化\">第四阶段：大模型和检索优化</h3>\n<ul>\n<li>接入统一的 <code>VisionAnalyzer</code> 接口。</li>\n<li>做 Prompt 版本化和结构化输出校验。</li>\n<li>增加人工复核、事件统计和自然语言检索。</li>\n<li>根据实际数据再评估向量检索和实时 RTSP。</li>\n</ul>\n<h2 id=\"今天的总结\">今天的总结</h2>\n<p>这周学习 Docker、Nginx、Redis 和 MySQL 后，我对项目升级的认识从“增加视频分析功能”，变成了“先建立稳定的任务和数据基础设施”。</p>\n<pre><code class=\"language-text\">Docker：让环境可以重复\nNginx：让访问入口稳定\nRedis：让任务处理异步化\nMySQL：让业务数据持久可靠\n</code></pre>\n<p>它们组合起来，才能支撑视频从上传、处理、生成事件，到保存证据、检索和人工复核的完整流程。下一步最重要的不是立即接入所有模型，而是先把 API、Worker、Redis、MySQL 和文件存储之间的最小闭环跑通。</p>\n<h3 id=\"参考资料\">参考资料</h3>\n<ul>\n<li><a href=\"https://docs.docker.com/manuals/\">Docker Documentation</a></li>\n<li><a href=\"https://nginx.org/en/docs/\">Nginx Documentation</a></li>\n<li><a href=\"https://redis.io/docs/latest/\">Redis Documentation</a></li>\n<li><a href=\"https://dev.mysql.com/doc/refman/8.4/en/\">MySQL 8.4 Reference Manual</a></li>\n</ul>\n",
  "headings": [
    {
      "depth": 3,
      "slug": "本周总结",
      "text": "本周总结"
    },
    {
      "depth": 2,
      "slug": "四项技术在项目中的分工",
      "text": "四项技术在项目中的分工"
    },
    {
      "depth": 3,
      "slug": "nginx统一访问入口",
      "text": "Nginx：统一访问入口"
    },
    {
      "depth": 3,
      "slug": "mysql保存核心业务数据",
      "text": "MySQL：保存核心业务数据"
    },
    {
      "depth": 3,
      "slug": "redis处理异步任务和短期状态",
      "text": "Redis：处理异步任务和短期状态"
    },
    {
      "depth": 3,
      "slug": "docker统一多服务环境",
      "text": "Docker：统一多服务环境"
    },
    {
      "depth": 2,
      "slug": "四项技术如何串成一条任务链路",
      "text": "四项技术如何串成一条任务链路"
    },
    {
      "depth": 2,
      "slug": "升级时需要注意的边界",
      "text": "升级时需要注意的边界"
    },
    {
      "depth": 2,
      "slug": "下一步的开发计划",
      "text": "下一步的开发计划"
    },
    {
      "depth": 3,
      "slug": "第一阶段工程骨架",
      "text": "第一阶段：工程骨架"
    },
    {
      "depth": 3,
      "slug": "第二阶段视频处理链路",
      "text": "第二阶段：视频处理链路"
    },
    {
      "depth": 3,
      "slug": "第三阶段规则和证据",
      "text": "第三阶段：规则和证据"
    },
    {
      "depth": 3,
      "slug": "第四阶段大模型和检索优化",
      "text": "第四阶段：大模型和检索优化"
    },
    {
      "depth": 2,
      "slug": "今天的总结",
      "text": "今天的总结"
    },
    {
      "depth": 3,
      "slug": "参考资料",
      "text": "参考资料"
    }
  ]
} satisfies DiaryArticle;
