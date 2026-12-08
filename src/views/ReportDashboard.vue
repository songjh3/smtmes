<template>
  <div class="page">

    <div class="metric-strip" style="margin-bottom: 16px">
      <div class="metric metric--accent">
        <div class="metric-label">今日总产量</div>
        <div class="metric-value">{{ totalOutput }}</div>
      </div>
      <div class="metric">
        <div class="metric-label">综合良率</div>
        <div class="metric-value">{{ avgYield }}<span class="metric-unit">%</span></div>
      </div>
      <div class="metric metric--warning">
        <div class="metric-label">平均节拍</div>
        <div class="metric-value">{{ avgCycleTime }}<span class="metric-unit">s</span></div>
      </div>
      <div class="metric">
        <div class="metric-label">设备稼动率</div>
        <div class="metric-value">{{ avgOEE }}<span class="metric-unit">%</span></div>
      </div>
    </div>

    <el-row :gutter="16">
      <el-col :span="12">
        <el-card>
          <template #header><span>各工序产量对比</span></template>
          <div ref="outputChartRef" style="height: 300px"></div>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card>
          <template #header><span>各工序良率对比</span></template>
          <div ref="yieldChartRef" style="height: 300px"></div>
        </el-card>
      </el-col>
    </el-row>

    <el-card style="margin-top: 16px">
      <template #header><span>root_mo产能汇总</span></template>
      <el-table :data="rootMOSummary" size="small" stripe>
        <el-table-column prop="rootMo" label="root_mo" width="160" />
        <el-table-column prop="product" label="产品" width="160" />
        <el-table-column prop="customer" label="客户" width="120" />
        <el-table-column prop="totalQty" label="计划总量" width="100" />
        <el-table-column prop="completedQty" label="完工总量" width="100" />
        <el-table-column prop="progress" label="完成进度" width="200">
          <template #default="{ row }">
            <el-progress :percentage="row.progress" :stroke-width="10" />
          </template>
        </el-table-column>
        <el-table-column prop="dueDate" label="交期" width="110" />
        <el-table-column prop="status" label="整体状态" width="100">
          <template #default="{ row }">
            <el-tag :type="row.allDone ? 'success' : row.hasRework ? 'danger' : 'warning'" size="small">
              {{ row.allDone ? '已完工' : row.hasRework ? '有返工' : '进行中' }}
            </el-tag>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import * as echarts from 'echarts'
import { useWorkOrderStore } from '../stores/workOrder'

const store = useWorkOrderStore()
const outputChartRef = ref(null)
const yieldChartRef = ref(null)

const totalOutput = computed(() =>
  store.workOrders.reduce((sum, wo) => sum + wo.completedQty, 0)
)

const avgYield = computed(() => {
  const data = store.qualityData || []
  if (!data.length) return 0
  return (data.reduce((sum, d) => sum + d.yieldRate, 0) / data.length).toFixed(1)
})

const avgCycleTime = computed(() => (8 + Math.random() * 4).toFixed(1))

const avgOEE = computed(() => {
  const devices = store.deviceData || []
  if (!devices.length) return 0
  return (devices.reduce((sum, d) => sum + d.oee, 0) / devices.length).toFixed(1)
})

const rootMOSummary = computed(() => {
  return store.rootMOs.map(rm => {
    const totalQty = rm.workOrders.reduce((s, w) => s + w.qty, 0)
    const completedQty = rm.workOrders.reduce((s, w) => s + w.completedQty, 0)
    const allDone = rm.workOrders.every(w => w.status === 'DONE')
    const hasRework = rm.workOrders.some(w => w.status === 'REWORK')
    return {
      rootMo: rm.rootMo,
      product: rm.product,
      customer: rm.customer,
      totalQty,
      completedQty,
      progress: totalQty > 0 ? Math.round(completedQty / totalQty * 100) : 0,
      dueDate: rm.workOrders[0]?.dueDate || '-',
      allDone,
      hasRework,
    }
  })
})

onMounted(() => {
  initOutputChart()
  initYieldChart()
})

function initOutputChart() {
  const chart = echarts.init(outputChartRef.value)
  const stepNames = store.routingSteps.map(s => s.name)
  const stepOutput = store.routingSteps.map(s => {
    return store.workOrders
      .filter(w => w.routingStepId === s.id)
      .reduce((sum, w) => sum + w.completedQty, 0)
  })
  chart.setOption({
    tooltip: { trigger: 'axis' },
    xAxis: { type: 'category', data: stepNames },
    yAxis: { type: 'value' },
    series: [{
      type: 'bar',
      data: stepOutput,
      itemStyle: { color: '#127673' },
      barWidth: '50%',
    }]
  })
}

function initYieldChart() {
  const chart = echarts.init(yieldChartRef.value)
  const stepNames = store.routingSteps.map(s => s.name)
  const stepYields = store.routingSteps.map(s => {
    const wos = store.workOrders.filter(w => w.routingStepId === s.id)
    if (!wos.length) return 0
    const done = wos.filter(w => w.status === 'DONE')
    if (!done.length) return 0
    return (done.reduce((sum, w) => sum + (w.qty - (w.defectCount || 0)) / w.qty, 0) / done.length * 100).toFixed(1)
  })
  chart.setOption({
    tooltip: { trigger: 'axis', formatter: '{b}: {c}%' },
    xAxis: { type: 'category', data: stepNames },
    yAxis: { type: 'value', min: 80, max: 100, axisLabel: { formatter: '{value}%' } },
    series: [{
      type: 'bar',
      data: stepYields,
      itemStyle: {
        color: (params) => {
          const v = params.value
          return v >= 95 ? '#2f7d5b' : v >= 90 ? '#b48020' : '#ba4a3e'
        }
      },
      barWidth: '50%',
    }]
  })
}
</script>
