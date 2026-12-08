// 凯睿德制造 MES - Mock Data Generator
// 设计理念：6大领域 Solution Map，模块化完全集成

export const ROUTING_STEPS = [
  { id: 1, name: '烧录', code: 'PROGRAM', desc: 'IC编程', hasDevice: true, deviceType: 'programmer' },
  { id: 2, name: '贴片', code: 'PICKPLACE', desc: 'SMT贴片', hasDevice: true, deviceType: 'pickplace' },
  { id: 3, name: '回流焊', code: 'REFLOW', desc: '焊接固化', hasDevice: true, deviceType: 'reflow' },
  { id: 4, name: 'AOI检测', code: 'AOI', desc: '光学检测', hasDevice: true, deviceType: 'aoi' },
  { id: 5, name: '预装', code: 'PRELOAD', desc: '插件/压合', hasDevice: false },
  { id: 6, name: '组装', code: 'ASSEMBLY', desc: '整机装配', hasDevice: false },
]

export const STATUS_MAP = {
  PENDING: { label: '待派工', type: 'info' },
  WORKING: { label: '进行中', type: 'warning' },
  DONE: { label: '完工', type: 'success' },
  REWORK: { label: '返工', type: 'danger' },
  SCRAP: { label: '报废', type: 'danger' },
}

export const DEFECT_TYPES = [
  { name: '缺件', code: 'MISSING' },
  { name: '偏移', code: 'OFFSET' },
  { name: '极性反', code: 'POLARITY' },
  { name: '桥连', code: 'BRIDGE' },
  { name: '立碑', code: 'TOMBSTONE' },
  { name: '少锡', code: 'INSUFFICIENT_SOLDER' },
  { name: '多锡', code: 'EXCESS_SOLDER' },
  { name: '异物', code: 'FOREIGN' },
]

export const DEVICES = [
  { id: 'DEV001', name: 'Yamaha YG200', type: '贴片机', status: 'online', lastHeartbeat: '2分钟前', collectRate: '实时', protocol: 'SECS/GEM' },
  { id: 'DEV002', name: 'Panasonic NPM-W2', type: '贴片机', status: 'online', lastHeartbeat: '1分钟前', collectRate: '实时', protocol: 'SECS/GEM' },
  { id: 'DEV003', name: 'ASM SIP10', type: '贴片机', status: 'offline', lastHeartbeat: '3小时前', collectRate: '离线', protocol: 'SECS/GEM' },
  { id: 'DEV004', name: '回流焊炉 #1', type: '回流焊', status: 'online', lastHeartbeat: '30秒前', collectRate: '实时', protocol: 'OPC-UA' },
  { id: 'DEV005', name: 'Omron VT770', type: 'AOI', status: 'online', lastHeartbeat: '1分钟前', collectRate: '实时', protocol: 'REST API' },
  { id: 'DEV006', name: 'Koh Young Zenith', type: 'AOI', status: 'offline', lastHeartbeat: '5小时前', collectRate: '离线', protocol: 'REST API' },
  { id: 'DEV007', name: '烧录器 gang-1', type: '烧录', status: 'online', lastHeartbeat: '5分钟前', collectRate: '实时', protocol: 'TCP/IP' },
]

// 6大领域 Solution Map
export const SOLUTION_MAP = [
  {
    domain: '计划和物流',
    icon: 'Calendar',
    color: 'primary',
    modules: ['高级计划和排产(APS)', '物料物流/MSD', '成本核算'],
  },
  {
    domain: '制造运营',
    icon: 'Document',
    color: 'success',
    modules: ['订单管理', '路由和调度', '追溯和谱系', 'BOM管理', '数据采集', '主数据管理'],
  },
  {
    domain: '质量管理',
    icon: 'DataAnalysis',
    color: 'warning',
    modules: ['SPC统计过程控制', 'AQL抽样检验', 'NCR不合格管理', 'CAPA纠正预防', '文档管理', 'NPI新产品导入'],
  },
  {
    domain: '工艺和设备工程',
    icon: 'Setting',
    color: 'info',
    modules: ['维护管理', '设置验证', '实验管理(R2R)', '配方管理'],
  },
  {
    domain: '可视化和智能',
    icon: 'Monitor',
    color: 'danger',
    modules: ['实时仪表板', 'BI卡片', '数据仓库', 'fabLIVE数字双胞胎', '增强现实(AR)', '告警管理'],
  },
  {
    domain: '集成和自动化',
    icon: 'Connection',
    color: '',
    modules: ['企业集成(ERP)', '设备集成(Connect IoT)', '工厂自动化', 'IoT数据平台(Kafka)'],
  },
]

function generateWorkOrders() {
  const rootMOs = [
    { rootMo: 'RM20261208001', product: '智能控制器 X5', customer: '美的集团', qty: 5000, dueDate: '2026-12-15' },
    { rootMo: 'RM20261208002', product: '电源模块 PM300', customer: '格力电器', qty: 3000, dueDate: '2026-12-18' },
    { rootMo: 'RM20261208003', product: '驱动板 DR200', customer: '海尔智家', qty: 8000, dueDate: '2026-12-20' },
  ]

  const workOrders = []
  let woId = 1
  const today = new Date('2026-12-08')

  rootMOs.forEach((rm, rmIdx) => {
    const moCount = Math.floor(Math.random() * 2) + 2
    for (let m = 0; m < moCount; m++) {
      const moNo = `MO${rm.rootMo.slice(-6)}${String(m + 1).padStart(2, '0')}`
      const moQty = Math.floor(rm.qty / moCount)
      const moStartDay = rmIdx * 2 + m

      ROUTING_STEPS.forEach((step) => {
        const woPerStep = Math.random() > 0.6 ? 2 : 1
        for (let w = 0; w < woPerStep; w++) {
          let status = 'PENDING'
          const dayOffset = moStartDay + step.id + w
          if (dayOffset < 0) status = 'DONE'
          else if (dayOffset === 0) status = Math.random() > 0.5 ? 'WORKING' : 'DONE'
          else if (dayOffset <= 2) status = Math.random() > 0.4 ? 'WORKING' : 'PENDING'
          else status = 'PENDING'
          if (step.id === 4 && Math.random() > 0.7) status = 'REWORK'

          const startDate = new Date(today)
          startDate.setDate(startDate.getDate() + dayOffset + w)
          const span = status === 'DONE' ? 1 : Math.floor(Math.random() * 2) + 1
          const endDate = new Date(startDate)
          endDate.setDate(endDate.getDate() + span - 1)

          const qty = woPerStep > 1 ? Math.floor(moQty / woPerStep) : moQty
          const completedQty = status === 'DONE' ? qty : status === 'WORKING' ? Math.floor(qty * 0.6) : 0

          workOrders.push({
            id: woId++,
            rootMo: rm.rootMo,
            moNo,
            product: rm.product,
            customer: rm.customer,
            routingStepId: step.id,
            routingStepName: step.name,
            routingStepCode: step.code,
            routingStepDesc: step.desc,
            scheduleId: `SCH-${String(woId).padStart(4, '0')}`,
            qty,
            completedQty,
            status,
            dueDate: rm.dueDate,
            startDate: startDate.toISOString().slice(0, 10),
            endDate: endDate.toISOString().slice(0, 10),
            operator: status !== 'PENDING' ? ['张伟', '李娜', '王强', '赵敏', '刘洋'][Math.floor(Math.random() * 5)] : '',
            deviceId: step.hasDevice ? DEVICES.find(d => d.type.includes(step.deviceType === 'programmer' ? '烧录' : step.deviceType === 'pickplace' ? '贴片' : step.deviceType === 'reflow' ? '回流焊' : 'AOI'))?.id : null,
            reportTime: status === 'DONE' || status === 'WORKING' ? new Date(Date.now() - Math.random() * 86400000).toISOString() : null,
            defectCount: status === 'REWORK' ? Math.floor(Math.random() * 10) + 1 : 0,
            batchId: `BAT-${rm.rootMo.slice(-4)}-${step.id}`,
            panelId: status !== 'PENDING' ? `PNL-${woId}` : null,
            uid: status !== 'PENDING' ? `UID-${String(woId).padStart(6, '0')}` : null,
          })
        }
      })
    }
  })

  return workOrders
}

function generateQualityData() {
  const data = []
  for (let i = 30; i >= 0; i--) {
    const date = new Date(Date.now() - i * 86400000)
    data.push({
      date: `${date.getMonth() + 1}/${date.getDate()}`,
      yieldRate: 92 + Math.random() * 6,
      defectCount: Math.floor(Math.random() * 50) + 10,
      reworkCount: Math.floor(Math.random() * 15) + 2,
      ncrCount: Math.floor(Math.random() * 5),
      capaOpen: Math.floor(Math.random() * 3),
    })
  }
  return data
}

function generateSPCData() {
  const data = []
  for (let i = 0; i < 50; i++) {
    data.push({
      sample: i + 1,
      value: 10 + (Math.random() - 0.5) * 2,
      ucl: 11.5,
      lcl: 8.5,
      cl: 10,
    })
  }
  return data
}

function generateDeviceData() {
  return DEVICES.map(d => ({
    ...d,
    todayOutput: d.status === 'online' ? Math.floor(Math.random() * 5000) + 1000 : 0,
    oee: d.status === 'online' ? 70 + Math.random() * 20 : 0,
    alarmCount: d.status === 'offline' ? Math.floor(Math.random() * 3) : 0,
    maintenanceDue: Math.random() > 0.8,
    nextMaintenance: new Date(Date.now() + Math.random() * 30 * 86400000).toISOString().slice(0, 10),
  }))
}

function generateU9SyncLog() {
  const logs = []
  const actions = ['拉取MO', '拆分工单', '回传完工', '回传异常', '回传返工', '回传NCR', '同步BOM', '同步路由']
  for (let i = 0; i < 25; i++) {
    const time = new Date(Date.now() - i * 5 * 60000)
    logs.push({
      id: i + 1,
      time: time.toISOString(),
      action: actions[Math.floor(Math.random() * actions.length)],
      moNo: `MO${String(Math.floor(Math.random() * 3) + 1).padStart(6, '0')}`,
      status: Math.random() > 0.08 ? 'success' : 'fail',
      detail: Math.random() > 0.08 ? '成功' : '中间表写入超时',
    })
  }
  return logs
}

function generateNCR() {
  const defects = ['缺件', '偏移', '极性反', '桥连', '立碑', '少锡', '多锡', '异物']
  const ncrs = []
  for (let i = 0; i < 8; i++) {
    const open = Math.random() > 0.4
    ncrs.push({
      id: `NCR-${String(i + 1).padStart(4, '0')}`,
      defectType: defects[Math.floor(Math.random() * defects.length)],
      moNo: `MO${String(Math.floor(Math.random() * 3) + 1).padStart(6, '0')}`,
      foundAt: ['AOI检测', '预装', '组装'][Math.floor(Math.random() * 3)],
      foundDate: new Date(Date.now() - Math.random() * 7 * 86400000).toISOString().slice(0, 10),
      status: open ? '待处理' : '已关闭',
      capaStatus: open ? '-' : ['CAPA执行中', 'CAPA已完成'][Math.floor(Math.random() * 2)],
      qty: Math.floor(Math.random() * 100) + 5,
    })
  }
  return ncrs
}

function generateMaintenance() {
  return DEVICES.map((d) => ({
    deviceId: d.id,
    deviceName: d.name,
    type: d.status === 'offline' ? '纠正性维护' : '预防性维护',
    status: Math.random() > 0.7 ? '执行中' : '待执行',
    scheduledDate: new Date(Date.now() + Math.random() * 14 * 86400000).toISOString().slice(0, 10),
    technician: ['陈工', '林工', '黄工'][Math.floor(Math.random() * 3)],
    description: d.status === 'offline' ? '设备离线故障排查' : '定期保养校准',
  }))
}

export function initMockData() {
  return {
    workOrders: generateWorkOrders(),
    qualityData: generateQualityData(),
    spcData: generateSPCData(),
    deviceData: generateDeviceData(),
    u9SyncLog: generateU9SyncLog(),
    ncrs: generateNCR(),
    maintenance: generateMaintenance(),
    solutionMap: SOLUTION_MAP,
  }
}
