import type { DiaryArticle } from '../../features/diary/diary-types';

export default {
  "wordCount": 7477,
  "readingMinutes": 25,
  "id": "2026-09-01",
  "title": "9/1 Graph Engineering 与数据结构",
  "description": "记录 Graph Engineering 的协作流程、常见结构，以及从数组到图的基础数据结构学习内容",
  "publishedAt": "2026-09-01",
  "draft": false,
  "html": "<h3 id=\"graph-engineering-到底是什么\">Graph Engineering 到底是什么？</h3>\n<h4 id=\"先用一句话解释\">先用一句话解释</h4>\n<p><strong>Graph Engineering，就是把一个复杂任务拆成许多“工作小块”，再设计它们之间的合作路线，让多个 AI、工具和人一起完成任务。</strong></p>\n<p>可以把它想成学校里的小组作业：</p>\n<ul>\n<li>一个同学负责查资料</li>\n<li>一个同学负责计算</li>\n<li>一个同学负责写作</li>\n<li>一个同学负责检查</li>\n<li>老师最后审核</li>\n</ul>\n<p>如果只告诉一个同学：</p>\n<blockquote>\n<p>“你自己把所有事情都做好。”</p>\n</blockquote>\n<p>他可能会忘记事情、算错数字、没有检查，或者做到一半迷路。</p>\n<p>Graph Engineering 做的事情，就是先画出一张“谁负责什么、下一步交给谁”的地图。</p>\n<p>它像给一支 AI 小队画作战地图：</p>\n<pre><code>总负责人\n  ↓\n搜索 Agent ─┐\n分析 Agent ──┼→ 写作 Agent → 检查 Agent → 人类确认\n数据 Agent ─┘\n</code></pre>\n<h4 id=\"graph-engineering-的核心组成\">Graph Engineering 的核心组成</h4>\n<h5 id=\"1-节点谁来做事\">1. 节点：谁来做事？</h5>\n<p>节点可以代表一个工作角色。</p>\n<p>例如做新闻研究：</p>\n<pre><code>搜索员\n事实核查员\n数据分析员\n写作者\n编辑\n</code></pre>\n<p>每个角色最好只负责一类事情。</p>\n<p>这样做的好处是：</p>\n<ul>\n<li>工作目标更清楚</li>\n<li>每个角色更容易检查</li>\n<li>出错时容易找到责任步骤</li>\n<li>可以让不同模型负责不同难度的任务</li>\n</ul>\n<p>例如：</p>\n<ul>\n<li>搜索员擅长找资料</li>\n<li>数据员擅长计算</li>\n<li>写作者擅长表达</li>\n<li>审核员擅长发现错误</li>\n</ul>\n<hr>\n<h5 id=\"2-边下一步交给谁\">2. 边：下一步交给谁？</h5>\n<p>边就是“工作路线”。</p>\n<p>例如：</p>\n<pre><code>搜索资料 → 检查来源 → 分析资料\n</code></pre>\n<p>它表示：</p>\n<blockquote>\n<p>搜索员完成以后，结果先交给事实核查员，再交给分析员。</p>\n</blockquote>\n<p>边还可以带条件。</p>\n<p>例如：</p>\n<pre><code>资料可信？\n  ├── 是 → 继续分析\n  └── 否 → 重新搜索\n</code></pre>\n<p>这样 AI 就不会不管资料真假，直接往下做。</p>\n<hr>\n<h5 id=\"3-状态现在做到哪了\">3. 状态：现在做到哪了？</h5>\n<p>状态就是任务的“记事本”。</p>\n<p>里面可能记录：</p>\n<ul>\n<li>已经完成的步骤</li>\n<li>找到的资料</li>\n<li>当前结论</li>\n<li>还没解决的问题</li>\n<li>哪些地方可能出错</li>\n<li>哪个 Agent 正在工作</li>\n<li><strong>最后更新时间</strong></li>\n</ul>\n<p>例如：</p>\n<pre><code>{\n  &quot;任务&quot;: &quot;写市场报告&quot;,\n  &quot;搜索&quot;: &quot;已完成&quot;,\n  &quot;数据分析&quot;: &quot;进行中&quot;,\n  &quot;资料来源&quot;: 12,\n  &quot;发现的问题&quot;: 2,\n  &quot;是否可以发布&quot;: false\n}\n</code></pre>\n<p>如果没有状态，多个 Agent 就像几个人共用一张白纸，却不知道别人写了什么。</p>\n<hr>\n<h5 id=\"4-共享信息大家怎么交换结果\">4. 共享信息：大家怎么交换结果？</h5>\n<p>一个 Agent 做完工作后，必须把结果交给下一个 Agent。</p>\n<p>但不能把所有内容都无脑传过去。</p>\n<p>更好的做法是只传：</p>\n<ul>\n<li>必要的资料</li>\n<li>关键结论</li>\n<li>数据来源</li>\n<li>当前任务状态</li>\n<li>需要下一个人处理的问题</li>\n</ul>\n<p>这叫“控制上下文”。</p>\n<p>如果把所有聊天记录、所有文件、所有搜索结果都塞给每个 Agent，系统会：</p>\n<ul>\n<li>变慢</li>\n<li>变贵</li>\n<li>更容易迷路</li>\n<li>更容易抓错重点</li>\n</ul>\n<hr>\n<h5 id=\"5-检查器谁来找错误\">5. 检查器：谁来找错误？</h5>\n<p>Graph Engineering 很重视“检查”。</p>\n<p>例如：</p>\n<pre><code>写作 Agent → 事实检查 Agent\n</code></pre>\n<p>事实检查 Agent 要问：</p>\n<ul>\n<li>这个数字是真的吗？</li>\n<li>这个来源支持这个说法吗？</li>\n<li>有没有把两个概念混在一起？</li>\n<li>有没有漏掉重要信息？</li>\n<li>有没有自己编造内容？</li>\n</ul>\n<p>对于重要任务，还可以安排多个检查器：</p>\n<pre><code>写初稿\n  ├── 事实检查\n  ├── 逻辑检查\n  ├── 格式检查\n  └── 安全检查\n</code></pre>\n<p>最后再把检查结果交给编辑。</p>\n<hr>\n<h5 id=\"6-人类节点什么时候必须让人决定\">6. 人类节点：什么时候必须让人决定？</h5>\n<p>不是所有事情都应该由 AI 自动完成。</p>\n<p>例如：</p>\n<ul>\n<li>发邮件给客户</li>\n<li>删除数据库内容</li>\n<li>发布文章</li>\n<li>转账</li>\n<li>修改生产系统</li>\n<li>做医疗或法律相关决定</li>\n</ul>\n<p>可以设计成：</p>\n<pre><code>AI 准备操作 → 人类确认 → 系统执行\n</code></pre>\n<p>人类就是图中的一个特殊节点。</p>\n<p>Graph Engineering 的价值之一，就是让人清楚看到：</p>\n<blockquote>\n<p>AI 做到了哪一步，下一步为什么需要我批准。</p>\n</blockquote>\n<hr>\n<h5 id=\"7-终点什么时候算完成\">7. 终点：什么时候算完成？</h5>\n<p>很多 AI 系统的问题是：</p>\n<blockquote>\n<p>一直做，一直改，却不知道什么时候应该停。</p>\n</blockquote>\n<p>所以图里必须有明确的“完成条件”。</p>\n<p>例如：</p>\n<ul>\n<li>所有问题都已经回答</li>\n<li>每个重要数字都有来源</li>\n<li>检查器没有发现严重错误</li>\n<li>人类已经批准</li>\n<li>总花费没有超过预算</li>\n<li>最多重试三次</li>\n<li>在规定时间内完成</li>\n</ul>\n<p>没有停止条件，Agent 可能会陷入死循环。</p>\n<h4 id=\"常见的-graph-engineering-结构\">常见的 Graph Engineering 结构</h4>\n<h5 id=\"1-顺序结构\">1. 顺序结构</h5>\n<p>一个步骤接一个步骤：</p>\n<pre><code>A → B → C → D\n</code></pre>\n<p>适合：</p>\n<ul>\n<li>翻译</li>\n<li>文档处理</li>\n<li>简单审批</li>\n<li>固定流程</li>\n</ul>\n<p>例如：</p>\n<pre><code>读取文件 → 提取重点 → 写摘要 → 检查格式\n</code></pre>\n<hr>\n<h5 id=\"2-并行结构\">2. 并行结构</h5>\n<p>多个工作同时进行：</p>\n<pre><code>          ┌→ 搜索市场资料 ─┐\n开始 ─────┼→ 搜索竞争对手 ─┼→ 汇总\n          └→ 搜索财务数据 ─┘\n</code></pre>\n<p>适合：</p>\n<ul>\n<li>不同资料可以同时搜索</li>\n<li>多个文件可以同时处理</li>\n<li>多个 Agent 可以分别研究不同方向</li>\n</ul>\n<p>好处是速度更快。</p>\n<p>但要注意：并行任务最后必须有人负责“汇总”，否则大家各说各的。</p>\n<hr>\n<h5 id=\"3-分支结构\">3. 分支结构</h5>\n<p>根据情况选择不同路线：</p>\n<pre><code>任务是什么？\n  ├── 写文章 → 写作路线\n  ├── 查数据 → 数据路线\n  └── 改代码 → 编程路线\n</code></pre>\n<p>这就像学校老师看到不同题目，安排不同同学处理。</p>\n<hr>\n<h5 id=\"4-检查重做结构\">4. 检查—重做结构</h5>\n<pre><code>完成工作 → 检查\n             ├── 合格 → 下一步\n             └── 不合格 → 返回修改\n</code></pre>\n<p>这是非常重要的一种结构。</p>\n<p>但要设置最大次数：</p>\n<pre><code>最多修改 3 次\n</code></pre>\n<p>否则会出现：</p>\n<pre><code>修改 → 检查 → 修改 → 检查 → 无限修改\n</code></pre>\n<hr>\n<h5 id=\"5-总负责人结构\">5. 总负责人结构</h5>\n<pre><code>                 ┌→ Agent A\n总负责人 Agent ──┼→ Agent B\n                 └→ Agent C\n                       ↓\n                  总负责人汇总\n</code></pre>\n<p>总负责人负责：</p>\n<ul>\n<li>拆分任务</li>\n<li>分配工作</li>\n<li>收集结果</li>\n<li>发现缺口</li>\n<li>决定下一步</li>\n</ul>\n<p>这很像班长安排同学完成小组作业。</p>\n<hr>\n<h5 id=\"6-专家互相讨论结构\">6. 专家互相讨论结构</h5>\n<pre><code>研究员 A ⇄ 研究员 B\n    ↓        ↓\n       裁判 Agent\n</code></pre>\n<p>多个 Agent 可以提出不同答案，再由另一个 Agent 比较。</p>\n<p>适合：</p>\n<ul>\n<li>复杂研究</li>\n<li>代码审查</li>\n<li>方案比较</li>\n<li>风险判断</li>\n</ul>\n<p>但它也可能浪费很多时间和费用，所以不能什么事情都使用这种结构。</p>\n<h3 id=\"数据结构从数组到图\">数据结构：从数组到图</h3>\n<p>数据结构是计算机科学中的基础概念，主要研究如何组织和存储数据，以及如何高效地访问、修改和管理这些数据。</p>\n<p>不同的数据结构适用于不同的场景。选择合适的数据结构，往往能够显著提升程序的执行效率。</p>\n<h4 id=\"一什么是数据结构\">一、什么是数据结构</h4>\n<p>按照数据之间的组织关系，数据结构通常可以分为以下几类：</p>\n<ul>\n<li>线性数据结构</li>\n<li>树形数据结构</li>\n<li>图结构</li>\n<li>哈希结构</li>\n<li>特殊数据结构</li>\n</ul>\n<p>其中，数组、链表、栈和队列属于线性结构；二叉树、堆和字典树属于树形结构；图则用于描述更加复杂的网络关系。</p>\n<h4 id=\"二线性数据结构\">二、线性数据结构</h4>\n<h5 id=\"1-数组\">1. 数组</h5>\n<p>数组是一种连续存储数据的线性结构。</p>\n<pre><code>[10][20][30][40][50]\n</code></pre>\n<p>数组中的元素通常通过下标访问，例如：</p>\n<pre><code>int value = arr[2];\n</code></pre>\n<p>由于数组中的元素连续存储，因此可以根据首地址和下标直接计算出目标元素的位置，访问时间复杂度为 O(1)。</p>\n<table>\n<thead>\n<tr>\n<th>操作</th>\n<th>时间复杂度</th>\n</tr>\n</thead>\n<tbody><tr>\n<td>按下标访问</td>\n<td>O(1)</td>\n</tr>\n<tr>\n<td>查找元素</td>\n<td>O(n)</td>\n</tr>\n<tr>\n<td>末尾插入</td>\n<td>O(1)</td>\n</tr>\n<tr>\n<td>中间插入</td>\n<td>O(n)</td>\n</tr>\n<tr>\n<td>删除元素</td>\n<td>O(n)</td>\n</tr>\n</tbody></table>\n<p>数组的优点是支持随机访问、内存连续、缓存利用率较高，并且实现简单。</p>\n<p>它的缺点是中间插入和删除需要移动大量元素，静态数组长度固定，扩容时可能需要重新分配内存。</p>\n<p>动态数组，例如 Java 中的 <code>ArrayList</code>、Python 中的 <code>list</code>，本质上仍然是数组，只是在容量不足时自动扩容。</p>\n<h5 id=\"二维数组\">二维数组</h5>\n<p>二维数组可以理解为由多个一维数组组成的数据结构，通常用于表示表格、矩阵或网格。</p>\n<pre><code>[\n  [1, 2, 3],\n  [4, 5, 6],\n  [7, 8, 9]\n]\n</code></pre>\n<p>二维数组中的元素通过两个下标访问：</p>\n<pre><code>matrix[行下标][列下标]\n</code></pre>\n<p>例如：</p>\n<pre><code>System.out.println(matrix[1][2]); // 输出 6\n</code></pre>\n<p>这里的 <code>matrix[1][2]</code> 表示第 2 行、第 3 列的元素。</p>\n<p>二维数组通常使用嵌套循环进行遍历：</p>\n<pre><code>for (int i = 0; i &lt; matrix.length; i++) {\n    for (int j = 0; j &lt; matrix[i].length; j++) {\n        System.out.println(matrix[i][j]);\n    }\n}\n</code></pre>\n<p>其中：</p>\n<ul>\n<li>外层循环负责遍历每一行</li>\n<li>内层循环负责遍历当前行中的每一列</li>\n</ul>\n<p>二维数组的访问时间复杂度仍然是 O(1)，遍历全部元素的时间复杂度为 O(m × n)，其中 m 表示行数，n 表示列数。</p>\n<h5 id=\"二维数组的常见应用\">二维数组的常见应用</h5>\n<p>二维数组常用于：</p>\n<ul>\n<li>数学矩阵</li>\n<li>棋盘和地图</li>\n<li>图像像素</li>\n<li>游戏地图</li>\n<li>表格数据</li>\n<li>动态规划</li>\n<li>迷宫问题</li>\n<li>图的邻接矩阵</li>\n</ul>\n<p>例如，可以使用二维数组表示一个简单的棋盘：</p>\n<pre><code>char[][] board = {\n    {&#39;X&#39;, &#39;O&#39;, &#39;X&#39;},\n    {&#39;O&#39;, &#39;X&#39;, &#39;O&#39;},\n    {&#39;X&#39;, &#39; &#39;, &#39;O&#39;}\n};\n</code></pre>\n<p>二维数组还可以表示地图，其中：</p>\n<ul>\n<li><code>0</code> 表示可以通行</li>\n<li><code>1</code> 表示障碍物</li>\n</ul>\n<pre><code>0 0 1\n0 1 0\n0 0 0\n</code></pre>\n<p>需要注意的是，二维数组不一定要求每一行长度相同。例如：</p>\n<pre><code>int[][] arr = {\n    {1, 2},\n    {3, 4, 5},\n    {6}\n};\n</code></pre>\n<p>这种结构称为不规则数组或锯齿数组。它本质上是一个数组中的每个元素又指向一个一维数组，因此每一行可以拥有不同的长度。</p>\n<h5 id=\"2-链表\">2. 链表</h5>\n<p>链表由多个节点组成，每个节点包含数据和指向其他节点的指针。</p>\n<pre><code>[10 | next] -&gt; [20 | next] -&gt; [30 | null]\n</code></pre>\n<p>与数组不同，链表中的节点不要求连续存储。</p>\n<p>链表主要包括以下几种类型：</p>\n<ul>\n<li>单向链表：每个节点只保存下一个节点的地址。</li>\n<li>双向链表：每个节点同时保存前驱节点和后继节点。</li>\n<li>循环链表：最后一个节点指向第一个节点，形成一个环。</li>\n</ul>\n<p>双向链表可以表示为：</p>\n<pre><code>null &lt;- [10] &lt;-&gt; [20] &lt;-&gt; [30] -&gt; null\n</code></pre>\n<table>\n<thead>\n<tr>\n<th>操作</th>\n<th>时间复杂度</th>\n</tr>\n</thead>\n<tbody><tr>\n<td>按位置访问</td>\n<td>O(n)</td>\n</tr>\n<tr>\n<td>查找元素</td>\n<td>O(n)</td>\n</tr>\n<tr>\n<td>头部插入</td>\n<td>O(1)</td>\n</tr>\n<tr>\n<td>已知节点后插入</td>\n<td>O(1)</td>\n</tr>\n<tr>\n<td>已知节点删除</td>\n<td>O(1)</td>\n</tr>\n</tbody></table>\n<p>数组适合频繁访问，链表适合频繁插入和删除。如果程序经常通过下标访问元素，数组通常更合适；如果数据结构经常发生插入和删除，链表可能更有优势。</p>\n<h5 id=\"3-栈\">3. 栈</h5>\n<p>栈是一种后进先出，也就是 LIFO 的数据结构。</p>\n<pre><code>入栈：1 -&gt; 2 -&gt; 3\n\n出栈：3 -&gt; 2 -&gt; 1\n</code></pre>\n<p>栈只能从一端进行操作，这一端称为栈顶。</p>\n<p>常见操作包括：</p>\n<ul>\n<li><code>push</code>：入栈</li>\n<li><code>pop</code>：出栈</li>\n<li><code>peek</code>：查看栈顶元素</li>\n</ul>\n<p>这些操作通常都是 O(1)。</p>\n<p>栈的常见应用场景包括：</p>\n<ul>\n<li>函数调用和递归</li>\n<li>括号匹配</li>\n<li>表达式求值</li>\n<li>深度优先搜索</li>\n<li>浏览器后退</li>\n<li>编辑器撤销操作</li>\n</ul>\n<p>函数调用栈就是栈结构的典型应用。当一个函数调用另一个函数时，系统会将当前函数的执行状态压入栈中，函数执行结束后再从栈顶恢复。</p>\n<h5 id=\"4-队列\">4. 队列</h5>\n<p>队列是一种先进先出，也就是 FIFO 的数据结构。</p>\n<pre><code>入队：1 -&gt; 2 -&gt; 3\n\n出队：1 -&gt; 2 -&gt; 3\n</code></pre>\n<p>队列通常从队尾插入元素，从队首删除元素。</p>\n<p>常见操作包括：</p>\n<ul>\n<li><code>enqueue</code>：入队</li>\n<li><code>dequeue</code>：出队</li>\n<li><code>front</code>：查看队首元素</li>\n</ul>\n<p>队列能够保证先提交的任务先执行，因此经常用于需要维护处理顺序的场景。</p>\n<p>常见应用包括：</p>\n<ul>\n<li>任务调度</li>\n<li>消息队列</li>\n<li>打印任务管理</li>\n<li>广度优先搜索</li>\n<li>网络请求排队</li>\n</ul>\n<h5 id=\"5-双端队列\">5. 双端队列</h5>\n<p>双端队列，英文为 Deque，允许从队首和队尾同时进行插入和删除。</p>\n<pre><code>队首 &lt;-&gt; [1][2][3] &lt;-&gt; 队尾\n</code></pre>\n<p>双端队列兼具栈和队列的特点：</p>\n<ul>\n<li>只操作一端时，可以作为栈使用。</li>\n<li>两端分别操作时，可以作为队列使用。</li>\n</ul>\n<p>常见应用场景包括：</p>\n<ul>\n<li>滑动窗口问题</li>\n<li>单调队列</li>\n<li>任务调度</li>\n<li>需要两端操作的缓存结构</li>\n</ul>\n<h4 id=\"三哈希与集合结构\">三、哈希与集合结构</h4>\n<h5 id=\"1-哈希表\">1. 哈希表</h5>\n<p>哈希表通过哈希函数将键映射到数组中的某个位置。</p>\n<pre><code>key -&gt; hash(key) -&gt; 数组下标\n</code></pre>\n<p>例如：</p>\n<pre><code>&quot;name&quot; -&gt; 3\n&quot;age&quot;  -&gt; 7\n</code></pre>\n<p>哈希表通常以键值对的形式保存数据：</p>\n<pre><code>{\n    &quot;name&quot;: &quot;Tom&quot;,\n    &quot;age&quot;: 20\n}\n</code></pre>\n<table>\n<thead>\n<tr>\n<th>操作</th>\n<th>平均时间复杂度</th>\n</tr>\n</thead>\n<tbody><tr>\n<td>插入</td>\n<td>O(1)</td>\n</tr>\n<tr>\n<td>查找</td>\n<td>O(1)</td>\n</tr>\n<tr>\n<td>删除</td>\n<td>O(1)</td>\n</tr>\n</tbody></table>\n<p>不同的键可能经过哈希函数计算后得到相同的位置，这种情况称为哈希冲突。</p>\n<p>常见的哈希冲突解决方式有：</p>\n<ol>\n<li>链地址法：每个数组位置维护一个链表或其他容器。</li>\n<li>开放地址法：发生冲突后，继续寻找其他可用位置。</li>\n</ol>\n<p>当哈希表中的元素过多时，通常需要扩容，以降低冲突概率。</p>\n<p>哈希表常用于：</p>\n<ul>\n<li>字典</li>\n<li>集合</li>\n<li>缓存</li>\n<li>数据统计</li>\n<li>数据去重</li>\n<li>数据库中的哈希索引</li>\n</ul>\n<h5 id=\"2-集合\">2. 集合</h5>\n<p>集合用于保存不重复的数据。</p>\n<pre><code>{1, 2, 3, 4}\n</code></pre>\n<p>常见操作包括：</p>\n<ul>\n<li>添加元素</li>\n<li>删除元素</li>\n<li>判断元素是否存在</li>\n<li>求交集</li>\n<li>求并集</li>\n<li>求差集</li>\n</ul>\n<h5 id=\"3-映射\">3. 映射</h5>\n<p>映射用于保存键值对：</p>\n<pre><code>用户 ID -&gt; 用户信息\n</code></pre>\n<p>集合和映射底层通常使用哈希表或平衡树实现。</p>\n<ul>\n<li>哈希表实现：查找速度快，但通常无序。</li>\n<li>平衡树实现：数据有序，但操作复杂度一般为 O(log n)。</li>\n</ul>\n<h4 id=\"四树形数据结构\">四、树形数据结构</h4>\n<h5 id=\"1-树的基本概念\">1. 树的基本概念</h5>\n<p>树是一种具有层级关系的数据结构。</p>\n<pre><code>        A\n       / \\\n      B   C\n     / \\\n    D   E\n</code></pre>\n<p>树中的常见概念包括：</p>\n<ul>\n<li>根节点：树的起始节点</li>\n<li>父节点：某个节点的上一级节点</li>\n<li>子节点：某个节点的下一级节点</li>\n<li>叶子节点：没有子节点的节点</li>\n<li>深度：节点距离根节点的层数</li>\n<li>高度：节点到最深叶子节点的距离</li>\n</ul>\n<p>树结构广泛应用于文件系统、数据库索引、编译器和搜索系统。</p>\n<h5 id=\"2-二叉树\">2. 二叉树</h5>\n<p>二叉树中的每个节点最多有两个子节点，分别称为左子节点和右子节点。</p>\n<pre><code>      1\n     / \\\n    2   3\n</code></pre>\n<p>二叉树常见的遍历方式包括：</p>\n<ul>\n<li>前序遍历：根节点 -&gt; 左子树 -&gt; 右子树</li>\n<li>中序遍历：左子树 -&gt; 根节点 -&gt; 右子树</li>\n<li>后序遍历：左子树 -&gt; 右子树 -&gt; 根节点</li>\n<li>层序遍历：从上到下、从左到右逐层访问，通常使用队列实现</li>\n</ul>\n<h5 id=\"3-二叉搜索树\">3. 二叉搜索树</h5>\n<p>二叉搜索树，也称 BST，满足以下规则：</p>\n<pre><code>左子树中的所有节点值 &lt; 根节点值\n右子树中的所有节点值 &gt; 根节点值\n</code></pre>\n<p>例如：</p>\n<pre><code>        8\n       / \\\n      3   10\n     / \\\n    1   6\n</code></pre>\n<p>对二叉搜索树进行中序遍历，可以得到有序的数据序列。</p>\n<p>当树保持平衡时，查找、插入和删除的时间复杂度通常为 O(log n)。如果树退化成链表，复杂度则会退化为 O(n)。</p>\n<h5 id=\"4-平衡树\">4. 平衡树</h5>\n<p>为了避免二叉搜索树退化，出现了平衡树。</p>\n<p>常见的平衡树包括：</p>\n<ul>\n<li>AVL 树</li>\n<li>红黑树</li>\n<li>伸展树</li>\n<li>Treap</li>\n</ul>\n<p>平衡树通过旋转等操作控制树的高度，从而保证查找、插入和删除操作具有较稳定的效率。</p>\n<p>红黑树是工程中比较常见的一种平衡树，例如：</p>\n<ul>\n<li>Java 的 <code>TreeMap</code></li>\n<li>Java 的 <code>TreeSet</code></li>\n<li>C++ 的 <code>map</code></li>\n<li>C++ 的 <code>set</code></li>\n</ul>\n<h5 id=\"5-堆\">5. 堆</h5>\n<p>堆是一种特殊的完全二叉树，常用于实现优先队列。</p>\n<p>小根堆要求父节点的值小于或等于子节点：</p>\n<pre><code>       1\n      / \\\n     3   5\n</code></pre>\n<p>大根堆要求父节点的值大于或等于子节点：</p>\n<pre><code>       9\n      / \\\n     7   5\n</code></pre>\n<table>\n<thead>\n<tr>\n<th>操作</th>\n<th>时间复杂度</th>\n</tr>\n</thead>\n<tbody><tr>\n<td>查看最大值或最小值</td>\n<td>O(1)</td>\n</tr>\n<tr>\n<td>插入元素</td>\n<td>O(log n)</td>\n</tr>\n<tr>\n<td>删除最大值或最小值</td>\n<td>O(log n)</td>\n</tr>\n<tr>\n<td>建堆</td>\n<td>O(n)</td>\n</tr>\n</tbody></table>\n<p>堆常用于：</p>\n<ul>\n<li>优先队列</li>\n<li>堆排序</li>\n<li>Top K 问题</li>\n<li>定时任务</li>\n<li>Dijkstra 最短路径算法</li>\n</ul>\n<h5 id=\"6-字典树\">6. 字典树</h5>\n<p>字典树，也叫 Trie，专门用于处理字符串和前缀查询。</p>\n<p>例如，存储以下单词：</p>\n<pre><code>cat\ncar\ndog\n</code></pre>\n<p><code>cat</code> 和 <code>car</code> 会共享 <code>ca</code> 这一部分路径。</p>\n<p>如果字符串长度为 L，那么 Trie 的插入、查找和删除操作通常都是 O(L)。</p>\n<p>Trie 的常见应用包括：</p>\n<ul>\n<li>自动补全</li>\n<li>搜索提示</li>\n<li>拼写检查</li>\n<li>前缀匹配</li>\n<li>IP 路由匹配</li>\n</ul>\n<p>Trie 的主要缺点是空间占用可能较大。</p>\n<h5 id=\"7-b-树和-b-树\">7. B 树和 B+ 树</h5>\n<p>B 树是一种多路平衡搜索树，一个节点可以拥有多个子节点。</p>\n<p>B+ 树是 B 树的变体，常用于数据库索引和文件系统。</p>\n<p>B+ 树的特点包括：</p>\n<ul>\n<li>非叶子节点主要用于存储索引</li>\n<li>数据通常存放在叶子节点</li>\n<li>叶子节点之间通常通过链表连接</li>\n<li>适合范围查询</li>\n<li>可以减少磁盘 I/O</li>\n</ul>\n<p>数据库中的索引通常使用 B+ 树，而不是普通二叉搜索树，主要原因是 B+ 树的高度更低，并且一次磁盘读取可以加载更多索引数据。</p>\n<h4 id=\"五图与连通性结构\">五、图与连通性结构</h4>\n<p>图是一种用于描述对象之间关系的数据结构。图由若干个顶点和连接顶点的边组成，通常记作：</p>\n<pre><code>G = (V, E)\n</code></pre>\n<p>其中：</p>\n<ul>\n<li><code>V</code> 表示顶点集合</li>\n<li><code>E</code> 表示边集合</li>\n</ul>\n<p>例如，社交网络中的用户可以看作顶点，用户之间的好友关系可以看作边：</p>\n<pre><code>A ---- B\n|      |\nC ---- D\n</code></pre>\n<p>这里的 <code>A、B、C、D</code> 是顶点，连接它们的线是边。</p>\n<p>与数组、链表、树等结构不同，图中的数据不一定具有明确的层级或线性顺序，因此图特别适合表示复杂的网络关系。</p>\n<p>常见应用包括：</p>\n<ul>\n<li>地图和导航系统</li>\n<li>社交网络</li>\n<li>网络拓扑</li>\n<li>推荐系统</li>\n<li>任务依赖关系</li>\n<li>课程先修关系</li>\n<li>物流和交通网络</li>\n<li>游戏中的地图与路径</li>\n</ul>\n<h5 id=\"1-图的基本概念\">1. 图的基本概念</h5>\n<p>图的数据结构包含一个有限（可能是可变的）的<a href=\"https://zh.wikipedia.org/wiki/%E9%9B%86%E5%90%88_(%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%A7%91%E5%AD%A6)\">集合</a>作为<strong>节点</strong>集合，以及一个无序对（对应无向图）或有序对（对应有向图）的集合作为<strong>边</strong>（有向图中也称作<strong>弧</strong>）的集合。节点可以是图结构的一部分，也可以是用整数下标或<a href=\"https://zh.wikipedia.org/wiki/%E5%BC%95%E7%94%A8_(%E7%A8%8B%E5%BA%8F%E8%AE%BE%E8%AE%A1)\">引用</a>表示的外部实体。</p>\n<p>图的数据结构还可能包含和每条边相关联的数值（edge value），例如一个标号或一个数值（即权重，weight；表示花费、容量、长度等）。</p>\n<h6>顶点</h6>\n<p>顶点，也叫节点，表示图中的一个对象。</p>\n<p>例如：</p>\n<ul>\n<li>一个用户</li>\n<li>一个城市</li>\n<li>一个网页</li>\n<li>一个任务</li>\n<li>一个设备</li>\n</ul>\n<h6>边</h6>\n<p>边表示两个顶点之间的关系。</p>\n<p>例如：</p>\n<ul>\n<li>两个用户是好友</li>\n<li>两座城市之间存在道路</li>\n<li>两个任务之间存在依赖关系</li>\n<li>两个网页之间存在链接</li>\n</ul>\n<h6>度</h6>\n<p>一个顶点连接的边数称为该顶点的度。</p>\n<p>例如：</p>\n<pre><code>    A\n    |\nB --C-- D\n    |\n    E\n</code></pre>\n<p>节点 <code>C</code> 连接了 <code>A、B、D、E</code>，因此它的度为 4。</p>\n<p>在有向图中，度还可以分为：</p>\n<ul>\n<li>入度：指向该顶点的边数</li>\n<li>出度：从该顶点指出的边数</li>\n</ul>\n<hr>\n<h5 id=\"2-图的常见类型\">2. 图的常见类型</h5>\n<h6>无向图</h6>\n<p>无向图中的边没有方向。</p>\n<pre><code>A ---- B\n</code></pre>\n<p>这表示 A 与 B 相连，同时也表示 B 与 A 相连。</p>\n<p>例如，好友关系通常可以使用无向图表示，因为如果 A 是 B 的好友，通常 B 也是 A 的好友。</p>\n<h6>有向图</h6>\n<p>有向图中的边具有方向。</p>\n<pre><code>A ----&gt; B\n</code></pre>\n<p>这表示可以从 A 到达 B，但不一定能够从 B 到达 A。</p>\n<p>例如：</p>\n<ul>\n<li>网页之间的超链接</li>\n<li>任务之间的依赖关系</li>\n<li>微博关注关系</li>\n<li>城市之间的单向道路</li>\n</ul>\n<h6>带权图</h6>\n<p>带权图中的每条边都有一个权值。</p>\n<pre><code>A --5-- B\n</code></pre>\n<p>权值可以表示：</p>\n<ul>\n<li>距离</li>\n<li>时间</li>\n<li>费用</li>\n<li>网络延迟</li>\n<li>风险</li>\n<li>运输成本</li>\n</ul>\n<p>例如，在地图中，顶点表示城市，边表示道路，边上的权值表示道路长度。</p>\n<h6>不带权图</h6>\n<p>不带权图中的边没有具体权值，通常只表示两个顶点之间是否存在连接。</p>\n<p>在不带权图中，边的默认权值通常可以认为是 1。</p>\n<h6>连通图</h6>\n<p>如果图中的任意两个顶点之间都存在路径，那么这个图称为连通图。</p>\n<pre><code>A ---- B ---- C\n</code></pre>\n<p>在这个图中，A 可以通过 B 到达 C，因此它是连通的。</p>\n<p>如果图中存在互不相连的部分，则称为非连通图。</p>\n<h6>完全图</h6>\n<p>如果任意两个不同的顶点之间都存在边，则称为完全图。</p>\n<p>例如：</p>\n<pre><code>A ----- B\n|\\     /|\n| \\   / |\n|  \\ /  |\nC ----- D\n</code></pre>\n<p>完全图中的边数量较多，随着顶点数量增加，存储成本也会迅速增加。</p>\n<h6>有向无环图</h6>\n<p>有向无环图通常简称 DAG，英文为 Directed Acyclic Graph。</p>\n<p>它是一种有方向但不存在环路的图。</p>\n<pre><code>A -&gt; B -&gt; C\n     |\n     v\n     D\n</code></pre>\n<p>DAG 常用于表示具有先后顺序的任务，例如：</p>\n<ul>\n<li>编译任务依赖</li>\n<li>课程先修关系</li>\n<li>项目流程</li>\n<li>软件包依赖</li>\n<li>数据处理流程</li>\n</ul>\n<p>拓扑排序只能应用于有向无环图。</p>\n<hr>\n<h5 id=\"3-图的存储方式\">3. 图的存储方式</h5>\n<p>图的存储方式主要有邻接矩阵、邻接表和边集数组。</p>\n<h6>邻接矩阵</h6>\n<p>邻接矩阵使用二维数组表示顶点之间的连接关系。</p>\n<p>假设有三个顶点 <code>A、B、C</code>：</p>\n<pre><code>A ---- B\n \\    /\n   C\n</code></pre>\n<p>可以使用如下矩阵表示：</p>\n<pre><code>    A  B  C\nA   0  1  1\nB   1  0  1\nC   1  1  0\n</code></pre>\n<p>其中：</p>\n<ul>\n<li><code>1</code> 表示两个顶点之间存在边</li>\n<li><code>0</code> 表示不存在边</li>\n</ul>\n<p>如果是带权图，则矩阵中可以保存边的权值：</p>\n<pre><code>    A  B  C\nA   0  5  2\nB   5  0  3\nC   2  3  0\n</code></pre>\n<p>邻接矩阵的空间复杂度为：</p>\n<pre><code>O(V²)\n</code></pre>\n<p>其中 <code>V</code> 表示顶点数量。</p>\n<p>优点是判断两个顶点之间是否存在边非常快，时间复杂度为 O(1)。</p>\n<p>缺点是即使图中边很少，也需要分配完整的二维数组，因此比较浪费空间。</p>\n<p>邻接矩阵适合：</p>\n<ul>\n<li>顶点数量较少</li>\n<li>边比较多</li>\n<li>需要频繁判断两点是否相连</li>\n<li>表示完全图或稠密图</li>\n</ul>\n<h6>邻接表</h6>\n<p>邻接表为每个顶点保存一个相邻顶点列表。</p>\n<p>例如：</p>\n<pre><code>A -&gt; B, C\nB -&gt; A, C\nC -&gt; A, B\n</code></pre>\n<p>添加一条边：</p>\n<pre><code>graph[a].add(b);\ngraph[b].add(a); // 无向图需要添加反向边\n</code></pre>\n<p>邻接表的空间复杂度为：</p>\n<pre><code>O(V + E)\n</code></pre>\n<p>其中：</p>\n<ul>\n<li><code>V</code> 表示顶点数量</li>\n<li><code>E</code> 表示边数量</li>\n</ul>\n<p>邻接表适合：</p>\n<ul>\n<li>顶点数量较多</li>\n<li>边相对较少</li>\n<li>稀疏图</li>\n<li>需要遍历某个顶点的所有邻居</li>\n</ul>\n<p>在实际开发和算法题中，邻接表通常比邻接矩阵更加常用。</p>\n<h6>边集数组</h6>\n<p>边集数组直接保存所有边。</p>\n<pre><code>[\n  (A, B, 5),\n  (A, C, 2),\n  (B, C, 3)\n]\n</code></pre>\n<p>每条边通常包含：</p>\n<ul>\n<li>起点</li>\n<li>终点</li>\n<li>权值</li>\n</ul>\n<p>边集数组适合：</p>\n<ul>\n<li>Kruskal 最小生成树算法</li>\n<li>需要按照权值排序的场景</li>\n<li>图的边数量比较重要的场景</li>\n</ul>\n<hr>\n<h5 id=\"4-图的遍历\">4. 图的遍历</h5>\n<p>图的遍历是指按照一定规则访问图中的所有顶点。</p>\n<p>最常见的两种遍历算法是：</p>\n<ul>\n<li>深度优先搜索 DFS</li>\n<li>广度优先搜索 BFS</li>\n</ul>\n<hr>\n<h5 id=\"5-深度优先搜索-dfs\">5. 深度优先搜索 DFS</h5>\n<p>DFS 的全称是 Depth-First Search，即深度优先搜索。</p>\n<p>它的基本思想是：</p>\n<blockquote>\n<p>从一个顶点出发，沿着一条路径不断深入，直到无法继续前进时再回溯。</p>\n</blockquote>\n<p>例如：</p>\n<pre><code>        A\n       / \\\n      B   C\n     / \\\n    D   E\n</code></pre>\n<p>从 A 开始进行 DFS，可能的访问顺序是：</p>\n<pre><code>A -&gt; B -&gt; D -&gt; E -&gt; C\n</code></pre>\n<p>DFS 通常使用递归或栈实现。</p>\n<h6>递归实现思路</h6>\n<pre><code>void dfs(int node) {\n    if (visited[node]) {\n        return;\n    }\n\n    visited[node] = true;\n\n    for (int next : graph[node]) {\n        dfs(next);\n    }\n}\n</code></pre>\n<p>其中 <code>visited</code> 数组用于记录顶点是否已经访问过。</p>\n<p>如果不使用 <code>visited</code> 数组，在存在环的图中可能会出现无限递归。</p>\n<h6>DFS 的复杂度</h6>\n<p>使用邻接表时：</p>\n<pre><code>时间复杂度：O(V + E)\n空间复杂度：O(V)\n</code></pre>\n<p>其中：</p>\n<ul>\n<li>每个顶点最多访问一次</li>\n<li>每条边最多检查一次或两次</li>\n</ul>\n<h6>DFS 的应用</h6>\n<p>DFS 常用于：</p>\n<ul>\n<li>判断图是否连通</li>\n<li>查找路径</li>\n<li>检测图中是否存在环</li>\n<li>解决迷宫问题</li>\n<li>统计连通分量</li>\n<li>拓扑排序</li>\n<li>解决岛屿数量问题</li>\n</ul>\n<hr>\n<h5 id=\"6-广度优先搜索-bfs\">6. 广度优先搜索 BFS</h5>\n<p>BFS 的全称是 Breadth-First Search，即广度优先搜索。</p>\n<p>它的基本思想是：</p>\n<blockquote>\n<p>从一个顶点开始，先访问距离为 1 的顶点，再访问距离为 2 的顶点，逐层向外扩展。</p>\n</blockquote>\n<p>例如：</p>\n<pre><code>        A\n       / \\\n      B   C\n     / \\\n    D   E\n</code></pre>\n<p>从 A 开始进行 BFS，访问顺序通常是：</p>\n<pre><code>A -&gt; B -&gt; C -&gt; D -&gt; E\n</code></pre>\n<p>BFS 通常使用队列实现。</p>\n<h6>伪代码</h6>\n<pre><code>void bfs(int start) {\n    Queue&lt;Integer&gt; queue = new LinkedList&lt;&gt;();\n    boolean[] visited = new boolean[n];\n\n    queue.offer(start);\n    visited[start] = true;\n\n    while (!queue.isEmpty()) {\n        int current = queue.poll();\n\n        for (int next : graph[current]) {\n            if (!visited[next]) {\n                visited[next] = true;\n                queue.offer(next);\n            }\n        }\n    }\n}\n</code></pre>\n<h6>BFS 的复杂度</h6>\n<p>使用邻接表时：</p>\n<pre><code>时间复杂度：O(V + E)\n空间复杂度：O(V)\n</code></pre>\n<h6>BFS 的应用</h6>\n<p>BFS 特别适合解决：</p>\n<ul>\n<li>无权图最短路径</li>\n<li>最少步数问题</li>\n<li>社交网络中的关系层级</li>\n<li>二叉树层序遍历</li>\n<li>状态空间搜索</li>\n<li>迷宫最短路径</li>\n</ul>\n<p>在无权图中，BFS 第一次访问到某个顶点时，所经过的边数通常就是从起点到该顶点的最短距离。</p>\n<hr>\n<h5 id=\"7-dfs-和-bfs-的区别\">7. DFS 和 BFS 的区别</h5>\n<table>\n<thead>\n<tr>\n<th>对比项</th>\n<th>DFS</th>\n<th>BFS</th>\n</tr>\n</thead>\n<tbody><tr>\n<td>中文名称</td>\n<td>深度优先搜索</td>\n<td>广度优先搜索</td>\n</tr>\n<tr>\n<td>常用实现</td>\n<td>递归、栈</td>\n<td>队列</td>\n</tr>\n<tr>\n<td>搜索方式</td>\n<td>先深入再回溯</td>\n<td>逐层扩展</td>\n</tr>\n<tr>\n<td>适合问题</td>\n<td>连通性、回溯、环检测</td>\n<td>最短路径、最少步数</td>\n</tr>\n<tr>\n<td>是否保证无权图最短路径</td>\n<td>不保证</td>\n<td>保证</td>\n</tr>\n<tr>\n<td>空间复杂度</td>\n<td>O(V)</td>\n<td>O(V)</td>\n</tr>\n</tbody></table>\n<p>简单来说：</p>\n<ul>\n<li>想尽可能深入一条路径，可以考虑 DFS。</li>\n<li>想寻找距离起点最近的目标，可以考虑 BFS。</li>\n</ul>\n<hr>\n<h5 id=\"8-图中的路径和环\">8. 图中的路径和环</h5>\n<h6>路径</h6>\n<p>路径是指从一个顶点到另一个顶点经过的顶点序列。</p>\n<pre><code>A -&gt; B -&gt; D\n</code></pre>\n<p>表示从 A 到 D 存在一条路径。</p>\n<h6>环</h6>\n<p>如果从某个顶点出发，沿着边行走后又回到了这个顶点，就形成了环。</p>\n<pre><code>A -&gt; B -&gt; C -&gt; A\n</code></pre>\n<p>环在不同场景中的含义不同：</p>\n<ul>\n<li>依赖关系中出现环，可能导致任务无法执行</li>\n<li>有向图中检测环，可以判断是否能够进行拓扑排序</li>\n<li>路由网络中的环可能造成数据包循环</li>\n</ul>\n<p>DFS 可以用于检测图中是否存在环。</p>\n<hr>\n<h5 id=\"9-拓扑排序\">9. 拓扑排序</h5>\n<p>拓扑排序用于处理有向无环图中的先后依赖关系。</p>\n<p>例如：</p>\n<pre><code>学习编程 -&gt; 学习数据结构 -&gt; 学习算法\n</code></pre>\n<p>拓扑排序结果必须满足：</p>\n<blockquote>\n<p>如果存在边 A -&gt; B，那么 A 必须排在 B 前面。</p>\n</blockquote>\n<p>常见实现方式有：</p>\n<ul>\n<li>DFS</li>\n<li>BFS + 入度</li>\n</ul>\n<p>使用 BFS 实现拓扑排序时，通常采用以下步骤：</p>\n<ol>\n<li>统计每个节点的入度。</li>\n<li>将入度为 0 的节点加入队列。</li>\n<li>取出队首节点，并删除它指向的边。</li>\n<li>如果某个节点的入度变为 0，则加入队列。</li>\n<li>重复执行，直到队列为空。</li>\n</ol>\n<p>如果最终没有处理完所有顶点，说明图中存在环，无法完成拓扑排序。</p>\n<h6>拓扑排序的应用</h6>\n<ul>\n<li>课程安排</li>\n<li>软件包安装顺序</li>\n<li>编译任务调度</li>\n<li>项目任务依赖</li>\n<li>数据处理流程</li>\n</ul>\n<hr>\n<h5 id=\"10-最短路径\">10. 最短路径</h5>\n<p>最短路径问题是图中的经典问题，目标是寻找两个顶点之间代价最小的路径。</p>\n<p>不同类型的图需要使用不同的算法。</p>\n<h6>BFS</h6>\n<p>适用于无权图，或者所有边权值相同的图。</p>\n<p>时间复杂度通常为：</p>\n<pre><code>O(V + E)\n</code></pre>\n<h6>Dijkstra 算法</h6>\n<p>适用于边权值非负的带权图。</p>\n<p>Dijkstra 算法通常配合优先队列和堆使用。</p>\n<p>它的基本思想是：</p>\n<ol>\n<li>从起点开始。</li>\n<li>每次选择当前距离最小的顶点。</li>\n<li>使用该顶点更新其相邻顶点的距离。</li>\n<li>重复执行，直到所有顶点处理完成。</li>\n</ol>\n<p>适用场景包括：</p>\n<ul>\n<li>地图导航</li>\n<li>网络路由</li>\n<li>物流路径规划</li>\n</ul>\n<h6>Bellman-Ford 算法</h6>\n<p>Bellman-Ford 可以处理带负权边的图，并且能够检测负权环，但效率通常低于 Dijkstra。</p>\n<h6>Floyd-Warshall 算法</h6>\n<p>Floyd-Warshall 用于求任意两个顶点之间的最短路径。</p>\n<p>它适合顶点数量较少，但需要查询大量点对最短路径的场景。</p>\n<hr>\n<h5 id=\"11-最小生成树\">11. 最小生成树</h5>\n<p>最小生成树用于无向带权连通图。</p>\n<p>它需要满足：</p>\n<ul>\n<li>包含所有顶点</li>\n<li>不存在环</li>\n<li>边的总权值最小</li>\n</ul>\n<p>常见算法有：</p>\n<ul>\n<li>Prim 算法</li>\n<li>Kruskal 算法</li>\n</ul>\n<p>最小生成树可以用于：</p>\n<ul>\n<li>设计网络线路</li>\n<li>铺设通信电缆</li>\n<li>建设道路系统</li>\n<li>连接多个城市</li>\n<li>构建低成本网络</li>\n</ul>\n<p>Kruskal 算法通常与并查集一起使用，用于判断加入一条边后是否会形成环。</p>\n<h4 id=\"六如何选择合适的数据结构\">六、如何选择合适的数据结构</h4>\n<table>\n<thead>\n<tr>\n<th>需求</th>\n<th>推荐数据结构</th>\n</tr>\n</thead>\n<tbody><tr>\n<td>根据下标快速访问</td>\n<td>数组</td>\n</tr>\n<tr>\n<td>频繁插入和删除</td>\n<td>链表</td>\n</tr>\n<tr>\n<td>后进先出</td>\n<td>栈</td>\n</tr>\n<tr>\n<td>先进先出</td>\n<td>队列</td>\n</tr>\n<tr>\n<td>两端操作</td>\n<td>双端队列</td>\n</tr>\n<tr>\n<td>快速键值查找</td>\n<td>哈希表</td>\n</tr>\n<tr>\n<td>有序数据查询</td>\n<td>平衡树</td>\n</tr>\n<tr>\n<td>快速获取最大值或最小值</td>\n<td>堆</td>\n</tr>\n<tr>\n<td>字符串前缀查询</td>\n<td>Trie</td>\n</tr>\n<tr>\n<td>表示网络关系</td>\n<td>图</td>\n</tr>\n<tr>\n<td>维护连通分组</td>\n<td>并查集</td>\n</tr>\n<tr>\n<td>数据库索引</td>\n<td>B+ 树</td>\n</tr>\n<tr>\n<td>区间查询和修改</td>\n<td>线段树、树状数组</td>\n</tr>\n<tr>\n<td>缓存淘汰</td>\n<td>LRU</td>\n</tr>\n<tr>\n<td>节省空间判断元素是否存在</td>\n<td>位图、布隆过滤器</td>\n</tr>\n</tbody></table>\n",
  "headings": [
    {
      "depth": 3,
      "slug": "graph-engineering-到底是什么",
      "text": "Graph Engineering 到底是什么？"
    },
    {
      "depth": 4,
      "slug": "先用一句话解释",
      "text": "先用一句话解释"
    },
    {
      "depth": 4,
      "slug": "graph-engineering-的核心组成",
      "text": "Graph Engineering 的核心组成"
    },
    {
      "depth": 5,
      "slug": "1-节点谁来做事",
      "text": "1. 节点：谁来做事？"
    },
    {
      "depth": 5,
      "slug": "2-边下一步交给谁",
      "text": "2. 边：下一步交给谁？"
    },
    {
      "depth": 5,
      "slug": "3-状态现在做到哪了",
      "text": "3. 状态：现在做到哪了？"
    },
    {
      "depth": 5,
      "slug": "4-共享信息大家怎么交换结果",
      "text": "4. 共享信息：大家怎么交换结果？"
    },
    {
      "depth": 5,
      "slug": "5-检查器谁来找错误",
      "text": "5. 检查器：谁来找错误？"
    },
    {
      "depth": 5,
      "slug": "6-人类节点什么时候必须让人决定",
      "text": "6. 人类节点：什么时候必须让人决定？"
    },
    {
      "depth": 5,
      "slug": "7-终点什么时候算完成",
      "text": "7. 终点：什么时候算完成？"
    },
    {
      "depth": 4,
      "slug": "常见的-graph-engineering-结构",
      "text": "常见的 Graph Engineering 结构"
    },
    {
      "depth": 5,
      "slug": "1-顺序结构",
      "text": "1. 顺序结构"
    },
    {
      "depth": 5,
      "slug": "2-并行结构",
      "text": "2. 并行结构"
    },
    {
      "depth": 5,
      "slug": "3-分支结构",
      "text": "3. 分支结构"
    },
    {
      "depth": 5,
      "slug": "4-检查重做结构",
      "text": "4. 检查—重做结构"
    },
    {
      "depth": 5,
      "slug": "5-总负责人结构",
      "text": "5. 总负责人结构"
    },
    {
      "depth": 5,
      "slug": "6-专家互相讨论结构",
      "text": "6. 专家互相讨论结构"
    },
    {
      "depth": 3,
      "slug": "数据结构从数组到图",
      "text": "数据结构：从数组到图"
    },
    {
      "depth": 4,
      "slug": "一什么是数据结构",
      "text": "一、什么是数据结构"
    },
    {
      "depth": 4,
      "slug": "二线性数据结构",
      "text": "二、线性数据结构"
    },
    {
      "depth": 5,
      "slug": "1-数组",
      "text": "1. 数组"
    },
    {
      "depth": 5,
      "slug": "二维数组",
      "text": "二维数组"
    },
    {
      "depth": 5,
      "slug": "二维数组的常见应用",
      "text": "二维数组的常见应用"
    },
    {
      "depth": 5,
      "slug": "2-链表",
      "text": "2. 链表"
    },
    {
      "depth": 5,
      "slug": "3-栈",
      "text": "3. 栈"
    },
    {
      "depth": 5,
      "slug": "4-队列",
      "text": "4. 队列"
    },
    {
      "depth": 5,
      "slug": "5-双端队列",
      "text": "5. 双端队列"
    },
    {
      "depth": 4,
      "slug": "三哈希与集合结构",
      "text": "三、哈希与集合结构"
    },
    {
      "depth": 5,
      "slug": "1-哈希表",
      "text": "1. 哈希表"
    },
    {
      "depth": 5,
      "slug": "2-集合",
      "text": "2. 集合"
    },
    {
      "depth": 5,
      "slug": "3-映射",
      "text": "3. 映射"
    },
    {
      "depth": 4,
      "slug": "四树形数据结构",
      "text": "四、树形数据结构"
    },
    {
      "depth": 5,
      "slug": "1-树的基本概念",
      "text": "1. 树的基本概念"
    },
    {
      "depth": 5,
      "slug": "2-二叉树",
      "text": "2. 二叉树"
    },
    {
      "depth": 5,
      "slug": "3-二叉搜索树",
      "text": "3. 二叉搜索树"
    },
    {
      "depth": 5,
      "slug": "4-平衡树",
      "text": "4. 平衡树"
    },
    {
      "depth": 5,
      "slug": "5-堆",
      "text": "5. 堆"
    },
    {
      "depth": 5,
      "slug": "6-字典树",
      "text": "6. 字典树"
    },
    {
      "depth": 5,
      "slug": "7-b-树和-b-树",
      "text": "7. B 树和 B+ 树"
    },
    {
      "depth": 4,
      "slug": "五图与连通性结构",
      "text": "五、图与连通性结构"
    },
    {
      "depth": 5,
      "slug": "1-图的基本概念",
      "text": "1. 图的基本概念"
    },
    {
      "depth": 5,
      "slug": "2-图的常见类型",
      "text": "2. 图的常见类型"
    },
    {
      "depth": 5,
      "slug": "3-图的存储方式",
      "text": "3. 图的存储方式"
    },
    {
      "depth": 5,
      "slug": "4-图的遍历",
      "text": "4. 图的遍历"
    },
    {
      "depth": 5,
      "slug": "5-深度优先搜索-dfs",
      "text": "5. 深度优先搜索 DFS"
    },
    {
      "depth": 5,
      "slug": "6-广度优先搜索-bfs",
      "text": "6. 广度优先搜索 BFS"
    },
    {
      "depth": 5,
      "slug": "7-dfs-和-bfs-的区别",
      "text": "7. DFS 和 BFS 的区别"
    },
    {
      "depth": 5,
      "slug": "8-图中的路径和环",
      "text": "8. 图中的路径和环"
    },
    {
      "depth": 5,
      "slug": "9-拓扑排序",
      "text": "9. 拓扑排序"
    },
    {
      "depth": 5,
      "slug": "10-最短路径",
      "text": "10. 最短路径"
    },
    {
      "depth": 5,
      "slug": "11-最小生成树",
      "text": "11. 最小生成树"
    },
    {
      "depth": 4,
      "slug": "六如何选择合适的数据结构",
      "text": "六、如何选择合适的数据结构"
    }
  ]
} satisfies DiaryArticle;
