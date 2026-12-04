import type { DiaryArticle } from '../../features/diary/diary-types';

export default {
  "wordCount": 2617,
  "readingMinutes": 9,
  "id": "2026-07-26-chatbot-quality-and-rust",
  "title": "7/20-7/26 工作与学习记录",
  "description": "记录 Chatbot 稳定性修复、Agent 工作流优化、多媒体能力调研以及 Rust 学习进度",
  "publishedAt": "2026-07-26",
  "draft": false,
  "html": "<h2 id=\"720-726-工作与学习记录\">7/20-7/26 工作与学习记录</h2>\n<h2 id=\"一项目工作\">一、项目工作</h2>\n<h3 id=\"1-修复-chatbot-下载按钮导致的-hydration-error\">1. 修复 Chatbot 下载按钮导致的 Hydration Error</h3>\n<p>本周首先修复了 Chatbot 中下载按钮的前后端首帧状态不一致问题。</p>\n<p>问题的根源是：服务端渲染页面时，下载按钮的 <code>disabled</code> 状态与客户端 JavaScript 接管页面后的初始状态不同。Next.js 在浏览器中进行 hydration 时，会要求服务端生成的 HTML 与客户端第一次渲染的结果保持一致；一旦两边的属性不同，就会出现 hydration error。</p>\n<pre><code class=\"language-text\">服务端首帧 HTML\n下载按钮：disabled = true\n        ↓\n客户端首次渲染\n下载按钮：disabled = false\n        ↓\nNext.js 发现结构或属性不一致\n        ↓\nHydration error\n        ↓\n后续聊天交互无法正常继续\n</code></pre>\n<p>这个问题表面上出现在下载按钮上，但影响的是整段页面交互。因为 hydration 失败后，React 无法可靠地接管这部分页面，后续聊天消息、按钮点击等交互都会受到影响。</p>\n<p>修复过程中重点是让服务端和客户端在第一次渲染时使用同一份确定的初始状态，等客户端完成挂载并拿到真实状态后，再更新按钮是否可用。通过这次问题，我更清楚地理解了 Next.js 服务端渲染和客户端 hydration 的关系：服务端负责先输出页面，客户端负责接管交互，但两边第一眼看到的页面必须一致。</p>\n<h3 id=\"2-在生成前增加网站行业识别\">2. 在生成前增加网站行业识别</h3>\n<p>本周还优化了网站生成前的需求处理流程。系统不再直接把用户的一句话交给生成模型，而是会先结合用户描述判断目标网站大致属于什么行业或场景，例如餐饮、咖啡店、电商、个人作品集、企业官网等。</p>\n<pre><code class=\"language-text\">用户需求\n        ↓\n识别网站类型 / 行业场景\n        ↓\n补充对应的页面结构、内容重点和视觉方向\n        ↓\n生成网站代码\n</code></pre>\n<p>增加这一步的意义是让后续生成更有针对性。不同类型的网站关注点不同：</p>\n<ul>\n<li>餐饮或咖啡店网站更需要菜单、门店信息、预约或联系入口；</li>\n<li>电商网站更关注商品展示、分类、价格和购买路径；</li>\n<li>企业官网更关注品牌介绍、服务内容、案例和联系方式；</li>\n<li>个人作品集更关注个人介绍、项目作品和技能展示。</li>\n</ul>\n<p>先完成行业识别后，Agent 可以带着更明确的上下文生成页面，而不是只依据通用模板拼出一个结构相似的网站。这也让我理解到，AI 生成网站并不只是“让模型写代码”，前面的需求理解和上下文整理同样决定了最终结果是否贴合用户真实需求。</p>\n<h3 id=\"3-agent-工作流增加截图检查\">3. Agent 工作流增加截图检查</h3>\n<p>之前 Agent 的主要闭环是：生成代码、构建项目、构建成功后部署。本周在构建验证之后增加了截图检查，使 Agent 不只判断“能不能编译”，还会继续检查“页面实际显示出来是否合理”。</p>\n<pre><code class=\"language-text\">用户提出需求\n        ↓\n分析需求并识别网站场景\n        ↓\n生成或修改项目代码\n        ↓\n执行构建\n        ↓\n构建成功\n        ↓\n启动页面并生成截图\n        ↓\n检查页面视觉结果\n        ↓\n通过后部署\n</code></pre>\n<p>单纯的构建成功只能说明代码没有明显的语法、类型或打包错误，但不能说明页面视觉效果一定正确。例如页面可能出现布局错位、文字被遮挡、图片没有显示、按钮位置异常，或者生成内容和用户需求不匹配。这些问题在 <code>npm run build</code> 成功时仍然可能存在。</p>\n<p>截图检查把验证从“代码层面”推进到了“页面结果层面”。如果发现页面存在明显问题，Agent 可以把截图和检查结果作为下一轮修复依据，再回到生成、构建和验证流程中。</p>\n<pre><code class=\"language-text\">代码正确\n不等于\n页面正确\n\n构建检查\n  + 截图检查\n  = 更完整的发布前验证\n</code></pre>\n<p>这次优化让我更能理解 Agent 的完整含义：它不是一次性输出答案，而是能够观察结果、发现问题、继续调整的执行闭环。</p>\n<h3 id=\"4-新增图片生成-api-入口\">4. 新增图片生成 API 入口</h3>\n<p>本周新增了图片生成 API 入口，使网站生成流程可以调用图像生成能力，为页面提供更贴合主题的视觉素材。</p>\n<p>在没有图片生成能力时，网站通常只能使用占位图、外部图片地址或简单的纯色布局；新增统一 API 入口后，系统可以把页面主题、行业场景和视觉需求传递给图片生成服务，再将生成结果用于网站页面。</p>\n<pre><code class=\"language-text\">用户需求\n        ↓\n识别行业和页面主题\n        ↓\n构造图片生成提示词\n        ↓\n调用图片生成 API\n        ↓\n获得图片资源\n        ↓\n写入或引用到生成的网站中\n</code></pre>\n<p>把图片生成能力设计成 API 入口，而不是直接耦合到页面代码中，有利于后续替换不同的图片模型或服务，也能让 Agent 在需要视觉素材时通过统一方式调用。对于 AI 生成网站来说，文字、布局和图片共同决定最终体验；图片能力接入后，生成的网站会更接近完整的可展示页面。</p>\n<h3 id=\"5-视频模型调研\">5. 视频模型调研</h3>\n<p>本周对 Kling、Seedance 以及国内数字人产品进行了初步调研，重点不只是比较“哪家画面更好”，而是区分它们属于视频模型还是完整数字人平台，并关注后续 API 接入时的成本和产品边界。</p>\n<p>首先，Kling Avatar 2.0、Seedance 2.0、腾讯云智能数智人、阿里云灵眸和火山引擎数字人并不是同一类产品：</p>\n<table>\n<thead>\n<tr>\n<th>产品</th>\n<th>产品定位</th>\n<th>更接近的使用场景</th>\n</tr>\n</thead>\n<tbody><tr>\n<td>Kling Avatar 2.0</td>\n<td>异步数字人视频生成</td>\n<td>人物图片、音频和表演提示生成口播或营销视频</td>\n</tr>\n<tr>\n<td>Seedance 2.0</td>\n<td>通用多模态视频生成模型</td>\n<td>人物、商品、场景和音频素材共同生成创意视频</td>\n</tr>\n<tr>\n<td>腾讯云智能数智人</td>\n<td>企业级数字人平台</td>\n<td>形象、播报、实时互动、云/端渲染和并发管理</td>\n</tr>\n<tr>\n<td>阿里云灵眸</td>\n<td>数字人 PaaS/SaaS 平台</td>\n<td>视频合成、实时会话、数字人资产和渲染接入</td>\n</tr>\n<tr>\n<td>火山引擎数字人</td>\n<td>多组数字人与视觉生成能力</td>\n<td>克隆形象、单图音频驱动、改口型和视频驱动</td>\n</tr>\n</tbody></table>\n<p>其中，Seedance 并不是专门的数字人平台。它可以生成人物说话、动作和口型效果，但更偏向通用视频创作；如果后续要做固定形象管理、长时口播或实时互动，还需要配合 TTS、人物资产、任务管理和内容审核等能力。Kling Avatar 2.0 的输入和产品示例则更集中于“固定人物说话和表演”，但网页端能力是否以同等参数开放为开发者 API，仍需要在接入前确认。</p>\n<p>价格方面，各家的计费单位并不统一，不能简单按每秒价格直接排序：</p>\n<table>\n<thead>\n<tr>\n<th>产品/能力</th>\n<th>当前调研到的计费口径</th>\n</tr>\n</thead>\n<tbody><tr>\n<td>Kling Avatar 2.0</td>\n<td>Studio 侧 Standard 为 4 Credits/秒，Professional 为 8 Credits/秒；与开发者 API 的对应关系需确认</td>\n</tr>\n<tr>\n<td>Seedance 2.0 Mini</td>\n<td>0.023 元/千 Tokens</td>\n</tr>\n<tr>\n<td>Seedance 2.0 Fast</td>\n<td>0.037 元/千 Tokens</td>\n</tr>\n<tr>\n<td>Seedance 2.0 标准版</td>\n<td>0.046 元/千 Tokens</td>\n</tr>\n<tr>\n<td>腾讯云 2D 播报视频</td>\n<td>1800 美元/10 小时，形象、并发等项目单独计费</td>\n</tr>\n<tr>\n<td>阿里云数字人视频合成</td>\n<td>9.9 元/分钟，实时服务与形象定制另行计费</td>\n</tr>\n</tbody></table>\n<p>Seedance 按 Token 计费，实际消耗会受时长、分辨率、输入图片/视频/音频数量影响；腾讯云和阿里云则把形象、视频生成、实时互动和渲染资源拆分计费。因此后续实际选型不应只看单次调用价格，而要统一测试同一条任务的可用率：</p>\n<pre><code class=\"language-text\">同一人物素材\n        + 同一段口播文案或音频\n        + 同样的视频时长与分辨率\n        ↓\n比较生成质量、等待时间、失败率和重试次数\n        ↓\n单条可用视频成本\n= 总消耗 ÷ 最终可用视频数量\n</code></pre>\n<p>从能力边界来看，预录口播视频可以重点测试 Kling Avatar、阿里云视频合成、火山单图音频驱动，以及 Seedance 的人物视频效果；实时数字人场景则需要重点关注腾讯云和阿里云的会话、并发与渲染能力，不能直接用 Kling 或 Seedance 的异步视频生成替代。</p>\n<h2 id=\"二rust-学习进度\">二、Rust 学习进度</h2>\n<p>本周继续学习《The Rust Programming Language》的第 15 章和第 16 章。</p>\n<h3 id=\"第-15-章智能指针\">第 15 章：智能指针</h3>\n<p>学习了 <code>Box&lt;T&gt;</code>、<code>Rc&lt;T&gt;</code>、<code>RefCell&lt;T&gt;</code> 等智能指针的基本概念，以及它们与普通引用的区别。</p>\n<pre><code class=\"language-rust\">fn main() {\n    let number = Box::new(5);\n\n    println!(&quot;{number}&quot;);\n}\n</code></pre>\n<p><code>Box&lt;T&gt;</code> 可以把数据放到堆上，同时由 Box 拥有并负责释放这份数据。它常用于递归类型、较大的数据，或者需要在编译期无法确定具体大小的场景。</p>\n<p>例如递归链表可以使用 <code>Box&lt;List&gt;</code>：</p>\n<pre><code class=\"language-rust\">enum List {\n    Cons(i32, Box&lt;List&gt;),\n    Nil,\n}\n</code></pre>\n<p>通过这一章，我开始理解智能指针不仅是“指向数据的地址”，还会附带所有权、引用计数或运行时借用检查等额外能力。</p>\n<h3 id=\"第-16-章无畏并发\">第 16 章：无畏并发</h3>\n<p>学习了线程、消息传递、共享状态并发，以及 <code>Mutex&lt;T&gt;</code> 和 <code>Arc&lt;T&gt;</code> 的基本使用。</p>\n<p>线程可以让多个任务并行执行：</p>\n<pre><code class=\"language-rust\">use std::thread;\n\nfn main() {\n    let handle = thread::spawn(|| {\n        println!(&quot;running in a new thread&quot;);\n    });\n\n    handle.join().unwrap();\n}\n</code></pre>\n<p>多个线程之间也可以通过 channel 传递消息：</p>\n<pre><code class=\"language-rust\">use std::sync::mpsc;\nuse std::thread;\n\nfn main() {\n    let (tx, rx) = mpsc::channel();\n\n    thread::spawn(move || {\n        tx.send(&quot;hello from thread&quot;).unwrap();\n    });\n\n    println!(&quot;{}&quot;, rx.recv().unwrap());\n}\n</code></pre>\n<p>这一章让我认识到，Rust 的并发设计和所有权规则是连在一起的。编译器会帮助检查多个线程是否安全地访问同一份数据，尽量把数据竞争等问题提前暴露在编译阶段。</p>\n",
  "headings": [
    {
      "depth": 2,
      "slug": "720-726-工作与学习记录",
      "text": "7/20-7/26 工作与学习记录"
    },
    {
      "depth": 2,
      "slug": "一项目工作",
      "text": "一、项目工作"
    },
    {
      "depth": 3,
      "slug": "1-修复-chatbot-下载按钮导致的-hydration-error",
      "text": "1. 修复 Chatbot 下载按钮导致的 Hydration Error"
    },
    {
      "depth": 3,
      "slug": "2-在生成前增加网站行业识别",
      "text": "2. 在生成前增加网站行业识别"
    },
    {
      "depth": 3,
      "slug": "3-agent-工作流增加截图检查",
      "text": "3. Agent 工作流增加截图检查"
    },
    {
      "depth": 3,
      "slug": "4-新增图片生成-api-入口",
      "text": "4. 新增图片生成 API 入口"
    },
    {
      "depth": 3,
      "slug": "5-视频模型调研",
      "text": "5. 视频模型调研"
    },
    {
      "depth": 2,
      "slug": "二rust-学习进度",
      "text": "二、Rust 学习进度"
    },
    {
      "depth": 3,
      "slug": "第-15-章智能指针",
      "text": "第 15 章：智能指针"
    },
    {
      "depth": 3,
      "slug": "第-16-章无畏并发",
      "text": "第 16 章：无畏并发"
    }
  ]
} satisfies DiaryArticle;
