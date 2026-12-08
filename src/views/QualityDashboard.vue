<template>
  <div class="page">

    <div class="metric-strip" style="margin-bottom: 16px">
      <div class="metric">
        <div class="metric-label">今日良率</div>
        <div class="metric-value">{{ yieldRate.toFixed(1) }}<span class="metric-unit">%</span></div>
      </div>
      <div class="metric metric--danger">
        <div class="metric-label">今日不良数</div>
        <div class="metric-value">{{ totalDefects }}</div>
      </div>
      <div class="metric metric--warning">
        <div class="metric-label">今日返工数</div>
        <div class="metric-value">{{ totalRework }}</div>
      </div>
      <div class="metric metric--accent">
        <div class="metric-label">AOI检测覆盖率</div>
        <div class="metric-value">100<span class="metric-unit">%</span></div>
      </div>
    </div>

    <el-row :gutter="16">
      <el-col :span="14">
        <el-card>
          <template #header><span>良率趋势（近30天）</span></template>
          <div ref="yieldChartRef" style="height: 300px"></div>
        </el-card>
      </el-col>
      <el-col :span="10">
        <el-card>
          <template #header><span>AOI缺陷分布</span></template>
          <div ref="defectChartRef" style="height: 300px"></div>
        </el-card>
      </el-col>
    </el-row>

    <el-card style="margin-top: 16px">
      <template #header><span>SPC统计过程控制 - 焊膏厚度监控</span></template>
      <div ref="spcChartRef" style="height: 280px"></div>
    </el-card>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import * as echarts from 'echarts'
import { useWorkOrderStore } from '../stores/workOrder'

const store = useWorkOrderStore()
const yieldChartRef = ref(null)
const defectChartRef = ref(null)
const spcChartRef = ref(null)
const qualityData = computed(() => store.qualityData || [])
const spcData = computed(() => store.spcData || [])
const yieldRate = computed(() => qualityData.value.length ? qualityData.value[qualityData.value.length - 1].yieldRate : 0)
const totalDefects = computed(() => qualityData.value.length ? qualityData.value[qualityData.value.length - 1].defectCount : 0)
const totalRework = computed(() => qualityData.value.length ? qualityData.value[qualityData.value.length - 1].reworkCount : 0)

onMounted(() => { initYieldChart(); initDefectChart(); initSPCChart() })

function initYieldChart() {
  const chart = echarts.init(yieldChartRef.value)
  chart.setOption({
    tooltip: { trigger: 'axis' },
    xAxis: { type: 'category', data: qualityData.value.map(d => d.date), axisLabel: { fontSize: 10 } },
    yAxis: { type: 'value', min: 85, max: 100, axisLabel: { formatter: '{value}%' } },
    series: [{ type: 'line', data: qualityData.value.map(d => d.yieldRate), smooth: true, areaStyle: { opacity: 0.1 }, itemStyle: { color: '#127673' }, markLine: { data: [{ yAxis: 95, name: '目标', lineStyle: { color: '#2f7d5b' } }] } }]
  })
}

function initDefectChart() {
  const chart = echarts.init(defectChartRef.value)
  chart.setOption({
    tooltip: { trigger: 'item' },
    series: [{ type: 'pie', radius: ['40%', '70%'], data: ['缺件','偏移','极性反','桥连','立碑','少锡','多锡','异物'].map((n, i) => ({ name: n, value: [23,18,12,15,8,10,6,5][i] })), label: { fontSize: 11 } }]
  })
}

function initSPCChart() {
  const chart = echarts.init(spcChartRef.value)
  chart.setOption({
    tooltip: { trigger: 'axis' },
    xAxis: { type: 'category', data: spcData.value.map(d => d.sample), name: '样本' },
    yAxis: { type: 'value', name: '厚度(mm)', min: 7, max: 13 },
    series: [
      { name: '测量值', type: 'line', data: spcData.value.map(d => d.value), symbol: 'none', lineStyle: { color: '#127673' } },
      { name: 'UCL', type: 'line', data: Array(50).fill(11.5), symbol: 'none', lineStyle: { type: 'dashed', color: '#ba4a3e' } },
      { name: 'LCL', type: 'line', data: Array(50).fill(8.5), symbol: 'none', lineStyle: { type: 'dashed', color: '#ba4a3e' } },
      { name: 'CL', type: 'line', data: Array(50).fill(10), symbol: 'none', lineStyle: { type: 'dashed', color: '#2f7d5b' } },
    ]
  })
}
</script>
