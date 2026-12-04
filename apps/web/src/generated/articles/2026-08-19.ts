import type { DiaryArticle } from '../../features/diary/diary-types';

export default {
  "wordCount": 3024,
  "readingMinutes": 11,
  "id": "2026-08-19",
  "title": "8/19 MySQL：实操记录",
  "description": "记录学习 MySQL 的实操和常用命令。",
  "publishedAt": "2026-08-19",
  "draft": false,
  "html": "<h3 id=\"mysql实操\">MySQL实操</h3>\n<h4 id=\"创建数据库\">创建数据库</h4>\n<p>建立一个简单的商城数据库进行练习。首先在装好环境的情况下登录到MySQL：</p>\n<pre><code class=\"language-pwsh\">mysql -u root -p\n</code></pre>\n<p>创建一个名为 shop_demo 的数据库：</p>\n<pre><code class=\"language-SQL\">CREATE DATABASE IF NOT EXISTS shop_demo\nCHARACTER SET utf8mb4\nCOLLATE utf8mb4_unicode_ci;\n</code></pre>\n<p>这里使用 utf8mb4，可以较好地支持中文和特殊字符。\n可以使用以下和三个指令选择数据库和查看当前使用的数据库和删除数据库。</p>\n<pre><code class=\"language-SQL\">USE shop_demo;\nSELECT DATABASE();\nDROP DATABASE shop_demo;（删除数据库会删除其中的所有表和数据）\n</code></pre>\n<p>接下来进行数据表的创建：</p>\n<pre><code class=\"language-SQL\">CREATE TABLE users (\n    id INT PRIMARY KEY AUTO_INCREMENT,\n    username VARCHAR(50) NOT NULL UNIQUE,\n    email VARCHAR(100) UNIQUE,\n    created_at DATETIME DEFAULT CURRENT_TIMESTAMP\n);\n</code></pre>\n<p>解析：\nid: 用户 id，整数类型，作为主键，自增长。\nusername: 用户名，变长字符串，不允许为空，不能重复。\nemail: 用户邮箱，变长字符串，不能重复。\ncreated_at: 用户注册时间字段，日期和时间类型，如果插入数据时不指定时间，就自动使用当前时间。</p>\n<h4 id=\"创建数据表\">创建数据表</h4>\n<p>接下来创建另外几个商品表、订单表、订单明显表：</p>\n<pre><code class=\"language-SQL\">CREATE TABLE products (\n    id INT PRIMARY KEY AUTO_INCREMENT,\n    product_name VARCHAR(100) NOT NULL,\n    price DECIMAL(10,2) NOT NULL,\n    stock INT NOT NULL DEFAULT 0,\n    created_at DATETIME DEFAULT CURRENT_TIMESTAMP\n);\n\nCREATE TABLE orders (\n    id INT PRIMARY KEY AUTO_INCREMENT,\n    user_id INT NOT NULL,\n    total_amount DECIMAL(10,2) NOT NULL DEFAULT 0,\n    status VARCHAR(20) NOT NULL DEFAULT &#39;待支付&#39;,\n    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,\n\n    FOREIGN KEY (user_id) REFERENCES users(id)\n);\nCREATE TABLE order_items (\n    id INT PRIMARY KEY AUTO_INCREMENT,\n    order_id INT NOT NULL,\n    product_id INT NOT NULL,\n    quantity INT NOT NULL,\n    price DECIMAL(10,2) NOT NULL,\n\n    FOREIGN KEY (order_id) REFERENCES orders(id),\n    FOREIGN KEY (product_id) REFERENCES products(id)\n);\n</code></pre>\n<p>其中需要特别注意的是order_items 表中的 order_id，必须对应 orders 表中已经存在的 id。\n创建完之后可以通过命令来查看数据库的表和表的结构：</p>\n<pre><code class=\"language-SQL\">SHOW TABLES;\nDESC users;\n</code></pre>\n<p><figure><img src=\"image-1.png\" alt=\"alt text\" title=\"表和表结构\"><figcaption>表和表结构</figcaption></figure></p>\n<pre><code class=\"language-SQL\">DROP TABLE users;\nDROP TABLE [IF EXISTS] users;\n</code></pre>\n<p>删除数据表指令，IF EXISTS 是一个可选的子句，表示如果表存在才执行删除操作，避免因为表不存在而引发错误。</p>\n<h4 id=\"插入测试数据\">插入测试数据</h4>\n<pre><code class=\"language-SQL\">INSERT INTO users (username, email)\nVALUES\n(&#39;张三&#39;, &#39;zhangsan@example.com&#39;),\n(&#39;李四&#39;, &#39;lisi@example.com&#39;),\n(&#39;王五&#39;, &#39;wangwu@example.com&#39;);\n\nINSERT INTO products (product_name, price, stock)\nVALUES\n(&#39;机械键盘&#39;, 299.00, 20),\n(&#39;无线鼠标&#39;, 99.00, 50),\n(&#39;显示器&#39;, 1299.00, 10);\n</code></pre>\n<p>分别是插入用户和插入商品，插入数据后，可以通过以下语句查看：</p>\n<pre><code class=\"language-SQL\">SELECT * FROM users;\nSELECT * FROM products;\n</code></pre>\n<h4 id=\"基本查询\">基本查询</h4>\n<pre><code class=\"language-SQL\">SELECT *\nFROM products\nWHERE price &gt; 100;\n\nSELECT *\nFROM products\nWHERE price BETWEEN 100 AND 1000;\n\nSELECT *\nFROM products\nWHERE product_name LIKE &#39;%鼠标%&#39;;\n\nSELECT *\nFROM products\nORDER BY price DESC;\n\nSELECT COUNT(*) AS product_count\nFROM products;\n</code></pre>\n<p>这几个查询分别表示：查询价格大于 100 元的商品、查询价格在 100 到 1000 元之间的商品、查询商品名称中包含“鼠标”的商品、按照价格从高到低排序、统计商品数量。\n其中各子句的含义：</p>\n<table>\n<thead>\n<tr>\n<th align=\"left\">关键字</th>\n<th align=\"center\">作用</th>\n</tr>\n</thead>\n<tbody><tr>\n<td align=\"left\"><code>FROM</code></td>\n<td align=\"center\">指定数据来源表</td>\n</tr>\n<tr>\n<td align=\"left\"><code>WHERE</code></td>\n<td align=\"center\">筛选符合条件的数据</td>\n</tr>\n<tr>\n<td align=\"left\"><code>BETWEEN</code></td>\n<td align=\"center\">查询某个范围内的数据</td>\n</tr>\n<tr>\n<td align=\"left\"><code>LIKE</code></td>\n<td align=\"center\">进行模糊查询</td>\n</tr>\n<tr>\n<td align=\"left\"><code>ORDER BY</code></td>\n<td align=\"center\">对查询结果进行排序</td>\n</tr>\n<tr>\n<td align=\"left\"><code>COUNT(*)</code></td>\n<td align=\"center\">统计数据行数</td>\n</tr>\n<tr>\n<td align=\"left\"><code>AS</code></td>\n<td align=\"center\">给字段或查询结果设置别名</td>\n</tr>\n</tbody></table>\n<h4 id=\"修改和删除数据\">修改和删除数据</h4>\n<pre><code class=\"language-SQL\">UPDATE products\nSET price = 259.00\nWHERE product_name = &#39;机械键盘&#39;;\n\nUPDATE products\nSET stock = stock + 10\nWHERE id = 1;\n\nDELETE FROM users\nWHERE username = &#39;王五&#39;;\n</code></pre>\n<p>上面分别表示了修改机械键盘的价格、增加商品库存、删除某个用户。需要特别注意的是 UPDATE 和 DELETE 是一个可选的子句，用于指定删除的行。如果省略 WHERE 子句，将更新/删除表中的所有行。</p>\n<h4 id=\"多表查询\">多表查询</h4>\n<p>要想将这几个表链接在一起首先插入一条订单和订单明细：</p>\n<pre><code class=\"language-SQL\">INSERT INTO orders (user_id, total_amount, status)\nVALUES (1, 299.00, &#39;待支付&#39;);\n\nINSERT INTO order_items\n(order_id, product_id, quantity, price)\nVALUES\n(1, 1, 1, 259.00);\n</code></pre>\n<p>然后执行:</p>\n<pre><code class=\"language-SQL\">SELECT\n    u.username AS `用户名`,\n    p.product_name AS `商品名称`,\n    oi.quantity AS `购买数量`\nFROM orders AS o\nJOIN users AS u\n    ON o.user_id = u.id\nJOIN order_items AS oi\n    ON o.id = oi.order_id\nJOIN products AS p\n    ON oi.product_id = p.id;\n</code></pre>\n<p>意思是查询用户名、商品名称和购买数量。分别将四张表链接在了一起。此外如果将 JOIN改成LEFT JOIN（左连接）将会变成获取左表所有记录，即使右表没有对应匹配的记录。同理RIGHT JOIN（右连接）与 LEFT JOIN 相反，用于获取右表所有记录，即使左表没有对应匹配的记录。\n<img src=\"image-2.png\" alt=\"alt text\"></p>\n<h4 id=\"事务\">事务</h4>\n<p>事务可以理解为一组必须“全部成功或全部失败”的 SQL 操作。事务是必须满足4个条件（ACID）：：原子性（Atomicity，或称不可分割性）、一致性（Consistency）、隔离性（Isolation，又称独立性）、持久性（Durability）。\n原子性：一个事务（transaction）中的所有操作，要么全部完成，要么全部不完成，不会结束在中间某个环节。事务在执行过程中发生错误，会被回滚（Rollback）到事务开始前的状态，就像这个事务从来没有执行过一样。\n一致性：在事务开始之前和事务结束以后，数据库的完整性没有被破坏。这表示写入的资料必须完全符合所有的预设规则，这包含资料的精确度、串联性以及后续数据库可以自发性地完成预定的工作。\n隔离性：数据库允许多个并发事务同时对其数据进行读写和修改的能力，隔离性可以防止多个事务并发执行时由于交叉执行而导致数据的不一致。事务隔离分为不同级别，包括读未提交（Read uncommitted）、读提交（read committed）、可重复读（repeatable read）和串行化（Serializable）。\n持久性：事务处理结束后，对数据的修改就是永久的，即便系统故障也不会丢失。</p>\n<p>例如用户下单时，通常需要完成以下操作：</p>\n<ol>\n<li>创建订单</li>\n<li>添加订单明细</li>\n<li>扣减商品库存</li>\n<li>修改订单状态\n如果库存扣减失败，前面创建的订单也应该撤销，这时就需要使用事务：</li>\n</ol>\n<pre><code class=\"language-SQL\">START TRANSACTION;\nINSERT INTO orders\n(user_id, total_amount, status)\nVALUES\n(1, 497.00, &#39;已支付&#39;);\n\nSET @order_id = LAST_INSERT_ID();\n\nINSERT INTO order_items\n(order_id, product_id, quantity, price)\nVALUES\n(@order_id, 1, 1, 259.00),\n(@order_id, 2, 2, 99.00);\n\nUPDATE products\nSET stock = stock - 1\nWHERE id = 1\n  AND stock &gt;= 1;\n\nUPDATE products\nSET stock = stock - 2\nWHERE id = 2\n  AND stock &gt;= 2;\n\nCOMMIT;\n</code></pre>\n<p>其中最后的COMMIT表示保存所有的操作，如果发现库存不足，或者某一步执行失败，不要执行 COMMIT，而是执行：ROLLBACK;这样本次事务中的操作都会撤销。\n事务中常用的命令：</p>\n<pre><code class=\"language-SQL\">BEGIN;                 -- 开始事务\nCOMMIT;                -- 提交事务\nROLLBACK;              -- 回滚事务\nSAVEPOINT point1;      -- 设置保存点\nROLLBACK TO point1;    -- 回滚到保存点\n</code></pre>\n<h4 id=\"修改表结构\">修改表结构</h4>\n<p>当我们需要修改数据表名或者修改数据表字段时，就需要使用到 MySQL ALTER 命令。MySQL 的 ALTER 命令用于修改数据库、表和索引等对象的结构。ALTER 命令允许你添加、修改或删除数据库对象，并且可以用于更改表的列定义、添加约束、创建和删除索引等操作。</p>\n<pre><code class=\"language-SQL\">ALTER TABLE users\nADD phone VARCHAR(20);\n\nALTER TABLE users\nMODIFY phone VARCHAR(30);\n\nALTER TABLE users\nDROP COLUMN phone;\n\nALTER TABLE users\nRENAME TO customers;\n</code></pre>\n<p>给用户表添加手机号，修改字段类型，删除字段，修改表明等操作，还可以修改主键。</p>\n<h4 id=\"索引\">索引</h4>\n<p>MySQL 索引是一种数据结构，用于加快数据库查询的速度和性能。MySQL 索引的建立对于 MySQL 的高效运行是很重要的，索引可以大大提高 MySQL 的检索速度。创建索引时，你需要确保该索引是应用在 SQL 查询语句的条件(一般作为 WHERE 子句的条件)。实际上，索引也是一张表，该表保存了主键与索引字段，并指向实体表的记录。索引虽然能够提高查询性能，但也需要注意以下几点：索引需要占用额外的存储空间，过多或不合理的索引可能会导致性能下降，因此需要谨慎选择和规划索引，对表进行插入、更新和删除操作时，索引需要维护，可能会影响性能。\n使用 CREATE INDEX 语句可以创建普通索引。普通索引是最常见的索引类型，用于加速对表中数据的查询。\nCREATE INDEX 的语法：</p>\n<pre><code class=\"language-SQL\">CREATE INDEX idx_username\nON users(username);\n\nSHOW INDEX FROM users; \n\nDROP INDEX idx_username\nON users;\n</code></pre>\n<p>分别是给 username 创建索引，查看索引，和删除索引。\n还可以再创建表的时候使用 INDEX 指令直接指定索引，也可以使用ALTER 命令添加和删除索引。</p>\n<h4 id=\"临时数据复制表\">临时数据、复制表</h4>\n<p>MySQL 临时表在我们需要保存一些临时数据时是非常有用的。临时表只在当前连接可见，当关闭连接时，MySQL 会自动删除表并释放所有空间。 </p>\n<pre><code class=\"language-SQL\">CREATE TEMPORARY TABLE temp_products (\n    id INT,\n    product_name VARCHAR(100),\n    price DECIMAL(10,2)\n);\n\nINSERT INTO temp_products\nVALUES\n(1, &#39;机械键盘&#39;, 259.00),\n(2, &#39;无线鼠标&#39;, 99.00);\n\nSELECT *\nFROM temp_products;\n</code></pre>\n<p>如果我们需要完全的复制 MySQL 的数据表，包括表的结构，索引，默认值等。使用 SHOW CREATE TABLE 命令获取创建数据表(CREATE TABLE) 语句，该语句包含了原数据表的结构，索引等。</p>\n<pre><code class=\"language-SQL\">CREATE TABLE products_backup AS\nSELECT *\nFROM products;\n\nINSERT INTO products_backup\nSELECT *\nFROM products;\n</code></pre>\n<p>复制表结构和数据，然后再复制数据。</p>\n<h4 id=\"自动编号和重复数据处理\">自动编号和重复数据处理</h4>\n<p>MySQL 中常用 AUTO_INCREMENT 实现自动编号：</p>\n<pre><code class=\"language-SQL\">CREATE TABLE test_users (\n    id INT PRIMARY KEY AUTO_INCREMENT,\n    username VARCHAR(50)\n);\n</code></pre>\n<p>插入数据时不需要手动设置 id：</p>\n<pre><code class=\"language-SQL\">INSERT INTO test_users (username)\nVALUES\n(&#39;张三&#39;),\n(&#39;李四&#39;);\n</code></pre>\n<p>有些 MySQL 数据表中可能存在重复的记录，有些情况我们允许重复数据的存在，但有时候我们也需要删除这些重复的数据。\n查询不重复的用户名：</p>\n<pre><code class=\"language-SQL\">SELECT DISTINCT username\nFROM users;\n</code></pre>\n<p>DISTINCT 可以去除查询结果中的重复数据。\n如果想查询重复邮箱：</p>\n<pre><code class=\"language-SQL\">SELECT\n    email,\n    COUNT(*) AS email_count\nFROM users\nGROUP BY email\nHAVING email_count &gt; 1;\n</code></pre>\n<p>也可以在在表结构层面，也可以使用 UNIQUE 防止重复。像是之前创建用户表时候，email VARCHAR(100) UNIQUE,表示不能重复。</p>\n<h4 id=\"数据库备份和安全\">数据库备份和安全</h4>\n<p>数据库导出在操作系统终端中执行：</p>\n<pre><code>mysqldump -u root -p shop_demo &gt; shop_demo.sql\n</code></pre>\n<p>输入秘密后就会把 shop_demo 数据库导出成一个 SQL 文件。\n这样就可以把备份文件中的数据恢复到新数据库中。数据库备份很重要，可以用于： 防止数据丢失、更换电脑时迁移数据、搭建测试环境、恢复误删除的数据。\nSQL 注入是指用户输入的内容影响了原本的 SQL 结构。实际开发中，不能直接拼接用户输入，例如：</p>\n<pre><code>SELECT * FROM users WHERE username = &#39;用户输入&#39;;\n</code></pre>\n<p>应该使用参数化查询或预处理语句：</p>\n<pre><code class=\"language-SQL\">SELECT *\nFROM users\nWHERE username = ?;\n</code></pre>\n<p>同时还应该：不让应用程序使用 root 、用户只授予应用程序必要的权限、验证用户输入、不直接向用户显示数据库错误信息</p>\n<h4 id=\"函数和运算符\">函数和运算符</h4>\n<p>常用函数\n统计商品数量：</p>\n<pre><code class=\"language-SQL\">SELECT COUNT(*) AS 商品数量\nFROM products;\n</code></pre>\n<p>查询平均价格：</p>\n<pre><code class=\"language-SQL\">SELECT AVG(price) AS 平均价格\nFROM products;\n</code></pre>\n<p>查询最高价和最低价：</p>\n<pre><code class=\"language-SQL\">SELECT\n    MAX(price) AS 最高价格,\n    MIN(price) AS 最低价格\nFROM products;\n</code></pre>\n<p>处理字符串：</p>\n<pre><code class=\"language-SQL\">SELECT CONCAT(username, &#39;-&#39;, email)\nFROM users;\n</code></pre>\n<p>获取当前时间：</p>\n<pre><code class=\"language-SQL\">SELECT NOW();\n</code></pre>\n<p>常用运算符\n查询价格大于 100 元并且有库存的商品：</p>\n<pre><code class=\"language-SQL\">SELECT *\nFROM products\nWHERE price &gt; 100\n  AND stock &gt; 0;\n</code></pre>\n<p>查询价格范围：</p>\n<pre><code class=\"language-SQL\">SELECT *\nFROM products\nWHERE price BETWEEN 100 AND 1000;\n</code></pre>\n<p>查询指定商品：</p>\n<pre><code class=\"language-SQL\">SELECT *\nFROM products\nWHERE product_name IN (&#39;机械键盘&#39;, &#39;无线鼠标&#39;);\n</code></pre>\n<p>这些运算法可以组合起来使用。</p>\n<h3 id=\"参考资料\">参考资料</h3>\n<ul>\n<li><a href=\"https://dev.mysql.com/doc/refman/8.4/en/what-is-mysql.html\">MySQL 教程 | 菜鸟教程</a></li>\n</ul>\n",
  "headings": [
    {
      "depth": 3,
      "slug": "mysql实操",
      "text": "MySQL实操"
    },
    {
      "depth": 4,
      "slug": "创建数据库",
      "text": "创建数据库"
    },
    {
      "depth": 4,
      "slug": "创建数据表",
      "text": "创建数据表"
    },
    {
      "depth": 4,
      "slug": "插入测试数据",
      "text": "插入测试数据"
    },
    {
      "depth": 4,
      "slug": "基本查询",
      "text": "基本查询"
    },
    {
      "depth": 4,
      "slug": "修改和删除数据",
      "text": "修改和删除数据"
    },
    {
      "depth": 4,
      "slug": "多表查询",
      "text": "多表查询"
    },
    {
      "depth": 4,
      "slug": "事务",
      "text": "事务"
    },
    {
      "depth": 4,
      "slug": "修改表结构",
      "text": "修改表结构"
    },
    {
      "depth": 4,
      "slug": "索引",
      "text": "索引"
    },
    {
      "depth": 4,
      "slug": "临时数据复制表",
      "text": "临时数据、复制表"
    },
    {
      "depth": 4,
      "slug": "自动编号和重复数据处理",
      "text": "自动编号和重复数据处理"
    },
    {
      "depth": 4,
      "slug": "数据库备份和安全",
      "text": "数据库备份和安全"
    },
    {
      "depth": 4,
      "slug": "函数和运算符",
      "text": "函数和运算符"
    },
    {
      "depth": 3,
      "slug": "参考资料",
      "text": "参考资料"
    }
  ]
} satisfies DiaryArticle;
