export const slots = ['08:00–10:00', '10:00–12:00', '14:00–16:00', '16:00–18:00']
export function dateKey(offset = 0) {
  const d = new Date()
  d.setDate(d.getDate() + offset)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}
export const resources = [
  {
    id: 'lab-1',
    lab: 'lab-1',
    type: '实验室',
    name: '智能计算实验室',
    location: '科技楼 A301',
    capacity: '32 人',
    category: '计算机',
    status: '开放',
    scene: 'compute',
    description: '面向机器学习、算法研究与课程实验，提供高性能计算环境与协作区域。',
    equipment: '高性能工作站 × 24 · GPU 服务器 × 2',
    tags: ['人工智能', '高性能计算']
  },
  {
    id: 'lab-2',
    lab: 'lab-2',
    type: '实验室',
    name: '电子创新实验室',
    location: '科技楼 B205',
    capacity: '24 人',
    category: '电子工程',
    status: '开放',
    scene: 'electronics',
    description: '从电路原型到嵌入式开发，为创新实践提供完整实验环境。',
    equipment: '数字示波器 × 8 · 焊接工作台 × 12',
    tags: ['电路设计', '嵌入式']
  },
  {
    id: 'lab-3',
    lab: 'lab-3',
    type: '实验室',
    name: '精密测量实验室',
    location: '实验楼 C102',
    capacity: '16 人',
    category: '基础科学',
    status: '维护中',
    scene: 'measure',
    description: '提供精密测量与光学实验条件，目前正在进行仪器校准与维护。',
    equipment: '光学平台 × 4 · 精密测量仪 × 6',
    tags: ['精密测量', '光学实验']
  },
  {
    id: 'eq-1',
    lab: 'lab-1',
    type: '设备',
    name: 'GPU 计算工作站 01',
    location: '科技楼 A301 · 01 号位',
    capacity: '1 台',
    category: '计算机',
    status: '开放',
    scene: 'compute',
    description: '用于模型训练、数据分析与计算实验。此资源为一台独立预约的设备。',
    equipment: 'RTX 4090 · 64GB 内存',
    tags: ['模型训练', '独立设备']
  },
  {
    id: 'eq-2',
    lab: 'lab-2',
    type: '设备',
    name: '数字示波器 01',
    location: '科技楼 B205 · 03 号台',
    capacity: '1 台',
    category: '电子工程',
    status: '开放',
    scene: 'electronics',
    description: '适用于模拟与数字电路信号采集，使用前请阅读设备安全规范。',
    equipment: '四通道 · 200MHz 带宽',
    tags: ['信号分析', '独立设备']
  },
  {
    id: 'eq-3',
    lab: 'lab-3',
    type: '设备',
    name: '精密光学测量仪',
    location: '实验楼 C102 · 02 号台',
    capacity: '1 台',
    category: '基础科学',
    status: '维护中',
    scene: 'measure',
    description: '仪器校准期间暂停预约。',
    equipment: '光学测量 · 防振平台',
    tags: ['光学实验', '校准中']
  }
]
export const statusLabels = {
  pending: '待审核',
  approved: '已通过',
  rejected: '已拒绝',
  cancelled: '已取消'
}
export function seedBookings() {
  return [
    {
      id: 'LR-202601',
      resource: 'lab-2',
      user: '林同学',
      own: true,
      date: dateKey(1),
      slot: slots[2],
      purpose: '嵌入式课程小组实验',
      status: 'pending',
      reason: ''
    },
    {
      id: 'LR-202602',
      resource: 'eq-1',
      user: '林同学',
      own: true,
      date: dateKey(2),
      slot: slots[1],
      purpose: '图像分类模型训练',
      status: 'approved',
      reason: ''
    },
    {
      id: 'LR-202603',
      resource: 'lab-1',
      user: '陈同学',
      own: false,
      date: dateKey(1),
      slot: slots[0],
      purpose: '算法课程实验',
      status: 'pending',
      reason: ''
    },
    {
      id: 'LR-202604',
      resource: 'eq-2',
      user: '王同学',
      own: false,
      date: dateKey(2),
      slot: slots[2],
      purpose: '电路信号测量',
      status: 'pending',
      reason: ''
    },
    {
      id: 'LR-202605',
      resource: 'lab-2',
      user: '林同学',
      own: true,
      date: dateKey(-2),
      slot: slots[0],
      purpose: '创新项目讨论',
      status: 'rejected',
      reason: '用途为讨论，请优先使用研讨室。'
    }
  ]
}
export function conflict(bookings, id, date, slot) {
  const r = resources.find((r) => r.id === id)
  if (!r) return false
  return bookings.some((b) => {
    const other = resources.find((r) => r.id === b.resource)
    return (
      other &&
      ['pending', 'approved'].includes(b.status) &&
      b.date === date &&
      b.slot === slot &&
      other.lab === r.lab &&
      (r.type === '实验室' || other.type === '实验室' || r.id === other.id)
    )
  })
}
export function isPast(date, slot) {
  return new Date(`${date}T${slot.slice(0, 5)}:00`).getTime() <= Date.now()
}
export function loadBookings() {
  try {
    const data = JSON.parse(localStorage.getItem('lab-reserve-demo-v1'))
    if (
      Array.isArray(data) &&
      data.every(
        (b) =>
          resources.some((r) => r.id === b.resource) &&
          slots.includes(b.slot) &&
          statusLabels[b.status] &&
          /^\d{4}-\d{2}-\d{2}$/.test(b.date)
      )
    )
      return data
  } catch {}
  return seedBookings()
}
