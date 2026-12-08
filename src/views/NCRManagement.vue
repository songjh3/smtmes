<template>
  <div class="page">

    <div class="metric-strip" style="margin-bottom: 16px">
      <div class="metric metric--danger">
        <div class="metric-label">待处理NCR</div>
        <div class="metric-value">{{ openCount }}</div>
      </div>
      <div class="metric">
        <div class="metric-label">已关闭NCR</div>
        <div class="metric-value">{{ closedCount }}</div>
      </div>
      <div class="metric metric--warning">
        <div class="metric-label">CAPA执行中</div>
        <div class="metric-value">{{ capaInProgress }}</div>
      </div>
      <div class="metric">
        <div class="metric-label">CAPA已完成</div>
        <div class="metric-value">{{ capaDone }}</div>
      </div>
    </div>

    <el-card style="margin-bottom: 16px">
      <template #header><span>NCR不合格报告</span></template>
      <el-table :data="ncrs" size="small" stripe>
        <el-table-column prop="id" label="NCR编号" width="100" />
        <el-table-column prop="defectType" label="缺陷类型" width="80" />
        <el-table-column prop="moNo" label="MO号" width="120" />
        <el-table-column prop="foundAt" label="发现工序" width="90" />
        <el-table-column prop="qty" label="数量" width="60" />
        <el-table-column prop="foundDate" label="发现日期" width="110" />
        <el-table-column prop="status" label="状态" width="80">
          <template #default="{ row }">
            <el-tag :type="row.status === '待处理' ? 'danger' : 'success'" size="small">
              {{ row.status }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="capaStatus" label="CAPA状态" width="100">
          <template #default="{ row }">
            <el-tag :type="row.capaStatus === 'CAPA已完成' ? 'success' : row.capaStatus === 'CAPA执行中' ? 'warning' : 'info'" size="small">
              {{ row.capaStatus }}
            </el-tag>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-card>
      <template #header><span>闭环质量管理流程</span></template>
      <el-steps :active="4" finish-status="success" align-center>
        <el-step title="发现不合格" description="AOI/操作员触发NCR" />
        <el-step title="NCR记录" description="登记缺陷类型/数量/工序" />
        <el-step title="CAPA启动" description="纠正预防措施制定" />
        <el-step title="CAPA执行" description="措施实施与验证" />
        <el-step title="关闭NCR" description="效果确认后关闭" />
      </el-steps>
    </el-card>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useWorkOrderStore } from '../stores/workOrder'

const store = useWorkOrderStore()
const ncrs = computed(() => store.ncrs || [])

const openCount = computed(() => ncrs.value.filter(n => n.status === '待处理').length)
const closedCount = computed(() => ncrs.value.filter(n => n.status === '已关闭').length)
const capaInProgress = computed(() => ncrs.value.filter(n => n.capaStatus === 'CAPA执行中').length)
const capaDone = computed(() => ncrs.value.filter(n => n.capaStatus === 'CAPA已完成').length)
</script>
