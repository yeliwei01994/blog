import type { DiaryArticle } from '../../features/diary/diary-types';

export default {
  "wordCount": 2794,
  "readingMinutes": 10,
  "id": "2026-08-21-markdown",
  "title": "8/21 Markdown：基本语法学习笔记",
  "description": "整理 Markdown 的标题、段落、代码、链接、图片和表格等常用语法",
  "publishedAt": "2026-08-21",
  "draft": false,
  "html": "<h3 id=\"markdown-基本语法学习笔记\">Markdown 基本语法学习笔记</h3>\n<h4 id=\"一markdown-是什么\">一、Markdown 是什么</h4>\n<p>Markdown 是一种轻量级标记语言。它通过少量易读的符号描述文档结构，让纯文本同时具备较好的可读性和排版能力。</p>\n<p>例如，下面这段文字即使不经过渲染，也能看出标题、列表和代码的层次：</p>\n<pre><code class=\"language-markdown\"># 项目说明\n\n这是项目的简介。\n\n## 安装步骤\n\n1. 安装依赖\n2. 修改配置\n3. 启动项目\n</code></pre>\n<p>Markdown 文件通常使用 <code>.md</code> 作为扩展名，可以被转换成 HTML，也可以用于生成 PDF、技术文档、博客文章、README 文件和学习笔记。它的重点不是让作者花大量时间调整字体和间距，而是让作者专注于内容本身。</p>\n<h4 id=\"二标题语法\">二、标题语法</h4>\n<p>Markdown 使用 <code>#</code> 表示标题，<code>#</code> 的数量决定标题级别，最多可以使用六级标题：</p>\n<pre><code class=\"language-markdown\"># 一级标题\n## 二级标题\n### 三级标题\n#### 四级标题\n##### 五级标题\n###### 六级标题\n</code></pre>\n<p>渲染后，一级标题最大，六级标题最小。通常建议遵循下面的结构：</p>\n<pre><code class=\"language-markdown\"># 文章主题\n\n## 第一部分\n### 第一部分中的小节\n\n## 第二部分\n### 第二部分中的小节\n</code></pre>\n<h5 id=\"标题的使用建议\">标题的使用建议</h5>\n<ol>\n<li>一篇文章通常只保留一个一级标题，用来表示文章主题。</li>\n<li>不要为了让文字变大而滥用标题，强调文字应使用粗体。</li>\n<li>不要跳过层级，例如从 <code>##</code> 直接跳到 <code>####</code>。</li>\n<li>标题符号和文字之间最好保留一个空格：<code>## 正确写法</code>。</li>\n<li>标题前后最好留一个空行，能够减少不同编辑器之间的解析差异。</li>\n</ol>\n<p>错误示例：</p>\n<pre><code class=\"language-markdown\">#正确但不推荐\n##错误示例\n</code></pre>\n<p>推荐写法：</p>\n<pre><code class=\"language-markdown\"># 正确写法\n## 推荐写法\n</code></pre>\n<h4 id=\"三段落与换行\">三、段落与换行</h4>\n<p>普通文字直接书写即可。Markdown 通常以空行区分段落：</p>\n<pre><code class=\"language-markdown\">这是第一段。它可以包含多句话，直到遇到空行。\n\n这是第二段。空行会让内容变成新的段落。\n</code></pre>\n<h5 id=\"段内换行\">段内换行</h5>\n<p>如果只是想在同一段中换一行，可以在上一行末尾添加两个空格，再按回车：</p>\n<pre><code class=\"language-markdown\">第一行文字。  \n第二行文字。\n</code></pre>\n<p>也可以使用 HTML 的 <code>&lt;br&gt;</code> 标签：</p>\n<pre><code class=\"language-markdown\">第一行文字。&lt;br&gt;\n第二行文字。\n</code></pre>\n<p>不过，不同平台对单个回车的处理方式并不完全一致。为了让文章在博客、GitHub 和其他编辑器中保持稳定，建议使用空行表示新段落，只有确实需要同一段内换行时才使用两个空格或 <code>&lt;br&gt;</code>。</p>\n<h4 id=\"四强调文字\">四、强调文字</h4>\n<h5 id=\"斜体\">斜体</h5>\n<p>使用一对星号或下划线包裹文字：</p>\n<pre><code class=\"language-markdown\">*斜体文字*\n_斜体文字_\n</code></pre>\n<p>效果：<em>斜体文字</em>。</p>\n<p>斜体适合表示补充说明、术语的特别强调或外文词语，但不建议整段使用斜体，否则阅读压力会比较大。</p>\n<h5 id=\"粗体\">粗体</h5>\n<p>使用两对星号或下划线包裹文字：</p>\n<pre><code class=\"language-markdown\">**粗体文字**\n__粗体文字__\n</code></pre>\n<p>效果：<strong>粗体文字</strong>。</p>\n<p>粗体更适合突出结论、关键词和操作步骤。例如：<strong>提交代码前必须先运行测试</strong>。</p>\n<h5 id=\"粗斜体\">粗斜体</h5>\n<p>同时使用三颗星号：</p>\n<pre><code class=\"language-markdown\">***粗斜体文字***\n</code></pre>\n<p>效果：<em><strong>粗斜体文字</strong></em>。</p>\n<h5 id=\"删除线\">删除线</h5>\n<p>删除线不是最早的基础 Markdown 语法，但很多编辑器都支持使用两个波浪线：</p>\n<pre><code class=\"language-markdown\">~~已经删除的内容~~\n</code></pre>\n<p>效果：<del>已经删除的内容</del>。</p>\n<p>它适合表示修改前的内容、已经废弃的方案或自我纠正，不建议把删除线当作普通强调手段。</p>\n<h4 id=\"五列表语法\">五、列表语法</h4>\n<h5 id=\"无序列表\">无序列表</h5>\n<p>无序列表可以使用 <code>-</code>、<code>*</code> 或 <code>+</code>：</p>\n<pre><code class=\"language-markdown\">- Redis\n- MySQL\n- Rust\n</code></pre>\n<p>效果：</p>\n<ul>\n<li>Redis</li>\n<li>MySQL</li>\n<li>Rust</li>\n</ul>\n<p>同一组列表最好统一使用同一种符号，不要在同一层级混用 <code>-</code>、<code>*</code> 和 <code>+</code>。</p>\n<h5 id=\"有序列表\">有序列表</h5>\n<p>有序列表使用数字加英文句点：</p>\n<pre><code class=\"language-markdown\">1. 安装依赖\n2. 修改配置\n3. 启动服务\n</code></pre>\n<p>效果：</p>\n<ol>\n<li>安装依赖</li>\n<li>修改配置</li>\n<li>启动服务</li>\n</ol>\n<p>有些 Markdown 编辑器会自动修正编号，因此即使全部写成 <code>1.</code>，渲染时也可能显示为连续的数字。不过为了提高源文件的可读性，手动写出正确编号仍然是更好的习惯。</p>\n<h5 id=\"嵌套列表\">嵌套列表</h5>\n<p>在列表项前增加两个或四个空格，可以表示子列表：</p>\n<pre><code class=\"language-markdown\">- 前端\n  - HTML\n  - CSS\n  - JavaScript\n- 后端\n  - Java\n  - Go\n  - Rust\n</code></pre>\n<p>嵌套列表的缩进必须保持一致。如果某一项缩进太少，编辑器可能会把它解析成新的一级列表。</p>\n<h5 id=\"任务列表\">任务列表</h5>\n<p>任务列表常用于记录待办事项，写法是方括号加空格或 <code>x</code>：</p>\n<pre><code class=\"language-markdown\">- [ ] 学习标题和段落语法\n- [x] 整理代码块语法\n- [ ] 完成文章发布\n</code></pre>\n<p>效果：</p>\n<ul>\n<li><input disabled=\"\" type=\"checkbox\"> 学习标题和段落语法</li>\n<li><input checked=\"\" disabled=\"\" type=\"checkbox\"> 整理代码块语法</li>\n<li><input disabled=\"\" type=\"checkbox\"> 完成文章发布</li>\n</ul>\n<p>任务列表属于许多平台支持的扩展语法。如果某个平台没有显示复选框，通常仍会把它当作普通列表展示。</p>\n<h4 id=\"六引用块\">六、引用块</h4>\n<p>使用 <code>&gt;</code> 表示引用：</p>\n<pre><code class=\"language-markdown\">&gt; Markdown 的重点是表达内容结构，而不是复杂的视觉排版。\n</code></pre>\n<p>效果：</p>\n<blockquote>\n<p>Markdown 的重点是表达内容结构，而不是复杂的视觉排版。</p>\n</blockquote>\n<p>引用块也可以包含多段内容：</p>\n<pre><code class=\"language-markdown\">&gt; 这是引用的第一段。\n&gt;\n&gt; 这是引用的第二段。\n</code></pre>\n<p>通过增加 <code>&gt;</code> 可以实现嵌套引用：</p>\n<pre><code class=\"language-markdown\">&gt; 外层引用\n&gt;&gt; 内层引用\n</code></pre>\n<p>引用适合用于记录资料原文、提示重要信息、补充背景说明或展示命令执行结果。引用内容最好注明来源，不要把整篇外部文章直接复制进来。</p>\n<h4 id=\"七代码语法\">七、代码语法</h4>\n<h5 id=\"行内代码\">行内代码</h5>\n<p>使用一对反引号包裹短代码：</p>\n<pre><code class=\"language-markdown\">使用 `git status` 可以查看当前工作区状态。\n</code></pre>\n<p>效果：使用 <code>git status</code> 可以查看当前工作区状态。</p>\n<p>行内代码适合表示命令、变量名、函数名、文件名、配置项和键盘按键，例如 <code>package.json</code>、<code>npm install</code> 和 <code>PORT</code>。</p>\n<h5 id=\"多行代码块\">多行代码块</h5>\n<p>使用三个反引号包裹多行代码：</p>\n<pre><code class=\"language-markdown\">```\nconst message = &#39;Hello Markdown&#39;;\nconsole.log(message);\n```\n</code></pre>\n<p>代码块的开头可以写语言名称，以便编辑器进行语法高亮：</p>\n<pre><code class=\"language-markdown\">```javascript\nconst message = &#39;Hello Markdown&#39;;\nconsole.log(message);\n```\n</code></pre>\n<p>常见语言标识包括：</p>\n<pre><code class=\"language-text\">javascript、typescript、python、java、go、rust、css、html、json、yaml、bash、sql\n</code></pre>\n<p>展示命令时，可以使用 <code>bash</code>：</p>\n<pre><code class=\"language-bash\">pnpm install\npnpm dev\n</code></pre>\n<p>展示 JSON 时，可以使用 <code>json</code>：</p>\n<pre><code class=\"language-json\">{\n  &quot;name&quot;: &quot;markdown-note&quot;,\n  &quot;version&quot;: &quot;1.0.0&quot;\n}\n</code></pre>\n<p>代码块中的内容会按照原样显示，因此不要在代码块内部额外添加不必要的缩进。代码块前后也建议各留一个空行。</p>\n<h4 id=\"八链接语法\">八、链接语法</h4>\n<p>标准链接的写法是：</p>\n<pre><code class=\"language-markdown\">[Markdown 基本语法](https://markdown.com.cn/basic-syntax/)\n</code></pre>\n<p>效果：<a href=\"https://markdown.com.cn/basic-syntax/\">Markdown 基本语法</a>。</p>\n<p>链接文字应该尽量说明目标内容，不建议把一长串 URL 直接作为链接文字。比如“查看 Markdown 基本语法”比“点击这里”更容易理解，也更有利于无障碍阅读。</p>\n<h5 id=\"给链接增加标题\">给链接增加标题</h5>\n<p>可以在 URL 后面增加可选标题：</p>\n<pre><code class=\"language-markdown\">[Markdown 教程](https://markdown.com.cn/basic-syntax/ &quot;查看基本语法&quot;)\n</code></pre>\n<h5 id=\"自动链接\">自动链接</h5>\n<p>部分 Markdown 编辑器会自动识别完整 URL：</p>\n<pre><code class=\"language-markdown\">https://markdown.com.cn/basic-syntax/\n</code></pre>\n<p>也可以使用尖括号明确表示自动链接：</p>\n<pre><code class=\"language-markdown\">&lt;https://markdown.com.cn/basic-syntax/&gt;\n&lt;example@example.com&gt;\n</code></pre>\n<h4 id=\"九图片语法\">九、图片语法</h4>\n<p>图片语法和链接非常相似，只是在前面增加一个感叹号：</p>\n<pre><code class=\"language-markdown\">![图片说明](https://example.com/image.png)\n</code></pre>\n<p>其中，方括号里的文字叫作替代文本。当图片无法加载，或读者使用屏幕阅读器时，替代文本可以帮助读者理解图片内容。</p>\n<p>也可以为图片添加标题：</p>\n<pre><code class=\"language-markdown\">![Markdown 标志](https://example.com/markdown.png &quot;Markdown Logo&quot;)\n</code></pre>\n<p>图片路径可以是网络地址，也可以是相对于当前 Markdown 文件的本地路径：</p>\n<pre><code class=\"language-markdown\">![项目目录结构](./images/project-tree.png)\n</code></pre>\n<p>使用本地图片时要注意文件名大小写、相对路径层级和部署后的目录结构。文章在本地能显示，并不代表发布到网站后一定能显示。</p>\n<h4 id=\"十表格语法\">十、表格语法</h4>\n<p>表格通常用于展示字段、对比结果或配置说明：</p>\n<pre><code class=\"language-markdown\">| 语法 | 作用 |\n| --- | --- |\n| `#` | 创建标题 |\n| `-` | 创建列表 |\n| `&gt;` | 创建引用 |\n</code></pre>\n<p>效果：</p>\n<table>\n<thead>\n<tr>\n<th>语法</th>\n<th>作用</th>\n</tr>\n</thead>\n<tbody><tr>\n<td><code>#</code></td>\n<td>创建标题</td>\n</tr>\n<tr>\n<td><code>-</code></td>\n<td>创建列表</td>\n</tr>\n<tr>\n<td><code>&gt;</code></td>\n<td>创建引用</td>\n</tr>\n</tbody></table>\n<p>通过冒号可以控制对齐方式：</p>\n<pre><code class=\"language-markdown\">| 左对齐 | 居中 | 右对齐 |\n| :--- | :---: | ---: |\n| 内容 | 内容 | 内容 |\n</code></pre>\n<p>表格中的竖线如果属于正文内容，需要使用反斜杠转义：</p>\n<pre><code class=\"language-markdown\">| 命令 | 说明 |\n| --- | --- |\n| `a \\| b` | 使用管道符连接两个值 |\n</code></pre>\n<p>表格适合简短内容。如果单元格里需要放很长的段落、代码块或复杂列表，建议改用多个小节，避免表格在手机上难以阅读。</p>\n<h4 id=\"十一分隔线\">十一、分隔线</h4>\n<p>使用三个或更多的连字符、星号或下划线可以创建分隔线：</p>\n<pre><code class=\"language-markdown\">---\n</code></pre>\n<p>也可以写成：</p>\n<pre><code class=\"language-markdown\">***\n___\n</code></pre>\n<p>分隔线适合区分文章中两个相对独立的部分，例如正文和附录。不要频繁使用分隔线，否则文章会被切割得过于零散。</p>\n<h4 id=\"十二转义字符\">十二、转义字符</h4>\n<p>Markdown 中有一些特殊字符具有语法含义。如果希望它们按照普通文字显示，可以在前面添加反斜杠：</p>\n<pre><code class=\"language-markdown\">\\*这不是斜体\\*\n\\# 这不是标题\n\\[这不是链接\\]\n</code></pre>\n<p>常见需要转义的字符包括：</p>\n<pre><code class=\"language-text\">\\\\ 反斜杠\n\\` 反引号\n\\* 星号\n\\_ 下划线\n\\{ \\} 花括号\n\\[ \\] 方括号\n\\( \\) 小括号\n\\# 井号\n\\+ 加号\n\\- 连字符\n\\. 句点\n\\! 感叹号\n\\| 管道符\n</code></pre>\n<p>例如，如果想在文章中展示标题写法，而不是让它真的变成标题，可以写成：</p>\n<pre><code class=\"language-markdown\">\\# 这段文字会显示井号\n</code></pre>\n<h4 id=\"十三内嵌-html\">十三、内嵌 HTML</h4>\n<p>Markdown 支持在文档中混合使用部分 HTML：</p>\n<pre><code class=\"language-html\">&lt;br&gt;\n&lt;span&gt;这是一段 HTML 文本。&lt;/span&gt;\n</code></pre>\n<p>也可以使用 HTML 控制图片宽度或增加特定结构，但不同平台对 HTML 的支持不完全一致。因此，日常写作时应优先使用 Markdown 自身的语法，只有在 Markdown 无法满足需求时再使用 HTML。</p>\n<p>需要特别注意的是，某些网站会过滤危险或不安全的 HTML 标签和属性。不要在不清楚平台安全策略的情况下嵌入脚本、事件属性或外部组件。</p>\n<h4 id=\"十四推荐的文章写作流程\">十四、推荐的文章写作流程</h4>\n<p>写一篇 Markdown 文章时，可以按照下面的顺序组织：</p>\n<ol>\n<li>先确定一个清晰的一级标题。</li>\n<li>使用二级标题拆分主要内容。</li>\n<li>每个小节先用普通段落解释概念。</li>\n<li>使用列表整理多个并列要点。</li>\n<li>使用代码块展示可以复制的代码或命令。</li>\n<li>使用引用块突出注意事项或外部资料。</li>\n<li>使用链接补充官方文档和参考资料。</li>\n<li>发布前检查标题层级、空行、代码闭合、图片路径和表格格式。</li>\n</ol>\n<p>不要一开始就纠结字体、颜色和复杂布局。先把内容结构写清楚，再根据发布平台支持的扩展语法进行优化，通常能够获得更稳定的结果。</p>\n<h3 id=\"参考资料\">参考资料</h3>\n<p><a href=\"https://markdown.com.cn/basic-syntax/\">Markdown 基本语法</a></p>\n",
  "headings": [
    {
      "depth": 3,
      "slug": "markdown-基本语法学习笔记",
      "text": "Markdown 基本语法学习笔记"
    },
    {
      "depth": 4,
      "slug": "一markdown-是什么",
      "text": "一、Markdown 是什么"
    },
    {
      "depth": 4,
      "slug": "二标题语法",
      "text": "二、标题语法"
    },
    {
      "depth": 5,
      "slug": "标题的使用建议",
      "text": "标题的使用建议"
    },
    {
      "depth": 4,
      "slug": "三段落与换行",
      "text": "三、段落与换行"
    },
    {
      "depth": 5,
      "slug": "段内换行",
      "text": "段内换行"
    },
    {
      "depth": 4,
      "slug": "四强调文字",
      "text": "四、强调文字"
    },
    {
      "depth": 5,
      "slug": "斜体",
      "text": "斜体"
    },
    {
      "depth": 5,
      "slug": "粗体",
      "text": "粗体"
    },
    {
      "depth": 5,
      "slug": "粗斜体",
      "text": "粗斜体"
    },
    {
      "depth": 5,
      "slug": "删除线",
      "text": "删除线"
    },
    {
      "depth": 4,
      "slug": "五列表语法",
      "text": "五、列表语法"
    },
    {
      "depth": 5,
      "slug": "无序列表",
      "text": "无序列表"
    },
    {
      "depth": 5,
      "slug": "有序列表",
      "text": "有序列表"
    },
    {
      "depth": 5,
      "slug": "嵌套列表",
      "text": "嵌套列表"
    },
    {
      "depth": 5,
      "slug": "任务列表",
      "text": "任务列表"
    },
    {
      "depth": 4,
      "slug": "六引用块",
      "text": "六、引用块"
    },
    {
      "depth": 4,
      "slug": "七代码语法",
      "text": "七、代码语法"
    },
    {
      "depth": 5,
      "slug": "行内代码",
      "text": "行内代码"
    },
    {
      "depth": 5,
      "slug": "多行代码块",
      "text": "多行代码块"
    },
    {
      "depth": 4,
      "slug": "八链接语法",
      "text": "八、链接语法"
    },
    {
      "depth": 5,
      "slug": "给链接增加标题",
      "text": "给链接增加标题"
    },
    {
      "depth": 5,
      "slug": "自动链接",
      "text": "自动链接"
    },
    {
      "depth": 4,
      "slug": "九图片语法",
      "text": "九、图片语法"
    },
    {
      "depth": 4,
      "slug": "十表格语法",
      "text": "十、表格语法"
    },
    {
      "depth": 4,
      "slug": "十一分隔线",
      "text": "十一、分隔线"
    },
    {
      "depth": 4,
      "slug": "十二转义字符",
      "text": "十二、转义字符"
    },
    {
      "depth": 4,
      "slug": "十三内嵌-html",
      "text": "十三、内嵌 HTML"
    },
    {
      "depth": 4,
      "slug": "十四推荐的文章写作流程",
      "text": "十四、推荐的文章写作流程"
    },
    {
      "depth": 3,
      "slug": "参考资料",
      "text": "参考资料"
    }
  ]
} satisfies DiaryArticle;
