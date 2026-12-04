import type { DiaryArticle } from '../../features/diary/diary-types';

export default {
  "wordCount": 7014,
  "readingMinutes": 24,
  "id": "2026-08-18",
  "title": "8/18–19 MySQL：学习记录与常见问题",
  "description": "记录学习 MySQL 的数据页、索引、缓存、事务日志，以及慢查询、并发和分页。",
  "publishedAt": "2026-08-18",
  "draft": false,
  "html": "<h3 id=\"mysql存储引擎事务日志与常见问题\">MySQL：存储引擎、事务日志与常见问题</h3>\n<h4 id=\"什么是-mysql\">什么是 MySQL</h4>\n<p>MySQL 是一个关系型数据库管理系统（RDBMS）。是一款存放和管理数据的软件, 它介于应用和数据之间，通过一些设计，将大量数据，变成一张张像 excel 的数据表。为应用提供创建(Create), 读取(Read), 更新(Update), 删除(Delete)等核心操作。它以一个长期运行的服务进程存在，接收客户端发来的 SQL，把数据按表、行、列和关系管理起来，并处理并发、权限、事务、恢复与查询优化。不只是数据像 Excel 表格，而是表之间可以通过键建立可验证的业务关系。\nMySQL 在一个真实后端中的位置以用户创建订单为例：</p>\n<pre><code class=\"language-text\">浏览器 / App\n   ↓ HTTP\n后端服务（Rust / Go / Node.js）\n   ↓ SQL + 数据库连接\nMySQL Server\n   ↓\n磁盘中的数据与日志\n</code></pre>\n<p>后端不会直接操作 MySQL 的数据文件。它通过驱动或 ORM 建立连接、发送 SQL、接收结果。\n在数据量小、没有并发时，JSON、CSV、Excel 都能存数据。但一旦成为在线业务系统，就会遇到几个硬问题:\n并发问题例如,两个用户同时抢最后一件商品，文件系统不会自动替你正确处理这个业务并发。MySQL 的事务与锁机制就是为这种问题服务的；后面讲 Undo Log、Redo Log 和锁时，会把这个例子完整跑通。查询问题，如果订单有一千万条，想找用户a最近的20条已支付订单,文件方式往往意味着读很多内容、需要自己过滤，MySQL 可以通过索引缩小范围，仅访问必要数据，一致性问题，下单通常至少涉及两次修改，创建订单-扣减库存，如果订单创建成功、扣库存失败，系统数据就不一致。MySQL 的事务让这两步成为一个整体，要么都成功，要么都失败。</p>\n<h4 id=\"数据页\">数据页</h4>\n<p>MySQL 将数据组织成 excel 表的样子。excel 文件在磁盘上是个xls 文件，MySQL 的数据表也类似，在磁盘上则是个ibd 后缀的文件。数据表越大，磁盘上的 ibd 文件也就越大。直接读写一个大文件里的全部数据会很慢，所以 MySQL 将数据拆成一个个数据页，每页大小 16KB。这样我们读写部分表数据的时候，就只需要读取磁盘里的几个数据页就好。假如一张表有一千万行，磁盘上不可能把每一行当作一个单独的小文件管理，那样随机 I/O 和查找成本都会极高。InnoDB 的做法是：将数据和索引划分为固定大小的页，再以页作为大多数 I/O、缓存和索引树管理的基本单位。索引页默认大小是 16KB。这样我们读写部分表数据的时候，就只需要读取磁盘里的几个数据页就好。</p>\n<h4 id=\"索引\">索引</h4>\n<p>但数据页那么多，查某条数据时，怎么知道要读哪些数据页？可以为每个数据页加入页号，再为每行数据加个序号，这个序号其实就是所谓的主键。按主键大小排序，将每个数据页里最小的主键序号和所在页的页号提出来，放入到一个新生成的数据页中，并且给数据页加入层级的概念。样我们就可以通过上层的数据页快速缩小查找范围，加速查找数据页的过程。现在页跟页之间看起来就像是一棵倒过来的树，这棵可以加速查找数据页的树，就是常说的B+树（B-tree）索引。以上是针对主键的索引，也就是主键索引。按同样的思路，也可以为其他数据表的列去建立索引，比如用户表的名称字段，这样我们就能快速查找到名字为A的用户有哪些，这就是所谓的辅助索引。</p>\n<p>在 InnoDB 中，表数据并不是独立放一份、主键索引再放一份。主键索引的叶子节点保存完整行数据，因此它也被称为聚簇索引：</p>\n<pre><code class=\"language-sql\">CREATE TABLE orders (\n  id BIGINT NOT NULL AUTO_INCREMENT,\n  user_id BIGINT NOT NULL,\n  order_no VARCHAR(32) NOT NULL,\n  total_amount DECIMAL(12, 2) NOT NULL,\n  PRIMARY KEY (id)\n);\n</code></pre>\n<p>这里的 PRIMARY KEY (id) 就是聚簇索引。把id设为主键,此外需要注意的是，如果将id设为了主键需要注意id不能为空，并且id必须唯一。\n除聚簇索引外的索引，统称二级索引，辅助索引，用一个例子说明白主键索引和辅助索引的关系，假设有一张表，假设表中有数据：</p>\n<table>\n<thead>\n<tr>\n<th align=\"right\">id</th>\n<th align=\"left\">user_id</th>\n<th align=\"left\">order_no</th>\n<th align=\"right\">total_amount</th>\n</tr>\n</thead>\n<tbody><tr>\n<td align=\"right\">1</td>\n<td align=\"left\">a</td>\n<td align=\"left\">O001</td>\n<td align=\"right\">99.00</td>\n</tr>\n<tr>\n<td align=\"right\">2</td>\n<td align=\"left\">b</td>\n<td align=\"left\">O002</td>\n<td align=\"right\">199.00</td>\n</tr>\n<tr>\n<td align=\"right\">3</td>\n<td align=\"left\">a</td>\n<td align=\"left\">O003</td>\n<td align=\"right\">59.00</td>\n</tr>\n<tr>\n<td align=\"right\">4</td>\n<td align=\"left\">b</td>\n<td align=\"left\">O004</td>\n<td align=\"right\">88.00</td>\n</tr>\n</tbody></table>\n<p>如果现在执行 <code>SELECT * FROM orders WHERE user_id = b</code>。\n此时只有 id 是主键索引，user_id 没有索引,MySQL 不知道值为 b 的记录在哪，只能一行行判断。</p>\n<pre><code class=\"language-text\">id=1，user_id=7，跳过\nid=2，user_id=42，保留\nid=3，user_id=7，跳过\nid=4，user_id=42，保留\n</code></pre>\n<p>当时数据量少的时候没问题，但是如果数据有千万行，每次执行请求的时候都这样扫，接口自然就慢。解决的方案就是给user_id建立辅助索引。</p>\n<pre><code class=\"language-sql\">CREATE INDEX idx_orders_user_id ON orders(user_id);\n</code></pre>\n<p>MySQL 会额外维护一个按 user_id 排序的目录：</p>\n<pre><code class=\"language-text\">user_id 索引：\n\n7  → id=1\n7  → id=3\n42 → id=2\n42 → id=4\n</code></pre>\n<p>再次执行查询 <code>user_id = b</code> 的指令时，MySQL 会先查目录，找到 <code>user_id = 42</code>，得到 <code>id = 2</code>、<code>id = 4</code>，再找到两条完整订单。因此，索引的作用不是让数据库更聪明，而是避免无意义地检查大量不相关数据。但是索引提升读性能，也会增加存储与写入成本，所以要按高频查询建立。</p>\n<h4 id=\"buffer-pool\">Buffer Pool</h4>\n<p>但就算有了索引，数据也还是在磁盘上。每次都读磁盘太慢了。MySQL在磁盘数据和应用之间，加一层进程内缓存，缓存里装的就是前面提到的 16KB 数据和索引页, 它就是所谓的 Buffer Pool。读数据的时候优先读 Buffer Pool，有数据就返回，没数据才去磁盘里读取，减少了读磁盘的次数，大大提升了性能。一次典型的查询：</p>\n<pre><code class=\"language-text\">SQL：查询 id = 1001 的订单\n  ↓\n主键索引定位到目标数据页\n  ↓\nBuffer Pool 中有这页？\n  ├─ 有：内存读取，快\n  └─ 没有：磁盘读取该页，再放进 Buffer Pool\n</code></pre>\n<p>Buffer Pool 里缓存两种东西1.表数据页2.索引页，如果它们都在 Buffer Pool 中，查询几乎不用等待磁盘 I/O。因此，索引与 Buffer Pool 的关系是：\n索引：告诉 MySQL 该访问哪一页\nBuffer Pool：尽量让这一页已经在内存中\n两者是配合关系，不是替代关系。\n但是内存有限，Buffer Pool 放不下整个数据库时，InnoDB 必须淘汰不常使用的页，为新页腾位置。最近常用的数据页尽量留下，长期不用的数据页优先淘汰，官方文档说明，InnoDB 使用一种改进的 LRU（最近最少使用）策略管理页：经常使用的页保留在较“年轻”的区域，较少使用的页会逐步进入更容易被淘汰的区域。\n官方文档也提到，专用服务器常将最高约 80% 的物理内存分配给它，但前提是仍给操作系统与其他进程留下空间。但是具体的实际操作还是要做一些平衡Buffer Pool 太小会导致热点页频繁被淘汰，延迟升高。Buffer Pool 太大会导致操作系统或其他进程内存不足，性能反而更差。\n<figure><img src=\"./image.png\" alt=\"Buffer Pool\" title=\"Buffer Pool List\"><figcaption>Buffer Pool List</figcaption></figure></p>\n<h4 id=\"自适应哈希索引adaptive-hash-indexahi\">自适应哈希索引（Adaptive Hash Index，AHI）</h4>\n<p>就算有了 buffer pool，要查到某个数据页，也依然要查找 B+树，查询复杂度 O(lgn)。自适应哈希表就是再次基础上进行优化，使用查询复杂度为 O(1)。记录每个数据页的查询频率，对于热点数据页，我们以查询的值为 key，数据页地址为 value，构建 hash 表。如果B+ 树索引像按字母或拼音排好的纸质目录的话，自适应哈希索引像手机通讯录的快速映射，key → value。对于合适的等值查找，哈希表平均可以非常快地定位目标；但它不适合范围查询。因为哈希表没有顺序概念。你问它 1，它能直接找；你问它“1 到 100 所有值”，它无法像 B+ 树那样沿着有序叶子页持续向后扫描。\n此外自适应哈希表它有三个自动特征：自动观察查询模式、自动决定是否建立、自动决定只为哪些热点索引页建立。\n总结一下三者之间的关系：</p>\n<table>\n<thead>\n<tr>\n<th align=\"left\">组件</th>\n<th align=\"left\">本质</th>\n<th align=\"left\">谁创建</th>\n<th align=\"center\">是否落盘</th>\n</tr>\n</thead>\n<tbody><tr>\n<td align=\"left\">普通 B+ 树索引</td>\n<td align=\"left\">业务查询的正式目录</td>\n<td align=\"left\">开发者通过 DDL 创建</td>\n<td align=\"center\">是</td>\n</tr>\n<tr>\n<td align=\"left\">Buffer Pool</td>\n<td align=\"left\">数据页和索引页的内存缓存</td>\n<td align=\"left\">InnoDB 自动管理</td>\n<td align=\"center\">否</td>\n</tr>\n<tr>\n<td align=\"left\">自适应哈希索引</td>\n<td align=\"left\">热点 B+ 树访问的内存加速路径</td>\n<td align=\"left\">InnoDB 自动管理</td>\n<td align=\"center\">否</td>\n</tr>\n</tbody></table>\n<h4 id=\"change-buffer\">Change Buffer</h4>\n<p>有了自适应hash和索引的加持，读性能提高了。接下来就是要想到如何提高写入的性能了，大部分数据表，除了主键索引外，我们还会加一些辅助索引。比如对用户名加个辅助索引。那对于这类数据表的写操作，更新完主键索引的数据页之后，还需要更新辅助索引页。这样读取辅助索引页的磁盘 IO 必然少不了。我们可以先将要写入的数据收集到一块内存里，等哪天磁盘里的索引页正好被读入 Buffer pool 的时候，再将写入数据应用到索引页中。通过这个方式减少大量的磁盘 IO，提升性能。而这个将写操作收集起来的地方，就是所谓的 Change Buffer，它其实是 Buffer pool 的一部分。</p>\n<pre><code class=\"language-text\">写入一条订单\n  ↓\n发现目标二级索引页不在 Buffer Pool\n  ↓\n先把“对该二级索引的变更”暂存到 Change Buffer\n  ↓\n以后该二级索引页因查询等原因进入 Buffer Pool\n  ↓\n把之前积累的变更合并进去\n</code></pre>\n<p>相当于是先记在待办清单，下次的时候再一起改，Change Buffer 是 InnoDB 内部持久化与合并机制的一部分，不是把业务数据延迟生效。对事务、查询和一致性而言，InnoDB 会正确处理这些待合并变更。此外它不适用于主键索引。</p>\n<h4 id=\"undo-log\">Undo Log</h4>\n<p>在数据库中，有一个叫事务的概念。简单来说，就是可以让多行数据，要么同时更新成功，要么同时更新失败。也就是所谓的原子性。为了实现这一点，我们就需要知道写数据时每行数据原来长啥样，方便对更新后的数据行，进行回滚，因此就有了 Undo Log。假如有一笔支付订单，支付成功时，要完成两步，第一步：订单改为已支付，第二步：库存减一，如果第一步成功，第二步因某种原因失败：这就出现了业务不一致：系统显示订单已支付，却没有扣库存。所以我们把多步操作放入事务，如果中途出错MySQL 必须知道订单修改前是什么样，库存修改前是多少，才能恢复原状。Undo Log 就承担这项工作。更新 buffer pool 数据页的时候，会用旧数据生成 undo log 记录，存储在 Buffer Pool 中的特殊 undo log 内存页中。并随着 buffer pool 的刷盘机制，不定时写入到磁盘的 undo log 文件中。</p>\n<h4 id=\"redo-log\">Redo Log</h4>\n<p>Undo 负责撤回，Redo 负责已经提交的修改在宕机后如何恢复；两者方向相反。上面提到的Undo Log都是 buffer pool 相关的内容，它们本质上都是内存。如果内存数据只写了一半到磁盘中，数据库进程就崩了，那一个事务里的多行数据就没能做到同时更新成功。我们将事务中更新数据行的操作都写入到 redo log buffer 内存中，然后在事务提交的时候进行 redo log 刷磁盘，将数据固化到 redo log 文件中。数据库进程崩溃重启后，就能通过 redo log file 找到历史操作记录，重做数据。保证了事务里的多行数据变更，要么都成功，要么都失败。redo log file 是顺序写入的，buffer pool 的内存数据是随机分散在磁盘各处的，顺序写磁盘性能是随机写的几十倍，所以很多存储系统在写数据时都会搞个日志来记录操作，方便服务重启后进行数据对账，确保数据的一致性和完整性，这类操作就是所谓的 Write-Ahead Logging (WAL) 。\n此外redo log buffer 也是内存，buffer pool 也是内存，如果 redo log buffer 里的数据还没来得及写入到 redo log，数据库进程就崩了，那redo log buffer里的数据也会丢失，所以 redo log 的作用并不是保证所有数据不丢失，而是确保已提交事务的变更不会丢失。但因为 redo log 刷盘频率很高，所以丢失数据的概率很低。redo log 本质上是写入性能和数据完整性折中的产物。</p>\n<h4 id=\"innodb-和-server-层\">InnoDB 和 Server 层</h4>\n<p>我们将上面提到的内容，分为内存和磁盘两部分，一部分是内存里的自适应哈希，buffer pool，以及 redo log buffer。另一部分是磁盘里存放行数据和索引的.ibd 文件, 以及 undo log, redo log 等文件。它们共同构成了 innodb 存储引擎。并对外提供一系列函数接口。</p>\n<pre><code>InnoDB\n├─ 内存部分\n│  ├─ Buffer Pool\n│  ├─ Adaptive Hash Index\n│  ├─ Change Buffer（配置允许时）\n│  └─ Log Buffer\n│\n└─ 磁盘与持久化部分\n   ├─ 表数据与索引页\n   ├─ Undo Log\n   └─ Redo Log\n</code></pre>\n<p>我们平时写的 SQL 语句，最终都会转换成 InnoDB 提供的这些接口函数调用。比如：INSERT 语句会调用 write_row() 接口来插入数据行。UPDATE 语句会调用 update_row() 接口来更新数据行。CREATE TABLE 语句会调用 create() 接口来创建新表。DROP TABLE 语句会调用 drop() 接口来删除表。\nServer 层，本质上是 SQL 语句 和 InnoDB 存储引擎之间的中间层。在 Server 层内提供一个连接管理模块，用于管理来自应用的网络连接。并提供一个分析器，用于判断 SQL 语句有没有语法错误，再提供一个优化器，用于根据一定的规则选择该用什么索引，生成执行计划。之后，提供一个执行器，根据执行计划去调用Innodb 存储引擎的接口函数。server 层和存储引擎层共同构成了一个完整的数据库，它就是我们常说的 Mysql 数据库。</p>\n<h4 id=\"binlog\">Binlog</h4>\n<p>Server 层会将历史上所有变更操作记录到磁盘上的日志文件中，这个日志文件就是所谓的Binlog。一旦误删表，就可以利用 Binlog 来恢复数据。看上去功能和Redo Log很相似，但是还是有一点区别的，简单来说Redo Log是让当前这台 MySQL 宕机后恢复，而Binlog是让其他 MySQL 或恢复工具知道发生过什么：</p>\n<table>\n<thead>\n<tr>\n<th align=\"left\">对比</th>\n<th align=\"left\">Redo Log</th>\n<th align=\"left\">Binlog</th>\n</tr>\n</thead>\n<tbody><tr>\n<td align=\"left\">所在层</td>\n<td align=\"left\">InnoDB 层</td>\n<td align=\"left\">MySQL Server 层</td>\n</tr>\n<tr>\n<td align=\"left\">主要用途</td>\n<td align=\"left\">崩溃恢复</td>\n<td align=\"left\">复制、增量恢复、审计变更</td>\n</tr>\n<tr>\n<td align=\"left\">服务范围</td>\n<td align=\"left\">主要围绕 InnoDB</td>\n<td align=\"left\">Server 层统一记录</td>\n</tr>\n<tr>\n<td align=\"left\">内容形态</td>\n<td align=\"left\">InnoDB 恢复所需的物理/低层变更信息</td>\n<td align=\"left\">数据库变更事件</td>\n</tr>\n<tr>\n<td align=\"left\">是否循环使用</td>\n<td align=\"left\">有检查点和容量管理</td>\n<td align=\"left\">按文件持续生成并按策略清理</td>\n</tr>\n<tr>\n<td align=\"left\">能否直接代替备份</td>\n<td align=\"left\">不能</td>\n<td align=\"left\">也不能单独代替完整备份</td>\n</tr>\n</tbody></table>\n<p>Binlog主要的两大功能，主从复制和时间点恢复（Point-in-Time Recovery）。</p>\n<h4 id=\"mysql-主从架构\">MySQL 主从架构</h4>\n<p>由于 Binlog 记录了一个 MySQL 的所有变更操作，因此我们还可以利用 binlog 数据，&quot;复制&quot;一个新的 MySQL 出来。原来的 master 叫主数据库，复制出来的则是从数据库，主数据库负责承接写流量，从数据库负责读流量，这样就可以让 MySQL 承接更高的读写流量。它就是经典的 MySQL 主从同步架构。</p>\n<pre><code>主库：\n- 接收写请求\n- 执行事务\n- 写入 Binlog\n- 可承接强一致读取\n\n副本库：\n- 获取主库 Binlog\n- 保存 Relay Log\n- 重放事务\n- 承接部分读请求\n- 可用于备份或故障切换准备\n</code></pre>\n<p>副本库通常应限制写入，避免出现主库有一份数据，副本库被业务直接改了另一份数据，复制重放时冲突。</p>\n<h3 id=\"mysql-的常见问题和自己的理解\">MySQL 的常见问题和自己的理解</h3>\n<p>前面主要学习了 MySQL 的基本架构，包括数据页、索引、Buffer Pool、Undo Log、Redo Log、Server 层和 Binlog。接下来继续学习几个实际开发中经常遇到的问题。</p>\n<h4 id=\"mysql-的索引为什么使用-b-树而不使用跳表\">MySQL 的索引为什么使用 B+ 树，而不使用跳表</h4>\n<p>MySQL 中最常见的索引结构是 B+ 树。B+ 树可以看成由多个数据页组成的多层结构，每个数据页默认大小约为 16KB。非叶子节点保存索引值和页号，叶子节点保存真正的数据，或者保存对应的主键值。查询数据时，MySQL 会先从根节点开始，根据索引值判断目标数据在哪个范围，然后逐层进入对应的数据页，最终定位到数据记录。相比于直接遍历整张表，B+ 树可以将查询范围快速缩小。\nB+ 树的叶子节点之间还是有序连接的，因此比较适合范围查询：</p>\n<pre><code>SELECT *\nFROM orders\nWHERE id BETWEEN 100 AND 200;\n</code></pre>\n<p>执行这类查询时，MySQL 先定位到 id=100 的位置，然后沿着叶子节点向后读取，直到 id=200，而不需要重新查找每一条数据。跳表也是一种可以将查询复杂度降低到 O(logN) 的数据结构。Redis 的 ZSet 就使用了跳表。但是 MySQL 和 Redis 面临的问题不同：</p>\n<table>\n<thead>\n<tr>\n<th align=\"left\">对比</th>\n<th align=\"left\">MySQL B+ 树</th>\n<th align=\"left\">Redis 跳表</th>\n</tr>\n</thead>\n<tbody><tr>\n<td align=\"left\">数据主要存放位置</td>\n<td align=\"left\">磁盘</td>\n<td align=\"left\">内存</td>\n</tr>\n<tr>\n<td align=\"left\">主要关注点</td>\n<td align=\"left\">减少磁盘 I/O</td>\n<td align=\"left\">减少内存操作复杂度</td>\n</tr>\n<tr>\n<td align=\"left\">是否适合范围查询</td>\n<td align=\"left\">适合</td>\n<td align=\"left\">也适合</td>\n</tr>\n<tr>\n<td align=\"left\">插入维护成本</td>\n<td align=\"left\">需要维护页分裂和树结构</td>\n<td align=\"left\">通过随机层数插入</td>\n</tr>\n<tr>\n<td align=\"left\">典型应用</td>\n<td align=\"left\">InnoDB 索引</td>\n<td align=\"left\">Redis ZSet</td>\n</tr>\n</tbody></table>\n<p>MySQL 选择 B+ 树，主要是因为 B+ 树的一个节点可以存放很多索引项，树的高度较低，查询一条数据时需要访问的数据页较少。数据库查询的瓶颈很多时候不是 CPU，而是磁盘 I/O，因此降低树的高度非常重要。不过，单表两千万行或者三层 B+ 树可以存储两千万数据只能作为经验参考，并不是 MySQL 的硬性限制。实际性能还受到数据行大小、索引长度、Buffer Pool 大小、磁盘类型和缓存命中率等因素影响。在 InnoDB 中，主键索引的叶子节点保存完整的数据行，所以主键索引又叫聚簇索引。普通索引的叶子节点一般保存索引字段和主键值，查询完整数据时还需要根据主键再次查找聚簇索引，这个过程叫回表。</p>\n<h4 id=\"mysql-数据库查询很慢除了索引还可能因为什么\">MySQL 数据库查询很慢，除了索引还可能因为什么</h4>\n<p>遇到查询变慢的问题，不能第一时间就认为是没有索引。应该先通过执行计划确认 SQL 实际是怎么执行的。常见的排查方向包括以下几种。\n第一种情况是索引没有被使用。如果对索引字段使用函数，MySQL 可能无法直接使用原来的索引。可以改写成范围查询。\n第二种情况是索引的区分度太低。例如 status、gender、is_deleted 等字段，字段值种类很少，单独建立索引后，优化器可能认为使用索引的收益并不高。\n第三种情况是回表次数太多。如果通过二级索引找到大量主键，然后再逐条回表查询完整数据，整体性能也可能比较差。如果查询所需要的字段都在索引中，就可能形成覆盖索引，减少回表次数。\n第四种情况是 Buffer Pool 太小。索引只能帮助 MySQL 定位数据页，但如果对应的数据页不在 Buffer Pool 中，仍然需要从磁盘读取。\n第五种情况是锁等待。比如两个事务同时修改同一件商品的库存，SQL 本身可能执行很快，但如果前一个事务没有提交，后一个事务就必须等待锁释放。\n除此之外，查询慢还可能是因为返回数据太多、连接池配置不合理、网络传输耗时、排序产生临时表，或者应用层出现了 N+1 查询问题。\n因此，排查慢查询时应该按照下面的顺序进行：</p>\n<pre><code>确认 SQL 是否真的慢\n  ↓\n使用 EXPLAIN 查看执行计划\n  ↓\n检查是否使用了正确索引\n  ↓\n查看预计扫描行数\n  ↓\n检查是否存在回表\n  ↓\n检查锁等待、Buffer Pool 和连接池\n  ↓\n检查应用层是否重复查询\n</code></pre>\n<h4 id=\"分库分表为什么会带来读扩散问题\">分库分表为什么会带来读扩散问题</h4>\n<p>当一张表的数据量越来越大时，可以考虑水平分表，假设按照用户 id 进行分片，那么查询主键时可以快速定位分表，但是，如果查询条件不是分片键，就无法直接知道数据在哪张表，此时程序可能需要同时查询。如果有 100 张分表，就可能需要并发执行 100 次查询，再由中间层合并结果。这种随着分表数量增加，查询次数也不断增加的问题，就叫读扩散。读扩散的本质是，主键是分片键普通查询字段不是分片键，查询无法定位具体分表只能广播到多个分表。\n解决读扩散的一种方式是建立额外的索引路由表。查询时先通过昵称找到用户 id，再根据用户 id 定位真实的用户分表。这种方式可以减少查询的分表数量，但需要额外维护一张表。当昵称发生修改时，用户表和索引表需要同时更新，因此会增加开发和一致性处理成本。如果业务需要支持复杂的模糊搜索、多条件组合搜索、标签搜索和排序，可以考虑使用 Elasticsearch 等搜索系统。MySQL 更适合保存订单、库存、金额等需要事务保证的数据，搜索引擎则更适合处理复杂的检索需求。</p>\n<h4 id=\"两个事务同时扣库存为什么不会超卖\">两个事务同时扣库存，为什么不会超卖</h4>\n<p>库存扣减是数据库系统中非常典型的并发场景。假设商品库存只有 1 件，同时来了两个购买请求。如果代码只是先查询库存，再在程序中判断，就可能产生超卖问题。两个事务可能同时读取到库存为 1：</p>\n<pre><code>事务 A：读取 stock = 1\n事务 B：读取 stock = 1\n\n事务 A：判断库存充足\n事务 B：判断库存充足\n\n事务 A：库存减 1\n事务 B：库存减 1\n</code></pre>\n<p>两个事务都认为库存充足，就可能创建两笔订单，但实际只有一件商品。\n一种方式是使用悲观锁：</p>\n<pre><code>START TRANSACTION;\nSELECT stock\nFROM products\nWHERE id = 1\nFOR UPDATE;\n</code></pre>\n<p>FOR UPDATE 会对查询到的记录加排他锁。事务 A 获取锁之后，事务 B 再查询同一行时就需要等待。事务 A 检查库存并扣减，事务 B 只有等事务 A 提交之后，才能继续执行。此时它读取到的库存已经发生变化。\n另一种更简洁的方式是使用带条件的原子更新：</p>\n<pre><code>START TRANSACTION;\n\nUPDATE products\nSET stock = stock - 1\nWHERE id = 1\n  AND stock &gt; 0;\n\n-- 如果影响行数为 0，则回滚\n-- 如果影响行数为 1，则继续创建订单\n\nINSERT INTO orders (\n  user_id,\n  order_no,\n  status,\n  total_amount\n)\nVALUES (\n  1,\n  &#39;ORD202608190001&#39;,\n  &#39;PENDING&#39;,\n  299.00\n);\n\nCOMMIT;\n</code></pre>\n<p>这里事务的作用是保证扣库存和创建订单两个操作要么都成功，要么都失败。这样库存也会恢复，避免出现库存已经扣减、订单却没有创建成功的情况。但是，事务也不能无限扩大。如果事务中包含大量网络请求、远程调用或复杂计算，就会长时间持有数据库锁，导致其他请求等待。还需要注意死锁问题，假设事务 A先锁订单再锁库存，事务 B先锁库存再锁订单，这样就会造成死锁问题，MySQL 通常会检测到死锁，并主动回滚其中一个事务。应用程序应该捕获死锁异常，并根据业务情况进行重试。</p>\n<h4 id=\"mysql-深分页为什么越来越慢\">MySQL 深分页为什么越来越慢</h4>\n<p>在后台管理系统、订单列表和日志查询中，经常需要分页，查询第一页时速度通常很快，因为 MySQL 只需要读取前几条数据。\n当页码变大时：</p>\n<pre><code>SELECT *\nFROM orders\nORDER BY id\nLIMIT 1000000, 20;\n</code></pre>\n<p>虽然最终只需要返回 20 条数据，但 MySQL 通常需要先找到并扫描前面的 1000000 条记录，然后跳过这些记录，最后返回第 1000001 到 1000020 条数据，所以 LIMIT 1000000, 20 并不是只读取 20 条数据，而是先读取一百万多条，再丢弃前面的数据。这就是深分页越来越慢的原因。\n可以使用 EXPLAIN 观察扫描行数。随着偏移量增加，rows 通常也会变大。一种更适合大数据量的方式是使用游标分页，也叫基于主键的分页。</p>\n<pre><code>SELECT *\nFROM orders\nWHERE id &gt; 1000000\nORDER BY id\nLIMIT 20;\n</code></pre>\n<p>第一次查询时不需要传入上一页的 id，查询结果中最后一条数据的 id 假设是 20。下一页就使用，这样 MySQL 可以通过主键索引直接定位到 id 大于 20 的位置，不需要从第一条数据开始扫描。</p>\n<pre><code>普通分页：\n从开头扫描 → 跳过大量数据 → 返回结果\n\n游标分页：\n直接定位到上一次结束位置 → 返回下一批数据\n</code></pre>\n<p>但是它也有一定限制。它更适合下一页和上一页这种连续翻页，不适合直接跳到第 100 页。分页的本质不是简单地使用 LIMIT，而是要考虑数据量增长之后，数据库是否还需要扫描大量无用数据。小数据量时普通分页没有问题，但当数据达到百万级、千万级时，游标分页通常更合适。</p>\n<h4 id=\"参考资料\">参考资料</h4>\n<ul>\n<li><a href=\"https://dev.mysql.com/doc/refman/8.4/en/what-is-mysql.html\">What Is MySQL?</a></li>\n<li><a href=\"https://dev.mysql.com/doc/refman/8.4/en/innodb-physical-structure.html\">InnoDB Physical Structure</a></li>\n<li><a href=\"https://dev.mysql.com/doc/refman/8.4/en/innodb-index-types.html\">InnoDB Index Types</a></li>\n<li><a href=\"https://dev.mysql.com/doc/refman/8.4/en/innodb-buffer-pool.html\">InnoDB Buffer Pool</a></li>\n<li><a href=\"https://dev.mysql.com/doc/refman/8.4/en/innodb-adaptive-hash.html\">Adaptive Hash Index</a></li>\n<li><a href=\"https://dev.mysql.com/doc/refman/8.4/en/innodb-change-buffer.html\">Change Buffer</a></li>\n<li><a href=\"https://dev.mysql.com/doc/refman/8.4/en/innodb-on-disk-structures.html\">InnoDB On-Disk Structures</a></li>\n<li><a href=\"https://dev.mysql.com/doc/refman/8.4/en/explain.html\">EXPLAIN Statement</a></li>\n<li><a href=\"https://blog.csdn.net/crazymakercircle/article/details/136760409\">MySQL 查询慢的常见原因</a></li>\n<li><a href=\"https://developer.cloud.tencent.com/information/mysql%E6%9F%A5%E8%AF%A2%E6%95%B0%E6%8D%AE%E5%BA%93%E6%85%A2%E7%9A%84%E5%8E%9F%E5%9B%A0-ask\">MySQL 查询数据库慢的原因</a></li>\n<li><a href=\"https://javaguide.cn/high-performance/read-and-write-separation-and-library-subtable.html\">读写分离与分库分表</a></li>\n<li><a href=\"https://www.zhihu.com/question/430649694\">深分页问题讨论</a></li>\n</ul>\n",
  "headings": [
    {
      "depth": 3,
      "slug": "mysql存储引擎事务日志与常见问题",
      "text": "MySQL：存储引擎、事务日志与常见问题"
    },
    {
      "depth": 4,
      "slug": "什么是-mysql",
      "text": "什么是 MySQL"
    },
    {
      "depth": 4,
      "slug": "数据页",
      "text": "数据页"
    },
    {
      "depth": 4,
      "slug": "索引",
      "text": "索引"
    },
    {
      "depth": 4,
      "slug": "buffer-pool",
      "text": "Buffer Pool"
    },
    {
      "depth": 4,
      "slug": "自适应哈希索引adaptive-hash-indexahi",
      "text": "自适应哈希索引（Adaptive Hash Index，AHI）"
    },
    {
      "depth": 4,
      "slug": "change-buffer",
      "text": "Change Buffer"
    },
    {
      "depth": 4,
      "slug": "undo-log",
      "text": "Undo Log"
    },
    {
      "depth": 4,
      "slug": "redo-log",
      "text": "Redo Log"
    },
    {
      "depth": 4,
      "slug": "innodb-和-server-层",
      "text": "InnoDB 和 Server 层"
    },
    {
      "depth": 4,
      "slug": "binlog",
      "text": "Binlog"
    },
    {
      "depth": 4,
      "slug": "mysql-主从架构",
      "text": "MySQL 主从架构"
    },
    {
      "depth": 3,
      "slug": "mysql-的常见问题和自己的理解",
      "text": "MySQL 的常见问题和自己的理解"
    },
    {
      "depth": 4,
      "slug": "mysql-的索引为什么使用-b-树而不使用跳表",
      "text": "MySQL 的索引为什么使用 B+ 树，而不使用跳表"
    },
    {
      "depth": 4,
      "slug": "mysql-数据库查询很慢除了索引还可能因为什么",
      "text": "MySQL 数据库查询很慢，除了索引还可能因为什么"
    },
    {
      "depth": 4,
      "slug": "分库分表为什么会带来读扩散问题",
      "text": "分库分表为什么会带来读扩散问题"
    },
    {
      "depth": 4,
      "slug": "两个事务同时扣库存为什么不会超卖",
      "text": "两个事务同时扣库存，为什么不会超卖"
    },
    {
      "depth": 4,
      "slug": "mysql-深分页为什么越来越慢",
      "text": "MySQL 深分页为什么越来越慢"
    },
    {
      "depth": 4,
      "slug": "参考资料",
      "text": "参考资料"
    }
  ]
} satisfies DiaryArticle;
