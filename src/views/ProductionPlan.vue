<template>
  <div class="page">
    <div class="page-actions" style="margin-bottom: 16px; justify-content: flex-end">
        <el-radio-group v-model="viewMode" size="small">
          <el-radio-button label="day">按天</el-radio-button>
          <el-radio-button label="week">按周</el-radio-button>
        </el-radio-group>
        <el-select v-model="selectedRootMo" placeholder="全部订单" clearable style="width: 200px; margin-left: 12px" size="small">
          <el-option v-for="rm in rootMOs" :key="rm.rootMo" :label="`${rm.rootMo} - ${rm.product}`" :value="rm.rootMo" />
        </el-select>
      </div>

    <div class="metric-strip" style="margin-bottom: 16px">
      <div class="metric metric--accent">
        <div class="metric-label">总作业单</div>
        <div class="metric-value">{{ filteredOrders.length }}</div>
      </div>
      <div class="metric">
        <div class="metric-label">待派工</div>
        <div class="metric-value">{{ statusCount.PENDING }}</div>
      </div>
      <div class="metric metric--warning">
        <div class="metric-label">进行中</div>
        <div class="metric-value">{{ statusCount.WORKING }}</div>
      </div>
      <div class="metric">
        <div class="metric-label">已完工</div>
        <div class="metric-value">{{ statusCount.DONE }}</div>
      </div>
      <div class="metric metric--danger">
        <div class="metric-label">返工</div>
        <div class="metric-value">{{ statusCount.REWORK }}</div>
      </div>
      <div class="metric metric--danger">
        <div class="metric-label">报废</div>
        <div class="metric-value">{{ statusCount.SCRAP }}</div>
      </div>
    </div>

    <el-card>
      <template #header>
        <div style="display: flex; justify-content: space-between; align-items: center">
          <span>排程甘特图</span>
          <div style="font-size: 12px; color: var(--steel-500)">每个工序可创建多张作业单，按天/按周排产，一目了然</div>
        </div>
      </template>
      <div ref="ganttRef" style="height: 420px; overflow-x: auto"></div>
    </el-card>

    <el-card style="margin-top: 16px">
      <template #header><span>作业单明细</span></template>
      <el-table :data="filteredOrders" size="small" stripe max-height="300">
        <el-table-column prop="scheduleId" label="排程号" width="100" />
        <el-table-column prop="moNo" label="MO号" width="140" />
        <el-table-column prop="rootMo" label="root_mo" width="140" />
        <el-table-column prop="routingStepName" label="工序" width="80" />
        <el-table-column prop="startDate" label="开始日期" width="110" />
        <el-table-column prop="endDate" label="结束日期" width="110" />
        <el-table-column prop="qty" label="计划数量" width="90" />
        <el-table-column prop="completedQty" label="完工数量" width="90" />
        <el-table-column prop="status" label="状态" width="80">
          <template #default="{ row }"><el-tag :type="statusMap[row.status]?.type" size="small">{{ statusMap[row.status]?.label }}</el-tag></template>
        </el-table-column>
        <el-table-column prop="operator" label="操作员" width="70" />
        <el-table-column label="排程跨度" width="100">
          <template #default="{ row }">{{ daySpan(row) }}天</template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch, nextTick } from 'vue'
import * as echarts from 'echarts'
import { useWorkOrderStore } from '../stores/workOrder'

const store = useWorkOrderStore()
const ganttRef = ref(null)
const viewMode = ref('day')
const selectedRootMo = ref('')
const rootMOs = computed(() => store.rootMOs)
const statusMap = computed(() => store.statusMap)

const filteredOrders = computed(() => {
  let orders = store.workOrders
  if (selectedRootMo.value) orders = orders.filter(w => w.rootMo === selectedRootMo.value)
  return orders
})

const statusCount = computed(() => {
  const c = { PENDING: 0, WORKING: 0, DONE: 0, REWORK: 0, SCRAP: 0 }
  filteredOrders.value.forEach(w => { if (c[w.status] !== undefined) c[w.status]++ })
  return c
})

function daySpan(row) { return Math.round((new Date(row.endDate) - new Date(row.startDate)) / 86400000) + 1 }

let chart = null

function initGantt() {
  if (chart) chart.dispose()
  if (!ganttRef.value) return
  chart = echarts.init(ganttRef.value)
  const orders = filteredOrders.value
  if (!orders.length) { chart.setOption({ title: { text: '暂无数据', left: 'center', top: 'center', textStyle: { color: '#98a9b6', fontSize: 14 } } }); return }

  const dates = []
  const minDate = new Date(orders.reduce((min, w) => w.startDate < min ? w.startDate : min, orders[0].startDate))
  const maxDate = new Date(orders.reduce((max, w) => w.endDate > max ? w.endDate : max, orders[0].endDate))
  const cursor = new Date(minDate)
  while (cursor <= maxDate) { dates.push(new Date(cursor)); cursor.setDate(cursor.getDate() + 1) }

  const groups = {}
  orders.forEach(w => { const key = `${w.rootMo}|${w.routingStepName}`; if (!groups[key]) groups[key] = { rootMo: w.rootMo, stepName: w.routingStepName, orders: [] }; groups[key].orders.push(w) })

  const yCategories = Object.keys(groups)
  const seriesData = []
  yCategories.forEach((key, yIdx) => {
    const group = groups[key]
    group.orders.forEach(wo => {
      const startIdx = dates.findIndex(d => d.toISOString().slice(0, 10) === wo.startDate)
      const endIdx = dates.findIndex(d => d.toISOString().slice(0, 10) === wo.endDate)
      if (startIdx >= 0 && endIdx >= 0) {
        const colorMap = { PENDING: '#98a9b6', WORKING: '#b48020', DONE: '#2f7d5b', REWORK: '#ba4a3e', SCRAP: '#c45656' }
        seriesData.push({ name: `${wo.moNo}-${wo.scheduleId}`, value: [startIdx, yIdx, endIdx - startIdx + 1], itemStyle: { color: colorMap[wo.status] || '#127673' }, stepName: group.stepName, moNo: wo.moNo, status: wo.status, qty: wo.qty, completedQty: wo.completedQty })
      }
    })
  })

  chart.setOption({
    tooltip: { formatter: (params) => { const d = params.data; const sd = dates[d.value[0]]; const ed = dates[d.value[0] + d.value[2] - 1]; return `<b>${d.moNo}</b><br/>工序: ${d.stepName}<br/>排程: ${sd.getMonth()+1}/${sd.getDate()} ~ ${ed.getMonth()+1}/${ed.getDate()}<br/>计划: ${d.qty} / 完工: ${d.completedQty}<br/>状态: ${statusMap.value[d.status]?.label}` } },
    grid: { left: 140, right: 30, top: 30, bottom: 40 },
    xAxis: { type: 'category', data: dates.map(d => `${d.getMonth()+1}/${d.getDate()}`), axisLabel: { rotate: viewMode.value === 'day' ? 45 : 0, fontSize: 10 }, splitLine: { show: true, lineStyle: { type: 'dashed', color: '#eef2f4' } } },
    yAxis: { type: 'category', data: yCategories, axisLabel: { fontSize: 11 }, splitLine: { show: true, lineStyle: { type: 'dashed', color: '#eef2f4' } } },
    series: [{ type: 'custom', renderItem: (params, api) => { const start = api.coord([api.value(0), api.value(1)]); const end = api.coord([api.value(0) + api.value(2) - 1, api.value(1)]); const height = api.size([0, 1])[1] * 0.5; return { type: 'rect', shape: { x: start[0], y: start[1] - height / 2, width: end[0] - start[0], height: height }, style: { fill: api.visual('color'), stroke: '#fff', lineWidth: 1 } } }, encode: { x: [0, 2], y: 1 }, data: seriesData }],
  })
}

onMounted(() => { nextTick(() => initGantt()) })
watch([viewMode, selectedRootMo, () => store.workOrders], () => { nextTick(() => initGantt()) }, { deep: true })
</script>
