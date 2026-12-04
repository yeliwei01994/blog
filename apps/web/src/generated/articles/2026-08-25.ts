import type { DiaryArticle } from '../../features/diary/diary-types';

export default {
  "wordCount": 3019,
  "readingMinutes": 11,
  "id": "2026-08-25",
  "title": "Vision Analysis Agent 系统架构学习整理",
  "description": "整理视觉事件检索平台的系统架构、数据模型、异步处理链路和部署理解。",
  "publishedAt": "2026-08-25",
  "draft": false,
  "html": "<h1>Vision Analysis Agent 系统架构学习整理</h1>\n<h2 id=\"一本次学习的核心结论\">一、本次学习的核心结论</h2>\n<p>这个系统不是“上传接口直接分析视频”，而是将一次视频处理拆成三个阶段：<strong>API 快速接收任务、Redis 排队、Worker 后台分析</strong>。这样可以把耗时的 <code>ffmpeg</code> 抽帧、YOLO 推理和事件生成从 HTTP 请求中分离出来。</p>\n<p>四项核心技术的职责边界如下：</p>\n<table>\n<thead>\n<tr>\n<th>技术</th>\n<th>在本系统中的核心职责</th>\n<th>不能替代的部分</th>\n</tr>\n</thead>\n<tbody><tr>\n<td>Nginx</td>\n<td>统一入口、前端静态文件、API 反向代理、媒体文件访问</td>\n<td>不负责视频分析和业务数据保存</td>\n</tr>\n<tr>\n<td>MySQL</td>\n<td>持久化任务、事件、规则及状态，支持查询、索引和事务</td>\n<td>不适合承担大文件存储和高频队列消费</td>\n</tr>\n<tr>\n<td>Redis</td>\n<td>使用 Stream 传递异步任务，承载短期队列状态</td>\n<td>不能作为任务最终结果的唯一存储</td>\n</tr>\n<tr>\n<td>Docker</td>\n<td>封装运行环境、服务网络、数据卷和启动依赖</td>\n<td>不等于自动完成监控、备份和高可用</td>\n</tr>\n</tbody></table>\n<p>最重要的数据原则是：<strong>MySQL 保存事实，Redis 负责调度，媒体卷保存视频，Worker 执行计算，Nginx 负责对外提供访问入口。</strong></p>\n<h2 id=\"二整体架构与一次请求的完整链路\">二、整体架构与一次请求的完整链路</h2>\n<pre><code class=\"language-text\">浏览器 / React\n       │  HTTP / JSON / multipart\n       ▼\nNginx（前端容器内）\n       ├── /              → 返回 React 静态文件\n       ├── /api/          → Rust API:8080\n       └── /media/        → 读取共享媒体目录\n                              │\n                              ├── MySQL 8.4：任务、事件、规则\n                              └── Redis 7 Stream：vision:jobs\n                                             │\n                                             ▼\n                                     Rust Worker\n                                             │\n                              ffmpeg 抽帧 → YOLO 推理\n                                             │\n                                             ▼\n                                  规则引擎生成事件\n                                             │\n                                             ▼\n                                        MySQL 写回\n</code></pre>\n<p>一次视频上传的主要步骤如下：</p>\n<ol>\n<li>React 通过 <code>POST /api/v1/videos/upload</code> 发送视频文件。</li>\n<li>API 对文件名进行清理，将视频写入 <code>/app/media</code>，并读取视频时长。</li>\n<li>API 创建一条 <code>video_jobs</code> 任务记录，初始状态为 <code>pending</code> 或 <code>processing</code>。</li>\n<li>API 向 Redis Stream <code>vision:jobs</code> 写入包含 <code>job_id</code> 的消息，并立即返回任务信息。</li>\n<li>Worker 从 Stream 读取任务，根据 <code>job_id</code> 从 MySQL 或内存状态加载任务。</li>\n<li>Worker 调用 <code>ffmpeg</code> 抽取 JPEG 帧，再调用 <code>YOLO_URL/v1/infer/frame</code> 识别目标。</li>\n<li>规则引擎根据目标类别、置信度和持续时间生成业务事件。</li>\n<li>Worker 将事件写入 <code>events</code>，同时把任务状态更新为 <code>completed</code> 或 <code>failed</code>。</li>\n<li>React 轮询 <code>GET /api/v1/jobs/{id}</code>，完成后刷新事件列表。</li>\n</ol>\n<h2 id=\"三nginx系统的统一入口\">三、Nginx：系统的统一入口</h2>\n<h3 id=\"1-nginx-在本系统中的作用\">1. Nginx 在本系统中的作用</h3>\n<p>Nginx 位于浏览器和 Rust API 之间，主要解决四个问题：</p>\n<ul>\n<li><strong>静态资源服务</strong>：直接返回 React 构建产物，不让 Rust API 处理 JS、CSS 和图片。</li>\n<li><strong>反向代理</strong>：将 <code>/api/</code> 请求转发给内部服务 <code>api:8080</code>。</li>\n<li><strong>统一访问地址</strong>：浏览器只需要访问同一个域名和端口，不需要知道后端容器地址。</li>\n<li><strong>媒体文件访问</strong>：从共享目录返回视频或证据文件，并设置访问缓存策略。</li>\n</ul>\n<p>当前 Nginx 并不是单独的 Compose 服务，而是通过 <code>frontend/Dockerfile</code> 进入前端运行镜像：构建阶段生成 <code>dist</code>，运行阶段使用 <code>nginx:1.27-alpine</code> 提供页面和代理。</p>\n<h3 id=\"2-nginx-请求示例\">2. Nginx 请求示例</h3>\n<pre><code class=\"language-text\">浏览器请求：POST /api/v1/videos/upload\n        ↓\nNginx 匹配 location /api/\n        ↓\nDocker 内部转发：http://api:8080/api/v1/videos/upload\n        ↓\nRust API 保存文件并返回 job_id\n</code></pre>\n<p>Nginx 的价值在于稳定接口边界：API 将来可以从单实例扩展为多个实例，前端仍然请求 <code>/api/...</code>。如果需要扩容，可进一步配置 <code>upstream api_servers</code>，但视频 Worker 的扩容应通过增加 Worker 容器数量完成，而不是让 Nginx 直接参与任务调度。</p>\n<h2 id=\"四mysql系统的事实来源和持久化中心\">四、MySQL：系统的事实来源和持久化中心</h2>\n<h3 id=\"1-mysql-保存什么\">1. MySQL 保存什么</h3>\n<p>MySQL 保存系统中需要长期查询、审核和追踪的事实：</p>\n<ul>\n<li>视频处理任务的名称、时长、状态、进度和来源地址；</li>\n<li>由检测和规则引擎生成的事件及证据；</li>\n<li>事件规则、目标类别、阈值和规则版本；</li>\n<li>任务与事件之间的关联关系；</li>\n<li>删除时间、创建时间和更新时间等审计所需信息。</li>\n</ul>\n<p>视频文件本身不放在 MySQL 中。当前实现将视频写入共享卷 <code>media_data</code>，在 <code>video_jobs.source_uri</code> 中保存路径。生产环境可以把文件替换为对象存储 URI，但数据库仍只保存元数据和地址。</p>\n<h3 id=\"2-核心表结构\">2. 核心表结构</h3>\n<h4 id=\"videojobs视频任务表\"><code>video_jobs</code>：视频任务表</h4>\n<table>\n<thead>\n<tr>\n<th>字段</th>\n<th>类型</th>\n<th>作用</th>\n</tr>\n</thead>\n<tbody><tr>\n<td><code>id</code></td>\n<td><code>CHAR(36)</code></td>\n<td>UUID 主键，标识一次处理任务</td>\n</tr>\n<tr>\n<td><code>filename</code></td>\n<td><code>VARCHAR(255)</code></td>\n<td>原始或清理后的视频文件名</td>\n</tr>\n<tr>\n<td><code>duration_ms</code></td>\n<td><code>BIGINT UNSIGNED</code></td>\n<td>视频时长，单位毫秒</td>\n</tr>\n<tr>\n<td><code>status</code></td>\n<td><code>VARCHAR(32)</code></td>\n<td><code>pending</code>、<code>processing</code>、<code>completed</code>、<code>failed</code>、<code>cancelled</code></td>\n</tr>\n<tr>\n<td><code>progress</code></td>\n<td><code>TINYINT UNSIGNED</code></td>\n<td>处理进度，通常为 0–100</td>\n</tr>\n<tr>\n<td><code>source_uri</code></td>\n<td><code>TEXT</code></td>\n<td>视频文件路径或对象存储地址</td>\n</tr>\n<tr>\n<td><code>deleted_at</code></td>\n<td><code>DATETIME</code></td>\n<td>软删除时间，空值表示有效</td>\n</tr>\n<tr>\n<td><code>created_at</code> / <code>updated_at</code></td>\n<td><code>TIMESTAMP</code></td>\n<td>创建和更新时间</td>\n</tr>\n</tbody></table>\n<h4 id=\"events视觉事件表\"><code>events</code>：视觉事件表</h4>\n<table>\n<thead>\n<tr>\n<th>字段</th>\n<th>类型</th>\n<th>作用</th>\n</tr>\n</thead>\n<tbody><tr>\n<td><code>id</code></td>\n<td><code>CHAR(36)</code></td>\n<td>事件 UUID</td>\n</tr>\n<tr>\n<td><code>job_id</code></td>\n<td><code>CHAR(36)</code></td>\n<td>外键，关联 <code>video_jobs.id</code></td>\n</tr>\n<tr>\n<td><code>event_type</code></td>\n<td><code>VARCHAR(128)</code></td>\n<td>业务事件，例如 <code>person_stay</code></td>\n</tr>\n<tr>\n<td><code>start_time_ms</code> / <code>end_time_ms</code></td>\n<td><code>BIGINT UNSIGNED</code></td>\n<td>事件在视频中的时间范围</td>\n</tr>\n<tr>\n<td><code>severity</code></td>\n<td><code>VARCHAR(32)</code></td>\n<td>风险等级，如 <code>high</code>、<code>medium</code></td>\n</tr>\n<tr>\n<td><code>status</code></td>\n<td><code>VARCHAR(32)</code></td>\n<td><code>unreviewed</code>、<code>confirmed</code>、<code>ignored</code></td>\n</tr>\n<tr>\n<td><code>confidence</code></td>\n<td><code>FLOAT</code></td>\n<td>事件置信度</td>\n</tr>\n<tr>\n<td><code>objects_json</code></td>\n<td><code>JSON</code></td>\n<td>目标类别、边界框、跟踪 ID 等检测结果</td>\n</tr>\n<tr>\n<td><code>evidence_json</code></td>\n<td><code>JSON</code></td>\n<td>帧地址、时间点或证据片段信息</td>\n</tr>\n<tr>\n<td><code>analysis_json</code></td>\n<td><code>JSON</code></td>\n<td>规则或大模型生成的摘要、建议</td>\n</tr>\n<tr>\n<td><code>rule_version</code></td>\n<td><code>VARCHAR(64)</code></td>\n<td>生成事件时使用的规则版本</td>\n</tr>\n<tr>\n<td><code>prompt_version</code></td>\n<td><code>VARCHAR(64)</code></td>\n<td>大模型提示词版本，可为空</td>\n</tr>\n<tr>\n<td><code>detector_version</code></td>\n<td><code>VARCHAR(64)</code></td>\n<td>检测器版本，如 <code>yolov8n</code></td>\n</tr>\n</tbody></table>\n<h4 id=\"eventrules事件规则配置表\"><code>event_rules</code>：事件规则配置表</h4>\n<table>\n<thead>\n<tr>\n<th>字段</th>\n<th>类型</th>\n<th>作用</th>\n</tr>\n</thead>\n<tbody><tr>\n<td><code>event_type</code></td>\n<td><code>VARCHAR(128)</code></td>\n<td>主键，事件类型</td>\n</tr>\n<tr>\n<td><code>class_name</code></td>\n<td><code>VARCHAR(128)</code></td>\n<td>关注的目标类别，如 <code>person</code></td>\n</tr>\n<tr>\n<td><code>min_confidence</code></td>\n<td><code>FLOAT</code></td>\n<td>最低置信度阈值</td>\n</tr>\n<tr>\n<td><code>min_duration_ms</code></td>\n<td><code>BIGINT UNSIGNED</code></td>\n<td>最低持续时间</td>\n</tr>\n<tr>\n<td><code>version</code></td>\n<td><code>VARCHAR(64)</code></td>\n<td>规则版本</td>\n</tr>\n<tr>\n<td><code>updated_at</code></td>\n<td><code>TIMESTAMP</code></td>\n<td>最近修改时间</td>\n</tr>\n</tbody></table>\n<h3 id=\"3-表关系和索引\">3. 表关系和索引</h3>\n<pre><code class=\"language-text\">video_jobs 1 ─────────── N events\n                         │\nevent_rules 按 event_type 提供生成规则\n</code></pre>\n<p>当前迁移文件中定义了以下关键索引：</p>\n<pre><code class=\"language-sql\">INDEX idx_video_jobs_status (status),\nINDEX idx_video_jobs_created_at (created_at),\nINDEX idx_events_type_time (event_type, start_time_ms),\nINDEX idx_events_status (status)\n</code></pre>\n<p>例如查询最近的待复核事件：</p>\n<pre><code class=\"language-sql\">SELECT id, job_id, event_type, start_time_ms, severity, confidence\nFROM events\nWHERE status = &#39;unreviewed&#39;\nORDER BY created_at DESC\nLIMIT 50;\n</code></pre>\n<p><code>status</code> 索引帮助缩小扫描范围；如果未来经常按“事件类型 + 时间范围”检索，则 <code>idx_events_type_time</code> 可以直接服务这类查询。索引并非越多越好，因为插入和更新时也要维护索引。</p>\n<h2 id=\"五redis异步任务队列与短期状态\">五、Redis：异步任务队列与短期状态</h2>\n<h3 id=\"1-为什么需要-redis\">1. 为什么需要 Redis</h3>\n<p>Redis 在这个项目中用于实现“异步视频分析”。\n视频分析包含抽帧、YOLO 识别、规则判断和事件生成，通常比较耗时。如果 API 在接收视频后同步完成这些操作，前端请求会一直等待，多个视频同时上传时 API 也容易被占满。\n使用 Redis 后，API 只需快速完成三件事：</p>\n<ol>\n<li>保存视频文件；</li>\n<li>在 MySQL 创建视频任务；</li>\n<li>向 Redis 写入一条待处理任务。\n随后 API 立即返回，Worker 在后台从 Redis 获取任务并执行实际分析。</li>\n</ol>\n<pre><code>前端上传视频\n    ↓\nAPI 保存文件、创建 MySQL 任务\n    ↓\nRedis 写入待处理任务\n    ↓\nAPI 立即返回\n    ↓\nWorker 后台异步处理视频\n</code></pre>\n<p>Redis 的价值包括：</p>\n<ul>\n<li>上传接口不会被视频分析阻塞；</li>\n<li>多个视频任务可以排队处理；</li>\n<li>API 与视频分析逻辑解耦；</li>\n<li>可以扩展多个 Worker 并行消费任务；</li>\n<li>Worker 临时不可用时，任务仍保留在队列中等待处理。</li>\n</ul>\n<h3 id=\"2-redis-中应该保存什么\">2. Redis 中应该保存什么</h3>\n<p>Redis 不应保存视频文件，也不应保存最终事件结果。\n在当前项目中，Redis 只保存“任务通知”，即告诉 Worker：哪个视频任务需要处理。\n当前使用的 Redis Stream 名称为：vision:jobs\n消息示例：</p>\n<pre><code>{\n  &quot;job_id&quot;: &quot;7d112288-3eb7-4d2d-84e4-d07eed51e34c&quot;,\n  &quot;attempt&quot;: 0\n}\n</code></pre>\n<table>\n<thead>\n<tr>\n<th>字段</th>\n<th>作用</th>\n</tr>\n</thead>\n<tbody><tr>\n<td><code>job_id</code></td>\n<td>对应 MySQL <code>video_jobs.id</code>，Worker 用它查询视频路径和任务信息</td>\n</tr>\n<tr>\n<td><code>attempt</code></td>\n<td>当前处理尝试次数，用于后续失败重试机制</td>\n</tr>\n</tbody></table>\n<h2 id=\"六docker把服务网络和数据组织起来\">六、Docker：把服务、网络和数据组织起来</h2>\n<h3 id=\"1-服务组成\">1. 服务组成</h3>\n<p>当前 Compose 服务关系如下：</p>\n<table>\n<thead>\n<tr>\n<th>服务</th>\n<th>作用</th>\n<th>对外端口</th>\n</tr>\n</thead>\n<tbody><tr>\n<td><code>frontend</code></td>\n<td>React 构建产物 + Nginx</td>\n<td><code>8088:80</code></td>\n</tr>\n<tr>\n<td><code>api</code></td>\n<td>Rust HTTP API</td>\n<td><code>8080:8080</code></td>\n</tr>\n<tr>\n<td><code>worker</code></td>\n<td>Rust 后台任务进程</td>\n<td>无</td>\n</tr>\n<tr>\n<td><code>yolo</code></td>\n<td>YOLOv8n 推理服务</td>\n<td><code>9000:9000</code></td>\n</tr>\n<tr>\n<td><code>mysql</code></td>\n<td>MySQL 数据库</td>\n<td>默认不直接暴露</td>\n</tr>\n<tr>\n<td><code>redis</code></td>\n<td>Redis Stream 队列</td>\n<td>默认不直接暴露</td>\n</tr>\n</tbody></table>\n<p><code>api</code> 和 <code>worker</code> 使用同一个 Rust 镜像，通过 <code>WORKER_MODE=1</code> 区分启动行为；API 监听 <code>8080</code>，Worker 进入 Redis 消费循环。</p>\n<h3 id=\"2-compose-配置解析\">2. Compose 配置解析</h3>\n<pre><code class=\"language-yaml\">api:\n  environment:\n    DATABASE_URL: mysql://vision:password@mysql:3306/vision_events\n    REDIS_URL: redis://redis:6379\n    YOLO_URL: http://yolo:9000\n  volumes:\n    - media_data:/app/media\n  depends_on:\n    mysql:\n      condition: service_healthy\n    redis:\n      condition: service_healthy\n</code></pre>\n<p>这里有三个重点：</p>\n<ol>\n<li>容器内使用服务名 <code>mysql</code>、<code>redis</code>、<code>yolo</code>，不能写宿主机 <code>localhost</code>。</li>\n<li><code>depends_on</code> 只控制启动顺序和健康条件，不代表业务接口一定成功，仍需检查日志和健康接口。</li>\n<li><code>media_data</code> 同时挂载给 API、Worker 和前端，保证上传文件、分析进程和媒体访问使用同一份数据。</li>\n</ol>\n<p>MySQL 使用 <code>mysql_data:/var/lib/mysql</code>，这是持久化的关键。如果只使用容器可写层，删除或重建容器后数据库数据会丢失。YOLO 模型则使用 <code>yolo_models</code> 缓存，避免每次重建容器都重新下载权重。</p>\n<h3 id=\"3-启动与验证\">3. 启动与验证</h3>\n<pre><code class=\"language-powershell\">cd D:\\vision-analysis-agent\ndocker compose config\ndocker compose up -d\ndocker compose ps\ndocker compose logs -f api worker\n</code></pre>\n<p>建议按以下顺序排查：</p>\n<ol>\n<li><code>docker compose ps</code> 确认容器是否运行。</li>\n<li>检查 MySQL 和 Redis 的 healthcheck。</li>\n<li>访问 <code>http://localhost:8088</code>，确认 Nginx 和前端可用。</li>\n<li>访问 <code>http://localhost:8080/health</code>，确认 API 可用。</li>\n<li>上传视频，确认 MySQL 出现任务记录、Redis 出现 Stream 消息。</li>\n<li>查看 Worker 日志，确认抽帧、YOLO 调用和事件写入完成。</li>\n<li>在前端确认任务状态、事件详情和审核状态一致。</li>\n</ol>\n<h2 id=\"七异常处理与运维重点\">七、异常处理与运维重点</h2>\n<h3 id=\"1-常见故障定位\">1. 常见故障定位</h3>\n<table>\n<thead>\n<tr>\n<th>现象</th>\n<th>优先检查</th>\n</tr>\n</thead>\n<tbody><tr>\n<td>页面打不开</td>\n<td><code>frontend</code> 容器、Nginx 配置、8088 端口</td>\n</tr>\n<tr>\n<td>API 404/502</td>\n<td><code>/api/</code> 代理路径、<code>api:8080</code> 服务名和 API 日志</td>\n</tr>\n<tr>\n<td>视频上传失败</td>\n<td>Nginx 512 MB 限制、Axum 500 MB 限制、磁盘和 <code>media_data</code></td>\n</tr>\n<tr>\n<td>任务一直处理中</td>\n<td>Redis Stream、Worker 日志、共享媒体卷</td>\n</tr>\n<tr>\n<td>任务失败</td>\n<td><code>ffmpeg</code>、<code>YOLO_URL</code>、模型服务健康状态</td>\n</tr>\n<tr>\n<td>事件查询为空</td>\n<td>MySQL 连接、迁移是否执行、Worker 是否写入 <code>events</code></td>\n</tr>\n<tr>\n<td>重启后任务丢失</td>\n<td>是否读取 MySQL、Redis 是否配置持久化、任务是否具备重试</td>\n</tr>\n</tbody></table>\n<h3 id=\"2-安全和生产注意事项\">2. 安全和生产注意事项</h3>\n<ul>\n<li>Compose 中的开发密码只能用于本地环境，生产环境必须使用环境变量或密钥管理系统。</li>\n<li>MySQL 和 Redis 不应直接暴露公网，优先只加入内部 Docker 网络。</li>\n<li>上传文件名必须清理，不能直接使用用户输入拼接路径。</li>\n<li>生产环境应限制视频大小、视频格式、并发任务数和单任务运行时长。</li>\n<li>MySQL 应有定期备份；媒体文件应使用可靠对象存储或备份策略。</li>\n<li>Redis 生产版需要明确持久化、重试、死信和监控方案。</li>\n<li>需要记录 <code>job_id</code>、请求 ID、Worker 日志和模型版本，方便从一次上传追踪到最终事件。</li>\n</ul>\n<h2 id=\"八总结\">八、总结</h2>\n<p>Vision Analysis Agent 的核心架构可以概括为：<strong>Nginx 负责入口，Rust API 负责接入，Redis 负责排队，Worker 负责计算，MySQL 负责落库，Docker 负责把这些服务稳定地组织起来。</strong></p>\n<p>其中最重要的设计不是某一条命令，而是职责分离：API 不被视频分析阻塞，Redis 不承担最终数据，MySQL 不存放大文件，Worker 不直接面对浏览器，Nginx 不承载业务逻辑。理解这条边界，就能更准确地进行开发、部署、故障排查和后续扩容。</p>\n<h2 id=\"参考资料\">参考资料</h2>\n<ul>\n<li><a href=\"https://docs.docker.com/manuals/\">Docker Documentation</a></li>\n<li><a href=\"https://nginx.org/en/docs/\">Nginx Documentation</a></li>\n<li><a href=\"https://redis.io/docs/latest/\">Redis Documentation</a></li>\n<li><a href=\"https://dev.mysql.com/doc/refman/8.4/en/\">MySQL 8.4 Reference Manual</a></li>\n</ul>\n",
  "headings": [
    {
      "depth": 2,
      "slug": "一本次学习的核心结论",
      "text": "一、本次学习的核心结论"
    },
    {
      "depth": 2,
      "slug": "二整体架构与一次请求的完整链路",
      "text": "二、整体架构与一次请求的完整链路"
    },
    {
      "depth": 2,
      "slug": "三nginx系统的统一入口",
      "text": "三、Nginx：系统的统一入口"
    },
    {
      "depth": 3,
      "slug": "1-nginx-在本系统中的作用",
      "text": "1. Nginx 在本系统中的作用"
    },
    {
      "depth": 3,
      "slug": "2-nginx-请求示例",
      "text": "2. Nginx 请求示例"
    },
    {
      "depth": 2,
      "slug": "四mysql系统的事实来源和持久化中心",
      "text": "四、MySQL：系统的事实来源和持久化中心"
    },
    {
      "depth": 3,
      "slug": "1-mysql-保存什么",
      "text": "1. MySQL 保存什么"
    },
    {
      "depth": 3,
      "slug": "2-核心表结构",
      "text": "2. 核心表结构"
    },
    {
      "depth": 4,
      "slug": "videojobs视频任务表",
      "text": "videojobs：视频任务表"
    },
    {
      "depth": 4,
      "slug": "events视觉事件表",
      "text": "events：视觉事件表"
    },
    {
      "depth": 4,
      "slug": "eventrules事件规则配置表",
      "text": "eventrules：事件规则配置表"
    },
    {
      "depth": 3,
      "slug": "3-表关系和索引",
      "text": "3. 表关系和索引"
    },
    {
      "depth": 2,
      "slug": "五redis异步任务队列与短期状态",
      "text": "五、Redis：异步任务队列与短期状态"
    },
    {
      "depth": 3,
      "slug": "1-为什么需要-redis",
      "text": "1. 为什么需要 Redis"
    },
    {
      "depth": 3,
      "slug": "2-redis-中应该保存什么",
      "text": "2. Redis 中应该保存什么"
    },
    {
      "depth": 2,
      "slug": "六docker把服务网络和数据组织起来",
      "text": "六、Docker：把服务、网络和数据组织起来"
    },
    {
      "depth": 3,
      "slug": "1-服务组成",
      "text": "1. 服务组成"
    },
    {
      "depth": 3,
      "slug": "2-compose-配置解析",
      "text": "2. Compose 配置解析"
    },
    {
      "depth": 3,
      "slug": "3-启动与验证",
      "text": "3. 启动与验证"
    },
    {
      "depth": 2,
      "slug": "七异常处理与运维重点",
      "text": "七、异常处理与运维重点"
    },
    {
      "depth": 3,
      "slug": "1-常见故障定位",
      "text": "1. 常见故障定位"
    },
    {
      "depth": 3,
      "slug": "2-安全和生产注意事项",
      "text": "2. 安全和生产注意事项"
    },
    {
      "depth": 2,
      "slug": "八总结",
      "text": "八、总结"
    },
    {
      "depth": 2,
      "slug": "参考资料",
      "text": "参考资料"
    }
  ]
} satisfies DiaryArticle;
