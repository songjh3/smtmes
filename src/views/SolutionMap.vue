<template>
  <div class="page">
    <el-row :gutter="16">
      <el-col :span="8" v-for="(domain, idx) in solutionMap" :key="idx">
        <el-card style="margin-bottom: 16px">
          <template #header>
            <div style="display: flex; align-items: center; gap: 8px">
              <el-icon :size="18"><component :is="domain.icon" /></el-icon>
              <span style="font-size: 15px; font-weight: 500">{{ domain.domain }}</span>
            </div>
          </template>
          <div style="margin-bottom: 12px">
            <span class="module-tag" v-for="mod in domain.modules" :key="mod">{{ mod }}</span>
          </div>
          <el-progress :percentage="moduleCoverage(domain)" :stroke-width="6" :color="coverageColor(domain)" style="margin-top: 12px" />
          <div style="font-size: 11px; color: var(--steel-500); margin-top: 6px">
            已实现 {{ implementedCount(domain) }}/{{ domain.modules.length }} 模块
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-card style="margin-top: 16px">
      <template #header><span>设计理念</span></template>
      <el-descriptions :column="2" border size="small">
        <el-descriptions-item label="架构理念">模块化但完全集成，30+模块互操作</el-descriptions-item>
        <el-descriptions-item label="部署模式">容器化部署，支持本地/云端/混合架构</el-descriptions-item>
        <el-descriptions-item label="物料模型">多级物料模型，支持批次/序列化/UID级追溯</el-descriptions-item>
        <el-descriptions-item label="设备集成">Connect IoT，协议无关（SECS/GEM / OPC-UA / REST / 文件 / 数据库）</el-descriptions-item>
        <el-descriptions-item label="数据平台">IoT数据平台，基于Kafka+Spark，事件驱动</el-descriptions-item>
        <el-descriptions-item label="质量管理">闭环NCR/CAPA + SPC + AQL抽样</el-descriptions-item>
        <el-descriptions-item label="可视化">fabLIVE数字双胞胎 + AR增强现实 + 实时仪表板</el-descriptions-item>
        <el-descriptions-item label="排产">高级计划和排产(APS)，优化组合和波动性</el-descriptions-item>
      </el-descriptions>
    </el-card>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useWorkOrderStore } from '../stores/workOrder'

const store = useWorkOrderStore()
const solutionMap = computed(() => store.solutionMap || [])
const implementedMap = { '计划和物流': 1, '制造运营': 5, '质量管理': 4, '工艺和设备工程': 2, '可视化和智能': 3, '集成和自动化': 2 }
function implementedCount(d) { return implementedMap[d.domain] || 0 }
function moduleCoverage(d) { return Math.round((implementedCount(d) / d.modules.length) * 100) }
function coverageColor(d) { const p = moduleCoverage(d); return p >= 80 ? '#52c41a' : p >= 50 ? '#faad14' : '#ff4d4f' }
</script>

<style scoped>
.module-tag { display: inline-block; font-size: 11px; padding: 3px 8px; border-radius: 4px; background: var(--steel-100); color: var(--steel-600); margin: 2px 4px 2px 0; border: 1px solid var(--steel-200); }
</style>
