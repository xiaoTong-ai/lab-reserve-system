<script setup>
import { ref, computed, watch, nextTick } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  resources,
  slots,
  dateKey,
  seedBookings,
  loadBookings,
  conflict,
  isPast,
  statusLabels
} from '../demo'
const page = ref('explore'),
  role = ref('student'),
  search = ref(''),
  kind = ref('实验室'),
  category = ref('全部学科'),
  openOnly = ref(false),
  selectedDate = ref(dateKey(1)),
  recordStatus = ref('all'),
  reviewStatus = ref('pending'),
  bookings = ref(loadBookings()),
  mobileNav = ref(false)
watch(
  bookings,
  (v) => {
    try {
      localStorage.setItem('lab-reserve-demo-v1', JSON.stringify(v))
    } catch {
      ElMessage.warning('无法保存到浏览器，操作仅在本次打开期间保留')
    }
  },
  { deep: true }
)
const ownBookings = computed(() => bookings.value.filter((b) => b.own))
const pendingCount = computed(() => bookings.value.filter((b) => b.status === 'pending').length)
const activeCount = computed(
  () =>
    ownBookings.value.filter(
      (b) => ['pending', 'approved'].includes(b.status) && b.date >= dateKey()
    ).length
)
const filteredResources = computed(() =>
  resources.filter(
    (r) =>
      r.type === kind.value &&
      (category.value === '全部学科' || r.category === category.value) &&
      (!openOnly.value || r.status === '开放') &&
      `${r.name} ${r.location} ${r.tags.join(' ')}`
        .toLowerCase()
        .includes(search.value.trim().toLowerCase())
  )
)
const displayedBookings = computed(() => {
  const admin = page.value === 'review',
    s = admin ? reviewStatus.value : recordStatus.value
  return (admin ? bookings.value : ownBookings.value).filter((b) => s === 'all' || b.status === s)
})
const title = computed(
  () =>
    ({
      explore: '探索实验室',
      records: '我的预约',
      assistant: '实验室 AI 助手',
      review: '预约审核'
    })[page.value]
)
const detailResource = ref(null),
  bookingResource = ref(null),
  form = ref({}),
  bookingStep = ref(0),
  recordDetail = ref(null)
const getResource = (id) => resources.find((r) => r.id === id)
const dateLabel = (d) =>
  new Date(`${d}T12:00:00`).toLocaleDateString('zh-CN', {
    month: 'long',
    day: 'numeric',
    weekday: 'short'
  })
const available = (r, date = selectedDate.value) =>
  slots.filter((s) => !conflict(bookings.value, r.id, date, s) && !isPast(date, s)).length
function navigate(to) {
  page.value = to
  mobileNav.value = false
}
function switchRole() {
  role.value = role.value === 'student' ? 'admin' : 'student'
  navigate(role.value === 'admin' ? 'review' : 'explore')
}
function openBooking(r) {
  if (role.value !== 'student') return
  if (r.status !== '开放') return ElMessage.warning('该资源维护中')
  detailResource.value = null
  bookingResource.value = r
  bookingStep.value = 0
  form.value = { date: selectedDate.value, slot: '', purpose: '' }
}
function validate(r, f) {
  if (!r || r.status !== '开放') return '资源暂未开放'
  if (!f.date || f.date < dateKey()) return '请选择今天或之后的日期'
  if (!slots.includes(f.slot)) return '请选择预约时段'
  if (isPast(f.date, f.slot)) return '该时段已经开始，请选择之后的时段'
  if (conflict(bookings.value, r.id, f.date, f.slot)) return '该时段已占用，请选择其他时段'
  if (!f.purpose || f.purpose.trim().length < 4) return '请填写至少 4 个字的实验用途'
  return ''
}
function nextBooking() {
  const error = validate(bookingResource.value, form.value)
  if (error) return ElMessage.warning(error)
  bookingStep.value = 1
}
function createBooking(r, f) {
  const error = validate(r, f)
  if (error) {
    ElMessage.warning(error)
    return false
  }
  bookings.value.unshift({
    id: `LR-${Date.now()}`,
    resource: r.id,
    user: '林同学',
    own: true,
    date: f.date,
    slot: f.slot,
    purpose: f.purpose.trim(),
    status: 'pending',
    reason: ''
  })
  ElMessage.success('模拟申请已提交，等待管理员审核')
  return true
}
function submitBooking() {
  if (!createBooking(bookingResource.value, form.value)) {
    bookingStep.value = 0
    return
  }
  bookingResource.value = null
  recordStatus.value = 'all'
  navigate('records')
}
async function cancelBooking(b) {
  try {
    await ElMessageBox.confirm(
      `取消 ${getResource(b.resource).name} 在 ${b.date} ${b.slot} 的预约？取消后将释放时段。`,
      '取消预约',
      { confirmButtonText: '确认取消', cancelButtonText: '保留预约', type: 'warning' }
    )
  } catch {
    return
  }
  if (b.status === 'pending') {
    b.status = 'cancelled'
    ElMessage.success('预约已取消，时段已释放')
  }
}
async function reviewBooking(b, approve) {
  if (role.value !== 'admin' || b.status !== 'pending') return
  try {
    if (approve) {
      await ElMessageBox.confirm(
        `通过 ${b.user} 的「${getResource(b.resource).name}」预约申请？`,
        '审核申请',
        { confirmButtonText: '通过申请', cancelButtonText: '返回' }
      )
    } else {
      const { value } = await ElMessageBox.prompt(
        '请说明拒绝原因，学生可在详情中查看。',
        '拒绝申请',
        {
          confirmButtonText: '确认拒绝',
          cancelButtonText: '返回',
          inputPlaceholder: '例如：用途不符合实验室使用范围',
          inputValidator: (v) => v?.trim().length >= 4 || '请填写至少 4 个字的原因'
        }
      )
      b.reason = value.trim()
    }
    if (b.status !== 'pending') return
    b.status = approve ? 'approved' : 'rejected'
    ElMessage.success(approve ? '申请已通过' : '申请已拒绝，时段已释放')
  } catch {}
}
async function resetDemo() {
  try {
    await ElMessageBox.confirm('清除本浏览器的演示操作，恢复初始数据？', '重置演示数据', {
      confirmButtonText: '重置',
      cancelButtonText: '返回'
    })
  } catch {
    return
  }
  bookings.value = seedBookings()
  chatMessages.value = [welcome()]
  aiDraft.value = null
  aiStage.value = ''
  ElMessage.success('演示数据已重置')
}
function welcome() {
  return {
    role: 'assistant',
    text: '你好，林同学。我可以帮你了解预约规则、查询实验室空闲，或整理预约申请。\n你想从哪里开始？',
    trace: []
  }
}
const chatMessages = ref([welcome()]),
  chatInput = ref(''),
  chatBody = ref(null),
  aiDraft = ref(null),
  aiStage = ref('')
const suggestions = ['预约有哪些规则？', '明天有哪些空闲实验室？', '帮我预约智能计算实验室']
async function scrollChat() {
  await nextTick()
  if (chatBody.value) chatBody.value.scrollTop = chatBody.value.scrollHeight
}
function answer(text, trace = []) {
  chatMessages.value.push({ role: 'assistant', text, trace })
  scrollChat()
}
function sendChat(value = chatInput.value) {
  const text = value.trim()
  if (!text) return
  chatMessages.value.push({ role: 'user', text })
  chatInput.value = ''
  if (/取消|放弃/.test(text) && aiDraft.value) {
    aiDraft.value = null
    aiStage.value = ''
    answer('已放弃草稿，没有提交申请。')
    return
  }
  if (/规则|开放时间|审核/.test(text)) {
    answer(
      '演示规则：\n• 开放时间为 08:00–12:00、14:00–18:00，按 2 小时时段预约。\n• 待审核、已通过都会占用时段。\n• 仅待审核可以自行取消。\n• 预约整间实验室会同时占用室内设备。\n\n来源：本 Demo 的预约规则。',
      ['已读取演示规则']
    )
    return
  }
  const resource = resources.find((r) => text.includes(r.name))
  if (resource || (!aiDraft.value && /预约|预订/.test(text) && !/空闲/.test(text))) {
    const r = resource || resources[0]
    if (r.status !== '开放') {
      answer('该资源正在维护，暂时不能预约。请换一个开放资源。')
      return
    }
    aiDraft.value = { resource: r.id, date: '', slot: '', purpose: '' }
    aiStage.value = 'details'
    answer(
      `好的，准备预约「${r.name}」。请在下方草稿中补充日期、时段与用途。我会先查空闲，再请你确认。`,
      ['已查询资源信息']
    )
    return
  }
  if (aiDraft.value && /确认|提交/.test(text)) {
    prepareAi()
    return
  }
  if (/空闲|可用|查/.test(text)) {
    const day = /后天/.test(text) ? dateKey(2) : /今天/.test(text) ? dateKey() : dateKey(1)
    const rows = resources
      .filter((r) => r.type === '实验室' && r.status === '开放')
      .map(
        (r) =>
          `${r.name}：${slots.filter((s) => !conflict(bookings.value, r.id, day, s) && !isPast(day, s)).join('、') || '暂无空闲时段'}`
      )
    answer(
      `${dateLabel(day)}的空闲情况：\n\n${rows.join('\n\n')}\n\n发送“帮我预约智能计算实验室”，继续填写申请。`,
      ['已查询演示预约记录', '已排除占用时段']
    )
    return
  }
  if (aiDraft.value) {
    if (/后天|明天|今天/.test(text))
      aiDraft.value.date = /后天/.test(text)
        ? dateKey(2)
        : /明天/.test(text)
          ? dateKey(1)
          : dateKey()
    const iso = text.match(/\d{4}-\d{2}-\d{2}/)
    if (iso) aiDraft.value.date = iso[0]
    const s = slots.find((s) => text.includes(s) || text.includes(s.replace('–', '-')))
    if (s) aiDraft.value.slot = s
    if (/用途[:：]/.test(text))
      aiDraft.value.purpose = text
        .split(/用途[:：]/)
        .slice(1)
        .join(' ')
        .trim()
    aiStage.value = 'details'
    answer('已更新识别到的信息。你也可以直接编辑下方草稿，再点击“检查空闲”。')
    return
  }
  answer(
    '这是模拟助手，目前支持预约规则、查询今天／明天／后天的空闲，以及整理预约草稿。可以点击示例问题开始。'
  )
}
function prepareAi() {
  if (!aiDraft.value) return
  const error = validate(getResource(aiDraft.value.resource), aiDraft.value)
  if (error) {
    aiStage.value = 'details'
    answer(error)
    return
  }
  aiStage.value = 'confirm'
  answer('已检查空闲，请核对下方摘要。只有点击“确认提交申请”才会创建预约。', [
    '已检查资源状态',
    '已查询时段占用',
    '等待用户确认'
  ])
}
function submitAi() {
  if (aiStage.value !== 'confirm' || role.value !== 'student') return
  if (!createBooking(getResource(aiDraft.value.resource), aiDraft.value)) {
    aiStage.value = 'details'
    return
  }
  aiDraft.value = null
  aiStage.value = ''
  answer('模拟申请已提交，当前为“待审核”。可以到“我的预约”查看，或切换管理员视角审核。', [
    '已创建模拟预约'
  ])
}
</script>

<template>
  <div class="app-layout">
    <aside class="sidebar" :class="{ 'mobile-open': mobileNav }">
      <a class="brand" href="#" @click.prevent="navigate('explore')"
        ><span class="brand-symbol">◈</span
        ><span>知行实验室<small>让每一次探索，有处可去</small></span></a
      >
      <div class="workspace-label">{{ role === 'admin' ? '管理工作台' : '学生工作台' }}</div>
      <nav aria-label="主导航">
        <button :class="{ active: page === 'explore' }" @click="navigate('explore')">
          <el-icon><Grid /></el-icon>探索实验室<el-icon class="nav-arrow"
            ><ArrowRight
          /></el-icon></button
        ><button
          v-if="role === 'student'"
          :class="{ active: page === 'records' }"
          @click="navigate('records')"
        >
          <el-icon><Calendar /></el-icon>我的预约<span class="nav-count">{{
            activeCount
          }}</span></button
        ><button
          v-if="role === 'admin'"
          :class="{ active: page === 'review' }"
          @click="navigate('review')"
        >
          <el-icon><Checked /></el-icon>预约审核<span class="nav-count">{{
            pendingCount
          }}</span></button
        ><button
          v-if="role === 'student'"
          :class="{ active: page === 'assistant' }"
          @click="navigate('assistant')"
        >
          <el-icon><ChatDotRound /></el-icon>AI 助手<span class="tiny-new">试用</span>
        </button>
      </nav>
      <div class="sidebar-help">
        <div class="help-orbit">✧</div>
        <h3>预约之前，问问助手</h3>
        <p>查规则、找资源，<br />一起安排你的下一次实验。</p>
        <button @click="role === 'student' ? navigate('assistant') : switchRole()">
          {{ role === 'student' ? '开始对话' : '体验学生视角' }} <span>↗</span>
        </button>
      </div>
      <div class="sidebar-footer">
        <span class="online-dot"></span>前端交互原型<button
          @click="resetDemo"
          title="重置演示数据"
          aria-label="重置演示数据"
        >
          <el-icon><Refresh /></el-icon>
        </button>
      </div>
    </aside>
    <div v-if="mobileNav" class="nav-backdrop" @click="mobileNav = false"></div>
    <div class="main-shell">
      <header class="topbar">
        <div class="breadcrumb">
          <button class="mobile-menu" aria-label="打开导航" @click="mobileNav = !mobileNav">
            <el-icon><Menu /></el-icon></button
          ><span>工作台</span><span>/</span><strong>{{ title }}</strong>
        </div>
        <div class="top-actions">
          <span class="demo-label">演示模式</span
          ><button class="role-switch" @click="switchRole">
            <el-icon><Switch /></el-icon
            >{{ role === 'student' ? '切换管理员' : '切换学生' }}</button
          ><span class="top-divider"></span
          ><span class="avatar">{{ role === 'admin' ? '管' : '林' }}</span>
          <div class="user-name">
            {{ role === 'admin' ? '实验室管理员' : '林同学'
            }}<small>{{ role === 'admin' ? '管理权限 · 模拟' : '计算机科学与技术' }}</small>
          </div>
        </div>
      </header>
      <main>
        <template v-if="page === 'explore'">
          <div class="page-heading">
            <div>
              <div class="heading-kicker">校园资源，共享探索</div>
              <h1>欢迎来到我的智能实验室预约系统</h1>
              <p>从一个想法开始，为探索预留时间。</p>
            </div>
            <div class="date-chip">
              <el-icon><Calendar /></el-icon>{{ dateLabel(dateKey()) }}
            </div>
          </div>
          <section class="intro-panel">
            <div class="intro-copy">
              <span class="intro-tag"><span class="online-dot"></span>实验资源预约开放中</span>
              <h2>专注于实验，<br />把安排交给我们。</h2>
              <p>选择实验室或设备，查看空闲时段，<br />轻松开启下一段研究与实践。</p>
              <button
                class="light-button"
                @click="role === 'student' ? navigate('assistant') : switchRole()"
              >
                让 AI 帮我找 <el-icon><TopRight /></el-icon>
              </button>
            </div>
            <div class="lab-visual" aria-hidden="true">
              <div class="visual-grid"></div>
              <div class="visual-window"><span></span><span></span><span></span></div>
              <div class="visual-desk">
                <div class="visual-monitor">
                  <div class="monitor-line"></div>
                  <div class="monitor-chart"><i></i><i></i><i></i><i></i><i></i></div>
                </div>
                <div class="monitor-stand"></div>
              </div>
              <div class="visual-tower"><i></i><i></i><i></i></div>
              <div class="visual-plant"><i></i><i></i><span></span></div>
              <div class="visual-floor"></div>
              <span class="visual-caption">为每一个值得探索的想法</span>
            </div>
            <div class="intro-stats">
              <div>
                <strong>03<span>间</span></strong
                ><small>专业实验室</small>
              </div>
              <div>
                <strong>02<span>间</span></strong
                ><small>当前开放</small>
              </div>
              <div>
                <strong>08–18<span>时</span></strong
                ><small>开放时间 · 午间休息</small>
              </div>
            </div>
          </section>
          <section class="resources-section">
            <div class="section-heading">
              <div class="resource-tabs" role="tablist" aria-label="资源类型">
                <button
                  v-for="k in ['实验室', '设备']"
                  :key="k"
                  role="tab"
                  :aria-selected="kind === k"
                  :class="{ selected: kind === k }"
                  @click="kind = k"
                >
                  {{ k === '实验室' ? '全部实验室' : '独立设备'
                  }}<span>{{ resources.filter((r) => r.type === k).length }}</span>
                </button>
              </div>
              <span class="section-hint">选择空间，再选择适合的时段</span>
            </div>
            <div class="filter-row">
              <el-input
                v-model="search"
                clearable
                placeholder="搜索名称、位置或研究方向"
                aria-label="搜索资源"
                ><template #prefix
                  ><el-icon><Search /></el-icon></template></el-input
              ><el-select v-model="category" aria-label="选择学科"
                ><el-option
                  v-for="c in ['全部学科', '计算机', '电子工程', '基础科学']"
                  :key="c"
                  :label="c"
                  :value="c" /></el-select
              ><input
                v-model="selectedDate"
                class="date-input"
                type="date"
                :min="dateKey()"
                aria-label="查看空闲日期"
                @change="
                  selectedDate = selectedDate < dateKey() ? dateKey() : selectedDate || dateKey(1)
                "
              /><el-checkbox v-model="openOnly">仅看开放资源</el-checkbox>
            </div>
            <div class="result-line">
              <span
                >共 <strong>{{ filteredResources.length }}</strong> 个{{ kind }}资源</span
              ><span>空闲时段：{{ dateLabel(selectedDate) }}</span>
            </div>
            <div v-if="filteredResources.length" class="resource-grid">
              <article v-for="r in filteredResources" :key="r.id" class="resource-card">
                <div class="room-art" :class="r.scene">
                  <div class="room-ceiling"></div>
                  <div class="room-window"></div>
                  <div class="room-board"><span></span><span></span><span></span></div>
                  <div class="room-table">
                    <div v-for="i in 3" :key="i" class="room-screen"><i></i></div>
                  </div>
                  <div class="room-stools"><i></i><i></i><i></i></div>
                  <span class="resource-type">{{
                    r.type === '实验室' ? r.location.split(' ')[1] : '独立设备'
                  }}</span><span
                    class="resource-status"
                    :class="{ maintenance: r.status !== '开放' }"
                    ><i></i>{{ r.status }}</span
                  ><span class="art-label">{{ r.category }}</span>
                </div>
                <div class="resource-content">
                  <div class="resource-title">
                    <h3>{{ r.name }}</h3>
                    <span>{{ r.capacity }}</span>
                  </div>
                  <p class="resource-location">
                    <el-icon><Location /></el-icon>{{ r.location }}
                  </p>
                  <div class="tags">
                    <span v-for="tag in r.tags" :key="tag">{{ tag }}</span>
                  </div>
                  <div class="resource-meta">
                    <span
                      ><el-icon><Clock /></el-icon>08:00–18:00 <small>午间休息</small></span
                    ><span :class="{ 'muted-text': r.status !== '开放' }">{{
                      r.status === '开放' ? `${available(r)} 个空闲时段` : '暂不可预约'
                    }}</span>
                  </div>
                  <div class="card-actions">
                    <button class="text-button" @click="detailResource = r">查看详情 ↗</button
                    ><el-button
                      type="primary"
                      :disabled="r.status !== '开放' || role === 'admin'"
                      @click="openBooking(r)"
                      >{{
                        r.status !== '开放'
                          ? '维护中'
                          : role === 'admin'
                            ? '学生可预约'
                            : '立即预约'
                      }}</el-button
                    >
                  </div>
                </div>
              </article>
            </div>
            <div v-else class="empty-state">
              <el-icon><Search /></el-icon>
              <h3>没有找到匹配的资源</h3>
              <p>试试其他名称，或取消筛选。</p>
              <el-button
                @click="
                  () => {
                    search = ''
                    category = '全部学科'
                    openOnly = false
                  }
                "
                >清除筛选</el-button
              >
            </div>
          </section>
          <section class="bottom-note">
            <el-icon><InfoFilled /></el-icon>
            <div>
              <strong>预约小贴士</strong>
              <p>
                请提前安排实验时间。提交后需要管理员审核，待审核与已通过的申请都会占用所选时段。
              </p>
            </div>
            <button
              class="text-button"
              @click="
                role === 'student'
                  ? (navigate('assistant'), sendChat('预约有哪些规则？'))
                  : ElMessage.info('仅待审核申请可处理；拒绝后释放时段。')
              "
            >
              查看预约规则 ↗
            </button>
          </section>
        </template>
        <template v-if="page === 'records' || page === 'review'"
          ><div class="page-heading">
            <div>
              <div class="heading-kicker">
                {{ page === 'review' ? '让资源有序流转' : '每一次探索，都有记录' }}
              </div>
              <h1>{{ title }}</h1>
              <p>
                {{
                  page === 'review'
                    ? '查看预约用途与时间，及时处理学生申请。'
                    : '跟进申请状态，管理你的实验安排。'
                }}
              </p>
            </div>
            <el-button v-if="page === 'records'" type="primary" @click="navigate('explore')"
              ><el-icon><Plus /></el-icon>新建预约</el-button
            ><span v-else class="date-chip"
              ><span class="online-dot"></span>{{ pendingCount }} 项待处理</span
            >
          </div>
          <div class="summary-strip">
            <div v-for="(label, state) in statusLabels" :key="state">
              <span class="status-dot" :class="state"></span>
              <div>
                <strong>{{
                  (page === 'review' ? bookings : ownBookings).filter((b) => b.status === state)
                    .length
                }}</strong><small>{{ label }}</small>
              </div>
            </div>
          </div>
          <section class="records-panel">
            <div class="records-heading">
              <h2>{{ page === 'review' ? '预约申请' : '预约记录' }}</h2>
              <el-select v-if="page === 'records'" v-model="recordStatus" aria-label="筛选预约状态"
                ><el-option label="全部状态" value="all" /><el-option
                  v-for="(label, state) in statusLabels"
                  :key="state"
                  :label="label"
                  :value="state" /></el-select
              ><el-select v-else v-model="reviewStatus" aria-label="筛选审核状态"
                ><el-option label="全部状态" value="all" /><el-option
                  v-for="(label, state) in statusLabels"
                  :key="state"
                  :label="label"
                  :value="state"
              /></el-select>
            </div>
            <div class="table-scroll">
              <table class="booking-table">
                <thead>
                  <tr>
                    <th>预约资源</th>
                    <th v-if="page === 'review'">申请人</th>
                    <th>日期与时段</th>
                    <th>用途</th>
                    <th>状态</th>
                    <th>操作</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="b in displayedBookings" :key="b.id">
                    <td>
                      <strong>{{ getResource(b.resource).name }}</strong><small>{{
                        getResource(b.resource).location
                      }}</small>
                    </td>
                    <td v-if="page === 'review'">{{ b.user }}</td>
                    <td>
                      {{ b.date }}<small>{{ b.slot }}</small>
                    </td>
                    <td class="purpose-cell">{{ b.purpose }}</td>
                    <td>
                      <span class="status-pill" :class="b.status">{{
                        statusLabels[b.status]
                      }}</span>
                    </td>
                    <td>
                      <div class="table-actions">
                        <button class="text-button" @click="recordDetail = b">详情</button
                        ><template v-if="page === 'review' && b.status === 'pending'"
                          ><button class="text-button" @click="reviewBooking(b, true)">通过</button
                          ><button class="text-button danger" @click="reviewBooking(b, false)">
                            拒绝
                          </button></template
                        ><button
                          v-if="page === 'records' && b.status === 'pending'"
                          class="text-button danger"
                          @click="cancelBooking(b)"
                        >
                          取消
                        </button>
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
            <div v-if="!displayedBookings.length" class="empty-state">
              <el-icon><Calendar /></el-icon>
              <h3>当前没有符合条件的{{ page === 'review' ? '申请' : '预约' }}</h3>
              <p>可以切换筛选查看其他记录。</p>
            </div>
            <div class="table-footer">
              共 {{ displayedBookings.length }} 条记录<span>演示数据 · 刷新后保留</span>
            </div>
          </section></template
        >
        <template v-if="page === 'assistant'"
          ><div class="page-heading">
            <div>
              <div class="heading-kicker">从想法到预约，和你一起完成</div>
              <h1>实验室 AI 助手</h1>
              <p>问规则、查空闲，或者用一句话开始预约。</p>
            </div>
            <span class="demo-label">模拟对话 · 未接入大模型</span>
          </div>
          <div class="assistant-layout">
            <section class="chat-panel">
              <div class="chat-header">
                <span class="assistant-avatar">✧</span>
                <div>
                  <strong>知行助手</strong
                  ><small><span class="online-dot"></span>基于演示数据提供帮助</small>
                </div>
                <button
                  class="text-button"
                  @click="
                    () => {
                      chatMessages = [welcome()]
                      aiDraft = null
                      aiStage = ''
                    }
                  "
                >
                  新对话
                </button>
              </div>
              <div ref="chatBody" class="chat-messages" aria-live="polite">
                <div
                  v-for="(m, index) in chatMessages"
                  :key="index"
                  class="chat-message"
                  :class="m.role"
                >
                  <span class="message-avatar">{{ m.role === 'user' ? '林' : '✧' }}</span>
                  <div>
                    <div v-if="m.trace?.length" class="trace-list">
                      <span v-for="t in m.trace" :key="t">✓ {{ t }}</span>
                    </div>
                    <p class="message-bubble">{{ m.text }}</p>
                  </div>
                </div>
              </div>
              <div v-if="aiDraft" class="ai-draft">
                <div class="draft-title">
                  <strong>{{
                    aiStage === 'confirm' ? '请确认预约信息' : '补充预约信息'
                  }}</strong><span>{{ getResource(aiDraft.resource).name }}</span>
                </div>
                <template v-if="aiStage === 'details'"
                  ><div class="draft-fields">
                    <label
                      >预约日期<input
                        v-model="aiDraft.date"
                        class="date-input"
                        type="date"
                        :min="dateKey()"
                        @change="aiDraft.slot = ''" /></label
                    ><label
                      >预约时段<select v-model="aiDraft.slot" class="native-select">
                        <option disabled value="">请选择时段</option>
                        <option
                          v-for="s in slots"
                          :key="s"
                          :value="s"
                          :disabled="
                            aiDraft.date &&
                            (isPast(aiDraft.date, s) ||
                              conflict(bookings, aiDraft.resource, aiDraft.date, s))
                          "
                        >
                          {{ s
                          }}{{
                            aiDraft.date && conflict(bookings, aiDraft.resource, aiDraft.date, s)
                              ? ' · 已占用'
                              : ''
                          }}
                        </option>
                      </select></label
                    >
                  </div>
                  <el-input
                    v-model="aiDraft.purpose"
                    placeholder="填写实验用途（至少 4 个字）"
                    maxlength="200"
                    aria-label="AI 预约用途"
                /></template>
                <p v-else>
                  {{ aiDraft.date }} · {{ aiDraft.slot }}<br />用途：{{ aiDraft.purpose }}
                </p>
                <div class="draft-actions">
                  <button
                    class="text-button"
                    @click="
                      () => {
                        aiDraft = null
                        aiStage = ''
                        answer('已放弃草稿，没有提交。')
                      }
                    "
                  >
                    放弃草稿</button
                  ><el-button v-if="aiStage === 'details'" type="primary" @click="prepareAi"
                    >检查空闲</el-button
                  ><template v-else
                    ><el-button @click="aiStage = 'details'">修改信息</el-button
                    ><el-button type="primary" @click="submitAi">确认提交申请</el-button></template
                  >
                </div>
              </div>
              <div class="chat-composer">
                <div class="suggestions">
                  <button v-for="s in suggestions" :key="s" @click="sendChat(s)">{{ s }}</button>
                </div>
                <form class="message-input" @submit.prevent="sendChat()">
                  <input
                    v-model="chatInput"
                    aria-label="发送给助手的消息"
                    placeholder="例如：帮我预约智能计算实验室"
                    maxlength="500"
                  /><button type="submit" :disabled="!chatInput.trim()" aria-label="发送消息">
                    <el-icon><Top /></el-icon>
                  </button>
                </form>
                <small>规则驱动的交互演示，确认后仅创建本地模拟申请。</small>
              </div>
            </section>
            <aside class="assistant-guide">
              <h3>让预约更简单</h3>
              <p>先聊清需求，再安排时间。</p>
              <ol>
                <li>
                  <span>1</span>
                  <div>
                    <strong>说明想做的实验</strong>
                    <p>选择实验室或独立设备。</p>
                  </div>
                </li>
                <li>
                  <span>2</span>
                  <div>
                    <strong>补充日期与时段</strong>
                    <p>根据演示记录检查空闲。</p>
                  </div>
                </li>
                <li>
                  <span>3</span>
                  <div>
                    <strong>核对后确认提交</strong>
                    <p>提交后仍需管理员审核。</p>
                  </div>
                </li>
              </ol>
              <div class="guide-note">
                <el-icon><Lock /></el-icon>
                <p>不会自动替你提交。<br />每一次申请，都由你确认。</p>
              </div>
              <button class="text-button" @click="navigate('records')">查看我的预约 ↗</button>
            </aside>
          </div></template
        >
        <footer class="main-footer">
          <span>知行实验室 · 让资源连接每一个想法</span
          ><a href="development-plan.html" target="_blank" rel="noopener">查看功能开发计划 ↗</a
          ><span>交互原型 / 本地模拟数据</span>
        </footer>
      </main>
    </div>
    <el-dialog
      :model-value="!!detailResource"
      title="资源详情"
      width="600px"
      @close="detailResource = null"
      ><template v-if="detailResource"
        ><span
          class="status-pill"
          :class="detailResource.status === '开放' ? 'approved' : 'cancelled'"
          >{{ detailResource.status }}</span
        >
        <h2 class="dialog-resource-title">{{ detailResource.name }}</h2>
        <p class="dialog-description">{{ detailResource.description }}</p>
        <dl class="detail-list">
          <div>
            <dt>所在位置</dt>
            <dd>{{ detailResource.location }}</dd>
          </div>
          <div>
            <dt>容量 / 数量</dt>
            <dd>{{ detailResource.capacity }}</dd>
          </div>
          <div>
            <dt>开放时间</dt>
            <dd>08:00–12:00 / 14:00–18:00</dd>
          </div>
          <div>
            <dt>设备配置</dt>
            <dd>{{ detailResource.equipment }}</dd>
          </div>
        </dl>
        <p class="inline-notice">
          整间实验室预约与内部设备预约在相同时段相互冲突。设备为单台独立预约。
        </p></template
      ><template #footer
        ><el-button @click="detailResource = null">关闭</el-button
        ><el-button
          v-if="detailResource"
          type="primary"
          :disabled="detailResource.status !== '开放' || role !== 'student'"
          @click="openBooking(detailResource)"
          >选择时段</el-button
        ></template
      ></el-dialog
    >
    <el-dialog
      :model-value="!!bookingResource"
      :title="bookingStep === 0 ? '预约资源' : '确认预约信息'"
      width="600px"
      @close="bookingResource = null"
      ><template v-if="bookingResource"
        ><div class="booking-summary">
          <span class="booking-icon"
            ><el-icon><OfficeBuilding /></el-icon
          ></span>
          <div>
            <h3>{{ bookingResource.name }}</h3>
            <p>{{ bookingResource.location }} · {{ bookingResource.capacity }}</p>
          </div>
          <span class="step-label">{{ bookingStep + 1 }} / 2</span>
        </div>
        <template v-if="bookingStep === 0"
          ><el-form label-position="top"
            ><el-form-item label="预约日期（必填）"
              ><input
                v-model="form.date"
                class="date-input full-width"
                type="date"
                :min="dateKey()"
                @change="form.slot = ''" /></el-form-item
            ><el-form-item label="预约时段（必填）"
              ><div class="slot-grid">
                <button
                  v-for="s in slots"
                  :key="s"
                  class="slot-button"
                  :class="{ chosen: form.slot === s }"
                  :disabled="
                    !form.date ||
                    isPast(form.date, s) ||
                    conflict(bookings, bookingResource.id, form.date, s)
                  "
                  @click="form.slot = s"
                >
                  <strong>{{ s }}</strong><small>{{
                    conflict(bookings, bookingResource.id, form.date, s)
                      ? '已占用'
                      : isPast(form.date, s)
                        ? '已过时'
                        : '可预约'
                  }}</small>
                </button>
              </div></el-form-item
            ><el-form-item label="实验用途（必填，至少 4 个字）"
              ><el-input
                v-model="form.purpose"
                type="textarea"
                :rows="3"
                maxlength="200"
                show-word-limit
                placeholder="例如：机器学习课程小组实验" /></el-form-item></el-form
        ></template>
        <dl v-else class="detail-list">
          <div>
            <dt>申请人</dt>
            <dd>林同学</dd>
          </div>
          <div>
            <dt>预约日期</dt>
            <dd>{{ form.date }}</dd>
          </div>
          <div>
            <dt>预约时段</dt>
            <dd>{{ form.slot }}</dd>
          </div>
          <div>
            <dt>实验用途</dt>
            <dd>{{ form.purpose }}</dd>
          </div>
        </dl>
        <p class="inline-notice">
          提交后进入待审核并占用时段；可在“我的预约”中取消待审核申请。
        </p></template
      ><template #footer
        ><el-button @click="bookingStep === 1 ? (bookingStep = 0) : (bookingResource = null)">{{
          bookingStep === 1 ? '返回修改' : '暂不预约'
        }}</el-button
        ><el-button v-if="bookingStep === 0" type="primary" @click="nextBooking"
          >下一步：核对信息</el-button
        ><el-button v-else type="primary" @click="submitBooking">确认提交申请</el-button></template
      ></el-dialog
    >
    <el-dialog
      :model-value="!!recordDetail"
      title="预约详情"
      width="560px"
      @close="recordDetail = null"
      ><template v-if="recordDetail"
        ><span class="status-pill" :class="recordDetail.status">{{
          statusLabels[recordDetail.status]
        }}</span>
        <h2 class="dialog-resource-title">{{ getResource(recordDetail.resource).name }}</h2>
        <dl class="detail-list">
          <div>
            <dt>预约编号</dt>
            <dd>{{ recordDetail.id }}</dd>
          </div>
          <div>
            <dt>申请人</dt>
            <dd>{{ recordDetail.user }}</dd>
          </div>
          <div>
            <dt>预约日期</dt>
            <dd>{{ recordDetail.date }}</dd>
          </div>
          <div>
            <dt>预约时段</dt>
            <dd>{{ recordDetail.slot }}</dd>
          </div>
          <div>
            <dt>实验用途</dt>
            <dd>{{ recordDetail.purpose }}</dd>
          </div>
        </dl>
        <p v-if="recordDetail.reason" class="rejection-note">拒绝原因：{{ recordDetail.reason }}</p>
        <p v-else class="inline-notice">
          {{
            recordDetail.status === 'pending'
              ? '管理员审核后将在此更新结果。'
              : recordDetail.status === 'approved'
                ? '申请已通过，请按预约时间使用资源。'
                : '申请已取消，资源时段已释放。'
          }}
        </p></template
      ><template #footer
        ><el-button @click="recordDetail = null">关闭</el-button></template
      ></el-dialog
    >
  </div>
</template>
