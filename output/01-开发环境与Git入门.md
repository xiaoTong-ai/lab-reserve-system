# 阶段 01：开发环境与 Git 入门

## 本课目标

能启动现有 Vue 原型，知道如何停止服务，理解一次 Git 提交保存的是什么，并亲手完成一个很小的文字修改。

原型是参考成果，不要求你今天读懂全部代码。之后逐个功能学习和替换。

## 四个必要概念

- 终端：用命令操作计算机的窗口；命令通常在当前目录中执行。
- Node.js：在电脑上运行 JavaScript 的环境，本项目的 Vite 开发工具需要它。
- npm：管理项目依赖并运行 package.json 中的脚本。`npm.cmd` 是 Windows 下的调用方式，可避免 PowerShell 对 npm.ps1 的脚本执行限制。
- Git：本地版本管理工具；提交是一个可回看的版本快照。GitHub 是远程托管服务，本地提交不会自动上传。

## 启动与停止

在 VS Code 中打开项目根目录，再新建 PowerShell 终端：

```powershell
cd frontend
npm.cmd run dev
```

打开终端实际显示的 Local 地址。默认通常是 http://localhost:5173/；如果端口被占用，地址可能改变。保持这个终端运行。

停止服务：回到运行服务的终端，按 Ctrl+C。

这里已经有 node_modules，因此本课不用重复安装依赖。在新电脑上通常要先执行 npm.cmd ci。

## 看懂目录

- frontend/src/App.vue：当前原型页面。
- frontend/src/main.js：创建并挂载 Vue 应用的入口。
- frontend/src/demo.js：模拟资源与预约数据。
- frontend/package.json：依赖声明和可运行命令。
- frontend/package-lock.json：锁定依赖版本，应提交到 Git。
- frontend/node_modules：安装后的依赖，不提交。
- frontend/dist：构建产物，不提交。
- output：计划、课程说明、导出的 Demo 等交付文件。

## 亲手做一个小修改

1. 打开 frontend/src/App.vue。
2. 搜索“找到你的下一处实验空间”。
3. 将它改成你自己的欢迎语并保存。
4. 切到浏览器，观察页面自动更新。这叫开发环境的热更新。
5. 在项目根目录的新终端中查看差异：

```powershell
git status
git diff -- frontend/src/App.vue
```

确认只改了预期文字，再保存版本：

```powershell
git add frontend/src/App.vue
git commit -m "调整实验室首页欢迎语"
git log --oneline -3
```

如果终端仍在 frontend 目录，先执行 cd .. 回到项目根目录。

## 理解 Git 的三个位置

工作区（正在编辑的文件） → git add → 暂存区（准备保存的修改） → git commit → 本地仓库（已保存的版本）。

git push 是把本地提交发送到已配置的远程仓库。尚未关联你的 GitHub 仓库时，不执行推送。

## 本课验收

你能说明：npm.cmd run dev 启动的是什么？保存 App.vue 后哪里发生变化？git add 和 git commit 各做什么？为什么 node_modules 不进入仓库？

下一课：从一个小型实验室列表开始学习 JavaScript 数组、对象和 Vue 模板，不要求先读懂完整原型。

## 当前学习进度

- 已检查 Node.js、npm、Python 与 Git 命令；Docker 的配置读取和 Compose 可用性仍需在使用 Docker 时解决。
- 已初始化 main 分支，首次本地提交为 `2bed365`。
- 已观察到 App.vue 的欢迎语改为“欢迎来到我的智能实验室预约系统”；浏览器是否热更新由用户实际观察确认。
- 当前 5 个前端文件有未提交改动，可见大量格式调整。未经完整核对，不把这些改动描述为只有欢迎语变化。
- 不自动暂存或提交用户的修改。下一步由用户检查差异、选择文件、完成提交。
- GitHub 关联与推送尚未在本阶段完成；当前练习不需要 Docker，也不新增业务功能，因此无需新增功能原型确认。

## 本轮学习：工作区、暂存区与本地仓库

可以把 Git 理解为三个位置：

```text
工作区：编辑器中正在修改的文件
   │ git add 指定文件
   ▼
暂存区：准备放进下一次提交的内容
   │ git commit
   ▼
本地仓库：有编号、有说明的历史版本
```

`git status --short` 的简短结果中，两列分别表示暂存区和工作区的状态。例如 ` M frontend/src/App.vue` 表示工作区已修改、尚未暂存；`M  frontend/src/App.vue` 表示修改已暂存。`??` 表示尚未被 Git 跟踪的文件。

`git diff -- 文件路径` 查看工作区相对于暂存区的修改；`git diff --cached -- 文件路径` 查看已经暂存、准备提交的修改。首次接触时，两种差异不要混淆。

### 为什么只改一句话，差异却很多？

Git 按文本行比较。将一行代码格式化为多行，或者修改缩进、逗号，也会被记录。改动行数很多，不等于新增了很多业务功能；但仍需检查，不可只凭格式变化判断没有逻辑改变。

本项目原型起初有不少长行，目前多个文件已经变成多行布局。这正适合练习区分文字变化、格式变化与业务逻辑变化。不要为了消除差异而执行不理解的恢复命令。

### 本轮练习命令

在项目根目录执行：

```powershell
git status --short
git diff --stat
git diff -- frontend/src/App.vue
```

若差异在分页器中显示，按空格向下翻页，按 q 退出，均不会修改文件。

确认 App.vue 中的修改符合预期后，只暂存这个文件：

```powershell
git add frontend/src/App.vue
git diff --cached --stat
git diff --cached -- frontend/src/App.vue
```

如果只有这一个文件被暂存，且内容已核对，再提交：

```powershell
git commit -m "调整首页欢迎语并整理页面代码格式"
git log --oneline -3
git status --short
```

此提交包含 App.vue 中所有已暂存修改，不只欢迎语。其他未暂存文件会保留在工作区，不会因为提交 App.vue 而自动进入该版本；因此提交后状态可能仍有修改，这是正常的。若暂存区另有文件，先停下来核对，不盲目执行提交。

## 已讨论知识与后续安排

- JS 与 TS：TS 在 JS 基础上提供类型检查；实际收到的数据仍需运行时校验。
- 前端与后端校验：前端及时提示填写问题；后端对实际请求的类型、规则和权限作最终检查。
- 上述内容已记录为项目知识索引，进入对应 JS、TS 和 FastAPI 阶段时结合实际代码展开。
- 当前待确认：浏览器标题是否更新、用户是否理解暂存与提交、是否完成本轮提交。

## 学习问答：D、?? 与中文文件名

用户已运行 git status --short，识别出 M 表示修改，并通过 git diff -- frontend/src/App.vue 找到了欢迎语变化。已掌握：status 用于查看文件状态，diff 用于查看具体内容差异。尚未据此确认浏览器热更新或提交已经完成。

### D 是什么意思？为什么出现旧学习文档？

` D output/lesson-01.md` 表示已被 Git 跟踪的旧路径在工作区中被删除，删除尚未暂存。这并不意味着旧内容已经从历史记录中丢失。

原因是助手将旧文档重命名并更新为 `output/01-开发环境与Git入门.md`，以符合一阶段一文档的命名约定。旧文件内容已迁入新文档并继续补充。未暂存时，Git 可以分别显示旧路径 D、新路径 ??；暂存两端后，Git 可能根据内容相似度显示为 R（重命名），也可能仍显示删除加新增。最终文件内容与路径正确最重要。

### ?? 是什么意思？

`??` 表示尚未跟踪的文件。当前包括新学习文档、开发约定和根目录的 .vscode 目录；不表示报错。编辑器配置需要先查看内容，再决定是否纳入版本，不直接全部提交。

### 为什么中文文件名显示为反斜杠数字？

Git 默认可能将非 ASCII 文件名以转义形式显示。这是显示形式，不代表真实文件名变成这些数字，也不是文件损坏。可仅对一次命令关闭转义：

```powershell
git -c core.quotepath=false status --short
```

这条命令不会修改文件，也不会永久修改 Git 配置。

### 状态与内容的区别

- git status --short：回答哪些文件改动了、是否暂存。
- git diff -- frontend/src/App.vue：回答这个文件的未暂存内容如何变化。
- git diff --cached -- frontend/src/App.vue：回答该文件已经暂存的内容如何变化。

下一步练习只暂存 App.vue，随后检查暂存区；暂不处理其他文件或文档重命名，不使用 git add . 将全部内容一次加入。

## 学习进度：已完成暂存，准备提交

用户已执行 git add frontend/src/App.vue、git add .gitattributes 和 git add --renormalize frontend/src/App.vue，并查看了暂存差异。

检查结果：暂存区目前有两个文件，新增 .gitattributes 与修改后的 App.vue；其余四个前端文件仍为未暂存修改，旧学习文档删除及新文档也未暂存。本轮未自动提交任何内容。git diff --cached --check 未报告空白错误。

### LF / CRLF 警告

LF 和 CRLF 是两种换行符表示。LF 常见于 Linux，CRLF 常见于 Windows。此前“LF will be replaced by CRLF”是 Git 在提醒换行转换，不表示 git add 失败或 Vue 语法错误。

当前 .gitattributes 内容为：

```gitattributes
*.vue text eol=lf
```

- *.vue：匹配 Vue 文件。
- text：按文本文件处理并规范化换行。
- eol=lf：检出这些文件时使用 LF。

这条规则只覆盖 .vue 文件，不代表其他 JS、CSS 或文档都已统一换行。

git add --renormalize frontend/src/App.vue 会按照当前属性规则重新规范化并暂存该文件的内容，不会替用户提交，也不会还原业务修改。

### 差异头部的读法

`--- a/frontend/src/App.vue` 表示比较的旧文件，`+++ b/frontend/src/App.vue` 表示新文件；a 和 b 是 Git 的比较标记，不是新增的目录。

`@@ -1,75 +1,1051 @@` 表示这个差异块涉及旧文件从第 1 行起的 75 行和新文件从第 1 行起的 1051 行。大量变化主要可以由原先长行展开为多行引起，仍需阅读后续差异核对真正的内容变化。用户贴出的部分是 diff 的开头，不是错误信息。

`No newline at end of file` 提醒配置文件最后一行没有以换行符结尾，不影响当前规则生效；后续编辑时可补齐，不应与 LF / CRLF 转换警告混淆。

### 下一步：亲手提交

核对两个暂存文件都要保留后，在项目根目录执行：

```powershell
git commit -m "统一Vue换行规则并调整首页欢迎语与格式"
git log --oneline -3
git -c core.quotepath=false status --short
```

普通 git commit 保存当前整个暂存区，因此本次包含两个文件。其他未暂存修改仍会保留，提交后 git status 不一定为空。此操作仅保存本地版本，不会推送 GitHub。

待用户执行并反馈后，再记录提交编号与是否成功。

## 本轮验收：首次亲手提交成功

用户已完成提交 `abd018f`：`统一Vue换行规则并调整首页欢迎语与格式`，包含 .gitattributes 与 App.vue 两个文件。git log 展示该提交位于 main 分支顶端，提交后的状态不再包含这两个文件，符合预期。

`HEAD -> main` 的含义：HEAD 指向当前检出的 main 分支；main 当前指向 abd018f。提交前一个版本为 2bed365。提交编号是历史版本标识，不需要背诵，也不是文件数量或版本序号。

提交不会自动处理未暂存文件。其余四个源码文件、文档重命名及新文档仍需分别整理。助手将四个源码文件在 HEAD 中的内容与当前内容使用相同 Prettier 配置格式化后作只读比较，结果全部一致；这是格式一致性检查，不代替运行验证，也没有修改源码或暂存区。

### 下一次练习：按目的整理提交

格式整理和学习文档应分别提交，便于阅读历史。先查看四个文件的差异；确认后只暂存这些文件：

```powershell
git add frontend/src/assets/css/global.css frontend/src/demo.js frontend/src/main.js frontend/src/router/index.js
git diff --cached --stat
```

预期暂存区只有这四个文件。核对后执行：

```powershell
git commit -m "整理前端样式与脚本格式"
```

文档后续单独整理。根目录 .vscode 尚未检查，不跟随批量加入；不建议此时使用 git add .。

阶段状态：已完成“检查状态 → 查看差异 → 指定文件暂存 → 本地提交 → 查看历史”。GitHub 推送、Docker 环境仍待后续学习。本次不代替用户执行新的提交。

## 格式整理提交已完成：521298e

已检查历史，用户完成 `521298e 整理前端样式与脚本格式`，四个前端文件不再出现在未提交状态中。

当前仅剩旧课程文档的删除、新阶段文档与约定，以及根目录 .vscode。git remote -v 没有输出，表示尚未配置远程仓库，未推送 GitHub。

根目录 .vscode/settings.json 中配置了 Prettier 为相关语言的默认格式化工具，以及保存时自动格式化。这能解释为什么保存时出现很多换行、缩进变化；.vscode 的扩展推荐等其他内容尚未在本轮审核，不将其混入文档提交。

### 保存学习文档与重命名

本轮选择以下三个路径，包含删除的旧文档和新增的两份文档：

```powershell
git add -A -- output/lesson-01.md "output/00-项目开发与学习约定.md" "output/01-开发环境与Git入门.md"
git diff --cached --stat
git commit -m "整理阶段学习文档与开发约定"
```

`-A` 将指定范围内的新增、修改和删除都加入暂存区；这里后面列出三个明确路径，不会将其他目录一并暂存。`--` 用于分隔选项和文件路径。带上旧路径后，其删除才会保存到新版本；旧文档仍存在于早期提交中。

下一步需要用户指定用于本项目的 GitHub 仓库地址，再学习 remote 和 push。参考项目 wzy654/lab-agent 不是已确认的目标仓库，不能将自己的练习推送到参考仓库。

## 创建 GitHub 空仓库

用户目前尚未创建本项目的 GitHub 仓库。本轮由用户在浏览器亲手创建，助手提供步骤，不代替用户创建或选择公开范围。

Git 是本地版本管理工具，GitHub 是托管远程仓库的平台。创建空的远程仓库不会自动上传本地文件，也不会修改本地项目。

1. 登录 GitHub，访问 https://github.com/new 。
2. Owner 选择自己的个人账号。
3. Repository name 建议填写 lab-reserve-system。
4. Description 可填“智能实验室预约系统：Vue 3 + FastAPI + MySQL + LangGraph，边干边学实践项目”。
5. Visibility：Private 表示私有，适合先自行学习；Public 表示公开，可用于展示。由用户选择，本轮推荐 Private，后续需要展示时再评估改为公开。
6. 保持空仓库：不添加 README，不选择 .gitignore 模板，不添加 License，不使用模板生成文件。因为本地已经有代码和提交，避免让远程先产生独立的初始化提交。
7. 其他设置保持默认，点击 Create repository。
8. 创建后看到 Quick setup 等提示，复制 HTTPS 仓库地址，形如 https://github.com/你的用户名/lab-reserve-system.git 。

不执行页面上用于新项目的 git init 或 echo 创建 README 命令；本地已有仓库。下一轮确认真实远程地址后，再讲解 git remote add origin 与 git push -u origin main。

本轮验收：用户返回新仓库地址；创建与推送的完成状态分别记录，不能混淆。

## 关联用户的 GitHub 仓库并首次推送

用户已提供目标仓库地址：`https://github.com/xiaoTong-ai/lab-reserve-system.git`。本节由用户亲手执行，提供地址不代表本地已经关联或完成推送。

在项目根目录执行：

```powershell
git remote add origin https://github.com/xiaoTong-ai/lab-reserve-system.git
git remote -v
```

`remote` 表示管理远程仓库；`add` 添加配置；`origin` 是为这个远程地址起的常用别名，并非固定语法要求。添加关联只修改本地 Git 配置，不会上传代码。

预期 git remote -v 显示同一地址的 fetch 和 push 两行，分别代表拉取与推送的用途，不是创建了两个仓库。

核对地址后执行：

```powershell
git push -u origin main
```

`push` 将本地 main 分支上远程尚无的提交发送到 origin；`-u` 为本地 main 设置上游跟踪关系，后续通常可直接 git push。推送只包含已提交历史，不会上传尚未提交的新文件或工作区修改；历史版本也会随推送进入远程，不仅是最新文件快照。

如出现浏览器认证，由用户本人完成登录与正常授权，不把密码、令牌或验证码发给助手。完成后回终端查看结果。GitHub HTTPS Git 操作不能简单用账户密码代替受支持的凭据认证。

首次推送常见输出包括 `[new branch] main -> main` 和设置跟踪关系的提示。验收方式：终端无错误、GitHub 页面刷新可见 README 和文件、git branch -vv 可见 main 跟踪 origin/main。看到 ahead/behind 或错误时应具体检查，不强制推送。

下一步等待用户执行反馈；若报 origin 已存在或远程已有独立提交，先查看 git remote -v 和错误，不重复初始化，不使用 git push --force。

## 首次推送已完成

用户已反馈三条命令的完整输出：远程 origin 指向 `https://github.com/xiaoTong-ai/lab-reserve-system.git`，git push 成功显示 `[new branch] main -> main` 与 `branch 'main' set up to track 'origin/main'`。

- `[new branch] main -> main`：将本地 main 分支成功推送到远程，并在远程建立 main 分支。
- 跟踪关系提示：本地 main 已设置上游为 origin/main，后续通常可直接 git push。
- Enumerating / Counting / Compressing / Writing objects：Git 在枚举、统计、压缩和传输内部对象，属于正常过程。55 个对象不等于 55 个文件。
- origin 是远程仓库别名；origin/main 是本地记录的远程 main 分支状态，通常随 fetch 或 push 更新，并非实时联网视图。

可由用户刷新 GitHub 仓库页面，确认文件与 README 展示。根据终端输出可确认推送成功，不将网页显示验证记录为已经完成。

### 后续日常循环

```powershell
git status
git diff
git add 明确的文件路径
git diff --cached
git commit -m "说明这次修改的目的"
git push
```

关联 origin 与设置上游属于初次配置，不需每次重复。git commit 保存到本地，git push 同步已经提交的历史。修改阶段文档后也需提交再推送才能同步；本轮补充的说明仍属于新的工作区修改，不能认为已经包含在刚完成的推送中。

本阶段 Git 基础操作链路已完成：查看状态、查看差异、指定文件暂存、本地提交、查看历史、关联远程与首次推送。并未据此认定所有 Git 知识已掌握。后续遇到分支、冲突与回退时继续结合任务学习。

下一阶段拟定为 JavaScript 与 Vue 实验室列表：先确认独立原型的具体范围，再进行正式源码修改。Docker 在数据库阶段进入实际操作；本轮没有新增功能代码。

## 学习问答：SSH 与功能分支

### 推送必须使用 SSH 吗？

不需要。SSH（Secure Shell）是一种安全连接与身份认证协议。GitHub 支持通过 HTTPS 或 SSH 访问仓库，两者都可用于安全传输 Git 数据。

本项目 origin 使用 HTTPS：`https://github.com/xiaoTong-ai/lab-reserve-system.git`，已成功推送。若使用 SSH，常见地址为 `git@github.com:xiaoTong-ai/lab-reserve-system.git`。更换访问方式不等于更换仓库，也不影响已有提交。

HTTPS 一般通过凭据管理器的浏览器登录或令牌等方式认证；SSH 通常用密钥对，公钥配置在 GitHub、私钥保存在本机。没有手动输入密码不表示没有认证，可能已有凭据被复用。本轮未检查认证机制，不断言用户实际使用了哪种凭据工具。当前无需为继续开发切换 SSH。

### 为什么功能开发要开分支？

分支可理解为指向某次提交、会随新提交移动的名字，不是把项目完整复制成另一份。功能分支让开发中的提交在合并之前不改变 main 的提交历史。main 保持经过验证的版本，需要依靠实际检查与合并规则，并非分支名称自动保证。

分支可用于隔离未完成的功能、独立试验不同方案、分别评审不同任务，以及让团队并行开发。分支不会自动发现 bug、避免所有合并冲突，也不会隔离数据库或 Docker 环境。未提交修改可能随分支切换带过去或阻止切换，切换前应先检查状态。

正确区分：push 是把提交传到远程对应分支，merge 是整合分支历史。新功能可以在未完成时持续推送到远程功能分支备份，验证后再合并到 main，不需要等做完才第一次推送。

后续功能采用轻量流程：原型确认 → 检查并整理工作区 → 从最新 main 创建 feature 分支 → 实现、学习、提交与推送 → 验证和查看差异 → 提交 Pull Request（PR，申请将功能分支合入 main） → 合并 → 本地更新 main。

示例命令仅用于理解，本轮不要求执行；实际操作前先处理已有文档修改：

```powershell
git switch main
git pull --ff-only
git switch -c feature/lab-list
# 功能实现后，暂存指定文件并提交
git push -u origin feature/lab-list
```

之后在 GitHub 发起 feature/lab-list → main 的 PR，检查并合并，最后本地执行 git switch main 与 git pull --ff-only。PR 合并前可按原型确认范围开展开发；合并步骤由教学实际进度推进。本轮仅解释，没有创建分支、SSH 密钥或修改远程配置。

参考：

- https://docs.github.com/en/authentication/connecting-to-github-with-ssh/about-ssh
- https://docs.github.com/en/get-started/git-basics/about-remote-repositories
- https://docs.github.com/en/get-started/using-github/github-flow

## 用户已理解：分支隔离代码，数据库需要另行隔离

用户已经能够用自己的话说明：新分支的提交和推送不会自动改变主分支代码；新分支运行程序后若修改了共享数据库，可能影响主分支代码的运行结果。此理解正确，已通过本轮口头理解检查。

需要保留的准确表述：Git 分支管理代码提交历史，不自动管理外部 MySQL 中的数据或表结构。切回 main 不会自动恢复数据库。若功能分支删除实验室记录，main 运行时也可能查不到；若删除 main 仍依赖的字段，main 运行时可能报错，但其代码文件本身没有因此变化。

推送功能分支与合并到 main 是不同操作。仅推送 feature 分支不会更新远程 main。切换前仍要检查未提交修改，因为工作区修改并不天然按分支隔离。

后续在 MySQL 与 Docker 阶段实际学习独立开发数据库、环境配置、数据卷与数据库迁移。仅使用 Docker 不代表数据已隔离：两个容器连接同一数据库或复用同一数据卷，仍可能共享数据。

当前状态：Git 基础理解可进入后续功能实践；共享资源隔离暂完成概念讲解，尚未进行 Docker / MySQL 实操。本轮仅更新知识文档，不创建功能分支或修改正式功能。

## 功能开发中的 Git 实践闭环

阶段 02 已实际完成 feature/lab-list 开发、提交、推送与 PR #1 合并，用户随后将本地 main 同步到 cf80fd8，HEAD -> main 与 origin/main 指向同一提交。具体提交与验收过程见 02-JavaScript与Vue实验室列表.md。

已实践的新知识：git switch main 切到本地主分支；git pull --ff-only origin main 获取远程更新，并只允许快进更新，若历史分叉则停止。GitHub 合并不会自动改变本地代码，必须同步。git log --oneline --graph 以图形显示分支汇合，合并后功能分支仍可保留，不需要再次合并或立即删除。

## 再理解 PR，以及如何贡献开源项目

用户完成了 PR 实操，但仍不理解 PR 概念，提出“开源贡献就是给别人的项目提 PR，具体是什么意思、怎么做”。本节补充概念，不将操作成功等同于概念完全掌握；本轮不向任何第三方发送 PR。

### PR 是什么？

PR（Pull Request）是平台上提议将某个来源分支的修改合入目标分支的协作记录，包含修改说明、提交、文件差异、评论、评审与检查。直观说法：“我做了这些修改，请检查，合适的话将它们合入你的目标分支。”

PR 不是 git pull 命令，也不是 push 的别名。commit 保存本地版本，push 上传分支提交，PR 提出合并并支持讨论，merge 才实际整合到目标分支。PR 可以针对自己的仓库，也可以跨 Fork 向别人仓库提出；目标不一定是 main，遵循项目约定。

本项目 PR #1 来源 feature/lab-list、目标 main，由同一个用户提出并合并。团队项目中常由别人评审；开源项目通常由维护者决定是否接受。提出 PR 不会自动改变目标分支，可能需要修改、等待或被关闭；关闭不一定意味着已合并，要看具体状态。

### 开源贡献与 Fork

开源贡献可包括文档修正、复现问题、测试、代码修复和新功能，并非只有 PR。提 PR 是提交可合并修改的一种常见方式。开始前阅读 README、CONTRIBUTING（若存在）及相关 Issue；较大改动先与维护者讨论，避免重复劳动。

没有原仓库写权限时，常用 Fork：在 GitHub 自己账号下创建与原项目关联的派生仓库。Fork 是 GitHub 上的仓库，clone 是将远程仓库下载到本地，两者不同。不会因为 Fork 就获得修改原项目的权限。

常见流程：

1. 在原项目页面点击 Fork，创建自己账号下的派生仓库。
2. clone 自己的 Fork 到独立本地目录，不在当前实验室系统目录内混建。
3. 创建 fix/xxx 或 feature/xxx 分支，作有实际价值且范围明确的修改。
4. 按项目要求验证，暂存指定文件、commit，然后 push 到自己的 Fork 功能分支。
5. 在 GitHub 创建跨仓库 PR：base repository 选原项目，base branch 按项目约定；head repository 选自己的 Fork，compare 选本次功能分支。
6. 写明解决的问题、修改内容与验证方式，关联已有 Issue（若相关），按项目模板填写。
7. 维护者评审后可能要求修改；继续在同一个来源分支提交推送，原 PR 自动更新。
8. 维护者决定是否合并，不擅自代表其承诺接受或合并。

origin 在此通常指向自己的 Fork。需要同步原项目时，可另外配置 upstream 指向原仓库，这两个名称都是别名。同步策略在实际贡献时再学习，本轮不更改实验室项目的 origin。

示意：原作者/project → Fork 到自己/project → 本地分支修改 → push 自己/project:fix/xxx → PR 到原作者/project 的目标分支。

参考：

- https://docs.github.com/en/pull-requests/reference/pull-requests
- https://docs.github.com/en/get-started/exploring-projects-on-github/contributing-to-a-project

参考文档：

- https://docs.github.com/en/repositories/creating-and-managing-repositories/creating-a-new-repository
- https://docs.github.com/en/migrations/importing-source-code/using-the-command-line-to-import-source-code/adding-locally-hosted-code-to-github
