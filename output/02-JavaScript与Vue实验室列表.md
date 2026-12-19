# 阶段 02：JavaScript 与 Vue 实验室列表

## 目标与当前状态

通过实现一个最小实验室列表，学习 JavaScript 的变量、字符串、数字、对象、数组，以及 Vue 的插值、列表渲染、输入绑定和事件。

原型 `prototypes/02-实验室列表.html` 已获得用户明确确认，现进入 feature/lab-list 分支分步实现。原型用浏览器原生 JavaScript 演示交互，正式功能使用 Vue。本阶段不直接覆盖整体 Demo；当前已实现列表、名称 / 位置搜索、开放筛选和详情。前三项已由用户实际验证，详情等待验收与代码学习，整个阶段尚未提交合并。

## 本功能的范围

- 查看四间示例实验室的名称、位置、容量、开放状态和简介，覆盖开放、维护中、已停用三种状态。
- 按名称或位置搜索，切换“仅看开放”，显示结果数量。
- 查看详情；搜索无结果时可清除筛选。
- 不实现预约、登录、设备查询、后端接口或数据库。
- 维护中的资源仍可查看详情，但不能据此认为可预约。预约按钮留到预约功能单独设计和确认。

## 原型确认时检查

1. 名称、位置、容量和状态能否帮助你选择实验室？
2. 搜索与“仅看开放”的组合是否直观？
3. 详情的信息是否足够，空结果提示是否清楚？

确认后才开始正式实现；原型需调整时先更新本文件与原型。

## 第一组知识：对象与数组

对象用来描述一件事物。例如一间实验室：

```javascript
const lab = {
  id: 1,
  name: '智能计算实验室',
  location: '科技楼 A301',
  capacity: 32,
  isOpen: true
}
```

- const 声明一个不能重新赋值的变量绑定；不表示对象内部字段不能修改。
- 等号将右侧值赋给左侧变量。
- 花括号内是一组属性，每个属性用“名字: 值”表示。
- name、location 是字符串；capacity 是数字；isOpen 是布尔值 true / false。
- lab.name 读取对象的 name 属性，lab.capacity 读取容量。
- id 是资源标识，不应依靠实验室名称作为唯一标识。

多间实验室组成数组：

```javascript
const labs = [
  { id: 1, name: '智能计算实验室', capacity: 32 },
  { id: 2, name: '电子创新实验室', capacity: 24 }
]
```

方括号表示数组。labs.length 是元素数量；labs[0] 是第一项，因为数组索引从 0 开始。因此 labs[0].name 得到“智能计算实验室”。

## 确认后的实现顺序

先整理当前 Git 工作区并保存学习文档 → 从最新 main 创建 feature/lab-list → 用一条数据学习显示 → 用数组渲染多个资源 → 增加搜索 → 增加详情 → 验证并讲解 → 提交功能分支 → 评审合并。

每一步均小量推进，不要求先读懂整体原型。界面流程的数据流为：资源数组 → 筛选条件 → 筛选结果 → 列表显示；点击某项 → 记录选中的资源 → 展示详情。

## 原型与正式实现的区别

原型回答“界面和操作是否合理”，正式实现回答“怎样用 Vue 组织数据和界面”。原型内部的 DOM 操作方式不作为 Vue 正式代码的写法范例。Vue 阶段逐步使用 v-for、v-model、computed 等机制，出现时再解释。

## 本轮练习与待办

原型确认前可以进行纯阅读练习，不修改正式源码：判断 labs.length、labs[1].name、labs[0].capacity 的值。

待办：原型确认、正式页面承载方式、浏览器实际交互验证、功能分支创建、实现与提交。当前没有宣称任何一项已完成。

## 学习问答：三种资源状态怎样表示？

用户已查看原型并提出资源状态是否只有“开放、维护中”。讨论提出第一版可采用“开放、维护中、已停用”，并区分资源状态、某日期时段可用性、单条预约申请状态。当前为设计讨论，用户尚未明确确认维护 / 停用原因展示等完整规则；原型与正式数据暂未修改。

用户已理解：布尔值只有 true 和 false，单个 isOpen 无法单独区分三种状态。字符串是本项目适合选择的表示方式，但并非唯一方式；也可以设计数字编码等方案。多个布尔值容易产生矛盾组合，互斥状态通常更适合使用一个 status 字段。

```javascript
const lab = {
  name: '智能计算实验室',
  status: 'open'
}
```

约定可选值为 open（开放）、maintenance（维护中）、disabled（已停用）。代码使用稳定标识，界面显示对应中文。普通 JavaScript 的字符串字段仍可被赋予拼错或未约定的字符串，因此“使用字符串”并不自动限制取值；后续在校验和 TypeScript 阶段继续学习如何限制合法状态。

单个布尔值仍可表达一个从状态推导出的判断，例如 lab.status === 'open' 的结果是 true 或 false。它适合回答“是否开放”，不适合单独回答“具体处于哪一种状态”。

本次仅补充知识记录，不将用户对类型表示的理解自动视为对完整业务规则与原型的确认。

## 学习进度：状态字符串已理解，开始读取对象属性

用户明确表示理解，并复述了包含 name 与 status: 'open' 的 lab 对象。已确认理解三种状态适合通过字符串 status 表示；尚未据此确认原型整体或新增状态业务规则。

下一小步学习：lab 是变量名，花括号创建对象，name 与 status 是属性名，冒号后为属性值。lab.name 读取名称，lab.status 读取状态；JavaScript 字符串需要引号，属性名 name 与 status 在此写法中可以不加引号。

练习：对于 lab.status 为 'open' 的对象，判断 lab.name、lab.status、lab.status === 'maintenance' 分别得到什么。等待用户作答，不提前记录为已掌握。

## 对象与数组练习结果

用户正确回答 lab.name 为“智能计算实验室”，lab.status === 'maintenance' 为 false，已完成该对象读取与比较练习。

随后学习由对象组成的数组：

```javascript
const labs = [
  { name: '智能计算实验室', status: 'open' },
  { name: '电子创新实验室', status: 'maintenance' }
]
```

用户正确回答 labs[1].name 为“电子创新实验室”、labs[1].status === 'open' 为 false。已能按从 0 开始的索引读取对象，再读取属性。labs.length 表示元素个数，本例为 2。

## 下一知识点：Vue 的列表渲染

以下为学习示例，未写入正式源码；完整功能仍等待原型确认。为资源加入稳定且唯一的 id，再用 v-for 显示列表：

```vue
<script setup>
const labs = [
  { id: 1, name: '智能计算实验室', status: 'open' },
  { id: 2, name: '电子创新实验室', status: 'maintenance' }
]
</script>

<template>
  <ul>
    <li v-for="lab in labs" :key="lab.id">
      {{ lab.name }}
    </li>
  </ul>
</template>
```

- script setup 放本组件的 JavaScript，template 描述页面内容。
- ul 是无序列表，li 是列表项。
- v-for="lab in labs" 对数组中每个元素重复生成一个列表项，lab 是本次取出的元素变量名。
- {{ lab.name }} 将读取到的名称作为文字显示在页面上。
- :key="lab.id" 将每项的 id 作为稳定标识，帮助 Vue 识别更新前后的同一项。id 应唯一且稳定，不依赖可能变化的名称或列表位置。

此处先使用普通数组理解显示过程，不承诺直接修改普通数组就会自动触发页面更新；后续学习 ref 后再练习响应式增删。

待用户理解检查：若在初始化数组里加入第三个带唯一 id 的实验室，首次显示时有几个 li？本轮没有要求用户修改现有 App.vue，也未替用户提交文件。

## v-for 练习结果与响应式入门

用户正确回答：初始化数组增加第三个对象后，首次显示会有三个 li，无需手写新的 li。已理解列表由数组元素数量驱动。

下一概念区分“首次显示”与“后续自动更新”：普通数组可被 v-for 初次读取，但直接修改普通数组不会自行触发 Vue 更新。若其他响应式变化触发重新渲染，普通数组的变化也可能在那时显示，故不能简单说普通数组永远无法显示新内容。

Vue 可通过 ref 创建响应式数据，简化示例：

```vue
<script setup>
import { ref } from 'vue'

const count = ref(0)

function increase() {
  count.value = count.value + 1
}
</script>

<template>
  <button @click="increase">已点击 {{ count }} 次</button>
</template>
```

- import 从 Vue 导入 ref。
- ref(0) 返回响应式引用，初始值为 0。
- 脚本中通过 count.value 读取和修改引用中的值；模板中这里的顶层 ref 自动解包，可直接写 count。
- function increase() 定义函数，其函数体在调用时执行。
- @click="increase" 将按钮点击事件绑定到函数；点击后数据变化，Vue 更新相关显示。
- const 限制的是对 count 变量重新赋值，不禁止修改 count.value。

这是下一步教学示例，尚未写入正式源码或要求替换整个 App.vue。待用户理解检查：按钮初始值为 0，点击两次后会显示什么？功能原型仍待确认，正式开发前继续遵循分支与原型流程。

## 响应式理解检查与原型第二版

用户正确回答点击两次后显示“已点击2次”，已理解示例中的点击事件、数值递增与界面更新。当前为阅读理解，尚未记录为已亲手完成 ref 编码练习。

原型已更新为四个示例资源，覆盖 open / maintenance / disabled 三种状态：两间开放、一间维护、一间停用。名称与位置搜索、仅看开放、结果数量、详情与空结果清除流程保持不变；维护和停用原因在详情提示中分别展示。原型仍为待确认提案，未修改正式功能代码。已检查脚本语法，未完成浏览器点击验证。

下一步用户确认上述状态与列表流程后，先整理已有工作区和阶段资料，再从 main 创建 feature/lab-list，并从一条实验室数据的 Vue 显示开始分小步实现。新阶段主文档持续更新，不额外拆散课程文档。

## 原型确认与正式实现：第一步

用户已明确确认更新后的原型，授权继续开发。已从本地 main 创建 feature/lab-list。创建前已检查工作区：只有此前阶段文档修改、新文档、原型与 .vscode 未提交；这些内容明确保留并随工作区带入新分支，没有自动暂存或提交。此操作也实际说明了未提交文件并不天然按分支隔离。

### 当前完成范围

新增 LabListView.vue，仅显示一间实验室的名称、位置、容量、状态中文和简介。暂用普通 const 对象学习初次显示，不包含响应式修改、列表循环、搜索或详情。此为完整功能的中间步骤，不能据此认为实验室列表功能已验收或可以合并。

现有 App.vue 的整体 Demo 已完整迁移至 views/DemoView.vue，数据模块导入由 ./demo 调整为 ../demo。新的 App.vue 使用 RouterView 承载页面，main.js 安装现有 Vue Router，router/index.js 配置 / 对应原整体 Demo、/labs 对应本次正式学习页。未增加依赖。

### 如何运行

在 frontend 目录执行 npm.cmd run dev；若已有此项目的 Vite 服务，直接使用终端显示的地址，不重复启动。打开 http://localhost:5173/labs（以实际端口为准）。output 中的独立 HTML 不会因源代码保存而热更新，练习必须使用开发服务的 /labs。

### 本次文件导航

- frontend/src/views/LabListView.vue：本轮重点，数据对象、中文映射、模板与样式。
- frontend/src/router/index.js：URL 与页面组件的对应表。
- frontend/src/App.vue：使用 RouterView 显示当前 URL 对应的页面。
- frontend/src/views/DemoView.vue：原整体原型，保留参考，不是本轮阅读重点。
- frontend/src/main.js：安装 router，并挂载 Vue 应用。

### 逐层读懂代码

1. script setup 定义 lab 对象，描述实验室，const 不表示对象属性永远不可修改。
2. statusLabels 是另一个对象，以 open / maintenance / disabled 为属性名，保存对应中文。
3. lab.status 得到 'open'；statusLabels[lab.status] 等价于本例中的 statusLabels['open']，得到“开放”。方括号读取允许使用变量或表达式作为属性名。
4. template 的 {{ lab.name }} 将名称显示为文字，{{ lab.capacity }} 显示容量，后面的“人”是普通文字。
5. style scoped 放本组件的样式；本轮先关注数据与模板，样式细节随实践解释。
6. 浏览器路径 /labs → 路由找到 LabListView → Vue 执行组件初始化 → 模板读取 lab → 显示卡片。本步没有 HTTP 数据请求、FastAPI 或 MySQL。

### 用户亲手练习

只改 LabListView.vue 的数据：将 capacity 从 32 改为 40，保存并观察 /labs 页面。不要直接把模板中的 {{ lab.capacity }} 改为写死的 40。

预期显示“40 人”。这里编辑源码会触发 Vite 开发热更新，不等同于用户点击后触发的 Vue 响应式更新；后续运行时交互再引入 ref。

回报观察结果，再学习维护中状态的中文映射、数组和 v-for。不要先一次性加入全部功能。本轮未代替用户提交、推送或合并分支。

## 实操验收：容量改为 40 与 Vite / 热更新问答

用户已反馈页面发生变化，并提供截图显示“科技楼 A301 / 40 人”。已完成本次源码修改与页面观察练习。

### Vite 的作用

Vite 是前端开发与构建工具，不是 Vue 本身。开发时启动本地开发服务器、处理源码和模块请求，并与 Vue 插件配合把 .vue 单文件组件转换为浏览器可执行的 JavaScript 与 CSS；监听文件变更并支持热更新。交付时通过构建生成可部署的静态文件。

本项目 package.json 中 dev 对应 vite，因此 npm.cmd run dev 启动 Vite 开发服务器；build 对应 vite build，因此 npm.cmd run build 生成 dist。Vite 不代替 FastAPI 的业务接口或 MySQL，也不因启动它而具备真实预约数据。

### 热更新是什么意思？保存后一定立即更新吗？

热模块替换 HMR 尝试在不整页刷新的情况下替换变更模块，使页面快速显示源码变化。开发服务运行、页面连接该服务、文件属于监听范围且代码有效时，保存通常会很快触发界面更新，不需要手动刷新，也不需要每次重新打包。

不是所有修改都能局部热替换：部分变更会导致组件重新创建或整页重载；配置等变化可能自动重启开发服务，某些情况需要手动重启；语法错误会阻止正常更新并显示错误。不能保证每次都保留输入和页面状态，也不能把“立即”理解为严格零延迟。截图证明显示更新成功，但仅凭截图无法判断底层用了局部 HMR 还是整页重载。

本轮将 capacity 从 32 改为 40，是源码变化 → Vite 检测并处理 → 浏览器更新。ref 示例中的点击则是运行时数据变化 → Vue 响应式追踪 → 更新 DOM，不需要修改或保存源码，也不依赖 Vite 热更新；构建部署后响应式交互仍可工作。

### 使用时的判断

- 修改 .vue 源码、保存，看开发地址：走开发工具的更新机制。
- 用户点击按钮、修改 ref 数据：走 Vue 的响应式机制。
- 打开 output 中旧的独立 HTML：不会随 frontend/src 的保存自动更新，需要重新生成。
- 修改后没有显示：先确认保存和访问地址，再查看 Vite 终端与浏览器错误；不要不看错误就重新安装依赖。

参考：https://vite.dev/guide/ 与 https://vite.dev/guide/features.html#hot-module-replacement 。

## 正式实现第二步：数组与 v-for

用户要求继续学习后，已检查当前位于 feature/lab-list，保留用户将第一间实验室容量改为 40 的修改。只更新 LabListView.vue：单个 lab 对象改为 labs 数组，加入与已确认原型对应的四间实验室，模板用 v-for 重复卡片，显示 labs.length，并用 CSS Grid 排列多张卡片。搜索、详情与运行时增删暂不实现。

### 读懂这次变化

```javascript
const labs = [
  { id: 1, name: '智能计算实验室', capacity: 40, status: 'open' },
  { id: 2, name: '电子创新实验室', capacity: 24, status: 'open' },
  { id: 3, name: '精密测量实验室', capacity: 16, status: 'maintenance' },
  { id: 4, name: '综合实践实验室', capacity: 20, status: 'disabled' }
]
```

以上省略了位置与简介字段；正式源码中保留完整数据。

```vue
<p>共 {{ labs.length }} 间实验室</p>
<article v-for="lab in labs" :key="lab.id">
  <h2>{{ lab.name }}</h2>
  <span>{{ statusLabels[lab.status] }}</span>
</article>
```

- labs 是整个数组，lab 是 v-for 为当前元素起的局部变量名。
- lab 不再由 script setup 中的单个 const lab 定义，而是由 v-for 每一轮提供。在 article 及其子元素中都可以使用。
- 遍历四个对象，就生成四张卡片；模板仍只写一次。
- :key 是 v-bind:key 的缩写，读取 lab.id 的值作为稳定标识。若写成 key="lab.id"，就变成所有卡片使用同一个字面字符串，不符合预期。
- 结果数量来自 labs.length，不能写死为 4，以便数据数量变化后正确显示。
- const labs 不禁止修改数组内部内容，只限制 labs 被重新赋值。这里仍是普通数组；源码保存触发的变化依赖开发热更新，运行时响应式交互后续学习。

### 页面预期与用户练习

访问开发服务的 /labs，预期显示共 4 间实验室，状态依次为开放、开放、维护中、已停用；第一间容量仍为 40。宽屏按列排布，窄屏减少列数。

先观察结果，再亲手把第二间实验室的 capacity 从 24 改成 28。保存后应该只有第二张卡片变成 28 人，无需逐张修改模板。这是数据驱动页面的实际练习。

实现后的业务数据流：labs 数组 → v-for 逐项读取 → statusLabels 映射中文 → 多张实验室卡片。此步仍不访问后端或数据库。待用户实际验收后记录结果，不将构建通过视为用户已学会。当前功能仍未完成、未提交或合并。

验证记录：对 LabListView.vue 执行格式整理，npm.cmd run build 成功。构建仍提示整体包较大，本轮未新增依赖；本次没有浏览器自动点击验证，由用户下一步检查实际显示。

## 数组实操验收与第三步：名称 / 位置搜索

用户反馈第二间实验室容量已改为 28，并提供截图验证四张卡片和三种状态显示。本轮代码读取也确认 capacity 为 28；保留第一间 40、第二间 28 的修改。

在已确认搜索原型范围内继续实现，仍在 feature/lab-list。新增 keyword 响应式搜索词、filteredLabs 计算属性、v-model 输入框、搜索结果数量和无结果提示、清除搜索按钮。本轮不增加仅看开放或详情。

### 第一层：体验完整操作

在 /labs 输入“电子”应显示 1 间；输入 B205 或小写 b205 也显示电子创新实验室；输入“科技楼”显示 2 间；输入不存在的名称显示 0 间与空结果提示；清除后恢复 4 间。忽略关键词前后空格和英文字母大小写，不搜索简介或状态。

### 第二层：追踪数据流

输入框 → v-model 更新 keyword → computed 根据 keyword 的变化重新计算 → filter 保留匹配名称或位置的对象 → filteredLabs → v-for 显示结果、length 显示数量。

搜索只创建一个新的结果数组，不删除或修改 labs 中的资源。没有后端请求，此为当前已加载数据上的前端筛选。

### 第三层：代码解释

```javascript
const keyword = ref('')
```

空字符串表示没有输入。keyword 是响应式引用，在脚本里通过 keyword.value 取值；模板中这里的顶层引用自动解包。

```vue
<input v-model="keyword" placeholder="输入实验室名称或位置">
```

v-model 为表单输入与状态建立双向绑定：输入会更新 keyword；代码将 keyword 改为空时，输入框也清空。模板中无需写 keyword.value。文本输入使用中文输入法时，通常等组合输入确认后再更新。

```javascript
const filteredLabs = computed(() => {
  const searchText = keyword.value.trim().toLowerCase()

  return labs.filter(lab => {
    const nameMatches = lab.name.toLowerCase().includes(searchText)
    const locationMatches = lab.location.toLowerCase().includes(searchText)
    return nameMatches || locationMatches
  })
})
```

- computed 创建由其他数据推导出的响应式计算值，依赖变化时重新计算，读取时可复用缓存。这里只依赖响应式 keyword，labs 仍为普通数组。
- () => { ... } 是箭头函数，先理解为交给 computed 执行的一段计算过程。
- trim 去除首尾空白，toLowerCase 转为小写，不会修改原字符串。
- includes 判断字符串是否包含目标文本，返回 true 或 false。任何字符串都包含空字符串，因此搜索词为空时保留全部数据。
- filter 为每项执行判断，保留返回 true 的对象，得到新数组；不改变原数组。lab => { ... } 是接收当前对象的箭头函数。
- || 是逻辑“或”，名称匹配或者位置匹配就保留。
- return 将函数的结果交回调用处。

模板已从 labs 改为读取 filteredLabs：展示数组与数量必须一致。v-if="filteredLabs.length > 0" 在有结果时显示卡片，紧跟的 v-else 在无结果时显示提示。清除按钮 @click="keyword = ''" 在模板中将 ref 的值清空；这些分支与按钮语法在用户需要时继续拆解，不要求一轮全部掌握。

### 本轮练习与进度

先按“电子 → B205 → 不存在的名称 → 清除搜索”体验，并回报结果。先理解 ref、v-model、computed 三者关系，再逐层学习筛选函数。代码修改不等于学习验收，不自动记录用户已掌握新概念。

当前阶段尚未实现开放状态筛选、详情，仍不合并 main。仍未代替用户暂存、提交或推送。

## 搜索交互已验收，逐层理解筛选代码

用户确认本轮搜索体验符合预期，已验证名称 / 位置搜索、无结果提示和清除恢复流程。本轮不新增源码功能，开始拆解既有 computed 中的 includes、filter 与箭头函数。搜索实现的 npm.cmd run build 已通过；用户确认交互正常不代表已掌握全部语法。

### includes：一个字符串是否包含另一个字符串

```javascript
'电子创新实验室'.includes('电子') // true
'智能计算实验室'.includes('电子') // false
```

返回的是布尔值，不是筛选后的数组。它区分英文字母大小写，所以代码先对关键词与被搜索字段都执行 toLowerCase，使 B205 与 b205 能匹配。trim 只清理首尾空白，不会删除文本中间的空格。

### filter：逐项判断，保留符合条件的元素

```javascript
const openLabs = labs.filter(lab => {
  return lab.status === 'open'
})
```

这是阅读示例，未添加开放状态筛选功能。filter 每次把一个数组元素交给传入的函数：返回 true 时保留该对象，返回 false 时排除。最终得到新数组，原 labs 不变；数组元素仍引用原来的对象，不是对对象的深拷贝。

### 箭头函数与回调

在 lab => { return lab.status === 'open' } 中，lab 是参数，表示这次传入的对象；箭头后的花括号是函数体，return 把判断结果返回给 filter。这里作为 filter 的回调函数使用，即由 filter 遍历时调用。

为理解本例，可与 function (lab) { return lab.status === 'open' } 对照。两种写法在此筛选用途中的结果一致，但不能据此认为箭头函数与普通函数在所有语义上相同；this 等差异留到需要时讲解。

### 搜索条件实际怎样执行

搜索词是“电子”时，电子创新实验室的 nameMatches 为 true，locationMatches 为 false，true || false 得到 true，因此保留；智能计算实验室两个匹配值均为 false，因此被排除。

computed 的外层 return 返回整个筛选结果数组，filter 内层 return 返回当前对象是否保留的布尔值。两层 return 的用途不同。搜索为空时 includes('') 为 true，所以全部返回。

本轮理解练习：若关键词为“科技楼”，前两间实验室的名称虽不包含关键词，但 location 都包含，最终应显示几间？等待用户作答后更新掌握情况。

## “或”条件已理解，第四步：组合开放状态筛选

用户正确回答“科技楼”显示两间，因为名称或位置任一匹配即可。已掌握本例 || 的作用。

本轮在已确认原型范围内加入“仅看开放实验室”，保留此前 40 / 28 人的数据。在 feature/lab-list 上仅更新 LabListView.vue 与本阶段文档，不新增后端或详情功能。

```javascript
const openOnly = ref(false)
```

openOnly 表示是否启用“只看开放”条件，不是具体资源状态。此处只有勾选 / 不勾选两种情况，使用布尔值很合适，和实验室 status 用三种字符串不矛盾。

```vue
<label>
  <input v-model="openOnly" type="checkbox" />
  仅看开放实验室
</label>
```

复选框和文本框都能使用 v-model。复选框绑定布尔值：勾选为 true，取消勾选为 false；文本框的 keyword 则是字符串。

### 组合逻辑

```javascript
const keywordMatches = nameMatches || locationMatches
const statusMatches = !openOnly.value || lab.status === 'open'
return keywordMatches && statusMatches
```

- ! 表示逻辑取反：!true 是 false，!false 是 true。
- 不勾选时 openOnly 为 false，!openOnly 为 true，状态条件始终通过，不按状态排除资源。
- 勾选时 openOnly 为 true，!openOnly 为 false，只有 lab.status === 'open' 时状态条件通过。
- && 表示逻辑“且”：关键词条件与状态条件都满足才保留。此例两边都是布尔值。

| 搜索条件通过 | 状态条件通过 | 是否保留 |
| --- | --- | --- |
| true | true | 是 |
| true | false | 否 |
| false | true | 否 |
| false | false | 否 |

### 清除操作的区别

顶部“清除搜索”仅清空 keyword，保留是否只看开放的选择。无结果区域的“清除筛选”调用 resetFilters，同时将 keyword.value 清空、openOnly.value 设为 false，确保恢复全部四间，而不是仍被状态筛选挡住。resetFilters 是普通函数，@click 将点击事件绑定给它。

### 用户验收练习

1. 清空搜索、不勾选：4 间。
2. 无搜索词、勾选仅看开放：2 间。
3. 勾选时搜索“精密”：0 间，因为维护中的资源不满足开放条件。
4. 保持“精密”，取消勾选：1 间。
5. 勾选使结果为 0，点击“清除筛选”：输入清空、取消勾选、恢复 4 间。

本轮待用户实际验证，不将预期结果记为已验收；详情与功能整体提交仍待后续完成。

## 组合筛选验收与第五步：查看详情

用户已确认四种组合情况均验证正常，并正确解释精密测量实验室因维护中不符合“仅看开放”条件。已掌握本场景中关键词与状态必须同时满足的逻辑。

本轮在已确认详情原型范围内，为每张卡片加入“查看详情”，使用项目已有的 Element Plus Dialog 展示选中资源；不新增依赖。不访问 API 或数据库。维护 / 停用资源依然可看详情，并显示 unavailableReason；常规开放时段以演示值显示，不代表指定日期空闲。

### 第一层：实际体验

点击不同卡片，应显示对应名称、状态、位置、容量、简介和常规开放时段。第一间显示 40 人，第二间 28 人。精密测量显示维护原因，综合实践显示场地调整原因。可用右上角关闭、返回列表或 Escape 关闭弹窗，再打开另一间检查数据没有残留。搜索和筛选应保留，不因关弹窗而重置。

### 第二层：状态与事件

```javascript
const selectedLab = ref(null)

function showDetails(lab) {
  selectedLab.value = lab
}

function closeDetails() {
  selectedLab.value = null
}
```

null 表示此处有意没有选中资源，不等同于字符串 'null' 或空对象 {}。点击卡片把对象交给 showDetails 的 lab 参数，并赋给 selectedLab；关闭时清空。selectedLab 是 ref，因此改变它会更新相关界面。

```vue
<button @click="showDetails(lab)">查看详情</button>
```

v-for 中的 lab 是本次卡片的对象；点击时调用函数并传入它。方法定义中的 lab 是接收参数的名字，两者通过调用建立联系。模板里的调用表达式由 Vue 在事件发生时执行，不是页面刚显示就立刻执行。

### 第三层：显示控制与条件渲染

```vue
<el-dialog
  :model-value="selectedLab !== null"
  title="实验室详情"
  @close="closeDetails"
>
  <div v-if="selectedLab">
    <h2>{{ selectedLab.name }}</h2>
  </div>
</el-dialog>
```

el-dialog 是 Element Plus 提供的现成弹窗组件，本项目 main.js 已安装 Element Plus。:model-value 把表达式结果作为组件属性传入：!== 是严格不等于，选中资源不为 null 时结果为 true，弹窗显示。@close 监听该组件的关闭事件，并清空选中状态。

v-if 为假时不渲染内部内容：初始 selectedLab 为 null，不能直接读取 null.name，因此在选中对象后才渲染详情。这与先前无结果区域的 v-if / v-else 是相同的条件渲染机制。模板继续使用 ref 自动解包，脚本中仍需 .value。

### 第四层：组件插槽，先认识用途

弹窗中的 template #footer 将“返回列表”按钮放入 el-dialog 提供的底部区域，称为具名插槽。现在只需知道这是指定底部内容的位置，不要求马上掌握组件通信的全部机制。

本轮待验收：逐一检查四间详情、关闭后重新打开，以及筛选状态是否保留。待用户反馈后记录实际结果，再一起检查差异、整理阶段提交与推送。此轮不代替用户执行 Git 提交。

## 详情体验反馈与阶段整合

用户表示已经体验详情流程，并要求继续学习。本次记录为“详情体验已完成”，没有收到每一项检查的独立反馈，不将其扩展为浏览器全量回归或全部知识已掌握。详情实现后的构建已通过。

### 本阶段完整数据流

1. 浏览器访问 /labs，路由选择 LabListView.vue。
2. labs 提供四个模拟资源对象，statusLabels 负责状态中文映射。
3. 文本框和复选框用 v-model 更新 keyword 与 openOnly。
4. computed 读取这两个响应式条件，用 filter 得到 filteredLabs。
5. v-for 渲染筛选结果，length 显示数量，v-if / v-else 处理有结果与无结果两种界面。
6. 点击 showDetails(lab)，将对应对象放进 selectedLab，弹窗展示其字段。
7. 关闭将 selectedLab 还原为 null；keyword 与 openOnly 没有被改变，所以列表筛选条件保留。

这是纯前端数据流，尚无 FastAPI、MySQL 或网络资源查询。后续接入后端时逐步替换数据来源，已有显示与交互知识继续使用。

### 当前工程结构与 Git 状态

已检查处于 feature/lab-list，分支当前提交仍为 43e878e，说明本阶段工作尚在工作区，未形成新的功能提交。main 仍指向原提交。不要误以为创建分支后源码自动保存为版本。

本阶段源码五个路径：

- frontend/src/App.vue：页面出口。
- frontend/src/main.js：安装 Vue Router。
- frontend/src/router/index.js：路由配置。
- frontend/src/views/DemoView.vue：从旧 App.vue 迁入的整体 Demo。
- frontend/src/views/LabListView.vue：本次新功能。

git diff 的大量 App.vue 删除表示整体 Demo 已迁入 DemoView，不等于 Demo 丢失；新增文件暂未跟踪时普通 git diff --stat 不包含它们，暂存后可一起核对。Git 是否显示重命名取决于相似度，不要求一定出现 R。

### 学习练习：提交并推送功能分支

确认当前分支为 feature/lab-list，查看源码，再执行：

```powershell
git add frontend/src/App.vue frontend/src/main.js frontend/src/router/index.js frontend/src/views/DemoView.vue frontend/src/views/LabListView.vue
git diff --cached --stat
git diff --cached --check
```

暂存区应包含以上五个源码路径的修改或重命名表示；如果出现其他未预期文件，先检查，不直接提交。确认内容后：

```powershell
git commit -m "实现实验室列表搜索筛选与详情"
git push -u origin feature/lab-list
```

此推送目标是远程 feature/lab-list，不更新 main。-u 为新功能分支设置上游，之后在该分支通常可直接 git push。功能分支第一次上传后，GitHub 可能显示创建 PR 的提示，但不等于已经创建或合并。

本轮不把 .vscode 或学习文档混入源码提交。output/01-开发环境与Git入门.md、output/02-JavaScript与Vue实验室列表.md、output/prototypes/02-实验室列表.html 随后作为资料单独检查与提交，再推送同一功能分支。根目录 .vscode 留待单独决定。

等待用户实际操作输出后记录提交编号与推送状态；当前未自动执行 git add、commit、push 或 merge。

## 功能代码提交与远程分支已完成

用户已完成 `3cbd3f7 实现实验室列表搜索筛选与详情`，提交包含五个源码文件；git diff --cached --check 无输出。首次推送显示 `[new branch] feature/lab-list -> feature/lab-list`，并设置上游为 origin/feature/lab-list，说明远程功能分支已建立、推送成功。

终端提供的 https://github.com/xiaoTong-ai/lab-reserve-system/pull/new/feature/lab-list 是“创建 PR”的入口，不表示 PR 已经存在，更不表示已合并。此时 main 不因该功能分支的推送自动更新。

### 下一步：单独保存学习资料

明确暂存三个资料路径，不加入根目录 .vscode，也不将可再生成的整体 Demo HTML 混入：

```powershell
git add "output/01-开发环境与Git入门.md" "output/02-JavaScript与Vue实验室列表.md" "output/prototypes/02-实验室列表.html"
git diff --cached --stat
git diff --cached --check
git commit -m "补充Git与Vue阶段学习记录及列表原型"
git push
```

这里可以直接 git push，因为当前 feature/lab-list 已建立上游。源码与资料分别提交，但都在同一个功能分支，随后可以通过同一个 PR 合并。

提交包含当时暂存的文档版本；之后继续追加验收或学习内容仍会产生新的工作区修改，是正常现象，不需要为追求每轮状态为空而反复提交无实质变化的内容。

资料提交与推送完成后，学习在 GitHub 创建 PR：base 应为 main，compare 应为 feature/lab-list；先检查差异再提交 PR。当前尚未创建或合并 PR，资料提交编号等待用户反馈。

## 学习资料已同步，开始创建 PR

已检查资料提交 `f16a14e 补充Git与Vue阶段学习记录及列表原型` 位于 feature/lab-list 顶端，上游 origin/feature/lab-list 没有显示领先或落后；检查时工作区只剩未跟踪的 .vscode。本节新增讲解在该提交之后补充，需要后续正常提交保存，不属于已经推送的文档版本。

PR（Pull Request）是 GitHub 上提出并检查合并的工作记录，不是 git pull 命令。创建 PR 不会自动合并 main，也不会把浏览器上的操作自动同步到本地代码。

创建入口：https://github.com/xiaoTong-ai/lab-reserve-system/pull/new/feature/lab-list 。确认 base: main，compare: feature/lab-list，表示将功能分支改动合入主分支。若方向相反，不继续提交。

本阶段 PR 标题建议：实现实验室列表搜索筛选与详情。

描述建议：

```markdown
新增 /labs 页面，展示实验室列表，支持按名称或位置搜索、仅看开放资源，以及查看详情和维护 / 停用原因。原整体 Demo 保留在 /。

同步已确认的列表原型与阶段学习记录。

验证：npm run build 通过；已手动体验搜索、组合筛选、空结果恢复和详情流程。详情各关闭方式仍可在合并前再检查。
```

不要把体验反馈写成自动化全量测试通过。创建前在页面下方查看提交与文件差异，确认包含两次提交 3cbd3f7 和 f16a14e 的预期改动，不混入密钥、node_modules 或个人编辑器配置。若显示冲突，先分析，不强制合并。

点击 Create pull request 后，页面通常变为 /pull/编号，状态为 Open，此时仅表示请求已创建。等待用户给出 PR 链接，再核对 Files changed、Checks 和合并状态，逐步教授合并。当前未替用户创建或合并 PR。

参考：https://docs.github.com/en/pull-requests/how-tos/create-pull-requests/creating-a-pull-request 。

## PR #1 已创建：检查与合并教学

用户提供 PR：https://github.com/xiaoTong-ai/lab-reserve-system/pull/1 。已读取 GitHub 数据：状态 open、非草稿、尚未合并，base 为 main，head 为 feature/lab-list，head 提交为 f16a14e；当前 mergeable 为 true。包含两次提交和预期八个文件：五份功能源码、两份阶段文档、一份已确认原型。与本地源码及分支提交相符。

检查 head 的 check-runs 返回 0 条，commit statuses 也为空。聚合 status 的 pending 在零条状态时不代表某项检查正在运行，不将其误报为“测试通过”或“测试失败”。当前验证依据仍是既有本地构建与用户手动体验。无合并冲突只说明 Git 能整合文本历史，不保证没有业务 bug。

### 教用户查看 PR

- Conversation：本次修改说明、讨论与合并区域。
- Commits：查看功能与资料两次提交。
- Files changed：核对文件范围与具体行差异，特别是旧 Demo 迁移、新 /labs 路由、筛选和详情逻辑。
- Checks：自动化检查；未配置时没有检查，不等于通过。

### 合并前先保存新增笔记

当前本地 output/02-JavaScript与Vue实验室列表.md 有后续教学更新。先明确暂存它，再检查、提交、推送到同一功能分支：

```powershell
git add "output/02-JavaScript与Vue实验室列表.md"
git diff --cached --stat
git commit -m "记录列表验收与PR合并学习过程"
git push
```

推送后已有 PR 会自动加入这个分支的新提交，无需另开 PR。根目录 .vscode 仍不混入。若暂存区出现其他内容先检查，不直接提交。避免带着这些未提交笔记切回 main 并拉取，引起覆盖冲突。

### 本次合并方式与预期

本阶段建议选择 Create a merge commit（页面通常显示 Merge pull request），保留功能与资料的原提交，另新增一条合并提交，便于初学者观察分支汇合。Squash and merge 会将修改压成一条，Rebase and merge 会以另一种方式重放提交，本轮不展开这些方式。

用户确认 Files changed 与合并区域无新的阻碍后，亲手点击 Merge pull request，再点击 Confirm merge。完成后状态应显示 Merged。此次更新的是 GitHub 上 main，本地 main 不会自动更新。

本轮不要求删除任何分支。等待用户报告合并结果后再检查 Git 状态，教授切回 main 与 git pull --ff-only。若网页出现新冲突或失败检查，先阅读提示，不绕过规则、不强制推送。助手本轮只读取与记录，不创建远程评论或执行合并。

参考：https://docs.github.com/en/pull-requests/how-tos/merge-and-close-pull-requests/merging-a-pull-request 。

## 阶段收尾：PR 已合并，本地主分支已同步

用户提供 PR 页面截图：PR #1 显示 Merged，三次提交被合入 main，合并提交为 cf80fd8。随后用户完成切换 main 与拉取，并反馈：

```text
feature/lab-list 895f511 [origin/feature/lab-list]
* main          cf80fd8 [origin/main]
```

git log --oneline --graph 输出中 HEAD -> main 与 origin/main 均位于 cf80fd8，确认本地已经同步到该合并提交。功能分支仍指向 895f511，尚未删除，这不会阻止 main 使用已合并的功能。

### 历史图的读法

- 星号表示一个提交；git branch -vv 中行首星号则表示当前分支，注意输出场景不同。
- HEAD -> main 表示当前检出 main；origin/main 是本地保存的远程 main 状态，本轮已随拉取更新。
- 43e878e 是本次功能开始前的共同起点。
- 3cbd3f7 是功能实现，f16a14e 和 895f511 是资料记录。
- 图中的并行线表示两条提交历史，汇合处 cf80fd8 是拥有两个父提交的合并提交。
- 功能分支不必也移动到 cf80fd8：它原来的提交已被 main 的历史包含，并不意味着需要再合并一次。

### 完成与学习记录

本阶段按已确认原型实现四间实验室列表、名称 / 位置搜索、仅看开放、空结果恢复、详情和维护 / 停用原因。保留整体 Demo 在 /，正式学习页在 /labs。构建通过，用户完成数据修改、搜索与筛选验证以及详情体验；没有自动化浏览器全量回归，也没有 GitHub CI 检查记录。

已实践对象、数组、属性读取、v-for、稳定 key、ref、v-model、computed、includes、filter、箭头函数、逻辑运算、点击事件、null、条件渲染与现成弹窗组件。已完成原型确认、功能分支、分开提交源码和资料、推送、创建 PR、合并和本地同步的完整流程。尚不据此断言用户熟练掌握所有语法，后续继续结合功能巩固。

当前数据仍是前端模拟数组，没有 FastAPI、MySQL、真实权限或真实预约操作。下一阶段建议进入 Python 与 FastAPI 首次联调，仍先提供并确认对应原型范围，再建立独立功能分支与正式实现。

本节是合并和本地同步之后追加的学习记录，尚未提交推送；不属于已合并 PR 的内容。后续按文档改动正常保存，不为单次记账反复创建无意义提交。本轮未删除分支或修改源码。
