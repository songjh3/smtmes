<template>
  <div class="page" v-if="wo">
    <div class="page-actions" style="margin-bottom: 16px">
        <el-button @click="$router.back()">返回</el-button>
    </div>

    <el-descriptions :column="3" border size="small" style="margin-bottom: 16px">
      <el-descriptions-item label="root_mo">{{ wo.rootMo }}</el-descriptions-item>
      <el-descriptions-item label="产品">{{ wo.product }}</el-descriptions-item>
      <el-descriptions-item label="客户">{{ wo.customer }}</el-descriptions-item>
      <el-descriptions-item label="计划数量">{{ wo.qty }}</el-descriptions-item>
      <el-descriptions-item label="完工数量">{{ wo.completedQty }}</el-descriptions-item>
      <el-descriptions-item label="交期">{{ wo.dueDate }}</el-descriptions-item>
      <el-descriptions-item label="状态">
        <el-tag :type="statusMap[wo.status]?.type">{{ statusMap[wo.status]?.label }}</el-tag>
      </el-descriptions-item>
      <el-descriptions-item label="操作员">{{ wo.operator || '-' }}</el-descriptions-item>
      <el-descriptions-item label="报工时间">{{ wo.reportTime ? new Date(wo.reportTime).toLocaleString() : '-' }}</el-descriptions-item>
    </el-descriptions>

    <el-card style="margin-bottom: 16px">
      <template #header><span>工艺路线流转</span></template>
      <div style="display: flex; align-items: center; gap: 4px; flex-wrap: wrap">
        <template v-for="(step, idx) in routingSteps" :key="step.id">
          <div
            style="padding: 8px 16px; border-radius: 5px; font-size: 13px; font-weight: 500; white-space: nowrap; text-align: center; min-width: 120px"
            :style="stepStyle(step, idx)"
          >
            <div>{{ step.name }}</div>
            <div style="font-size: 11px; font-weight: 400; margin-top: 2px" v-if="stepProgress(step, idx)">
              {{ stepProgress(step, idx) }}
            </div>
          </div>
          <el-icon v-if="idx < routingSteps.length - 1" style="color: #c2cdd5; margin: 0 2px"><ArrowRight /></el-icon>
        </template>
      </div>
    </el-card>

    <el-row :gutter="16">
      <el-col :span="14">
        <el-card>
          <template #header><span>设备实时数据</span></template>
          <el-descriptions :column="1" border size="small" v-if="wo.deviceId">
            <el-descriptions-item label="关联设备">{{ deviceName(wo.deviceId) }}</el-descriptions-item>
            <el-descriptions-item label="设备状态">
              <el-tag :type="deviceStatus(wo.deviceId)" size="small">{{ deviceStatusText(wo.deviceId) }}</el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="今日产量">{{ todayOutput(wo.deviceId) }}</el-descriptions-item>
            <el-descriptions-item label="OEE">{{ oee(wo.deviceId) }}%</el-descriptions-item>
            <el-descriptions-item label="采集频率">{{ collectRate(wo.deviceId) }}</el-descriptions-item>
          </el-descriptions>
          <el-empty v-else description="该工序无设备采集" :image-size="60" />
        </el-card>
      </el-col>
      <el-col :span="10">
        <el-card>
          <template #header><span>报工操作</span></template>
          <el-form label-width="80px" size="small">
            <el-form-item label="完工数量">
              <el-input-number v-model="reportForm.qty" :min="1" :max="wo.qty - wo.completedQty" style="width: 100%" />
            </el-form-item>
            <el-form-item label="操作员">
              <el-select v-model="reportForm.operator" style="width: 100%">
                <el-option v-for="op in operators" :key="op" :label="op" :value="op" />
              </el-select>
            </el-form-item>
            <el-form-item label="不良记录">
              <el-select v-model="reportForm.defects" multiple placeholder="选择不良类型" style="width: 100%">
                <el-option v-for="d in defectTypes" :key="d.code" :label="d.name" :value="d.code" />
              </el-select>
            </el-form-item>
            <el-form-item>
              <el-button type="primary" :disabled="wo.status === 'DONE'" @click="handleReport">提交报工</el-button>
            </el-form-item>
          </el-form>
        </el-card>
      </el-col>
    </el-row>
  </div>
  <div v-else class="page">
    <el-empty description="工单不存在" />
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRoute } from 'vue-router'
import { useWorkOrderStore } from '../stores/workOrder'
import { ElMessage } from 'element-plus'

const route = useRoute()
const store = useWorkOrderStore()

const wo = computed(() => store.workOrderById(route.params.id))
const routingSteps = computed(() => store.routingSteps)
const statusMap = computed(() => store.statusMap)
const defectTypes = computed(() => store.defectTypes || [])

const operators = ['张伟', '李娜', '王强', '赵敏', '刘洋']

const reportForm = ref({
  qty: 1,
  operator: operators[0],
  defects: [],
})

function stepStyle(step, idx) {
  const woStep = wo.value
  if (!woStep) return {}
  const stepWO = store.workOrders.find(w => w.rootMo === woStep.rootMo && w.routingStepId === step.id)
  if (!stepWO) return { background: '#f6f8f9', color: '#98a9b6', border: '1px solid #dde4e9' }
  const s = statusMap.value[stepWO.status]
  const colors = {
    info: { bg: '#f6f8f9', color: '#6c8394', border: '#dde4e9' },
    warning: { bg: '#fbf1dc', color: '#b48020', border: '#eddab0' },
    success: { bg: '#e6f4ec', color: '#2f7d5b', border: '#c9e6d7' },
    danger: { bg: '#fae9e6', color: '#ba4a3e', border: '#f0ccc6' },
  }
  const c = colors[s?.type] || colors.info
  return { background: c.bg, color: c.color, border: `1px solid ${c.border}` }
}

function stepProgress(step, idx) {
  const woStep = wo.value
  if (!woStep) return ''
  const stepWO = store.workOrders.find(w => w.rootMo === woStep.rootMo && w.routingStepId === step.id)
  if (!stepWO) return ''
  const pct = stepWO.qty > 0 ? Math.round(stepWO.completedQty / stepWO.qty * 100) : 0
  return `${stepWO.completedQty}/${stepWO.qty} = ${pct}%`
}

function deviceName(id) {
  const d = store.deviceData?.find(d => d.id === id)
  return d?.name || id
}
function deviceStatus(id) {
  const d = store.deviceData?.find(d => d.id === id)
  return d?.status === 'online' ? 'success' : 'danger'
}
function deviceStatusText(id) {
  const d = store.deviceData?.find(d => d.id === id)
  return d?.status === 'online' ? '在线' : '离线'
}
function todayOutput(id) {
  return store.deviceData?.find(d => d.id === id)?.todayOutput || 0
}
function oee(id) {
  return store.deviceData?.find(d => d.id === id)?.oee || 0
}
function collectRate(id) {
  return store.deviceData?.find(d => d.id === id)?.collectRate || '-'
}

function handleReport() {
  const result = store.reportWork(wo.value.id, {
    qty: reportForm.value.qty,
    defects: reportForm.value.defects,
    operator: reportForm.value.operator,
  })
  ElMessage[result.success ? 'success' : 'error'](result.msg)
}
</script>
