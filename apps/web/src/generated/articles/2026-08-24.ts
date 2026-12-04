import type { DiaryArticle } from '../../features/diary/diary-types';

export default {
  "wordCount": 4039,
  "readingMinutes": 14,
  "id": "2026-08-24",
  "title": "8/17–8/23 技术学习总结：Nginx、MySQL、Redis 与 Docker",
  "description": "总结 8 月 17 日至 23 日对 Nginx、MySQL、Redis 和 Docker 的学习，补充 Markdown 写作规范，",
  "publishedAt": "2026-08-24",
  "draft": false,
  "html": "<h3 id=\"本周学习主题\">本周学习主题</h3>\n<p>本周围绕 Nginx、MySQL、Redis 和 Docker 四项技术展开学习，同时补充 Markdown 文档写作与代码展示规范。学习重点不只是记住命令和概念，而是理解每项技术解决什么问题、应该保存什么数据、如何与其他服务配合，以及出现故障时应该从哪里排查。</p>\n<h2 id=\"一本周的学习收获\">一、本周的学习收获</h2>\n<p>这周学习下来，我对四项技术的分工有了更具体的认识。Nginx 主要解决请求入口、静态资源和反向代理的问题；MySQL 负责保存需要长期查询的数据，并通过索引、事务和日志保证数据能够被正确使用；Redis 更适合缓存、队列和变化较快的临时状态；Docker 则负责把不同服务的运行环境、网络和启动方式统一起来。</p>\n<p>以前看这些内容时，我容易把注意力放在命令和配置上。这次边学边整理后，开始能把命令和实际问题联系起来：为什么请求需要反向代理，为什么耗时任务要放到队列里，为什么缓存不能代替数据库，以及为什么容器重启后还需要单独考虑数据保存。</p>\n<p>另外，本周也补充了 Markdown 的写作方式。技术内容如果只是连续堆在一起，后面很难复习和查找；使用合适的标题、代码块、表格和流程图，可以让学习过程和代码示例更容易被别人理解，同时主要是方便自己回看。</p>\n<h2 id=\"二技术一nginx\">二、技术一：Nginx</h2>\n<h3 id=\"1-从-http-服务理解-nginx\">1. 从 HTTP 服务理解 Nginx</h3>\n<p>浏览器输入 URL 后，需要有一个对外提供 HTTP 服务的进程接收请求，再返回 HTML、JavaScript、图片或 JSON。Nginx 可以作为 HTTP 服务器直接返回静态文件，也可以作为反向代理把动态请求转给后端应用。</p>\n<pre><code class=\"language-text\">浏览器\n    │  GET /index.html\n    ▼\nNginx\n    ├── 静态文件：直接读取 /var/www/index.html\n    └── 动态请求：转发给 Rust API\n</code></pre>\n<p>如果所有请求都由业务应用处理，后端就需要同时负责业务逻辑、数据库访问和大量静态资源。将静态文件和动态请求分开，可以让业务服务更专注于登录、任务和数据处理。</p>\n<h3 id=\"2-反向代理示例解析\">2. 反向代理示例解析</h3>\n<pre><code class=\"language-nginx\">server {\n    listen 80;\n    server_name example.com;\n\n    location / {\n        root /usr/share/nginx/html;\n        try_files $uri $uri/ /index.html;\n    }\n\n    location /api/ {\n        proxy_pass http://api:8080;\n        proxy_set_header Host $host;\n        proxy_set_header X-Real-IP $remote_addr;\n        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;\n    }\n}\n</code></pre>\n<p>这段配置可以这样理解：</p>\n<ol>\n<li><code>listen 80</code> 让 Nginx 监听 HTTP 端口。</li>\n<li><code>location /</code> 处理普通页面请求，从静态目录读取前端资源；<code>try_files</code> 适合单页应用的前端路由回退。</li>\n<li><code>location /api/</code> 匹配 API 请求，并将请求转发到 Docker 网络中的 <code>api:8080</code>。</li>\n<li><code>proxy_set_header</code> 把原始主机和客户端地址传给后端，便于日志、审计和问题排查。</li>\n</ol>\n<p>前端只需要请求 <code>/api/v1/videos/upload</code>，不需要知道 Rust API 的内部端口。以后 API 换机器、换端口或增加副本时，浏览器端的请求路径仍然可以保持稳定。</p>\n<h3 id=\"3-负载均衡与并发模型\">3. 负载均衡与并发模型</h3>\n<p>Nginx 还可以将请求分配给多个后端实例：</p>\n<pre><code class=\"language-nginx\">upstream api_servers {\n    server api-1:8080;\n    server api-2:8080;\n}\n\nserver {\n    listen 80;\n\n    location /api/ {\n        proxy_pass http://api_servers;\n    }\n}\n</code></pre>\n<p>这里的 <code>upstream</code> 定义了后端服务组，Nginx 默认可以使用轮询方式分发请求。</p>\n<p>本周还了解了 Nginx 的 Master/Worker 模型：Master 负责读取配置、管理 Worker 和处理重载；Worker 负责实际接收和处理连接。这样可以在不中断已有连接的情况下完成配置更新，也能通过多个 Worker 处理并发请求。</p>\n<h2 id=\"三技术二mysql\">三、技术二：MySQL</h2>\n<h3 id=\"1-从数据页到索引\">1. 从数据页到索引</h3>\n<p>本周对 MySQL 的理解从“保存几张表”进一步深入到存储引擎如何组织数据。InnoDB 会以数据页为基本单位读写数据，Buffer Pool 用来缓存热点页，索引则帮助数据库减少无效扫描。</p>\n<p>MySQL 常用 B+ 树索引，主要原因是它的非叶子节点只保存键和指针，能够在一个节点中放入更多索引项；叶子节点按顺序连接，既适合等值查询，也适合范围查询和排序。</p>\n<pre><code class=\"language-sql\">CREATE TABLE video_jobs (\n    id BIGINT PRIMARY KEY AUTO_INCREMENT,\n    filename VARCHAR(255) NOT NULL,\n    status VARCHAR(32) NOT NULL,\n    created_at DATETIME NOT NULL,\n    INDEX idx_status_created (status, created_at)\n);\n\nSELECT id, filename, status\nFROM video_jobs\nWHERE status = &#39;processing&#39;\nORDER BY created_at DESC\nLIMIT 20;\n</code></pre>\n<p><code>idx_status_created</code> 是联合索引。查询先按 <code>status</code> 筛选，再按 <code>created_at</code> 排序，能够减少扫描范围。索引不是越多越好，因为写入时需要同步维护索引，并且索引也会占用内存和磁盘空间。</p>\n<h3 id=\"2-事务与日志的分工\">2. 事务与日志的分工</h3>\n<p>本周重点理解了 Undo Log、Redo Log 和 Binlog 的区别：</p>\n<ul>\n<li><strong>Undo Log</strong>：保存修改前的信息，用于回滚事务和支持 MVCC。</li>\n<li><strong>Redo Log</strong>：记录数据页的物理修改，保证数据库崩溃恢复时能够重做已经提交的操作。</li>\n<li><strong>Binlog</strong>：记录逻辑层面的变更事件，常用于主从复制和增量恢复。</li>\n</ul>\n<p>例如创建任务时，任务记录和任务状态不应出现明显不一致，可以使用事务：</p>\n<pre><code class=\"language-sql\">START TRANSACTION;\n\nINSERT INTO video_jobs (filename, status, created_at)\nVALUES (&#39;demo.mp4&#39;, &#39;pending&#39;, NOW());\n\nINSERT INTO job_events (job_id, event_type, status)\nVALUES (LAST_INSERT_ID(), &#39;job_created&#39;, &#39;recorded&#39;);\n\nCOMMIT;\n</code></pre>\n<p>如果中间步骤失败，应执行 <code>ROLLBACK</code>，而不是让前端自行猜测数据库到底完成了哪一步。实际项目中还需要根据表结构、隔离级别和并发场景继续验证事务边界。</p>\n<h3 id=\"3-事务如何避免库存超卖一个通用例子\">3. 事务如何避免库存超卖：一个通用例子</h3>\n<pre><code class=\"language-sql\">START TRANSACTION;\n\nSELECT stock\nFROM products\nWHERE id = 1\nFOR UPDATE;\n\nUPDATE products\nSET stock = stock - 1\nWHERE id = 1 AND stock &gt; 0;\n\nCOMMIT;\n</code></pre>\n<p><code>FOR UPDATE</code> 会锁定需要修改的行，让并发事务按顺序处理；<code>stock &gt; 0</code> 又是最后一道业务条件检查。视频任务虽然不是库存场景，但相同的思路适用于“同一个任务只能被一个 Worker 抢到”或“同一个事件不能重复确认”等问题。</p>\n<h2 id=\"四技术三redis\">四、技术三：Redis</h2>\n<h3 id=\"1-数据结构与使用场景\">1. 数据结构与使用场景</h3>\n<p>本周学习了 Redis 常见数据结构，并将它们与项目场景对应起来：</p>\n<table>\n<thead>\n<tr>\n<th>数据结构</th>\n<th>常用场景</th>\n<th>视频平台中的可能用途</th>\n</tr>\n</thead>\n<tbody><tr>\n<td>String</td>\n<td>简单值、计数器、过期缓存</td>\n<td>任务进度、限流计数、去重标记</td>\n</tr>\n<tr>\n<td>Hash</td>\n<td>一组字段</td>\n<td>保存任务的临时状态</td>\n</tr>\n<tr>\n<td>List</td>\n<td>简单队列</td>\n<td>轻量级任务等待队列</td>\n</tr>\n<tr>\n<td>Set</td>\n<td>去重和集合运算</td>\n<td>用户权限、已处理任务集合</td>\n</tr>\n<tr>\n<td>Sorted Set</td>\n<td>带分值排序</td>\n<td>延迟任务、按优先级处理</td>\n</tr>\n<tr>\n<td>Stream</td>\n<td>可追踪的消息流</td>\n<td>视频处理任务和消费记录</td>\n</tr>\n</tbody></table>\n<p>简单的缓存示例：</p>\n<pre><code class=\"language-text\">SET video:job:job_001:progress &quot;45&quot; EX 3600\nGET video:job:job_001:progress\n</code></pre>\n<p><code>EX 3600</code> 表示让进度在一小时后自动过期，避免临时数据无限占用内存。但过期只是清理机制，不代表任务最终结果已经保存；最终状态仍应写回 MySQL。</p>\n<h3 id=\"2-为什么视频处理需要异步队列\">2. 为什么视频处理需要异步队列</h3>\n<p>视频上传后通常还要抽帧、检测、跟踪、规则判断，甚至调用大模型。如果 API 一直等待完整处理结束，用户会长时间占用一个 HTTP 请求，超时后也很难判断任务是否已经执行了一部分。</p>\n<p>更合理的流程是：</p>\n<pre><code class=\"language-text\">API 创建任务\n    ↓\nRedis Stream / 队列\n    ↓\nWorker 消费任务\n    ↓\n更新处理进度\n    ↓\nMySQL 保存最终状态和事件\n</code></pre>\n<p>任务消息需要包含足够的信息，而不是只有一句“处理这个视频”：</p>\n<pre><code class=\"language-json\">{\n  &quot;job_id&quot;: &quot;job_001&quot;,\n  &quot;source_uri&quot;: &quot;/media/videos/demo.mp4&quot;,\n  &quot;detector_version&quot;: &quot;mock-v1&quot;,\n  &quot;rule_version&quot;: &quot;rule-v1&quot;,\n  &quot;created_at&quot;: &quot;2026-08-23T10:20:00Z&quot;\n}\n</code></pre>\n<p>Worker 取到消息后，先根据 <code>job_id</code> 查询 MySQL，确认任务没有完成或取消，再将状态改为 <code>processing</code>。成功后写入事件并改为 <code>completed</code>；失败后记录错误原因，再根据重试次数决定是否重新投递。</p>\n<h3 id=\"3-redis-可靠性边界\">3. Redis 可靠性边界</h3>\n<p>本周也认识到，“使用队列”不等于“任务一定可靠”。后续需要继续考虑：</p>\n<ul>\n<li>消费者组和消息确认，避免消息被取走后直接丢失。</li>\n<li>Worker 中途退出时，任务能否重新被领取。</li>\n<li>失败重试是否有上限，反复失败的任务是否进入死信队列。</li>\n<li>同一个任务重复消费时，是否具备幂等性。</li>\n<li>用户取消任务后，Worker 是否会检查取消状态。</li>\n<li>Redis 暂时不可用时，API 应该返回什么错误，是否允许稍后重试。</li>\n</ul>\n<p>例如，任务开始处理前可以用数据库条件更新控制抢占：</p>\n<pre><code class=\"language-sql\">UPDATE video_jobs\nSET status = &#39;processing&#39;, started_at = NOW()\nWHERE id = ? AND status = &#39;queued&#39;;\n</code></pre>\n<p>只有更新成功的 Worker 才能继续处理任务。这样即使消息重复投递，也不会让两个 Worker 同时执行同一个处于 <code>queued</code> 状态的任务。</p>\n<h3 id=\"4-缓存问题的基本认识\">4. 缓存问题的基本认识</h3>\n<p>缓存击穿、缓存雪崩和缓存穿透都可能影响系统稳定性：</p>\n<ul>\n<li><strong>缓存击穿</strong>：某个热点键突然失效，大量请求同时访问数据库。</li>\n<li><strong>缓存雪崩</strong>：大量键在相近时间过期，数据库瞬间承受高压力。</li>\n<li><strong>缓存穿透</strong>：查询大量不存在的数据，缓存和数据库都被反复访问。</li>\n</ul>\n<p>对应的常见处理方式包括热点数据加互斥锁、过期时间增加随机值、对空结果短暂缓存，以及对输入参数做校验。当前视频平台主要使用 Redis 做异步任务和临时进度，缓存策略需要等真实查询场景稳定后再细化。</p>\n<h2 id=\"五技术四docker\">五、技术四：Docker</h2>\n<h3 id=\"1-镜像容器和-dockerfile\">1. 镜像、容器和 Dockerfile</h3>\n<p>Docker 的价值不只是“把程序打包后部署”，更重要的是将代码、运行时、依赖和启动方式描述清楚，使开发、测试和部署环境更接近。</p>\n<p>可以把镜像理解为模板，把容器理解为镜像启动后的运行实例：同一个镜像可以创建多个容器，每个容器有自己的进程、网络和文件系统视图。</p>\n<pre><code class=\"language-dockerfile\">FROM rust:1.85 AS builder\nWORKDIR /app\nCOPY backend/ .\nRUN cargo build --release\n\nFROM debian:bookworm-slim\nWORKDIR /app\nCOPY --from=builder /app/target/release/backend /app/backend\nEXPOSE 8080\nCMD [&quot;/app/backend&quot;]\n</code></pre>\n<p>这是一个多阶段构建示例。第一阶段负责编译，第二阶段只复制最终可执行文件，不把 Rust 编译器和完整源码带入运行镜像，可以减小镜像体积并降低运行环境复杂度。</p>\n<h3 id=\"2-compose-如何组织多服务\">2. Compose 如何组织多服务</h3>\n<pre><code class=\"language-yaml\">services:\n  api:\n    build: ./apps/api\n    environment:\n      DATABASE_URL: mysql://app:password@mysql:3306/video\n      REDIS_URL: redis://redis:6379\n    depends_on:\n      mysql:\n        condition: service_healthy\n      redis:\n        condition: service_started\n\n  mysql:\n    image: mysql:8.4\n    environment:\n      MYSQL_DATABASE: video\n      MYSQL_USER: app\n      MYSQL_PASSWORD: password\n      MYSQL_ROOT_PASSWORD: root-password\n    volumes:\n      - mysql_data:/var/lib/mysql\n\n  redis:\n    image: redis:7\n\nvolumes:\n  mysql_data:\n</code></pre>\n<p>这里的关键点是：容器之间使用服务名连接，例如 API 连接 <code>mysql:3306</code> 和 <code>redis:6379</code>，而不是依赖宿主机的 <code>localhost</code>。<code>mysql_data</code> 是数据卷，容器重新创建后，数据库数据仍可以保留。</p>\n<p>实际项目中还应把密码放到 <code>.env</code> 或密钥管理系统，并将 <code>.env</code> 加入 <code>.gitignore</code>；<code>.dockerignore</code> 则应排除 <code>.git</code>、<code>node_modules</code>、构建产物和敏感配置，避免把不必要或不应公开的内容打进镜像。</p>\n<h3 id=\"3-docker-网络与数据持久化\">3. Docker 网络与数据持久化</h3>\n<p>视频平台的服务关系可以简化为：</p>\n<pre><code class=\"language-text\">nginx\n  ├── frontend\n  └── api ─── mysql\n          └── redis\n\nworker ─── mysql\n        └── redis\n</code></pre>\n<p>浏览器只访问 Nginx 对外暴露的端口；Nginx 通过 Compose 网络访问 API；API 和 Worker 通过内部网络访问 MySQL、Redis。MySQL 和 Redis 不必全部暴露到公网，这样可以减少外部攻击面。</p>\n<p>还需要区分两种数据：</p>\n<ul>\n<li>MySQL 任务和事件数据需要数据卷或独立数据库保证持久化。</li>\n<li>视频、截图和短片段不适合直接放入数据库，应该使用文件目录、对象存储或独立媒体存储，并在 MySQL 中保存地址和元数据。</li>\n</ul>\n<h3 id=\"4-compose-的验证顺序\">4. Compose 的验证顺序</h3>\n<p>容器显示 <code>Up</code> 只能说明进程暂时启动，不能证明业务完整可用。本周形成的排查顺序是：</p>\n<ol>\n<li>检查容器是否启动。</li>\n<li>检查 MySQL、Redis 健康状态。</li>\n<li>检查 Nginx 是否能访问 API。</li>\n<li>检查 API 是否能写入 MySQL 和 Redis。</li>\n<li>检查 Worker 是否真的消费到任务。</li>\n<li>检查任务状态、事件结果和前端页面是否一致。</li>\n</ol>\n<p>这个顺序可以把“端口问题、网络问题、数据库问题、队列问题和业务问题”分开，减少只盯着前端页面排查的情况。</p>\n<h2 id=\"六markdown-文档写作与代码表达\">六、Markdown 文档写作与代码表达</h2>\n<h3 id=\"1-markdown-在技术周报中的作用\">1. Markdown 在技术周报中的作用</h3>\n<p>本周除了学习四项基础设施技术，也整理了 Markdown 的常用语法。Markdown 的价值不只是写出带格式的文字，更重要的是可以用统一、清晰、容易维护的方式记录技术过程。标题表达层级，列表表达步骤，表格表达对比，代码块表达可执行示例，引用块则适合突出结论或风险。</p>\n<p>整理技术总结时，不能只是把每天的学习内容原样拼接起来，还需要让我会看的时候快速找到三个问题的答案：本周学习了什么、形成了什么理解、下一步准备如何验证。因此本周总结按照“学习收获 → 技术分项 → 代码解析 → 综合案例 → 风险与计划”的顺序整理。</p>\n<h3 id=\"2-常用语法示例\">2. 常用语法示例</h3>\n<pre><code class=\"language-markdown\"># 一级标题\n\n## 二级标题\n\n本段说明背景，使用 **加粗文字** 突出重点，使用 `inline code` 标记命令或变量。\n\n&gt; 这是需要单独提醒读者的结论、风险或注意事项。\n\n- 第一项\n- 第二项\n\n| 技术 | 主要职责 |\n| --- | --- |\n| Redis | 队列和短期状态 |\n\n```bash\ndocker compose up -d\n</code></pre>\n<pre><code>\n这段示例中，标题用于建立文章目录和阅读路径；行内代码适合写命令、字段名和状态值；引用块适合突出结论或注意事项；表格适合展示多个技术之间的分工；代码围栏则可以保留语言标识，让阅读者更容易识别 Bash、SQL、Nginx 或 YAML 配置。\n\n### 3. 代码示例的写法\n\n技术文档中的代码不能只贴出来，还需要说明它解决什么问题、关键字段是什么、运行后会产生什么结果。例如 Docker Compose 代码中，应该解释服务名、环境变量、依赖关系和数据卷，而不是只给出一段 YAML。\n\n```sql\nSELECT id, status\nFROM video_jobs\nWHERE status = &#39;processing&#39;\nORDER BY created_at DESC\nLIMIT 20;\n</code></pre>\n<p>这条 SQL 的说明应该至少包含：查询目标是任务表，筛选条件是处理中任务，结果按创建时间倒序排列，最多返回 20 条。这样读者能够理解代码和业务含义之间的关系，也方便后续检查索引是否匹配查询条件。</p>\n<h3 id=\"4-技术文档的阅读友好性\">4. 技术文档的阅读友好性</h3>\n<p>后续写日报和周报时需要注意以下几点：</p>\n<ul>\n<li>一个标题只表达一个主题，避免在同一小节中混合多个无关概念。</li>\n<li>先写结论和作用，再写原理和细节，降低阅读门槛。</li>\n<li>代码块前说明使用场景，代码块后解释关键行。</li>\n<li>流程图只保留关键节点，避免把所有实现细节堆在一张图里。</li>\n<li>表格用于对比和归纳，不用于替代大段解释。</li>\n<li>链接和参考资料集中放在文章末尾，正文只保留必要的引用。</li>\n<li>技术名词、状态值、命令和文件名使用反引号，避免和普通文字混淆。</li>\n</ul>\n<h2 id=\"参考资料\">参考资料</h2>\n<ul>\n<li><a href=\"https://docs.docker.com/manuals/\">Docker Documentation</a></li>\n<li><a href=\"https://nginx.org/en/docs/\">Nginx Documentation</a></li>\n<li><a href=\"https://redis.io/docs/latest/\">Redis Documentation</a></li>\n<li><a href=\"https://dev.mysql.com/doc/refman/8.4/en/\">MySQL 8.4 Reference Manual</a></li>\n</ul>\n",
  "headings": [
    {
      "depth": 3,
      "slug": "本周学习主题",
      "text": "本周学习主题"
    },
    {
      "depth": 2,
      "slug": "一本周的学习收获",
      "text": "一、本周的学习收获"
    },
    {
      "depth": 2,
      "slug": "二技术一nginx",
      "text": "二、技术一：Nginx"
    },
    {
      "depth": 3,
      "slug": "1-从-http-服务理解-nginx",
      "text": "1. 从 HTTP 服务理解 Nginx"
    },
    {
      "depth": 3,
      "slug": "2-反向代理示例解析",
      "text": "2. 反向代理示例解析"
    },
    {
      "depth": 3,
      "slug": "3-负载均衡与并发模型",
      "text": "3. 负载均衡与并发模型"
    },
    {
      "depth": 2,
      "slug": "三技术二mysql",
      "text": "三、技术二：MySQL"
    },
    {
      "depth": 3,
      "slug": "1-从数据页到索引",
      "text": "1. 从数据页到索引"
    },
    {
      "depth": 3,
      "slug": "2-事务与日志的分工",
      "text": "2. 事务与日志的分工"
    },
    {
      "depth": 3,
      "slug": "3-事务如何避免库存超卖一个通用例子",
      "text": "3. 事务如何避免库存超卖：一个通用例子"
    },
    {
      "depth": 2,
      "slug": "四技术三redis",
      "text": "四、技术三：Redis"
    },
    {
      "depth": 3,
      "slug": "1-数据结构与使用场景",
      "text": "1. 数据结构与使用场景"
    },
    {
      "depth": 3,
      "slug": "2-为什么视频处理需要异步队列",
      "text": "2. 为什么视频处理需要异步队列"
    },
    {
      "depth": 3,
      "slug": "3-redis-可靠性边界",
      "text": "3. Redis 可靠性边界"
    },
    {
      "depth": 3,
      "slug": "4-缓存问题的基本认识",
      "text": "4. 缓存问题的基本认识"
    },
    {
      "depth": 2,
      "slug": "五技术四docker",
      "text": "五、技术四：Docker"
    },
    {
      "depth": 3,
      "slug": "1-镜像容器和-dockerfile",
      "text": "1. 镜像、容器和 Dockerfile"
    },
    {
      "depth": 3,
      "slug": "2-compose-如何组织多服务",
      "text": "2. Compose 如何组织多服务"
    },
    {
      "depth": 3,
      "slug": "3-docker-网络与数据持久化",
      "text": "3. Docker 网络与数据持久化"
    },
    {
      "depth": 3,
      "slug": "4-compose-的验证顺序",
      "text": "4. Compose 的验证顺序"
    },
    {
      "depth": 2,
      "slug": "六markdown-文档写作与代码表达",
      "text": "六、Markdown 文档写作与代码表达"
    },
    {
      "depth": 3,
      "slug": "1-markdown-在技术周报中的作用",
      "text": "1. Markdown 在技术周报中的作用"
    },
    {
      "depth": 3,
      "slug": "2-常用语法示例",
      "text": "2. 常用语法示例"
    },
    {
      "depth": 3,
      "slug": "4-技术文档的阅读友好性",
      "text": "4. 技术文档的阅读友好性"
    },
    {
      "depth": 2,
      "slug": "参考资料",
      "text": "参考资料"
    }
  ]
} satisfies DiaryArticle;
