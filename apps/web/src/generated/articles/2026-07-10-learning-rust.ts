import type { DiaryArticle } from '../../features/diary/diary-types';

export default {
  "wordCount": 2182,
  "readingMinutes": 8,
  "id": "2026-07-10-learning-rust",
  "title": "7/6-7/12 工作与学习记录",
  "description": "记录本周的项目维护、新功能开发以及 Rust 学习实践",
  "publishedAt": "2026-07-12",
  "draft": false,
  "html": "<h2 id=\"76-712-工作与学习记录\">7/6-7/12 工作与学习记录</h2>\n<h2 id=\"一项目工作\">一、项目工作</h2>\n<h3 id=\"1-坤元智算官网门户站维护\">1. 坤元智算官网门户站维护</h3>\n<p>上周的主要工作集中在坤元智算官网门户站，期间主要进行了网站内容维护、页面优化以及部署脚本编写等工作。</p>\n<h4 id=\"图片资源优化\">图片资源优化</h4>\n<p>在检查门户网站页面时，发现部分页面使用的图片文件比较大，会对页面首次加载速度产生一定影响。因此对网站中的部分大图进行了压缩处理。</p>\n<p>本次优化主要是在不影响正常观看效果的前提下，适当降低图片文件大小，减少页面加载时需要传输的数据量。处理完成后，也对图片在页面中的展示效果进行了检查，确保没有出现明显的模糊、变形等问题。</p>\n<p>通过这次优化，进一步体会到页面加载速度不仅和代码有关，图片等静态资源的大小同样会影响用户的访问体验。</p>\n<h4 id=\"添加新的新闻内容\">添加新的新闻内容</h4>\n<p>根据网站内容更新需求，在门户网站中添加了一条新的新闻内容。</p>\n<p>本次工作主要包括：</p>\n<ul>\n<li>整理新闻标题和正文内容；</li>\n<li>准备并上传新闻相关图片；</li>\n<li>调整新闻的发布时间和展示信息；</li>\n<li>检查新闻列表和详情页面的显示效果；</li>\n</ul>\n<p>添加完成后，对新闻页面进行了整体检查，确保新内容能够正常展示，并且与网站原有的页面风格保持一致。</p>\n<h4 id=\"编写-windows-环境部署脚本\">编写 Windows 环境部署脚本</h4>\n<p>为了方便项目在 Windows 环境下进行部署，上周还编写了一个项目部署脚本，将原本需要手动执行的部分操作整理到脚本中。</p>\n<p>脚本目前主要用于检查构建目录、复制项目文件以及提示部署状态，示例代码如下：</p>\n<pre><code class=\"language-powershell\">Write-Host &quot;开始部署门户网站项目...&quot;\n\nif (!(Test-Path &quot;dist&quot;)) {\n    Write-Host &quot;未找到构建目录，请先执行项目构建&quot;\n    exit 1\n}\n\nif (!(Test-Path &quot;deploy&quot;)) {\n    New-Item -ItemType Directory &quot;deploy&quot; | Out-Null\n}\n\nWrite-Host &quot;正在复制项目文件...&quot;\nCopy-Item -Path &quot;dist\\\\*&quot; -Destination &quot;deploy\\\\&quot; -Recurse -Force\n\nWrite-Host &quot;门户网站部署完成&quot;\n</code></pre>\n<p>之前如果完全依靠手动操作，容易因为路径、文件复制等问题出现遗漏。将这些操作整理成脚本后，部署过程更加清晰，也方便后续重复使用。</p>\n<h3 id=\"2-算力运营平台项目\">2. 算力运营平台项目</h3>\n<p>上周也开始接触算力运营平台项目，目前主要处于项目熟悉阶段。</p>\n<p>刚开始接触新项目时，首先需要花一些时间了解项目是做什么的、各个功能模块之间有什么关系，以及项目代码是如何组织的。目前主要对项目背景、业务方向和代码结构进行了初步了解，并记录了一些暂时还不熟悉的业务内容。</p>\n<p>通过这次接触，对算力运营相关的平台有了一个比较初步的认识。后续还需要继续熟悉具体的业务流程和功能实现，逐步了解平台在算力资源管理、任务调度和运营管理等方面的功能。</p>\n<h2 id=\"二rust-学习\">二、Rust 学习</h2>\n<h3 id=\"1-学习进度\">1. 学习进度</h3>\n<p>上周开始学习 Rust，目前已经阅读《The Rust Programming Language》至第十章。</p>\n<p>前十章的内容覆盖得比较完整，从最基础的变量、函数和控制流开始，逐步学习了所有权、结构体、枚举、模块、集合、错误处理，以及第十章的泛型、Trait 和生命周期。</p>\n<p>Rust 和之前接触过的一些语言有比较明显的区别，尤其是所有权、借用和生命周期这些概念，需要花时间去理解。不过写了一些小例子之后，能够感受到 Rust 的编译器确实是在帮助开发者提前发现问题。</p>\n<h3 id=\"2-基础语法和猜数字练习\">2. 基础语法和猜数字练习</h3>\n<p>前几章主要学习了 Rust 的基本语法，包括变量声明、可变性、数据类型、函数、条件判断和循环。Rust 默认变量是不可变的，如果需要修改变量，需要显式加上 <code>mut</code>：</p>\n<pre><code class=\"language-rust\">fn main() {\n    let number = 10;\n    let mut count = 0;\n\n    while count &lt; number {\n        println!(&quot;count = {}&quot;, count);\n        count += 1;\n    }\n}\n</code></pre>\n<p>另外还按照书中的例子了解了猜数字游戏的基本实现。这个练习把输入、随机数生成、字符串解析、循环和 <code>match</code> 判断结合到了一起：</p>\n<pre><code class=\"language-rust\">use std::cmp::Ordering;\nuse std::io;\n\nfn main() {\n    let secret_number = 7;\n\n    loop {\n        println!(&quot;请输入一个数字：&quot;);\n\n        let mut guess = String::new();\n        io::stdin().read_line(&amp;mut guess).unwrap();\n\n        let guess: u32 = match guess.trim().parse() {\n            Ok(num) =&gt; num,\n            Err(_) =&gt; {\n                println!(&quot;请输入有效数字&quot;);\n                continue;\n            }\n        };\n\n        match guess.cmp(&amp;secret_number) {\n            Ordering::Less =&gt; println!(&quot;小了&quot;),\n            Ordering::Greater =&gt; println!(&quot;大了&quot;),\n            Ordering::Equal =&gt; {\n                println!(&quot;猜对了&quot;);\n                break;\n            }\n        }\n    }\n}\n</code></pre>\n<p>这个例子虽然简单，但把 Rust 的基础内容串了起来，也让我对 Rust 的输入处理和错误分支有了初步认识。</p>\n<h3 id=\"3-所有权实践\">3. 所有权实践</h3>\n<pre><code class=\"language-rust\">fn main() {\n    let first = String::from(&quot;hello&quot;);\n    let second = first;\n\n    println!(&quot;{}&quot;, second);\n    // first 的所有权已经转移给 second，不能继续使用 first\n}\n</code></pre>\n<p>如果需要复制一份新的数据，可以使用 <code>clone</code>：</p>\n<pre><code class=\"language-rust\">fn main() {\n    let first = String::from(&quot;hello&quot;);\n    let second = first.clone();\n\n    println!(&quot;first = {}&quot;, first);\n    println!(&quot;second = {}&quot;, second);\n}\n</code></pre>\n<p>通过这个练习，理解了 Rust 中“移动”和“复制”的区别。</p>\n<h3 id=\"4-引用和借用实践\">4. 引用和借用实践</h3>\n<pre><code class=\"language-rust\">fn calculate_length(text: &amp;String) -&gt; usize {\n    text.len()\n}\n\nfn main() {\n    let message = String::from(&quot;hello rust&quot;);\n    let length = calculate_length(&amp;message);\n\n    println!(&quot;{} 的长度是 {}&quot;, message, length);\n}\n</code></pre>\n<p>如果需要修改数据，则需要使用可变引用：</p>\n<pre><code class=\"language-rust\">fn add_suffix(text: &amp;mut String) {\n    text.push_str(&quot; language&quot;);\n}\n\nfn main() {\n    let mut message = String::from(&quot;Rust&quot;);\n    add_suffix(&amp;mut message);\n\n    println!(&quot;{}&quot;, message);\n}\n</code></pre>\n<h3 id=\"5-结构体枚举和模式匹配\">5. 结构体、枚举和模式匹配</h3>\n<p>在结构体之外，还学习了使用枚举表示一个值可能存在的多种状态。Rust 中的 <code>Option</code> 也是基于枚举实现的，可以用来表示“有值”或“没有值”：</p>\n<pre><code class=\"language-rust\">enum Message {\n    Text(String),\n    Number(i32),\n    Quit,\n}\n\nfn print_message(message: Message) {\n    match message {\n        Message::Text(text) =&gt; println!(&quot;文本：{}&quot;, text),\n        Message::Number(number) =&gt; println!(&quot;数字：{}&quot;, number),\n        Message::Quit =&gt; println!(&quot;退出&quot;),\n    }\n}\n</code></pre>\n<p>通过 <code>match</code> 可以对不同情况分别处理。相比使用很多空值判断，枚举能够让状态表达得更明确，编译器也会提醒是否遗漏了某种情况。</p>\n<h3 id=\"6-模块包和项目组织\">6. 模块、包和项目组织</h3>\n<p>第七章主要学习了 Rust 的包、crate、模块以及 <code>use</code> 和 <code>pub</code>。模块可以把相关功能组织在一起，<code>pub</code> 用来控制哪些内容可以被外部访问。</p>\n<pre><code class=\"language-rust\">mod hosting {\n    pub fn add_to_waitlist() {\n        println!(&quot;加入等待列表&quot;);\n    }\n}\n\nfn main() {\n    hosting::add_to_waitlist();\n}\n</code></pre>\n<p>这部分内容和实际项目开发联系比较紧密。随着代码量增加，如果所有代码都放在同一个文件中，会越来越难维护，因此需要通过模块划分职责。</p>\n<h3 id=\"7-集合类型实践\">7. 集合类型实践</h3>\n<p>第八章学习了 <code>Vec&lt;T&gt;</code>、字符串和哈希映射。<code>Vec</code> 可以保存一组相同类型的数据：</p>\n<pre><code class=\"language-rust\">fn main() {\n    let numbers = vec![1, 2, 3, 4, 5];\n\n    for number in &amp;numbers {\n        println!(&quot;{}&quot;, number);\n    }\n}\n</code></pre>\n<p>哈希映射则适合保存键值对，例如统计单词出现次数：</p>\n<pre><code class=\"language-rust\">use std::collections::HashMap;\n\nfn main() {\n    let words = vec![&quot;rust&quot;, &quot;web&quot;, &quot;rust&quot;];\n    let mut counts = HashMap::new();\n\n    for word in words {\n        let count = counts.entry(word).or_insert(0);\n        *count += 1;\n    }\n\n    println!(&quot;{:?}&quot;, counts);\n}\n</code></pre>\n<h3 id=\"8-错误处理\">8. 错误处理</h3>\n<p>第九章主要学习了 Rust 的错误处理方式。Rust 通常使用 <code>Result&lt;T, E&gt;</code> 表示可能成功也可能失败的操作，而不是直接忽略错误：</p>\n<pre><code class=\"language-rust\">use std::fs;\n\nfn read_config() -&gt; Result&lt;String, std::io::Error&gt; {\n    let content = fs::read_to_string(&quot;config.toml&quot;)?;\n    Ok(content)\n}\n\nfn main() {\n    match read_config() {\n        Ok(content) =&gt; println!(&quot;配置内容：{}&quot;, content),\n        Err(error) =&gt; println!(&quot;读取配置失败：{}&quot;, error),\n    }\n}\n</code></pre>\n<p>其中 <code>?</code> 可以在当前函数中快速传递错误，让代码比层层嵌套判断更加简洁。结合之前门户网站部署脚本的工作来看，部署过程中的目录不存在、文件复制失败等问题，也都适合加入明确的错误提示和处理逻辑。</p>\n<h3 id=\"9-泛型和-trait-实践\">9. 泛型和 Trait 实践</h3>\n<pre><code class=\"language-rust\">struct Counter {\n    value: u32,\n}\n\nimpl Counter {\n    fn increase(&amp;mut self) {\n        self.value += 1;\n    }\n\n    fn current(&amp;self) -&gt; u32 {\n        self.value\n    }\n}\n\nfn main() {\n    let mut counter = Counter { value: 0 };\n    counter.increase();\n    counter.increase();\n\n    println!(&quot;当前计数：{}&quot;, counter.current());\n}\n</code></pre>\n<p>第十章主要学习了泛型、Trait 和生命周期。泛型可以让同一个函数支持不同类型的数据，Trait 则可以为不同类型定义统一的行为。</p>\n<pre><code class=\"language-rust\">trait Summary {\n    fn summarize(&amp;self) -&gt; String;\n}\n\nstruct News {\n    title: String,\n}\n\nimpl Summary for News {\n    fn summarize(&amp;self) -&gt; String {\n        format!(&quot;新闻：{}&quot;, self.title)\n    }\n}\n</code></pre>\n<p>这一周主要还是以阅读和小例子练习为主。Rust 目前还处于入门阶段，生命周期等内容还需要继续结合具体代码理解。</p>\n",
  "headings": [
    {
      "depth": 2,
      "slug": "76-712-工作与学习记录",
      "text": "7/6-7/12 工作与学习记录"
    },
    {
      "depth": 2,
      "slug": "一项目工作",
      "text": "一、项目工作"
    },
    {
      "depth": 3,
      "slug": "1-坤元智算官网门户站维护",
      "text": "1. 坤元智算官网门户站维护"
    },
    {
      "depth": 4,
      "slug": "图片资源优化",
      "text": "图片资源优化"
    },
    {
      "depth": 4,
      "slug": "添加新的新闻内容",
      "text": "添加新的新闻内容"
    },
    {
      "depth": 4,
      "slug": "编写-windows-环境部署脚本",
      "text": "编写 Windows 环境部署脚本"
    },
    {
      "depth": 3,
      "slug": "2-算力运营平台项目",
      "text": "2. 算力运营平台项目"
    },
    {
      "depth": 2,
      "slug": "二rust-学习",
      "text": "二、Rust 学习"
    },
    {
      "depth": 3,
      "slug": "1-学习进度",
      "text": "1. 学习进度"
    },
    {
      "depth": 3,
      "slug": "2-基础语法和猜数字练习",
      "text": "2. 基础语法和猜数字练习"
    },
    {
      "depth": 3,
      "slug": "3-所有权实践",
      "text": "3. 所有权实践"
    },
    {
      "depth": 3,
      "slug": "4-引用和借用实践",
      "text": "4. 引用和借用实践"
    },
    {
      "depth": 3,
      "slug": "5-结构体枚举和模式匹配",
      "text": "5. 结构体、枚举和模式匹配"
    },
    {
      "depth": 3,
      "slug": "6-模块包和项目组织",
      "text": "6. 模块、包和项目组织"
    },
    {
      "depth": 3,
      "slug": "7-集合类型实践",
      "text": "7. 集合类型实践"
    },
    {
      "depth": 3,
      "slug": "8-错误处理",
      "text": "8. 错误处理"
    },
    {
      "depth": 3,
      "slug": "9-泛型和-trait-实践",
      "text": "9. 泛型和 Trait 实践"
    }
  ]
} satisfies DiaryArticle;
