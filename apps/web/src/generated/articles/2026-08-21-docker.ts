import type { DiaryArticle } from '../../features/diary/diary-types';

export default {
  "wordCount": 4505,
  "readingMinutes": 16,
  "id": "2026-08-21-docker",
  "title": "8/21 Docker：镜像、容器与多服务编排",
  "description": "记录 Docker 的镜像与容器、Dockerfile、网络和数据卷，以及 Compose、Swarm 与 Kubernetes 的学习过程",
  "publishedAt": "2026-08-21",
  "draft": false,
  "html": "<h3 id=\"docker镜像容器与多服务编排\">Docker：镜像、容器与多服务编排</h3>\n<h4 id=\"docker-是什么\">Docker 是什么</h4>\n<p>在传统开发过程中，一个项目能否正常运行，除了依赖源代码，还受到操作系统、编程语言版本、第三方库、环境变量和配置文件等因素影响。例如，一个 Go 项目可能要求特定版本的 Go；一个 Node.js 项目可能要求特定版本的 Node.js 和 npm。开发、测试和生产环境配置不一致时，项目就可能出现运行错误。</p>\n<p>Docker 的思路是将应用程序和它依赖的运行环境一起封装起来，形成一个可以重复运行的容器。</p>\n<p>Docker 中有几个核心概念：</p>\n<table>\n<thead>\n<tr>\n<th align=\"left\">概念</th>\n<th align=\"left\">可以怎么理解</th>\n</tr>\n</thead>\n<tbody><tr>\n<td align=\"left\">Image（镜像）</td>\n<td align=\"left\">用于创建容器的只读模板，包含程序运行所需的文件、依赖和配置</td>\n</tr>\n<tr>\n<td align=\"left\">Container（容器）</td>\n<td align=\"left\">镜像运行之后产生的实例，也就是实际启动后的进程</td>\n</tr>\n<tr>\n<td align=\"left\">Dockerfile</td>\n<td align=\"left\">镜像的构建说明文件，描述基础镜像、依赖安装、文件复制和启动命令</td>\n</tr>\n<tr>\n<td align=\"left\">Registry</td>\n<td align=\"left\">保存和分发镜像的仓库，例如 Docker Hub</td>\n</tr>\n</tbody></table>\n<p>它们之间的关系可以概括为：</p>\n<pre><code>Dockerfile ──构建──&gt; Image 镜像 ──运行──&gt; Container 容器\n</code></pre>\n<p>Docker 容器和虚拟机都可以提供隔离的运行环境，但实现方式不同：虚拟机通常需要虚拟出完整硬件环境，并运行一个完整的客户操作系统；容器则主要隔离应用程序和用户空间，共享宿主机操作系统内核，因此启动更快、资源占用更少。容器本质上仍然是宿主机上的一个特殊进程。</p>\n<p>需要注意的是，在 Windows 上使用 Docker Desktop 时，Docker Desktop 通常会通过 WSL2 或轻量级虚拟机运行 Linux 容器。所以虽然操作方式和 Linux 上一致，但底层并不是直接运行在 Windows 内核上。</p>\n<h5 id=\"基本工作流程\">基本工作流程</h5>\n<p>开发者编写 Dockerfile，使用 <code>docker build</code> 构建镜像；镜像可以保存在本地，也可以推送到 Docker Hub 等镜像仓库；其他机器通过 <code>docker pull</code> 下载镜像；最后使用 <code>docker run</code> 根据镜像启动容器：</p>\n<pre><code>编写 Dockerfile\n      ↓\ndocker build 构建镜像\n      ↓\ndocker push 推送镜像\n      ↓\ndocker pull 下载镜像\n      ↓\ndocker run 启动容器\n</code></pre>\n<p>第一次运行 Docker 官方提供的测试镜像时，如果本地没有 <code>hello-world</code> 镜像，Docker 会先从镜像仓库下载镜像，然后根据镜像创建并启动容器。容器运行完成后会输出欢迎信息并自动退出。这个过程说明了 Docker 的基本机制：</p>\n<pre><code>本地没有镜像\n      ↓\n从 Registry 拉取镜像\n      ↓\n根据镜像创建容器\n      ↓\n启动容器并执行默认命令\n      ↓\n程序执行完成，容器退出\n</code></pre>\n<h4 id=\"docker-镜像与镜像管理\">Docker 镜像与镜像管理</h4>\n<p>Docker 容器并不是凭空创建出来的，而是根据某个镜像启动的运行实例。镜像类似程序安装包或模板，容器则是这个模板真正运行起来之后的实例。</p>\n<p>Docker 镜像通常由多层只读文件系统组成，每一层对应镜像构建过程中的一部分内容。分层设计可以复用相同基础层：例如多个应用都基于 <code>ubuntu</code> 或 <code>node</code> 镜像构建时，它们可以共享相同的基础内容，不需要重复保存，从而减少磁盘空间和网络传输开销。</p>\n<p>镜像本身一般不会直接修改；容器运行过程中产生的新文件变化，会写入镜像之上的可写层，默认只属于当前容器。镜像标签如果只写 <code>latest</code>，可能会随着镜像仓库更新而发生变化。为了保证项目环境稳定，通常应该指定明确版本。</p>\n<p><code>docker pull</code> 用于从镜像仓库下载镜像。如果本地没有对应镜像，Docker 会从 Docker Hub 或配置好的私有仓库中获取。下载完成后，可以使用 <code>docker images</code> 查看本地镜像。</p>\n<p>还可以使用 <code>docker image inspect</code> 查看镜像的配置、环境变量、默认启动命令、工作目录、暴露端口、镜像层和架构等信息。在排查容器启动问题时，<code>inspect</code> 是一个非常常用的命令。\n<img src=\"image-3.png\" alt=\"alt text\"></p>\n<h4 id=\"docker-容器与容器生命周期\">Docker 容器与容器生命周期</h4>\n<p>镜像是用于创建容器的只读模板，而容器是镜像启动后的运行实例。一个镜像可以创建多个容器，同一个容器也可以被停止后再次启动。镜像主要负责提供程序和运行环境，容器则负责真正运行程序，因此镜像和容器是模板与实例的关系。\n可以使用下面的命令根据 MySQL 镜像创建并启动一个容器：</p>\n<pre><code class=\"language-bash\">docker run -d --name mysql-demo -p 3306:3306 -e MYSQL_ROOT_PASSWORD=123456 mysql:8.4\n</code></pre>\n<p>这条命令中：</p>\n<ul>\n<li><code>docker run</code>：创建并启动容器；</li>\n<li><code>-d</code>：让容器在后台运行；</li>\n<li><code>--name mysql-demo</code>：为容器指定名称；</li>\n<li><code>-p 3306:3306</code>：将宿主机 <code>3306</code> 端口映射到容器 <code>3306</code> 端口；</li>\n<li><code>-e MYSQL_ROOT_PASSWORD=123456</code>：设置 MySQL 的 root 用户密码；</li>\n<li><code>mysql:8.4</code>：使用 MySQL 8.4 镜像。</li>\n</ul>\n<p>如果本地没有这个镜像，Docker 会先自动下载镜像，再创建容器。此时可以使用本机 MySQL 客户端连接：</p>\n<pre><code class=\"language-bash\">mysql -h 127.0.0.1 -P 3306 -u root -p\n</code></pre>\n<p>接下来可以查看 MySQL 容器日志、停止容器、启动容器：</p>\n<pre><code class=\"language-bash\">docker logs &lt;MySQL容器名称&gt;\ndocker stop &lt;MySQL容器名称&gt;\ndocker start &lt;MySQL容器名称&gt;\n</code></pre>\n<p>此时 <code>docker ps</code> 中看不到该容器，但 <code>docker ps -a</code> 仍然可以看到它，只是状态变成了 <code>Exited</code>。停止容器并不等于删除容器，容器的配置、名称和关联的数据卷仍然保留。</p>\n<p><code>docker pause</code> 会暂停容器中的进程，<code>docker unpause</code> 会恢复容器中的进程。不过 MySQL 是数据库服务，实际使用时不建议随意暂停，因为暂停期间 MySQL 无法正常处理新的连接和请求。删除容器前也需要先停止容器。</p>\n<p>Docker 容器有一个很重要的特点：容器是否持续运行，取决于容器中的主进程是否持续运行。MySQL 容器的主进程就是 MySQL 服务；只要 MySQL 服务正常运行，容器就会保持运行；如果 MySQL 主进程结束，容器也会随之退出。</p>\n<h4 id=\"dockerfile-与镜像构建\">Dockerfile 与镜像构建</h4>\n<p>Dockerfile 是一个普通文本文件，用来描述如何构建 Docker 镜像。它把基础镜像、文件复制、环境配置和初始化操作记录下来，Docker 再根据这些指令生成新的镜像。可以把 Dockerfile 理解为镜像的构建说明书：</p>\n<pre><code>Dockerfile + 相关文件\n          ↓\ndocker build\n          ↓\n生成新的 Docker 镜像\n          ↓\ndocker run\n          ↓\n启动新的 Docker 容器\n</code></pre>\n<p>Dockerfile 中最常见的指令是：</p>\n<table>\n<thead>\n<tr>\n<th align=\"left\">指令</th>\n<th align=\"left\">作用</th>\n</tr>\n</thead>\n<tbody><tr>\n<td align=\"left\"><code>FROM</code></td>\n<td align=\"left\">指定基础镜像</td>\n</tr>\n<tr>\n<td align=\"left\"><code>COPY</code></td>\n<td align=\"left\">将本地文件复制到镜像中</td>\n</tr>\n<tr>\n<td align=\"left\"><code>RUN</code></td>\n<td align=\"left\">在构建镜像时执行命令</td>\n</tr>\n<tr>\n<td align=\"left\"><code>ENV</code></td>\n<td align=\"left\">设置环境变量</td>\n</tr>\n<tr>\n<td align=\"left\"><code>EXPOSE</code></td>\n<td align=\"left\">说明容器需要使用的端口</td>\n</tr>\n<tr>\n<td align=\"left\"><code>VOLUME</code></td>\n<td align=\"left\">声明数据卷</td>\n</tr>\n<tr>\n<td align=\"left\"><code>CMD</code> / <code>ENTRYPOINT</code></td>\n<td align=\"left\">指定容器启动时执行的命令</td>\n</tr>\n<tr>\n<td align=\"left\">虽然已经有现成的 mysql:8.4 镜像，但仍然可以基于它构建一个自定义 MySQL 镜像。例如，在一个单独的文件夹中创建 Dockerfile 文件：</td>\n<td align=\"left\"></td>\n</tr>\n</tbody></table>\n<pre><code class=\"language-dockerfile\">FROM mysql:8.4\n\nCOPY init.sql /docker-entrypoint-initdb.d/01-init.sql\n</code></pre>\n<p>同时在同一个文件夹中创建 init.sql 文件：</p>\n<pre><code class=\"language-sql\">CREATE DATABASE IF NOT EXISTS docker_demo;\n\nUSE docker_demo;\n\nCREATE TABLE IF NOT EXISTS user (\n    id INT PRIMARY KEY AUTO_INCREMENT,\n    name VARCHAR(50) NOT NULL\n);\n\nINSERT INTO user (name) VALUES (&#39;张三&#39;), (&#39;李四&#39;);\n</code></pre>\n<p>这里的 <code>FROM mysql:8.4</code> 表示当前镜像基于官方 MySQL 8.4 镜像构建。<code>COPY init.sql /docker-entrypoint-initdb.d/01-init.sql</code> 表示将本地初始化 SQL 文件复制到 MySQL 容器约定的初始化目录中。</p>\n<p>MySQL 官方镜像在第一次初始化一个全新的数据目录时，会执行 <code>/docker-entrypoint-initdb.d/</code> 目录下的 <code>.sql</code>、<code>.sh</code> 等文件，因此可以通过这种方式自动创建数据库、表和初始化数据。在 Dockerfile 和 init.sql 所在目录中执行：</p>\n<pre><code class=\"language-bash\">docker build -t mysql-demo:1.0 .\n</code></pre>\n<p>其中，<code>docker build</code> 表示构建镜像；<code>-t mysql-demo:1.0</code> 表示给生成镜像命名为 <code>mysql-demo</code>，标签为 <code>1.0</code>；最后的 <code>.</code> 表示使用当前目录作为构建上下文。构建上下文是 Docker 在构建过程中可以访问的文件范围，因此 Dockerfile 和 init.sql 都需要位于当前目录或其子目录中。\n构建完成后，可以查看新生成的镜像。\n<img src=\"image-4.png\" alt=\"alt text\"></p>\n<p>这时候镜像已经构建完成，可以根据它创建一个新的测试容器：</p>\n<pre><code class=\"language-docker\">docker run -d --name mysql-demo-container -p 3307:3306 -e MYSQL_ROOT_PASSWORD=123456 mysql-demo:1.0\n</code></pre>\n<p>如果 MySQL 启动成功，可以进入容器中的 MySQL：</p>\n<pre><code class=\"language-bash\">docker exec -it mysql-demo-container mysql -uroot -p\n</code></pre>\n<p>输入密码后进入 MySQL，查看一下存储的数据：\n<img src=\"image-5.png\" alt=\"alt text\"></p>\n<p>如果能够查询到 张三 和 李四，说明 Dockerfile 中复制的初始化 SQL 已经成功执行。\n需要注意，MySQL 官方镜像中的初始化脚本通常只会在数据目录第一次初始化时执行。如果容器已经使用了旧的数据卷，后续重新启动容器时，/docker-entrypoint-initdb.d/ 中的 SQL 文件一般不会再次执行。因此，如果修改了 init.sql，直接重启已有容器可能看不到新的数据库内容。学习时可以使用一个全新的测试容器和全新的数据卷验证初始化效果，但不要随意删除正在使用的 MySQL 容器或数据卷。\n还需要区分 <code>RUN</code>、<code>CMD</code> 和 <code>ENTRYPOINT</code>：<code>RUN</code> 在构建镜像时执行，例如安装依赖或复制文件；<code>CMD</code> 用于指定容器默认启动命令；<code>ENTRYPOINT</code> 用于指定容器的主要执行程序。</p>\n<p>对于 MySQL 官方镜像，MySQL 的启动脚本和默认启动命令已经在基础镜像中配置好了，所以自定义 Dockerfile 通常只需要通过 <code>COPY</code> 添加初始化文件，不需要重新编写 MySQL 的启动命令。</p>\n<h4 id=\"docker-网络与数据卷\">Docker 网络与数据卷</h4>\n<p>Docker 网络解决的是容器之间如何通信的问题，数据卷解决的是容器删除或重建后数据如何保留的问题。对于 MySQL 这类数据库服务来说，这两个部分都非常重要：应用容器需要通过网络访问 MySQL，MySQL 数据则需要通过数据卷进行持久化保存。</p>\n<h5 id=\"docker-网络\">Docker 网络</h5>\n<p>Docker 安装后会自动创建默认的 bridge 网络。查看当前 Docker 网络：</p>\n<pre><code class=\"language-bash\">docker network ls\n</code></pre>\n<p>其中，<code>bridge</code> 是默认的桥接网络，<code>host</code> 表示使用宿主机网络，<code>none</code> 表示不使用网络。平时使用 <code>docker run</code> 启动容器时，如果没有指定网络，容器会自动连接到默认的 <code>bridge</code> 网络。\n<img src=\"image-6.png\" alt=\"alt text\"></p>\n<p>在实际项目中，通常不建议让所有容器都使用默认的 bridge 网络，而是创建一个自定义网络：</p>\n<pre><code class=\"language-bash\">docker network create app-network\n</code></pre>\n<p>自定义网络的一个重要作用是让同一个网络中的容器可以通过容器名称互相访问。</p>\n<h5 id=\"数据卷\">数据卷</h5>\n<p>容器本身的文件系统属于容器生命周期的一部分。如果直接将数据库文件保存到容器内部，删除容器后数据可能会丢失。数据卷是 Docker 管理的一种持久化存储方式，它独立于容器存在；即使删除容器，数据卷仍然可以保留。因此，MySQL 的数据目录通常需要挂载数据卷。</p>\n<p>创建一个名为 <code>mysql-data</code> 的数据卷：</p>\n<pre><code class=\"language-bash\">docker volume create mysql-data\n</code></pre>\n<p>查看所有数据卷：</p>\n<pre><code class=\"language-bash\">docker volume ls\n</code></pre>\n<p>检查具体数据卷信息：</p>\n<pre><code class=\"language-bash\">docker volume inspect mysql-data\n</code></pre>\n<p>使用数据卷创建一个新的 MySQL 测试容器：</p>\n<pre><code class=\"language-powershell\">docker run -d `\n  --name mysql-volume-test `\n  -p 3307:3306 `\n  -e MYSQL_ROOT_PASSWORD=123456 `\n  --mount type=volume,src=mysql-data,dst=/var/lib/mysql `\n  mysql:8.4\n</code></pre>\n<p>也可以使用更短的 <code>-v</code> 写法：</p>\n<pre><code class=\"language-bash\">docker run -d --name mysql-volume-test -p 3307:3306 -e MYSQL_ROOT_PASSWORD=123456 -v mysql-data:/var/lib/mysql mysql:8.4\n</code></pre>\n<p>这条命令使用 <code>mysql:8.4</code> 镜像，创建并后台启动一个名为 <code>mysql-volume-test</code> 的 MySQL 容器，同时把 MySQL 数据保存到 Docker 数据卷中。然后进入 MySQL 容器创建测试数据。</p>\n<p>进入 MySQL 后执行：</p>\n<pre><code class=\"language-sql\">CREATE DATABASE docker_demo;\n\nUSE docker_demo;\n\nCREATE TABLE user (\n    id INT PRIMARY KEY AUTO_INCREMENT,\n    name VARCHAR(50)\n);\n\nINSERT INTO user (name) VALUES (&#39;张三&#39;);\n\nSELECT * FROM user;\n</code></pre>\n<p>停止并删除测试容器：</p>\n<pre><code class=\"language-bash\">docker stop mysql-volume-test\ndocker rm mysql-volume-test\n</code></pre>\n<p>然后使用同一个数据卷重新创建一个 MySQL 容器，再次进入 MySQL 查询。如果能查到之前插入的“张三”，说明数据已经保存在 <code>mysql-data</code> 数据卷中，而不是保存在原来的容器内部。</p>\n<p>这个过程说明：容器可以被删除和重新创建，但只要数据卷还存在，数据库数据就可以继续使用。</p>\n<h4 id=\"docker-compose\">Docker Compose</h4>\n<p>前面使用 <code>docker run</code> 启动 MySQL 时，需要在命令中手动设置容器名称、端口、环境变量和数据卷。当项目中有多个容器时，如果每个容器都单独执行一长串命令，管理起来会比较麻烦。</p>\n<p>Docker Compose 可以通过一个 <code>compose.yaml</code> 文件统一描述服务、网络、数据卷和环境变量，再使用一条命令创建和启动整套服务。它主要用于管理多容器应用，例如一个项目可能包含后端服务、MySQL 数据库和 Redis 缓存。</p>\n<p>如果使用 <code>docker run</code>，需要分别启动多个容器；使用 Docker Compose 后，可以将这些配置写入同一个 YAML 文件中，再通过 <code>docker compose up</code> 统一启动。</p>\n<p>首先创建一个新的文件夹，例如：</p>\n<pre><code class=\"language-text\">mysql-compose\n├── compose.yaml\n└── init.sql\n</code></pre>\n<p>在 <code>compose.yaml</code> 文件中写入：</p>\n<pre><code class=\"language-yaml\">services:\n  mysql:\n    image: mysql:8.4\n    container_name: compose-mysql\n    environment:\n      MYSQL_ROOT_PASSWORD: 123456\n      MYSQL_DATABASE: docker_demo\n    ports:\n      - &quot;3308:3306&quot;\n    volumes:\n      - mysql-compose-data:/var/lib/mysql\n      - ./init.sql:/docker-entrypoint-initdb.d/01-init.sql:ro\n\nvolumes:\n  mysql-compose-data:\n</code></pre>\n<p>这里：</p>\n<ul>\n<li><code>services</code>：应用服务集合；</li>\n<li><code>mysql</code>：服务名称；</li>\n<li><code>image</code>：指定使用 <code>mysql:8.4</code> 镜像；</li>\n<li><code>container_name</code>：指定容器名称；</li>\n<li><code>environment</code>：设置 MySQL 的 root 密码和默认数据库；</li>\n<li><code>ports</code>：将宿主机 <code>3308</code> 端口映射到容器 <code>3306</code> 端口；</li>\n<li><code>volumes</code>：挂载 MySQL 数据卷和初始化 SQL 文件。</li>\n</ul>\n<p>其中，<code>mysql-compose-data:/var/lib/mysql</code> 表示将名为 <code>mysql-compose-data</code> 的 Docker 数据卷挂载到 MySQL 数据目录；<code>./init.sql:/docker-entrypoint-initdb.d/01-init.sql:ro</code> 表示将当前目录的 <code>init.sql</code> 文件挂载到初始化目录，最后的 <code>ro</code> 表示只读。</p>\n<p>在 <code>compose.yaml</code> 所在目录打开 PowerShell，然后执行：</p>\n<pre><code class=\"language-bash\">docker compose up -d\n</code></pre>\n<p><code>docker compose up</code> 会根据 <code>compose.yaml</code> 创建需要的网络、数据卷和容器，<code>-d</code> 表示让服务在后台运行。</p>\n<h4 id=\"docker-swarm-与-kubernetes\">Docker Swarm 与 Kubernetes</h4>\n<p>前面学习的 <code>docker run</code>、Dockerfile、数据卷和 Docker Compose，主要用于在一台 Docker 主机上构建和管理容器应用。当应用部署到多台服务器，并且需要自动扩容、故障恢复、负载均衡和滚动更新时，就需要使用容器编排工具。</p>\n<h5 id=\"docker-swarm\">Docker Swarm</h5>\n<p>Docker Swarm 是 Docker Engine 内置的集群管理功能，可以将多台运行 Docker Engine 的机器组成一个集群。Swarm 集群中的节点主要分为 Manager 和 Worker 两种角色：</p>\n<ul>\n<li>Manager：维护集群状态、调度服务和管理节点；</li>\n<li>Worker：主要负责运行 Manager 分配的任务。</li>\n</ul>\n<p>Swarm 中的服务不是单独描述某一个容器，而是描述某个应用服务应该以什么镜像运行、运行几个副本、使用哪些端口和网络等。</p>\n<p>初始化一个单节点 Swarm 集群：</p>\n<pre><code class=\"language-bash\">docker swarm init\n</code></pre>\n<p>执行后，当前机器会成为 Manager 节点。如果要实现真正的高可用和多机部署，则需要多台可以互相通信的 Docker 主机。初始化 Swarm 后，Docker 会输出加入 Worker 节点所需的命令和 Token，其他机器可以使用这个命令加入集群。</p>\n<p>在 Swarm 中，使用 <code>docker service create</code> 创建服务。Swarm Manager 会自动创建新的任务；如果某个节点发生故障，Manager 会根据服务的期望状态重新调度任务。</p>\n<p>需要注意，MySQL 属于有状态服务，而 Swarm 的服务副本通常更适合无状态应用。Web 服务、API 服务和任务处理服务可以比较容易地运行多个副本；但 MySQL 这类数据库涉及数据卷、主从复制、数据一致性和故障恢复，不能简单地把副本数量设为多个就实现高可用。因此，实际项目中通常会单独设计数据库集群，而不是直接对普通 MySQL 容器执行多副本扩展。</p>\n<h5 id=\"kubernetes\">Kubernetes</h5>\n<p>此外，Kubernetes 也是一种容器编排平台，但它的功能范围和生态比 Docker Swarm 更完整。Kubernetes 可以管理容器化应用的部署、扩缩容、服务发现、负载均衡、配置、密钥、存储和故障恢复。</p>\n<p>Kubernetes 通常使用 YAML 文件描述应用的期望状态，再由控制器不断调整实际运行状态。可以先把几个工具的适用范围这样理解：</p>\n<pre><code class=\"language-text\">docker run\n    ↓\n管理单个容器\n\nDocker Compose\n    ↓\n管理单机上的多容器应用\n\nDocker Swarm\n    ↓\n管理多台 Docker 主机上的服务\n\nKubernetes\n    ↓\n管理大规模、复杂的容器化应用集群\n</code></pre>\n<p>Docker Compose 适合本地开发、测试环境和简单部署，例如通过一个 compose.yaml 文件启动后端、MySQL 和 Redis。Docker Swarm 直接集成在 Docker Engine 中，学习成本相对较低，适合 Docker 生态下的基础集群部署。Kubernetes 功能更丰富，适合复杂的生产环境，但学习和运维成本也更高。</p>\n<h3 id=\"参考资料\">参考资料</h3>\n<ul>\n<li><a href=\"https://www.runoob.com/docker/docker-tutorial.html\">Docker 教程（菜鸟教程）</a></li>\n<li><a href=\"https://docs.docker.com/manuals/\">Docker Documentation</a></li>\n<li><a href=\"https://docs.docker.com/get-started/docker-concepts/\">Docker 基础概念</a></li>\n<li><a href=\"https://docs.docker.com/reference/dockerfile/\">Dockerfile reference</a></li>\n<li><a href=\"https://docs.docker.com/compose/\">Docker Compose</a></li>\n<li><a href=\"https://docs.docker.com/engine/storage/volumes/\">Docker Volumes</a></li>\n<li><a href=\"https://docs.docker.com/engine/network/\">Docker Networking overview</a></li>\n<li><a href=\"https://docs.docker.com/engine/swarm/\">Docker Swarm mode</a></li>\n</ul>\n",
  "headings": [
    {
      "depth": 3,
      "slug": "docker镜像容器与多服务编排",
      "text": "Docker：镜像、容器与多服务编排"
    },
    {
      "depth": 4,
      "slug": "docker-是什么",
      "text": "Docker 是什么"
    },
    {
      "depth": 5,
      "slug": "基本工作流程",
      "text": "基本工作流程"
    },
    {
      "depth": 4,
      "slug": "docker-镜像与镜像管理",
      "text": "Docker 镜像与镜像管理"
    },
    {
      "depth": 4,
      "slug": "docker-容器与容器生命周期",
      "text": "Docker 容器与容器生命周期"
    },
    {
      "depth": 4,
      "slug": "dockerfile-与镜像构建",
      "text": "Dockerfile 与镜像构建"
    },
    {
      "depth": 4,
      "slug": "docker-网络与数据卷",
      "text": "Docker 网络与数据卷"
    },
    {
      "depth": 5,
      "slug": "docker-网络",
      "text": "Docker 网络"
    },
    {
      "depth": 5,
      "slug": "数据卷",
      "text": "数据卷"
    },
    {
      "depth": 4,
      "slug": "docker-compose",
      "text": "Docker Compose"
    },
    {
      "depth": 4,
      "slug": "docker-swarm-与-kubernetes",
      "text": "Docker Swarm 与 Kubernetes"
    },
    {
      "depth": 5,
      "slug": "docker-swarm",
      "text": "Docker Swarm"
    },
    {
      "depth": 5,
      "slug": "kubernetes",
      "text": "Kubernetes"
    },
    {
      "depth": 3,
      "slug": "参考资料",
      "text": "参考资料"
    }
  ]
} satisfies DiaryArticle;
