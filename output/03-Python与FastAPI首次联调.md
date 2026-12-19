# 阶段 03：Python 与 FastAPI 首次联调

## 目标和当前状态

将 /labs 的实验室数据来源从前端数组替换为 FastAPI 接口响应，理解浏览器请求、Python 后端处理与 JSON 响应。已有搜索、开放筛选和详情继续使用接口返回的数据。

当前状态：用户已体验并明确确认加载状态和重试流程合理。进入 feature/lab-api 分支，已建立 Python 环境、实现 GET /api/health 与 GET /api/labs，现接入 Vue 的加载 / 失败 / 重试状态。尚未接入 MySQL；本阶段未提交合并，实际联调体验待用户验收。

## 原型与业务约定（待确认）

- 进入列表时请求实验室数据，等待期间显示“正在加载实验室”，避免闪现错误空列表。
- 成功后显示数据，再进行前端搜索和开放状态筛选；详情仍读取所选对象。
- 请求失败时显示明确提示及“重新加载”，不把网络失败误显示为“没有实验室”。
- 后端返回空数组时显示“暂无实验室”，与搜索无匹配分开处理。
- 请求过程中避免重复点击；正式实现设置超时并处理失败。
- 第一版后端仍返回四条演示数据，保持 40 / 28 人以及三种资源状态，暂不读写 MySQL，不开发登录和预约。
- 原型中场景选择和 JSON 预览仅用于教学演示，不是正式用户界面的产品功能；按钮均不请求真实网络。

## 本阶段接口草案

| 接口 | 用途 | 返回示例 |
| --- | --- | --- |
| GET /api/health | 验证后端可访问 | {"status":"ok"} |
| GET /api/labs | 获取实验室列表 | [{"id":1,"name":"智能计算实验室",...}] |

GET 表示读取数据，请求路径决定访问哪个接口。JSON 是前后端传输数据的文本格式，不是数据库。字段继续采用 id、name、location、capacity、status、description、unavailableReason（没有原因时可为 null），正式字段校验与响应结构会在实现时明确。

## 小步实现路线（确认后）

1. 保存并检查前阶段文档，在最新 main 基础上建立 feature/lab-api。
2. 检查 Python 实际路径与版本，建立 backend/.venv；项目使用单独依赖环境，不改变系统全局依赖。
3. 先学习运行一份短 Python 文件，再用 FastAPI 定义 /api/health；在接口文档中验证。
4. 学习 Python 字典、列表、函数、模块和返回值，实现 /api/labs 演示数据。
5. Vue 通过 Axios 请求后端，学习异步请求、加载状态、失败和重试，按实际配置解决跨域或开发代理。
6. 真实体验正常加载、后端停止时的失败、重新启动后的重试，以及响应为空的显示。保留已有搜索、筛选和详情。
7. 讲解完整数据流，用户完成一个独立修改，再做源码与资料提交、推送和 PR。

每轮只完成一小步。Docker 在下一步 MySQL 环境中实际使用；本阶段先理解 Python 进程和请求响应，之后容器化时再对照。

## 开始认识 Python

JavaScript 与 Python 是不同语言，但都能描述数据与操作数据。Vue 在浏览器里处理显示和交互；Python 在后端进程中处理请求和业务。

```python
lab = {"name": "智能计算实验室", "capacity": 40}
print(lab["name"])
```

Python 中这里的 lab 是字典，存放键和值。lab["name"] 读取键对应的值。print 将内容输出到终端，不会自动显示在 Vue 网页上。Python 不需要在这里写 JavaScript 的 const，普通字典也不使用 lab.name 读取键。

本轮只阅读，不要求立即安装或创建正式 Python 文件。确认原型后再实际运行，避免学习内容脱离功能。

## 预期数据流

Vue 发起 GET /api/labs → FastAPI 找到对应 Python 函数 → 函数返回列表和字典 → 后端生成 JSON 响应 → Axios 收到数据 → Vue 保存到响应式数组 → 列表、搜索和详情显示。

对比阶段 02：v-for、computed 等并没有被替代，变化的是初始数据怎样获得。Vite 仍负责前端开发服务，FastAPI 提供业务数据接口，两者是不同进程。

## 本轮待验收

体验成功、失败重试、慢速、空数据四种原型场景。用户确认前不实现正式接口。原型脚本检查与用户体验结果分别记录，不能认为模拟请求成功意味着 FastAPI 已接通。

## 原型确认与第一步：运行 Python

用户明确表示原型体验完成，状态与重试流程合理，授权继续。已检查 main 位于 cf80fd8，并从该版本创建 feature/lab-api。切换前工作区只有之前阶段笔记、新原型和 .vscode 等资料，没有源码冲突，这些改动保留在工作区；它们不因切换分支自动变成已提交记录。

本机 python 命令指向 D:\miniconda3\python.exe，版本 3.14.7。本轮使用此解释器创建 backend/.venv。FastAPI 及其依赖的实际兼容性在后续安装时验证，本次没有预先认定全部依赖可用。

### 虚拟环境是什么？

虚拟环境提供项目专用的 Python 解释器入口与依赖安装位置，避免将项目库都装进共享环境。它不会像 Docker 那样提供独立的操作系统环境，也不自动隔离数据库。可重新创建，不提交到 Git；根 .gitignore 已排除 .venv/。

创建命令（在根目录，仅创建一次）：

```powershell
python -m venv backend/.venv
```

python 启动解释器，-m 运行一个模块，venv 是 Python 标准库的虚拟环境模块，最后是目标目录。没有安装第三方包。

本项目先通过虚拟环境解释器的完整相对路径运行，不要求激活环境，避免 PowerShell 的脚本执行限制，也便于明确使用哪一个 Python。

### 运行示例

文件位于 output/python/01_lab_data.py。它是阶段学习示例，统一放在 output；后续真正的 API 源码放 backend。

在项目根目录的终端执行：

```powershell
.\backend\.venv\Scripts\python.exe output/python/01_lab_data.py
```

预期终端输出：

```text
实验室名称： 智能计算实验室
容纳人数： 40
资源状态： open
```

### 读懂最少语法

- lab = {...}：把字典赋给变量 lab，不写 JS 中的 const。
- Python 字典通过键值对保存数据；字符串键这里写引号。
- lab["name"]：读取键 name 的值。对本例的字典不使用 lab.name。
- print(...)：调用输出函数，参数用逗号隔开，默认在输出项之间加空格。
- #：单行注释。
- 本例语句末尾不需要分号。Python 的缩进会在后续函数、条件等代码块中有语义，本例花括号里的换行主要用于排版。

### 用户练习

先亲手运行一次，再把示例里的 capacity 从 40 改为 50，保存并重新执行同一命令。预期终端显示 50，但浏览器中的 Vue 实验室仍为 40，因为两者尚未通过接口连接。普通 Python 脚本不会因为保存而自行重跑；本例没有配置自动重载。

下一步待用户反馈输出与疑问，再写 /api/health 接口。不同时增加数据库、Docker 或登录。当前不代替用户提交 / 推送。

环境验证：venv 创建成功，sys.prefix 与 sys.base_prefix 不同，确认运行的是项目虚拟环境。示例执行成功，容量为 40、状态 open；工具捕获默认 Windows 编码时中文显示异常，使用 Python -X utf8 复核输出正常。若用户终端也出现乱码，可执行 `.\backend\.venv\Scripts\python.exe -X utf8 output/python/01_lab_data.py` 并检查终端编码，不应误认为字典内容损坏。git check-ignore 确认虚拟环境配置文件被忽略。尚未安装第三方依赖或实现接口。

## Python 练习通过：容量 50 与虚拟环境

用户反馈两次运行输出，确认容量从 40 变为 50，且实际示例文件已保存为 50。第一次用 python -u 运行，之后通过 activate.bat 激活环境，提示符出现 (.venv)，再用 python -u 运行得到 50。

- 激活环境主要调整当前终端的 PATH 等，使 python / pip 优先找到项目环境；不是重新安装 Python，关闭终端后通常需要重新激活。
- -u 表示让输出不缓冲，便于及时看到日志，不负责选择虚拟环境，也不表示自动重载。
- Windows CMD 可使用 backend\.venv\Scripts\activate.bat；PowerShell 的激活脚本形式不同。本项目也可直接用 .venv 中解释器的路径，无需激活。
- 可用 python -c "import sys; print(sys.executable)" 确认实际解释器，不能仅凭编辑器运行按钮推断。

## 第二步：第一个 FastAPI 接口

已在 backend/.venv 安装并记录直接依赖：FastAPI 0.168.3、Uvicorn 0.58.0。实际安装版本写入 backend/requirements.txt，pip check 无依赖冲突；此文件目前锁定两项直接依赖，不是所有间接依赖的完整锁文件。没有改动 Vue，也没有实现 /api/labs 或 MySQL。

安装复现命令（本次已安装，不必重复）：

```powershell
.\backend\.venv\Scripts\python.exe -m pip install -r backend/requirements.txt
```

首次沙箱内安装未获取到包，获得联网执行许可后，从环境已有的阿里云 PyPI 镜像安装成功。本次未修改用户镜像配置。

### 源码：backend/app/main.py

```python
from fastapi import FastAPI

app = FastAPI(title="智能实验室预约系统")


@app.get("/api/health")
def health():
    return {"status": "ok"}
```

- from ... import ...：从 fastapi 包导入 FastAPI。
- FastAPI(...)：创建应用实例，赋给 app；title 设置接口文档标题。
- @app.get(...)：将下面的函数登记为处理这个路径的 GET 请求；先理解为接口与处理函数的对应关系，装饰器原理以后再讲。
- def health():：定义名为 health、没有参数的函数。冒号引出函数体，下一行缩进不能随意去掉。
- return：将字典作为函数结果交给 FastAPI，由框架生成 JSON 响应；它不是 print 的终端输出。
- health 是函数名，/api/health 是对外路径，二者可以不同。

### 启动与访问

在项目根目录的终端运行：

```powershell
.\backend\.venv\Scripts\python.exe -m uvicorn app.main:app --app-dir backend --reload --reload-dir backend --port 8001
```

- Uvicorn 是运行应用的 ASGI 服务器；本轮先理解为负责监听端口、接收连接并调用 FastAPI 应用。
- app.main:app：导入 app/main.py 模块中的 app 对象。
- --app-dir backend：把 backend 加入模块搜索路径，所以在项目根目录也能导入。
- --reload 与 --reload-dir backend：开发时监听后端目录，源码变化后重启服务进程，不是前端 Vite 的局部热替换，不用于生产部署。
- --port 8001：使用 8001 端口；默认仅在本机监听。
- 服务保持运行，按 Ctrl+C 停止。不要用 python backend/app/main.py 代替本启动命令：单纯执行文件不会在本例自动启动监听服务。

浏览器打开 http://127.0.0.1:8001/api/health ，预期看到 {"status":"ok"}。接口文档地址 http://127.0.0.1:8001/docs ，可展开 GET /api/health，再用 Try it out 和 Execute 发起请求。首页 / 尚未定义，访问时 404 不代表 /api/health 坏了。

### 本轮排错与验证

初次验证 8000 端口出现 WinError 10048，表示地址已占用；没有终止未知原进程，改用 8001 启动成功。实际 HTTP 校验已通过：/api/health 状态码 200、JSON 为 {"status":"ok"}，/openapi.json 含该路由，/docs 返回 200。完成校验后只停止了助手本次启动的 8001 进程，让用户亲手在终端启动，不表示已验证用户浏览器文档界面的所有交互。

用户下一步验收：亲手启动服务，访问健康接口并反馈页面内容。此接口只证明当前后端能处理请求，不代表数据库健康或 Vue 已联调成功。本轮未提交或推送。

参考：https://fastapi.tiangolo.com/tutorial/first-steps/ 。

## 健康接口实操验收：浏览器与日志

用户提供运行截图：使用项目解释器启动 Uvicorn，8001 端口运行，访问 http://127.0.0.1:8001/api/health 显示 {"status":"ok"}，终端记录 GET /api/health 的 200 OK。确认本轮浏览器请求成功，尚未接入 Vue 或数据库。

截图也显示直接用 python -u 执行 main.py 后命令结束，再执行 Uvicorn 命令才启动服务。这符合当前代码：main.py 只创建应用并登记路由，没有自行启动监听服务器；-u 不会将普通脚本变成 Web 服务。

### 读懂终端请求日志

- GET：本次 HTTP 请求方法；浏览器地址栏访问接口通常发起 GET。
- /api/health：本次请求路径，匹配已登记路由。
- 200 OK：该请求成功处理。
- / 返回 404 Not Found：没有为网站根路径登记接口，不影响 /api/health。
- /favicon.ico 返回 404：浏览器尝试获取网站图标，但后端没有提供；不影响健康接口。
- 拼写不同的接口路径也可能 404；先核对地址与 @app.get 中的路径是否一致。
- Application startup complete：应用启动阶段完成，随后才处理请求。

404 指具体请求没有找到匹配资源 / 路由，不等于整个后端没有运行；已经能返回 404 也是服务器给出了 HTTP 响应。服务无法连接和服务器返回 404 是不同故障层次。

### 下一小练习：返回数据与自动重启

保持 Uvicorn 开发服务运行，将 health 的返回值改为：

```python
return {"status": "ok", "message": "后端已启动"}
```

保留函数体四空格缩进。保存后 --reload 会检测变化并重启服务进程；等启动完成，手动刷新 /api/health，预期 JSON 中出现 message。后端自动重启不会自动刷新已经打开的浏览器页面，与前端 Vite 热更新不同。

这里的 Python 字典由 FastAPI 转换为 JSON 响应，浏览器展示结果；print 只输出到终端，不能替代 return 发出此业务响应。status 是本例自定义的 JSON 字段，不等同于 HTTP 状态码 200，两者分别位于响应体与 HTTP 协议层。

当前练习待用户实际完成，不自动修改源码。用户熟悉返回值之后，再实现 GET /api/labs 并学习 Python 列表 / 字典组合。本轮不增加其他接口或提交代码。

## 理解确认：FastAPI、Uvicorn 与 --reload

用户已用自己的话正确概括：FastAPI 用于构建 Web 应用，Uvicorn 用于运行应用；使用 --reload 后，后端源码变化可触发自动重启，无需每次手动停启。

补充边界：--reload 是启动参数，不是独立命令；当前还配置 --reload-dir backend，仅对监听范围和匹配规则覆盖的文件变更作出反应，不保证所有配置或环境变量变更都自动生效。语法错误可能使重启后的应用无法正常加载，需要修正代码并看日志。该模式用于本地开发，正式部署不使用开发自动重载。

这个概念确认不等于用户已完成添加 message 字段并刷新页面的练习；该项仍等待实际结果，不自动修改 main.py。

## 返回值练习已验收，第三步：实验室列表接口

用户提供截图，浏览器 /api/health 响应已包含 status: ok 与 message: 后端已启动，确认其返回值修改生效。截图未独立展示完整重启过程，不将其描述为已经从日志观察到全部 reload 生命周期。

本轮保留用户添加的 message 字段，仅整理返回字典的排版；在 backend/app/main.py 添加 Python labs 列表及 GET /api/labs。四条演示数据与前端对应：容量 40、28、16、20，状态为两个开放、一个维护、一个停用；开放资源 unavailableReason 为 None。没有修改 Vue 数据来源或增加数据库。

### 列表与字典组合

```python
labs = [
    {"id": 1, "name": "智能计算实验室", "capacity": 40},
    {"id": 2, "name": "电子创新实验室", "capacity": 28},
]
```

这段为简化示例，源码实际有四条完整字段数据。Python 的 list 类似此前 JS 数组：[] 包住多项，索引从 0 开始，labs[0] 是第一项字典，labs[0]["name"] 读取第一间名称。len(labs) 获取数量，而不是 JS 的 labs.length。

### 接口怎样返回列表

```python
@app.get("/api/labs")
def get_labs():
    return labs
```

收到 GET /api/labs 时调用 get_labs，函数返回列表，FastAPI 将列表和内部字典转换为 JSON 响应。浏览器显示四个对象组成的 JSON 数组，不直接显示为 Vue 卡片。当前没有查询参数或后端筛选。

None 是 Python 的空值，JSON 响应中会变成 null；两者不要在源码中混写。unavailableReason 在 Python 字典中用引号作为键，暂沿用前端已有字段名，避免此轮增加字段转换。

教学脚本 output/python/01_lab_data.py 的容量已改为 50，但与 API 数据独立；修改该练习脚本不会修改后端接口，修改接口数据在前端接入前也不会改变 /labs 卡片。

### 用户下一步

保持 8001 的开发服务运行，等 reload 完成，访问 http://127.0.0.1:8001/api/labs ，应看到四条 JSON 数据。可打开浏览器“美观输出”方便阅读。然后可在 /docs 展开 GET /api/labs，尝试 Try it out → Execute。

本轮理解练习：labs[1]["name"] 与 len(labs) 分别得到什么？用户实际验证后继续讲解请求响应，并接入 Vue。当前不代替用户提交代码。

## 练习反馈：数量正确，索引需要巩固

用户回答 len(labs) 为 4，正确；回答 labs[1]["name"] 为“智能计算实验室”，需修正为“电子创新实验室”。当前列表第 0 项为智能计算，第 1 项为电子创新，第 2 项为精密测量，第 3 项为综合实践。

Python 与 JavaScript 本例索引都从 0 开始，索引 1 指第二项，不是第一个对象的 id: 1。id 是字典中的业务字段，列表索引是元素所在位置，二者不同，不应混淆。

labs[1]["name"] 分两步读：labs[1] 先取得第二项字典，再用 ["name"] 取它的名称。len(labs) 是总数 4，最后一项索引为 3，直接访问 labs[4] 会越界。

下一小练习：labs[0]["name"] 与 labs[1]["capacity"] 分别得到什么？等待用户反馈再记录索引已掌握；本轮不修改源码或增加功能。

## 索引练习已通过，第四步：Vue 请求后端

用户正确回答 labs[0]["name"] 为智能计算实验室，labs[1]["capacity"] 为 28，完成本次索引与字典键读取的理解练习。

本轮按照已确认的加载与重试原型接入 Vue，不改变数据中的 40 / 28 容量，也不增加数据库功能。

### 改动文件与职责

- frontend/src/api/labs.js：封装 Axios 请求 GET /api/labs，8 秒超时，返回 response.data。
- frontend/vite.config.js：开发代理，将 /api 请求转发到 http://127.0.0.1:8001。
- frontend/src/views/LabListView.vue：不再声明四条固定资源，改用 ref([]) 保存后端数据，并处理加载、失败、空数据、筛选无结果和重试。
- frontend/package.json 与 package-lock.json：安装 Axios 后保存依赖变更。

Axios 是发送 HTTP 请求的库，不是后端框架。response 是含状态码、响应头等信息的响应对象，response.data 才是后端返回的数据。

### 完整数据链路

浏览器中的 Vue → Axios GET /api/labs → Vite 开发代理 → FastAPI 8001 → get_labs 返回 Python 列表 → JSON 响应 → Axios 的 response.data → labs.value → computed / v-for / 详情。

开发代理让浏览器请求前端服务的同源 /api，再由 Vite 转发，当前无需额外开放后端 CORS。该代理仅用于 Vite 开发服务，不代表生产部署已完成；生产反向代理在部署阶段配置。Vite 的 proxy 不会在 npm run build 后自动成为后端服务。

### 先理解核心几行

```javascript
const labs = ref([])

async function loadLabs() {
  const data = await fetchLabs()
  labs.value = data
}

onMounted(loadLabs)
```

以上省略加载状态与异常处理，实际源码包含完整分支。[] 表示首次尚无数据；async 将函数声明为异步函数；await 等待请求完成后再继续执行当前异步函数，不会卡住整个浏览器；onMounted 安排页面组件挂载后执行加载。不要求一轮掌握 Promise 全部细节。

labs 已由普通数组改为 ref，脚本筛选要用 labs.value.filter；模板中的 labs.length 仍利用自动解包。收到响应后给 labs.value 赋数组，触发 Vue 更新，不需要重新保存源码。

### 实际状态处理

- 首次 loading 为 true，显示加载中，不闪现“暂无实验室”。
- 请求成功后检查响应体是否为数组，写入 labs.value；目前只做数组检查，不是完整字段校验。
- try 中执行请求；失败进入 catch，清空数据并显示明确提示，控制台保留错误供排查。
- finally 无论成功失败都会结束 loading。
- 空数组显示“暂无实验室”；有数据但筛选结果为空则显示搜索提示。
- 加载期间不显示重试按钮；点击重试后立即切到加载界面，避免连续点击重复请求。
- 重新请求前清空选中的详情，搜索词和开放筛选保留。

### 运行与验收

前后端使用两个终端。后端保持 8001 上的 Uvicorn 运行；前端在 frontend 目录运行 npm.cmd run dev。修改 Vite 配置通常会自动重启开发服务；如果未重启，用户可在对应前端终端 Ctrl+C 后重新运行。不要重复启动同一项目多个 Vite 进程。

访问 http://localhost:5173/labs（端口以实际为准），检查四条数据、搜索筛选与详情仍正常。再将后端 main.py 第一条 capacity 从 40 改成 45，等后端 reload 完成后手动刷新 Vue 页面，若出现 45 人即可验证页面确实来自后端。本次修改作为用户练习，助手不提前代改。

失败重试练习：用户可在自己的后端终端 Ctrl+C 停止后端，刷新 Vue 页查看错误；重新启动后端，再点击“重新加载”，应恢复列表。助手不停止用户的进程。空数组与慢速场景在用户需要时单独控制测试，不为演示永久加延迟或开后门接口。

这轮先验收真实数据链路，再分步讲解 async / await、onMounted 和 try / catch / finally。原型演示成功与真实联调成功分开记录。

本轮验证记录：Axios 安装最初因 npm 用户缓存写入权限失败，授权后安装成功。前端格式检查与构建成功；直接访问 8001 的 /api/labs 及通过现有 Vite 5173 的 /api/labs 均返回 HTTP 200、四条记录和预期容量。此结果验证真实后端与开发代理链路，不等同于浏览器页面各状态已验收；后端暂停重试、空数组和慢速 UI 仍待用户体验。构建保留原整体 Demo 导致的大包提示，本轮未扩大到性能重构。

## 容量修改验证：接口已显示 45，Vue 卡片待确认

用户表示智能计算实验室 capacity 已从 40 改为 45，并提供包含四条 JSON 对象的截图，其中首条 capacity 为 45。确认后端响应已更新；截图是接口数据视图，没有展示 Vue 卡片，因此尚不据此记录页面联调验收通过。

下一操作：保持前后端运行，打开 http://localhost:5173/labs（不是 /api/labs），手动刷新后检查智能计算实验室卡片是否显示 45 人。这个步骤用于验证 API 响应进入 Vue 响应式数组并完成渲染。若未显示，先确认实际前端端口和访问路径，再排查请求，不急于修改代码。

## 联调链路验收通过：从请求到卡片

用户明确反馈 Vue 页面显示 45 人，并提供卡片截图，确认“后端改为 45 → 接口响应为 45 → Vue 卡片为 45”的真实数据链路通过。当前只是读取接口联调完成，失败重试等剩余状态仍按各自实际反馈记录。

### 请求与响应时序图

```mermaid
sequenceDiagram
    actor User as 用户
    box 浏览器内运行
        participant Vue as Vue 页面
        participant Axios as Axios 请求代码
    end
    participant Vite as Vite 开发服务器 5173
    participant API as Uvicorn + FastAPI 8001
    User->>Vue: 打开 /labs 页面
    Note over Vue: 组件挂载，onMounted(loadLabs)
    Vue->>Vue: loading=true，显示加载中
    Vue->>Axios: await fetchLabs()
    Axios->>Vite: GET http://localhost:5173/api/labs
    Vite->>API: 代理转发 GET /api/labs
    Note over API: 匹配路由，调用 get_labs()
    API->>API: return labs，将 Python 列表转换为 JSON 响应
    API-->>Vite: HTTP 200 + JSON 数据
    Vite-->>Axios: 返回后端响应
    Note over Axios: 得到响应对象，response.data 为 JS 数组
    Axios-->>Vue: return response.data
    Vue->>Vue: labs.value=data，finally 结束 loading
    Note over Vue: computed 筛选，v-for 渲染
    Vue-->>User: 显示四张卡片，其中一间为 45 人
```

图中“打开 /labs”概括了初始 HTML / JS 加载，后续箭头聚焦独立的数据请求。Vue 和 Axios 在浏览器内执行，Vite 与 Python 后端是本机的两个服务进程。Uvicorn 负责承接网络请求并运行应用，FastAPI 负责路由、调用处理函数和生成响应。

### 对应文件逐步阅读

1. router/index.js 将前端路径 /labs 对应到 LabListView.vue。
2. LabListView.vue 中 onMounted(loadLabs) 安排组件挂载后加载；初始化 labs 为 ref([])，loading 为 true。
3. loadLabs 调用 await fetchLabs()，等待当前请求结果；等待只暂停这个异步函数的后续执行，不冻结整个浏览器。
4. api/labs.js 中 axios.get('/api/labs', { timeout: 8000 }) 发起读取请求。相对路径沿用页面所在站点，因此浏览器实际先访问 5173。
5. vite.config.js 中 /api 代理将请求转到 8001，路径仍为 /api/labs，当前没有 rewrite 删除前缀。
6. backend/app/main.py 中 @app.get('/api/labs') 匹配请求，调用 get_labs()；return labs 返回 Python 列表，列表项为字典。
7. FastAPI 生成 JSON 响应。网络中传递的是 JSON 文本；Axios 在当前默认配置下将其解析为 JavaScript 数组 / 对象，并放到 response.data。
8. fetchLabs 返回 response.data；loadLabs 检查是否数组，赋给 labs.value。这里只检查顶层数组，未做完整字段模式校验。
9. filteredLabs 重新计算关键词和开放状态条件；finally 将 loading 设为 false，界面切换到结果区域，v-for 生成卡片。模板读取每项 capacity，故显示 45 人。

### 一条数据经过的形态变化

```text
Python 字典：{"capacity": 45, "unavailableReason": None, ...}
    ↓ FastAPI 生成响应
JSON 文本：{"capacity": 45, "unavailableReason": null, ...}
    ↓ Axios 解析响应
JavaScript 对象：{ capacity: 45, unavailableReason: null, ... }
    ↓ 保存到 labs.value，computed 与模板读取
DOM / 页面文字：45 人
```

不是 Python 对象直接跨进程传给 JavaScript；双方通过约定的 JSON 数据结构交流。当前 GET 请求没有携带一份实验室 JSON 请求体，列表 JSON 是响应内容。

### 路径与端口不要混淆

| 地址 | 用途 |
| --- | --- |
| http://localhost:5173/labs | Vue 页面，用户看到卡片 |
| http://localhost:5173/api/labs | 浏览器发起的数据请求，由 Vite 开发代理转发 |
| http://127.0.0.1:8001/api/labs | FastAPI 真实接口，直接访问会显示 JSON |

开发代理只在开发服务运行时生效；它不是数据库，也不是生产部署完成的标志。将来部署需要单独配置服务器代理或接口地址与跨域。

### 本地交互与网络请求的边界

进入页面和点击重新加载会请求后端；输入关键词、切换仅看开放、点击查看详情，当前都只使用已经获取的前端数据，不会每次重新请求。后端源码改动并自动重启后，也不会主动将新数据推到已经打开的 Vue 页面；用户刷新页面或重试请求，才能再次获取。

### 错误链路

连接失败、非成功响应或超时会使 await fetchLabs() 抛出错误，loadLabs 的 catch 清空 labs 并设置 loadError，finally 结束 loading，模板显示失败与重试。成功返回 [] 则显示“暂无实验室”；成功返回非空数据但搜索无匹配，显示“没有找到匹配的实验室”，三者不混用。

### 在浏览器亲自观察一次

1. 打开 Vue 的 /labs 页面，按 F12，选择 Network / 网络。
2. 保持面板打开并刷新，筛选 api/labs 请求。
3. 查看 Request URL：通常是前端站点的 /api/labs，而不是直接 8001，这是代理在工作。
4. 查看 Request Method 为 GET、Status Code 为 200。
5. 在 Response / Preview 中确认第一项 capacity 为 45，再对照页面卡片。
6. /labs 是页面请求，/api/labs 是数据请求，观察时分清二者。

此步骤作为后续学习建议，尚未记录用户已实际打开 Network 面板。所有流程以本轮读取的实际源码为依据，没有加入不存在的 MySQL、登录或 Agent 环节。

## 理解澄清：前后端分离不等于两台服务器

用户概括“前端占一个服务器、后端占一个服务器，由 Vite 转发用户请求，后端业务函数处理”。这个描述符合当前本地开发中的接口请求链路，但不是前后端分离的定义或唯一部署方式。

前后端分离的核心是职责与接口边界：前端负责页面、交互和请求数据，后端负责接口、业务规则、权限以及数据访问，双方通过约定接口交流。部署在一台机器还是多台机器，是另一个问题。

当前同一台电脑运行两个开发服务进程：Vite 监听 5173，Uvicorn / FastAPI 监听 8001。不同端口不表示两台物理机器。服务器一词有时指机器，有时指提供服务的软件进程，本项目当前描述应明确指服务进程。

浏览器先向 Vite 获取页面与前端代码；Vue 和 Axios 的代码随后在浏览器中执行。浏览器访问前端页面的请求由前端服务处理；只有匹配代理规则的 /api 请求转发到后端，不是所有用户请求都转发。

Vite 代理是开发环境中的一种选择。也可由浏览器直接访问后端地址，此时跨源请求需正确配置 CORS；部署时还可由反向代理将页面与 API 路径统一暴露在一个域名下。生产前端通常先构建为 HTML / JS / CSS 等静态资源，由 Web 服务器或静态托管提供，不要求一直运行 Vite 开发服务。部署示例不代表当前已配置。

用户当前应掌握的准确表述：“我们在本机启动两个开发服务，浏览器中的 Vue 通过接口获取后端数据；当前开发配置由 Vite 将 /api 请求转给 FastAPI，后端执行函数并返回 JSON，前端再更新页面。”本轮仅解释和记录，不改动代理或部署配置。

## 理解确认：本机、服务进程与端口

用户已准确概括：本机运行前端和后端服务，分别通过不同端口访问。可将其作为当前系统的简化模型：localhost:5173 为前端开发入口，127.0.0.1:8001 为后端接口入口；localhost / 127.0.0.1 在本例都指本机，但不同主机名与端口仍属于不同 origin。

术语补充：服务进程“监听”某个地址和端口，浏览器据此连接。不能泛化成端口与进程永远一一对应；例如 Uvicorn --reload 会有监听源码变化的辅助进程，所以操作系统内实际进程数可能多于两个。现阶段关注两个服务入口即可，不要求立即掌握进程管理细节。

## 下一实操：失败提示与重新加载

用户确认理解本机、进程与端口后，进入已确认原型中的真实失败重试验收。本轮不修改源码，也不由助手终止用户进程。

### 操作步骤

1. 保持前端 Vite 运行，打开 http://localhost:5173/labs 。
2. 在运行 Uvicorn 的后端终端按 Ctrl+C，等待服务退出；不要停止前端终端。
3. 刷新 Vue 页面，触发新的列表请求；仅停后端但不发起新请求时，已有卡片不会自动消失。
4. 预期先进入加载，随后显示“实验室加载失败”与“重新加载”按钮。失败可能立即出现，不一定等满 8 秒；8 秒是 Axios 配置的超时上限行为，不是每次必等的延迟。
5. 在项目根目录重新执行后端启动命令，等 Application startup complete：

```powershell
.\backend\.venv\Scripts\python.exe -m uvicorn app.main:app --app-dir backend --reload --reload-dir backend --port 8001
```

6. 回到错误页面，不刷新，点击“重新加载”，预期恢复四张卡片，智能计算为 45 人。

后端恢复不会主动通知错误页面自动重试；当前代码由点击重新加载发起新请求。测试无数据库写入或真实预约副作用，不需要增加任何模拟故障接口。

### 理解实际异常处理

```javascript
try {
  const data = await fetchLabs()
  if (!Array.isArray(data)) {
    throw new Error('实验室接口没有返回数组')
  }
  labs.value = data
} catch (error) {
  labs.value = []
  loadError.value = '实验室加载失败，请确认后端服务已启动后重试。'
  console.error('获取实验室列表失败：', error)
} finally {
  loading.value = false
}
```

- try：尝试请求、检查和保存数据，成功就继续，不会进入 catch。
- catch：接住请求失败或数组检查抛出的错误，设置用户可见的错误提示并记录控制台日志。
- finally：无论成功失败，都结束加载。否则失败后可能一直显示“正在加载”。
- 当前 loading 的设置发生在请求前；重试调用同一个 loadLabs，先清除旧错误再进入加载。

### 三种结果再次区分

请求失败 → 错误提示和重试；成功但响应为空数组 → 暂无实验室；成功且有数据但被筛选全部排除 → 无匹配并可清除筛选。这三条路径分别验证，不能用其中一个证明另外两个。

本轮等待用户反馈两个观察：停止后端并刷新是否显示失败；重启后端后点击重试是否恢复。尚未记录为已通过。

## 失败重试实操通过，继续验证空数据

用户明确反馈：停止后端并刷新后出现失败提示，重启后点击重试恢复列表。真实失败 → 错误显示 → 再次请求 → 恢复数据链路已完成用户验收，不仅是原型模拟。

### 下一步：成功响应但数组为空

本轮由用户暂时修改已经确认的列表接口返回值，不增加新接口或业务功能，也不由助手提前修改源码。

1. 在 backend/app/main.py 的 get_labs 中，将 return labs 临时改为 return []。
2. 保持服务运行，保存并等 reload 完成；刷新 Vue 的 /labs 页面。
3. 预期显示“暂无实验室”与“重新加载”；请求成功，通常为 HTTP 200，但列表没有元素。
4. 把代码还原为 return labs，保存并等启动完成。
5. 点击页面的“重新加载”，预期四张卡片恢复，容量仍为 45 / 28 / 16 / 20。

不要删除 labs 变量或四条记录，不修改健康接口，不把临时空响应作为最终实现提交。浏览器若访问 8001/api/labs，测试时会看到 []；Vue 页则将空数组转换为友好的“暂无实验室”。

### 为什么不显示加载失败？

[] 是合法数组：Array.isArray([]) 为 true，接口仍成功响应，try 正常保存 data，catch 不执行；finally 关闭加载状态。模板发现 labs.length === 0，渲染“暂无实验室”。

相比之下，搜索没有匹配时原 labs 仍有四条，仅 filteredLabs.length 为 0，所以会显示搜索无匹配提示。请求成功、数据是否为空、筛选是否命中是三个不同层次。

下一步待用户实际反馈空状态与还原结果，再记录验收通过。本轮不改动源码、不提交或推送。

## 空列表实验完成，返回值已还原

用户反馈已完成模拟并理解请求成功但结果为空；代码检查确认 get_labs 已还原为 return labs。用户没有逐项提供恢复后截图，本轮记录为实验完成及源码还原，不额外声称已观察到所有界面。

措辞澄清：成功返回 [] 表明这次请求正常完成且返回结果没有元素，不足以证明整个后端、整个数据库都没有数据。本次四条演示记录仍在 labs 中，只是接口临时不返回它们；当前也没有真实数据库。未来权限或筛选条件也可能使某次查询返回空结果。

## 读懂请求代码：async 与 await

以 frontend/src/api/labs.js 为准：

```javascript
export async function fetchLabs() {
  const response = await axios.get('/api/labs', { timeout: 8000 })
  return response.data
}
```

axios.get 会启动请求并返回 Promise。先将 Promise 理解为“代表未来成功结果或失败原因的对象”，不是已经取到的实验室数组。async 声明异步函数，调用此函数也得到 Promise；函数里的 return response.data 会让该 Promise 以这份数据成功完成。

await 暂停当前异步函数的后续执行，等 Promise 成功后取出结果；若失败，则按抛出错误处理。等待不是冻结整个浏览器，也不是把发出的请求变成同步网络请求。

fetchLabs 内部的 await 等 Axios 返回响应对象，再读取 response.data。组件 loadLabs 中的 const data = await fetchLabs() 则等待请求封装函数提供数组，再执行 labs.value = data。两处 await 位于不同函数边界，不会发出两次请求。

如果在组件中省略 await，data 会是 Promise，当前 Array.isArray(data) 检查就不会通过。不要将 Promise 当作已取得的数组使用。若请求失败，当前代码不会继续正常赋值，而是进入 catch，最后执行 finally。

本轮纯讲解，不改源码。理解问题：正常成功时，接口还没返回，labs.value = data 会先执行吗？等待用户回答后记录是否掌握。

## await 理解通过，继续认识 onMounted

用户正确回答：不会提前执行，需要 await 等到返回结果之后再执行后续代码。该结论适用于当前异步函数的正常成功路径，不是阻塞整个浏览器；失败会转入 catch，而不是继续正常赋值。

### 为什么进入页面就会请求？

```javascript
onMounted(loadLabs)
```

onMounted 是 Vue 的生命周期钩子注册函数。本组件挂载后，Vue 调用注册的 loadLabs 回调。先理解为“组件已经插入页面后，开始加载它需要的数据”，不等于所有图片等资源均加载完毕。

这里传入 loadLabs 函数本身；loadLabs() 则表示现在调用函数。不能把当前写法随意改为 onMounted(loadLabs())，否则传入的是调用结果（本例 Promise），不是预期的回调函数。

当前初次进入 /labs 或刷新页面导致组件重新建立，会挂载并请求。单纯输入关键词或切换开放筛选只改变响应式状态并触发 computed，不会因此重新挂载组件或再次触发 onMounted。正常切走该路由再回来会建立新的页面组件并请求；更复杂缓存场景以后再学习。

onMounted 不是每次页面更新都运行的钩子。重试按钮调用 loadLabs 也不依赖重新挂载：同一个加载函数可由挂载回调和用户点击分别调用。

理解练习：列表已加载后，在搜索框输入“电子”，是否会因为 onMounted 再发起一次 /api/labs 请求？为什么？待用户回答后继续记录。本轮不改源码。

## 待巩固：挂载与数据更新的区别

用户明确表示不知道如何回答上述问题，不清楚是否再次请求。记录为尚未理解，不能因为前面 await 题目回答正确就推定生命周期已掌握。

直接答案：在当前代码中，不会因为输入“电子”再次请求 /api/labs。第一次进入页面，组件挂载 → onMounted 调用 loadLabs → 请求接口 → 四条数据保存进浏览器中的 labs。随后输入“电子”，v-model 修改 keyword → computed 从已有 labs 中筛选 → Vue 更新卡片，链路中没有调用 loadLabs 或 fetchLabs。

“更新卡片”不等于“销毁并重新建立整个页面组件”。onMounted 不是监听任意数据变化，也不是每次界面变化都会执行。是否发请求取决于代码是否调用请求函数；以后若主动给搜索添加请求逻辑，行为可以不同，因此不泛化成所有搜索都不发请求。

提供观察练习，而非继续要求用户猜答案：打开浏览器 Network，清空已有请求，输入“电子”，查看是否出现新的 /api/labs。再刷新页面作对照，刷新应重新触发该请求。实际观察结果尚待用户反馈，未记录已掌握。

## 概念纠偏：挂载的目的不是请求数据

用户追问“组件挂载是为了向后端发送请求吗？没有数据时请求都需要挂载吗？”，说明前一轮将请求放在 onMounted 的项目用法与生命周期本身混淆，需先解释，暂不追加更复杂钩子。

直接结论：都不是。挂载是 Vue 将组件初始渲染得到的界面结构放入页面的生命周期过程，onMounted 用来注册挂载完成后要执行的回调。组件可以只显示静态内容或已有数据，一次请求也不发。发送请求是程序主动调用 HTTP 客户端的独立操作，可以由挂载回调、按钮点击等不同入口触发。

当前代码只是在“首次挂载完成”这一时机调用 loadLabs，便于用户进入页面后自动获取一次数据；这是开发者安排，不是所有 Vue 组件的强制行为。也不是所有数据请求都只能放在 onMounted。

对照已经体验过的重试：onMounted(loadLabs) 负责进入页面时调用；错误区 @click="loadLabs" 负责点击时再次调用。同一组件保持挂载，只要点击重试即可请求，不需要刷新或重新挂载。

推荐以两个不同问题区分：组件挂载回答“组件的界面是否已放入页面”，HTTP 请求回答“是否向服务端获取数据”。当前代码把两者通过一个回调连接，不应把它们当作同一个动作。

本轮仅纠偏并记录，等待用户消化，不以反复猜题代替解释，不新增功能或改源码。

## 用户确认理解，进入 Network 实操

用户表示已理解组件挂载不等于发送请求。记录为概念解释后的用户确认，网络行为仍需以实际面板观察巩固。

本轮不改代码，要求在 Vue 的 /labs 页面打开开发者工具 Network，筛选 api/labs 后刷新页面，查看请求 URL、GET 方法、200 状态、响应 JSON 中首条 capacity: 45。请求 URL 以实际前端端口为准，当前预计 localhost:5173/api/labs，虽然真实后端监听 8001，但浏览器请求先经 Vite 开发代理。

再清空请求列表，输入“电子”并切换“仅看开放”，预期不会出现新的 /api/labs 请求，因为仅更新 keyword / openOnly 和本地 computed。这里清空的是 Network 面板显示记录，不删除业务数据，也不会清除浏览器中的 labs。

面板中可能同时出现前端模块、图标、开发工具连接等其他请求；筛选 api/labs，避免把无关请求误认为重复的业务数据请求。若实际结果不符，先查看具体请求及触发原因，不直接改代码或假定故障。

待用户反馈两个观察：刷新时是否看到 GET /api/labs 和响应 45；只输入搜索词时是否新增列表接口请求。完成后整理阶段验收与 Git 提交，不跳过未验证事项。本轮没有替用户开启浏览器、运行请求或提交文件。

## Network 实操通过与阶段提交检查

用户明确反馈看到了 200 响应，搜索与切换筛选没有出现新的 /api/labs 请求；提供截图中 Preview 有四个对象，第一项 capacity 为 45，Vue 卡片也显示 45。确认首次请求与前端本地筛选行为符合预期，并以观察巩固 onMounted 与响应式更新的区别。

阶段实操已完成：运行 Python 字典示例、修改容量为 50、启动 FastAPI 健康接口、添加 message、返回 Python 列表、修改接口容量为 45、Vue 真实请求展示、后端停止后的失败与恢复重试、临时空列表实验及还原、Network 对照观察。慢速加载在原型中体验过，真实网络限速下 UI 尚未单独验收，不写成全量测试通过。

检查时分支为 feature/lab-api，仍指向 cf80fd8，表示本阶段尚无新提交。pip check 无依赖冲突，git diff --check 无错误；实际从后端 8001 与 Vite 5173 分别请求 /api/labs，均返回四条资源、首条容量 45、唯一 id 与合法状态。此前前端构建已通过，本轮没有为相同源码重复构建。

### 本阶段代码按职责导航

| 文件 | 职责 |
| --- | --- |
| backend/app/main.py | 两个 GET 接口与暂存内存的实验室数据 |
| backend/app/__init__.py | 标记后端应用包 |
| backend/requirements.txt | 当前测试通过的直接依赖版本 |
| frontend/src/api/labs.js | Axios 请求与读取 response.data |
| frontend/src/views/LabListView.vue | 挂载加载、状态、筛选与卡片详情 |
| frontend/vite.config.js | 开发时 /api 转发到后端 |
| frontend/package.json、package-lock.json | 记录 Axios 及锁定依赖安装信息 |

### 用户下一步：暂存、检查和保存功能代码

```powershell
git add backend/app/__init__.py backend/app/main.py backend/requirements.txt
git add frontend/src/api/labs.js frontend/src/views/LabListView.vue frontend/vite.config.js frontend/package.json frontend/package-lock.json
git diff --cached --stat
git diff --cached --check
```

预期八个源码 / 配置文件，不能包含 .venv、__pycache__、node_modules 或 .vscode。按明确路径暂存可避免混入缓存与个人编辑器配置。检查后：

```powershell
git commit -m "接入FastAPI实验室接口与前端加载重试"
git push -u origin feature/lab-api
```

第一次推送此分支设置上游；不会改变 main。学习资料作为下一次独立提交，再走 PR。当前尚未替用户执行暂存、提交、推送或创建 PR，等待实际输出后记录编号。

## 功能提交已推送：86e6937

已检查用户完成 `86e6937 接入FastAPI实验室接口与前端加载重试`，位于 feature/lab-api，跟踪 origin/feature/lab-api 且没有显示领先或落后。main 仍为 cf80fd8，尚未因推送功能分支发生变化。

### 单独提交阶段资料

本次资料包括前两阶段补充、第三阶段主文档、已确认加载原型及 Python 练习脚本，共五个明确路径：

```powershell
git add "output/01-开发环境与Git入门.md" "output/02-JavaScript与Vue实验室列表.md" "output/03-Python与FastAPI首次联调.md" "output/prototypes/03-接口加载与重试.html" output/python/01_lab_data.py
git diff --cached --stat
git diff --cached --check
git commit -m "沉淀Python与FastAPI联调学习资料"
git push
```

stage 01 / 02 的补充记录仍在本轮工作区，因此一起纳入资料提交；不加入 .vscode。git push 复用当前功能分支已配置的上游。

### 创建本阶段 PR

入口：https://github.com/xiaoTong-ai/lab-reserve-system/pull/new/feature/lab-api 。确认目标 main、来源 feature/lab-api。PR 建议标题“接入 FastAPI 实验室接口与前端加载重试”。

描述可按以下内容填写：

```markdown
新增 FastAPI 健康检查和实验室列表接口，将 /labs 的数据来源改为后端响应，保留搜索、开放筛选与详情；增加加载、失败重试和空数据提示，通过 Vite 开发代理完成联调。

同步 Python 练习、确认原型和阶段学习记录。

验证：前端构建与 Python 依赖检查通过；已体验正常请求、后端停止后的失败重试、空列表和还原，并在 Network 确认前端筛选不重复请求。尚未接入 MySQL，也未配置 GitHub 自动化检查。
```

先查看 Files changed 与提交范围，再创建 PR，用户提供链接后逐步检查和合并。本轮不替用户创建 PR，不提前声称已合并或已验证未做的真实慢速加载场景。这个流程是对上一阶段 PR 操作的复习，暂无新 Git 命令。
