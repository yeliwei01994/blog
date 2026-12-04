import type { DiaryArticle } from '../../features/diary/diary-types';

export default {
  "wordCount": 5101,
  "readingMinutes": 18,
  "id": "2026-09-04",
  "title": "9/1–9/4 周报：坤元视算重构",
  "description": "记录坤元视算项目重构、门户与文档中心优化、加载性能改进，以及 PostgreSQL 学习的复盘",
  "publishedAt": "2026-09-04",
  "draft": false,
  "html": "<h2 id=\"9194-周报\">9/1–9/4 周报</h2>\n<h3 id=\"本周心得\">本周心得</h3>\n<p>这周是第一次比较完整的接手和推进一个项目，整体过程中收获了很多，也发现了自己在项目开发和细节的方向存在不少的不足。</p>\n<p>这周主要参与了坤元视算的多项工作，周一首先对整个项目的结构目录进行了重构，随后接下来今天进行了前台门户网站的重建，文档页面的开发、控制台页面和导航头的优化、以及性能优化等。除了实现功能一起，还涉及了页面样式调整、各种小功能的实现、测试和问题修复。通过这一周的实践，我对一个项目从功能开发到页面体验，再到测试和维护的完整过程有了更深的认识。</p>\n<p>第一次接手项目时，我对项目的整体结构、业务逻辑，和现有的工能还不理解还不够深入，有些时候并没有完全理解清楚原有的代码，就直接开始修改，导致后面出现了反复调整，样式冲突，功能bug等问题，有些修改看起来只是局部调整，但实际上会影响到公共组件、导航、路由等其他页面，为了修复一个问题，可能又会引入新的问题，然后需要继续回滚，重新修改。这个过程让我意识到，接手一个项目不能只看眼前的需求，最主要先熟悉项目的结构、运行方式、模块之间的关系和设计规范。</p>\n<p>在实现一个需求时，应该先明确优先级。第一步应该先把核心功能实现并验证正确，确保基本流程能够正常运行。在这个基础上，再逐步完善前端样式、交互细节、视觉效果和不同设备的适配。如果一开始就同时关注功能、样式、动画、细节和各种情况，很容易导致开发重点不清晰，修改范围不断扩大，也会增加返工的概率。这一点也是我这周犯下的错误。后续我项目中我应该有一个明确的流程，先功能然后在实现体验，最后优化。</p>\n<p>还有就是需求一定要记清楚、理解透。不能只记住大概目标，还要明确具体的页面。很多时候问题并不是不会实现，而是对需求记忆不完整，做到后面才发现遗漏了细节，或者修改方向和最初要求不一致，最后只能重新调整。这周也是，有部分内容在开会的时候提到，但是没有及时做记录，导致后续遗忘，又要在提醒。其次就是对需求有任何的不理解，应该及时提问沟通，不要按照自己的想法先做一版，这样后续又要返工。第三就是要养成详细的记录习惯，最好的方式就需要修改的地方（截图）加上详细的语言描述。</p>\n<p>其次就是不能太全相信AI，这周的多次修改也是让我认识到了review，人工审查的重要性，每次完成一次修改、功能的新增，都不能只看目前单独修改的地方是否符合我的预期，还需要检查有没有对其他功能造成影响，这一点深有感触，codex在代码实现的能力上已经虽然说已经非常强大了，给它一个需求，它能快速准确的实现，并且自己测试。但是这部分是约束在这个功能上的，这周遇到了非常多次，如重构的时候希望整体风格替换成蓝色，codex就直接盖了一层蓝色的壳子上去，这个问题会导致后续页面缩放的时候，底色又漏了出来，修复这个问题后又导致导航的渲染消失，等等诸如此类的各种小问题。所以说，对公共样式、导航、布局、登录状态和路由相关的修改，更需要进行完整的回归检查。这周大部分时间花在就是因为修改之后没有及时、全面地查看，导致问题没有第一时间发现，后面又花了很多时间定位和修复。现在回头看，如果当时能够在每次修改后多花几分钟进行 review 和测试，很多问题其实可以提前避免。</p>\n<p>复盘本周的开发过程，自己的不足主要体现在几个方面，一是对整体的项目结构还有修改需求理解还不够充分，有时候会过早进入修改阶段。二是在实现新功能或者修改的时候，只关注局部的结果，对整体的影响考虑的不够全面。三是完成修改后的review不够仔细，活干的很粗糙也不够心细，导致一些问题没有及时发现。</p>\n<p>总的来说，这周虽然犯了不少错误，也经历了多次来回修改，但是这些问题让我对项目开发有了更加实际的认识，接下来的项目中我应该逐步改进自己的工作方式。希望把这些经验转化成后续的工作习惯，减少重复犯错，让自己的开发过程更加细致、稳定和高效。</p>\n<h3 id=\"工作内容重构坤元视算\">工作内容：重构坤元视算</h3>\n<p><strong>这周主要做了什么</strong></p>\n<p>这周主要围绕 VANTA 项目的前端重构、门户页面、文档中心、控制台功能和后端性能优化展开。第一次比较完整地接手这个项目，涉及的内容比较多，不只是单独完成某个页面，还需要同时考虑项目结构、页面之间的跳转、登录状态、接口调用、样式统一和测试验证。</p>\n<p>整体工作可以分为以下几个部分：</p>\n<h3 id=\"一项目结构调整\">一、项目结构调整</h3>\n<p><strong>1. 重新整理项目目录</strong></p>\n<p>这周首先对项目目录进行了重新整理，将原本比较分散的代码按照职责进行划分：</p>\n<pre><code class=\"language-text\">apps/web/src/app\napps/web/src/features\napps/web/src/services\napps/web/src/routing\napps/web/src/runtime\napps/web/src/styles\napps/web/src/assets\n</code></pre>\n<p>其中：</p>\n<ul>\n<li><code>app</code> 负责应用入口和页面组合；</li>\n<li><code>features</code> 负责门户、控制台等具体业务功能；</li>\n<li><code>services</code> 负责接口和会话相关逻辑；</li>\n<li><code>routing</code> 负责页面路径和跳转；</li>\n<li><code>runtime</code> 负责 React 运行时和会话上下文；</li>\n<li><code>styles</code> 负责页面样式；</li>\n<li><code>assets</code> 负责项目中的图片和 Logo 资源。</li>\n</ul>\n<p>这次调整的目的，是让不同职责的代码放到对应的位置，避免所有内容都堆在同一个目录中。项目规模变大以后，如果目录结构不清晰，后续修改功能时就很难快速找到对应的文件，也容易出现不同模块互相依赖的问题。</p>\n<p><strong>2. 增加项目结构相关说明和检查</strong></p>\n<p>除了移动文件，也补充了项目结构说明、开发 README 和结构检查。这样以后新增文件时，可以按照已有的模块边界进行放置，不需要每次重新判断应该放在哪里。</p>\n<p>这次重构过程中也遇到了一些问题，例如文件移动后部分导入路径需要同步修改，测试文件的查找路径也需要适配新的目录结构。</p>\n<h3 id=\"二vanta-门户页面重建\">二、VANTA 门户页面重建</h3>\n<p><strong>1. 重建首页和门户结构</strong></p>\n<p>这周对 VANTA 门户页面进行了比较大范围的调整，不只是简单修改颜色和文字，而是重新梳理了首页的页面结构和信息层级。</p>\n<p>主要调整了：</p>\n<ul>\n<li>首页 Hero 区域；</li>\n<li>顶部导航；</li>\n<li>产品能力展示；</li>\n<li>视频生成相关内容；</li>\n<li>价格与性能区域；</li>\n<li>快速开始入口；</li>\n<li>页脚和页面底部内容；</li>\n<li>页面中的图片和 Logo 资源。</li>\n</ul>\n<p>首页的内容需要同时满足产品介绍和用户引导两个目标，所以不能只展示技术能力，还需要让用户能够理解这个网站是什么、可以解决什么问题，以及下一步应该从哪里开始使用。</p>\n<p><strong>2. 统一视觉风格</strong></p>\n<p>根据项目现有的设计要求，对门户页面的整体视觉进行了统一：</p>\n<ul>\n<li>使用浅蓝灰色作为页面背景；</li>\n<li>使用深海军蓝作为主要标题颜色；</li>\n<li>使用品牌蓝作为按钮和操作强调色；</li>\n<li>使用白色卡片承载具体内容；</li>\n<li>统一按钮、卡片和信息模块的圆角；</li>\n<li>调整页面间距、字体大小和内容层级；</li>\n<li>对首页导航滚动后的状态进行处理。</li>\n</ul>\n<p>首页导航在首屏时保持透明叠加在内容上，向下滚动后切换成半透明的白色背景，使导航在不同背景区域中都能保持清晰。</p>\n<p><strong>3. 调整能力卡片和页面入口</strong></p>\n<p>首页能力卡片的内容和入口也进行了重新整理。不同卡片需要根据实际支持的产品能力决定跳转位置，避免用户点击后进入与当前内容不相关的页面。</p>\n<p>页面上的每一个按钮都应该有明确的目的。按钮不仅要“看起来像能点击”，还要确保点击之后的页面、功能和用户预期一致。</p>\n<h3 id=\"三seedance-20-文档中心\">三、Seedance 2.0 文档中心</h3>\n<p><strong>1. 完善文档导航</strong></p>\n<p>这周新增和完善了 Seedance 2.0 相关文档内容，目前文档导航主要按照入门和调用两个部分组织：</p>\n<pre><code class=\"language-text\">入门\n├── 产品指南\n├── 快速入门\n├── 模型列表\n└── 模型与价格\n\n调用\n├── 视频生成\n└── 接入三方工具\n</code></pre>\n<p>文档页面保留了独立的左侧导航、搜索区域和右侧正文区域，使用户可以在不同文档之间快速切换。</p>\n<p><strong>2. 优化文档页面和模型卡片</strong></p>\n<p>根据参考页面对文档布局进行了多轮调整，主要包括：</p>\n<ul>\n<li>缩小正文区域宽度；</li>\n<li>调整标题和说明文字的间距；</li>\n<li>优化面包屑和工具栏；</li>\n<li>调整 Tab 代码区；</li>\n<li>增加代码行号；</li>\n<li>调整模型信息卡片；</li>\n<li>优化文档页面在桌面端的阅读宽度；</li>\n<li>处理不同图片尺寸下的展示比例。</li>\n</ul>\n<p>文档页面和门户首页的目标不一样：首页更强调产品介绍和转化，文档则更强调信息查找和阅读效率，因此不能直接把首页的营销布局套到文档页面中。</p>\n<p><strong>3. 优化 PDF 导出</strong></p>\n<p>文档中心还增加了 PDF 导出相关处理，并修复了图片比例和导出布局问题。</p>\n<p>之前部分图片在页面中显示正常，但导出后出现比例不正确或页面布局不协调的情况。后续通过调整图片尺寸计算和导出样式，使导出的文档能够尽量保持和页面预览一致。</p>\n<p>这部分工作也让我认识到，页面上看到的效果不一定等于最终交付效果。除了浏览器中的页面，还需要关注打印、导出、不同缩放比例等实际使用场景。</p>\n<h3 id=\"四页面刷新和加载优化\">四、页面刷新和加载优化</h3>\n<p>这周主要对项目的页面加载性能进行了优化，重点处理了会话请求重复、路由加载时机以及图片资源体积较大的问题。</p>\n<p><strong>1. 会话请求去重</strong></p>\n<p>页面启动时，多个组件可能会同时触发会话初始化请求。如果每个组件都单独发起请求，就会造成重复请求，也可能因为不同请求返回的时间不一致，导致页面状态被重复更新。</p>\n<p>这次增加了会话请求去重处理：</p>\n<pre><code class=\"language-text\">第一次请求会话\n    ↓\n保存正在进行中的请求\n    ↓\n其他组件需要相同数据时复用该请求\n    ↓\n请求完成后统一返回结果\n</code></pre>\n<p>如果同一个客户端已经存在正在执行的会话请求，后续请求会直接复用之前的 Promise，不再重复发送请求。请求完成后再清理对应状态，保证下一次需要重新初始化时能够正常执行。</p>\n<p>同时还增加了超时处理，避免请求一直处于 pending 状态，导致页面长时间停留在加载阶段。</p>\n<p>这样可以减少页面刚打开时的重复请求，也能让刷新后的加载过程更加稳定。</p>\n<p><strong>2. 路由懒加载</strong></p>\n<p>项目中门户、登录、控制台和文档页面包含的内容比较多，如果一开始就加载所有页面代码，会增加首次加载的资源体积，影响页面打开速度。</p>\n<p>这次对路由加载方式进行了调整，根据用户当前访问的页面，再加载对应的页面模块。</p>\n<p>路由懒加载的好处是：</p>\n<ul>\n<li>减少首次加载时需要下载的代码；</li>\n<li>避免用户还没有访问某个页面时提前加载对应资源；</li>\n<li>让首页能够更快展示；</li>\n<li>不同页面之间的代码边界更加清晰；</li>\n<li>后续新增页面时不会明显增加首页的初始负担。</li>\n</ul>\n<p>在调整懒加载的同时，也需要检查页面直接访问、刷新访问和页面跳转是否都能正常工作，避免只在应用内部点击时正常，直接刷新某个路径时出现加载失败。</p>\n<p><strong>3. 图片资源压缩</strong></p>\n<p>项目中使用了较多页面图片、产品截图和功能展示图，原始图片文件体积比较大，会影响页面加载速度，也会增加构建产物的大小。</p>\n<p>这次对图片资源进行了压缩处理，并保留原始图片和压缩后的图片，方便后续需要时重新处理。</p>\n<p>图片压缩主要解决了：</p>\n<ul>\n<li>页面图片文件过大；</li>\n<li>首次加载时资源下载时间较长；</li>\n<li>构建产物体积较大；</li>\n<li>图片资源不方便统一管理；</li>\n<li>不同页面重复使用较大图片的问题。</li>\n</ul>\n<p>压缩过程中需要在图片质量和文件大小之间进行平衡，不能单纯追求体积越小越好。如果压缩过度，会导致图片模糊、文字截图不清晰或者页面视觉效果下降。因此需要根据图片用途分别处理，产品截图和页面装饰图使用不同的压缩标准。</p>\n<h2 id=\"学习进度\">学习进度</h2>\n<h3 id=\"postgresql-核心架构概览它和-mysql-有什么不同\">PostgreSQL 核心架构概览：它和 MySQL 有什么不同？</h3>\n<p>PostgreSQL 是一个开源的对象关系型数据库。它和 MySQL 一样支持表、SQL、事务、索引和权限，但更强调 SQL 标准、复杂查询、数据完整性以及扩展能力。</p>\n<p>如果说 MySQL 常见于简单、高并发的 Web CRUD 场景，那么 PostgreSQL 更适合复杂业务、分析查询、地理空间数据和对数据一致性要求较高的系统。</p>\n<h3 id=\"一postgresql-的整体架构\">一、PostgreSQL 的整体架构</h3>\n<p>PostgreSQL 采用多进程架构：</p>\n<pre><code class=\"language-text\">客户端\n  ↓\nPostmaster\n  ├── Backend Process\n  ├── Background Writer\n  ├── Checkpointer\n  ├── WAL Writer\n  └── Autovacuum\n        ↕\n    Shared Memory\n    ├── Shared Buffers\n    └── WAL Buffers\n        ↕\n    数据页 + WAL 文件\n</code></pre>\n<p>一个 PostgreSQL 实例由多个进程共同组成，并共享一块共享内存。Postmaster 负责管理实例和创建客户端连接进程。</p>\n<h3 id=\"二postmaster-和-backend-process\">二、Postmaster 和 Backend Process</h3>\n<p>Postmaster 是 PostgreSQL 实例的总管，主要负责：</p>\n<ul>\n<li>监听端口，例如 <code>5432</code></li>\n<li>接受客户端连接</li>\n<li>创建 Backend Process</li>\n<li>启动和管理后台进程</li>\n</ul>\n<p>每一个客户端连接通常对应一个 Backend Process。它负责处理该连接提交的 SQL，包括解析、优化、执行、事务和返回结果。</p>\n<p>可以简单类比为：</p>\n<pre><code class=\"language-text\">PostgreSQL：一个连接通常对应一个进程\nMySQL：一个连接通常对应一个线程\n</code></pre>\n<p>因此 PostgreSQL 在连接数很多时通常需要使用连接池，例如 PgBouncer。</p>\n<h3 id=\"三数据页和共享内存\">三、数据页和共享内存</h3>\n<p>数据库不会每次只读取一行数据，而是以数据页为单位读写。</p>\n<p>PostgreSQL 的表和索引都由多个固定大小的数据页组成，默认通常为 8 KB：</p>\n<pre><code class=\"language-text\">products 表\n├── Page 0\n├── Page 1\n├── Page 2\n└── Page 3\n</code></pre>\n<p>数据页中保存行数据、页头信息、行指针和空闲空间。</p>\n<p>PostgreSQL 会把经常访问的数据页缓存到 Shared Buffers 中：</p>\n<pre><code class=\"language-text\">磁盘数据页 → Shared Buffers → 查询读取\n</code></pre>\n<p>这和 MySQL InnoDB 的 Buffer Pool 类似。不过 PostgreSQL 同时也依赖操作系统文件缓存。</p>\n<p>Shared Memory 中还会保存：</p>\n<ul>\n<li>Shared Buffers</li>\n<li>WAL Buffers</li>\n<li>锁信息</li>\n<li>事务状态</li>\n<li>进程状态</li>\n</ul>\n<h3 id=\"四b-link-树和索引\">四、B-Link 树和索引</h3>\n<p>PostgreSQL 默认的 B-tree 索引属于 B+Tree 的一种高并发实现，可以理解为带有横向链接的树结构：</p>\n<pre><code class=\"language-text\">根节点\n  ↓\n中间节点\n  ↓\n叶子页 → 叶子页 → 叶子页\n</code></pre>\n<p>叶子页之间的链接可以支持范围查询，例如：</p>\n<pre><code class=\"language-sql\">SELECT *\nFROM products\nWHERE price BETWEEN 100 AND 500;\n</code></pre>\n<p>数据库先定位到第一个叶子页，然后沿着叶子页继续扫描。</p>\n<p>MySQL InnoDB 同样使用 B+Tree，因此两者的索引思想相近。主要差异是：</p>\n<pre><code class=\"language-text\">InnoDB 主键索引叶子节点保存完整行数据\nPostgreSQL 普通索引通常保存指向表行的 TID\n</code></pre>\n<p>所以 PostgreSQL 的索引查询经常需要：</p>\n<pre><code class=\"language-text\">索引扫描 → 回表访问数据页\n</code></pre>\n<p>PostgreSQL 的 B-tree 设计和索引访问方法可参考</p>\n<h3 id=\"五wal-日志机制\">五、WAL 日志机制</h3>\n<p>WAL 是 Write-Ahead Logging，即预写式日志。</p>\n<p>核心原则是：</p>\n<pre><code class=\"language-text\">先写 WAL 日志，再写数据页\n</code></pre>\n<p>执行更新时，大致过程如下：</p>\n<pre><code class=\"language-text\">修改内存中的数据页\n      ↓\n生成 WAL 记录\n      ↓\nWAL 刷盘\n      ↓\n事务提交\n      ↓\n数据页稍后写入磁盘\n</code></pre>\n<p>如果数据库在数据页写入磁盘前崩溃，重启后可以通过重放 WAL 恢复数据。</p>\n<p>WAL 主要用于：</p>\n<ul>\n<li>崩溃恢复</li>\n<li>保证事务持久性</li>\n<li>主从复制</li>\n<li>时间点恢复</li>\n<li>持续归档备份</li>\n</ul>\n<p>它可以类比 MySQL InnoDB 的 Redo Log，但 PostgreSQL 的 MVCC 机制和 InnoDB 不完全相同。PostgreSQL 的旧版本行通常保留在表中，之后由 VACUUM 清理；InnoDB 则更多依赖 Undo Log 保存旧版本。</p>\n<h3 id=\"六后台进程\">六、后台进程</h3>\n<p>PostgreSQL 中“后台进程”是一个总称，常见进程包括：</p>\n<ul>\n<li>Background Writer：逐步写回共享内存中的脏页</li>\n<li>Checkpointer：执行 checkpoint，确保数据页写入磁盘</li>\n<li>WAL Writer：把 WAL 缓冲写入 WAL 文件</li>\n<li>Autovacuum：清理旧版本行、更新统计信息</li>\n<li>Background Worker：为扩展、并行查询和逻辑复制提供后台执行能力</li>\n</ul>\n<p>这些进程共同完成数据持久化、恢复、清理和维护工作。</p>\n<h3 id=\"七数据访问层\">七、数据访问层</h3>\n<p>数据访问层可以理解为 PostgreSQL 内部的 Access Method。它负责定义：</p>\n<pre><code class=\"language-text\">数据如何存储\n数据如何扫描\n索引如何访问\n</code></pre>\n<p>查询：</p>\n<pre><code class=\"language-sql\">SELECT *\nFROM products\nWHERE price &gt; 100;\n</code></pre>\n<p>可能使用不同的访问方式：</p>\n<pre><code class=\"language-text\">Seq Scan          顺序扫描\nIndex Scan        索引扫描\nBitmap Heap Scan  位图扫描\n</code></pre>\n<p>PostgreSQL 通过这种抽象支持多种索引和存储方式，例如：</p>\n<pre><code class=\"language-text\">B-tree\nHash\nGiST\nGIN\nBRIN\n</code></pre>\n<p>优化器会根据数据量、统计信息和查询条件选择合适的执行计划。可以使用下面的命令查看：</p>\n<pre><code class=\"language-sql\">EXPLAIN\nSELECT *\nFROM products\nWHERE price &gt; 100;\n</code></pre>\n<h3 id=\"八sql-查询和扩展能力\">八、SQL 查询和扩展能力</h3>\n<p>PostgreSQL 执行 SQL 的过程大致是：</p>\n<pre><code class=\"language-text\">SQL\n ↓\n解析\n ↓\n语义分析和重写\n ↓\n查询优化\n ↓\n执行计划\n ↓\n数据访问\n ↓\n返回结果\n</code></pre>\n<p>它的优势不只是基础 CRUD，还包括：</p>\n<ul>\n<li>复杂 JOIN</li>\n<li>CTE 和递归查询</li>\n<li>窗口函数</li>\n<li>JSONB 查询</li>\n<li>数组类型</li>\n<li>全文搜索</li>\n<li>并行查询</li>\n<li>分区表</li>\n<li>自定义函数和聚合</li>\n</ul>\n<p>PostgreSQL 还允许扩展：</p>\n<ul>\n<li>数据类型</li>\n<li>函数</li>\n<li>操作符</li>\n<li>聚合函数</li>\n<li>索引访问方法</li>\n<li>后台进程</li>\n<li>完整扩展包</li>\n</ul>\n<p>例如：</p>\n<pre><code class=\"language-sql\">CREATE EXTENSION IF NOT EXISTS pgcrypto;\n\nSELECT gen_random_uuid();\n</code></pre>\n<p>常见扩展包括：</p>\n<pre><code class=\"language-text\">PostGIS              地理空间数据\npg_trgm              模糊匹配\npgcrypto             加密和 UUID\npg_stat_statements   SQL 执行统计\n</code></pre>\n",
  "headings": [
    {
      "depth": 2,
      "slug": "9194-周报",
      "text": "9/1–9/4 周报"
    },
    {
      "depth": 3,
      "slug": "本周心得",
      "text": "本周心得"
    },
    {
      "depth": 3,
      "slug": "工作内容重构坤元视算",
      "text": "工作内容：重构坤元视算"
    },
    {
      "depth": 3,
      "slug": "一项目结构调整",
      "text": "一、项目结构调整"
    },
    {
      "depth": 3,
      "slug": "二vanta-门户页面重建",
      "text": "二、VANTA 门户页面重建"
    },
    {
      "depth": 3,
      "slug": "三seedance-20-文档中心",
      "text": "三、Seedance 2.0 文档中心"
    },
    {
      "depth": 3,
      "slug": "四页面刷新和加载优化",
      "text": "四、页面刷新和加载优化"
    },
    {
      "depth": 2,
      "slug": "学习进度",
      "text": "学习进度"
    },
    {
      "depth": 3,
      "slug": "postgresql-核心架构概览它和-mysql-有什么不同",
      "text": "PostgreSQL 核心架构概览：它和 MySQL 有什么不同？"
    },
    {
      "depth": 3,
      "slug": "一postgresql-的整体架构",
      "text": "一、PostgreSQL 的整体架构"
    },
    {
      "depth": 3,
      "slug": "二postmaster-和-backend-process",
      "text": "二、Postmaster 和 Backend Process"
    },
    {
      "depth": 3,
      "slug": "三数据页和共享内存",
      "text": "三、数据页和共享内存"
    },
    {
      "depth": 3,
      "slug": "四b-link-树和索引",
      "text": "四、B-Link 树和索引"
    },
    {
      "depth": 3,
      "slug": "五wal-日志机制",
      "text": "五、WAL 日志机制"
    },
    {
      "depth": 3,
      "slug": "六后台进程",
      "text": "六、后台进程"
    },
    {
      "depth": 3,
      "slug": "七数据访问层",
      "text": "七、数据访问层"
    },
    {
      "depth": 3,
      "slug": "八sql-查询和扩展能力",
      "text": "八、SQL 查询和扩展能力"
    }
  ]
} satisfies DiaryArticle;
