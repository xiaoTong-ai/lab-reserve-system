<script setup>
import { ref, computed } from 'vue'
import { RouterLink } from 'vue-router'

// 第二步：用数组存放多间实验室，每个元素都是一个对象。
// status 的可选值：open、maintenance、disabled。
const labs = [
  {
    id: 1,
    name: '智能计算实验室',
    location: '科技楼 A301',
    capacity: 40,
    status: 'open',
    description: '面向机器学习、算法研究与课程实验，配备高性能工作站和协作讨论区域。'
  },
  {
    id: 2,
    name: '电子创新实验室',
    location: '科技楼 B205',
    capacity: 28,
    status: 'open',
    description: '从电路原型到嵌入式开发，为电子设计与创新实践提供完整实验环境。'
  },
  {
    id: 3,
    name: '精密测量实验室',
    location: '实验楼 C102',
    capacity: 16,
    status: 'maintenance',
    unavailableReason: '仪器校准与环境维护，恢复时间待定。',
    description: '提供精密测量与光学实验条件，目前正在进行仪器校准与环境维护。'
  },
  {
    id: 4,
    name: '综合实践实验室',
    location: '实验楼 D201',
    capacity: 20,
    status: 'disabled',
    unavailableReason: '场地调整，重新开放时间待定。',
    description: '因场地调整暂停使用，重新开放时间待定。'
  }
]

// 代码中的状态标识，与用户看到的中文名称分别维护。
const statusLabels = {
  open: '开放',
  maintenance: '维护中',
  disabled: '已停用'
}

// 用户输入会在运行时变化，因此用 ref 保存搜索词。
const keyword = ref('')
const openOnly = ref(false)

// 搜索词与开放状态共同决定结果，不改动原始 labs 数组。
const filteredLabs = computed(() => {
  const searchText = keyword.value.trim().toLowerCase()

  return labs.filter((lab) => {
    const nameMatches = lab.name.toLowerCase().includes(searchText)
    const locationMatches = lab.location.toLowerCase().includes(searchText)
    const keywordMatches = nameMatches || locationMatches
    const statusMatches = !openOnly.value || lab.status === 'open'
    return keywordMatches && statusMatches
  })
})

function resetFilters() {
  keyword.value = ''
  openOnly.value = false
}

// null 表示没有选中资源；点击后保存对应的实验室对象。
const selectedLab = ref(null)

function showDetails(lab) {
  selectedLab.value = lab
}

function closeDetails() {
  selectedLab.value = null
}
</script>

<template>
  <div class="lab-learning-page">
    <header class="lab-page-header">
      <strong>◈ 知行实验室</strong>
      <RouterLink to="/">查看整体 Demo</RouterLink>
    </header>

    <section class="lab-page-content">
      <h1>探索实验室</h1>
      <p class="lab-page-description">了解实验空间，找到适合你研究与实践的地方。</p>

      <div class="lab-search-toolbar">
        <label class="lab-search-label" for="lab-search">搜索实验室</label>
        <input
          id="lab-search"
          v-model="keyword"
          class="lab-search-input"
          type="search"
          placeholder="输入实验室名称或位置"
        />
        <label class="lab-open-only">
          <input v-model="openOnly" type="checkbox" />
          仅看开放实验室
        </label>
        <button v-if="keyword" class="lab-clear-button" @click="keyword = ''">清除搜索</button>
      </div>

      <p class="lab-result-count" role="status">共 {{ filteredLabs.length }} 间实验室</p>
      <div v-if="filteredLabs.length > 0" class="lab-grid">
        <article v-for="lab in filteredLabs" :key="lab.id" class="lab-item">
          <div class="lab-item-illustration" aria-hidden="true">▦</div>
          <div class="lab-item-content">
            <div class="lab-item-heading">
              <h2>{{ lab.name }}</h2>
              <span class="lab-item-status">{{ statusLabels[lab.status] }}</span>
            </div>
            <p class="lab-item-meta">{{ lab.location }} / {{ lab.capacity }} 人</p>
            <p class="lab-item-description">{{ lab.description }}</p>
            <div class="lab-item-actions">
              <button class="lab-clear-button" @click="showDetails(lab)">查看详情</button>
            </div>
          </div>
        </article>
      </div>
      <div v-else class="lab-empty-state">
        <h2>没有找到匹配的实验室</h2>
        <p>试试其他名称或位置，或清除全部筛选查看所有实验室。</p>
        <button class="lab-clear-button" @click="resetFilters">清除筛选</button>
      </div>
    </section>

    <el-dialog
      :model-value="selectedLab !== null"
      title="实验室详情"
      width="560px"
      @close="closeDetails"
    >
      <div v-if="selectedLab" class="lab-detail">
        <h2>{{ selectedLab.name }}</h2>
        <p class="lab-detail-description">{{ selectedLab.description }}</p>
        <dl class="lab-detail-fields">
          <div>
            <dt>资源状态</dt>
            <dd>{{ statusLabels[selectedLab.status] }}</dd>
          </div>
          <div>
            <dt>所在位置</dt>
            <dd>{{ selectedLab.location }}</dd>
          </div>
          <div>
            <dt>容纳人数</dt>
            <dd>{{ selectedLab.capacity }} 人</dd>
          </div>
          <div>
            <dt>开放时段</dt>
            <dd>08:00–12:00 / 14:00–18:00</dd>
          </div>
        </dl>
        <p v-if="selectedLab.unavailableReason" class="lab-detail-notice">
          暂不可预约：{{ selectedLab.unavailableReason }}
        </p>
        <p v-else class="lab-detail-notice">
          当前开放。以上为开放资源的常规时段，具体是否空闲需在后续预约功能中查询。
        </p>
      </div>
      <template #footer>
        <el-button type="primary" @click="closeDetails">返回列表</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.lab-learning-page {
  min-height: 100vh;
  background: #f3f7fa;
  color: #223e50;
}
.lab-page-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  padding: 22px max(24px, calc((100vw - 1080px) / 2));
  background: #17364a;
  color: #fff;
}
.lab-page-header strong {
  font-size: 20px;
}
.lab-page-header a {
  color: #b7d7d4;
  font-size: 12px;
}
.lab-page-content {
  max-width: 1128px;
  margin: auto;
  padding: 44px 24px;
}
.lab-page-content h1 {
  font-size: 30px;
  margin-bottom: 10px;
}
.lab-page-description {
  color: #6e8391;
  font-size: 14px;
  margin-bottom: 28px;
}
.lab-result-count {
  margin-bottom: 16px;
  color: #7d8f9b;
  font-size: 12px;
}
.lab-search-toolbar {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
  padding: 18px;
  margin-bottom: 18px;
  background: #fff;
  border: 1px solid #dae5eb;
  border-radius: 8px;
}
.lab-search-label {
  font-size: 13px;
  color: #526b7a;
}
.lab-open-only {
  display: flex;
  align-items: center;
  gap: 7px;
  font-size: 13px;
  color: #526b7a;
  cursor: pointer;
}
.lab-open-only input {
  width: 16px;
  height: 16px;
  accent-color: #208774;
}
.lab-search-input {
  width: 360px;
  max-width: 100%;
  min-width: 0;
  padding: 10px 12px;
  border: 1px solid #cbdce3;
  border-radius: 5px;
  color: #223e50;
  background: #fbfdfd;
  font-size: 13px;
}
.lab-clear-button {
  border: 1px solid #b7d4cc;
  border-radius: 5px;
  padding: 9px 14px;
  background: #fff;
  color: #287e6e;
  font-size: 12px;
}
.lab-empty-state {
  padding: 44px 20px;
  text-align: center;
  background: #fff;
  border: 1px dashed #c6d8e0;
  border-radius: 8px;
}
.lab-empty-state h2 {
  font-size: 18px;
}
.lab-empty-state p {
  margin: 12px 0 20px;
  font-size: 13px;
  color: #7d8f9b;
  line-height: 1.8;
}
.lab-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 20px;
}
.lab-item {
  min-width: 0;
  background: white;
  border: 1px solid #dae5eb;
  border-radius: 10px;
  overflow: hidden;
}
.lab-item-illustration {
  height: 105px;
  background: #d9e8ee;
  color: #6d95a5;
  display: grid;
  place-items: center;
  font-size: 40px;
}
.lab-item-content {
  padding: 22px;
}
.lab-item-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}
.lab-item-heading h2 {
  font-size: 17px;
}
.lab-item-status {
  background: #edf2f5;
  color: #526b7a;
  border-radius: 4px;
  padding: 4px 8px;
  font-size: 11px;
  white-space: nowrap;
}
.lab-item-meta {
  margin: 14px 0;
  font-size: 13px;
  color: #7d8f9b;
}
.lab-item-description {
  font-size: 12px;
  line-height: 1.9;
  color: #6e8391;
}
.lab-item-content {
  display: flex;
  flex-direction: column;
  flex: 1;
}
.lab-item {
  display: flex;
  flex-direction: column;
}
.lab-item-actions {
  margin-top: auto;
  padding-top: 20px;
}
.lab-detail h2 {
  font-size: 21px;
  color: #223e50;
}
.lab-detail-description {
  margin-top: 14px;
  color: #6e8391;
  font-size: 13px;
  line-height: 1.9;
}
.lab-detail-fields {
  margin: 22px 0;
}
.lab-detail-fields > div {
  display: flex;
  gap: 15px;
  padding: 12px 0;
  border-bottom: 1px solid #e3ebef;
  font-size: 13px;
  line-height: 1.8;
}
.lab-detail-fields dt {
  min-width: 65px;
  color: #7d8f9b;
}
.lab-detail-fields dd {
  margin: 0;
  color: #223e50;
}
.lab-detail-notice {
  padding: 13px;
  border-radius: 5px;
  background: #edf5f1;
  color: #587d6b;
  font-size: 12px;
  line-height: 1.8;
}
@media (max-width: 900px) {
  .lab-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
@media (max-width: 600px) {
  .lab-search-input {
    width: 100%;
  }
  .lab-page-header {
    padding: 18px;
  }
  .lab-page-header strong {
    font-size: 17px;
  }
  .lab-page-content {
    padding: 28px 18px;
  }
  .lab-page-content h1 {
    font-size: 25px;
  }
  .lab-grid {
    grid-template-columns: 1fr;
  }
}
</style>
