<template>
  <div class="page">

    <el-card style="margin-bottom: 16px">
      <template #header><span>扫码报工</span></template>
      <el-form :model="scanForm" label-width="100px" inline>
        <el-form-item label="扫描工单">
          <el-input v-model="scanForm.moNo" placeholder="输入/扫描MO号" style="width: 200px" />
        </el-form-item>
        <el-form-item label="工序">
          <el-select v-model="scanForm.stepId" placeholder="选择工序" style="width: 140px">
            <el-option v-for="s in routingSteps" :key="s.id" :label="s.name" :value="s.id" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="lookupOrder">查询</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card v-if="currentWO" style="margin-bottom: 16px">
      <template #header><span>工单信息</span></template>
      <el-descriptions :column="3" border size="small">
        <el-descriptions-item label="MO号">{{ currentWO.moNo }}</el-descriptions-item>
        <el-descriptions-item label="root_mo">{{ currentWO.rootMo }}</el-descriptions-item>
        <el-descriptions-item label="产品">{{ currentWO.product }}</el-descriptions-item>
        <el-descriptions-item label="工序">{{ currentWO.routingStepName }}</el-descriptions-item>
        <el-descriptions-item label="计划数量">{{ currentWO.qty }}</el-descriptions-item>
        <el-descriptions-item label="已完工">{{ currentWO.completedQty }}</el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="statusMap[currentWO.status]?.type" size="small">{{ statusMap[currentWO.status]?.label }}</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="关联设备">{{ deviceName(currentWO.deviceId) || '无' }}</el-descriptions-item>
        <el-descriptions-item label="设备状态">
          <el-tag v-if="currentWO.deviceId" :type="deviceStatus(currentWO.deviceId)" size="small">{{ deviceStatusText(currentWO.deviceId) }}</el-tag>
          <span v-else>-</span>
        </el-descriptions-item>
      </el-descriptions>
    </el-card>

    <el-card v-if="currentWO">
      <template #header><span>报工提交</span></template>
      <el-form :model="reportForm" label-width="100px">
        <el-form-item label="完工数量">
          <el-input-number v-model="reportForm.qty" :min="1" :max="currentWO.qty - currentWO.completedQty" />
        </el-form-item>
        <el-form-item label="操作员">
          <el-select v-model="reportForm.operator" style="width: 160px">
            <el-option v-for="op in operators" :key="op" :label="op" :value="op" />
          </el-select>
        </el-form-item>
        <el-form-item label="不良类型">
          <el-select v-model="reportForm.defects" multiple placeholder="选择不良类型" style="width: 100%">
            <el-option v-for="d in defectTypes" :key="d.code" :label="d.name" :value="d.code" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" :disabled="currentWO.status === 'DONE'" @click="handleReport">提交报工</el-button>
          <el-button @click="resetForm">重置</el-button>
        </el-form-item>
      </el-form>

      <el-divider />

      <div style="display: flex; gap: 12px; align-items: center">
        <el-icon style="font-size: 20px; color: #127673"><Connection /></el-icon>
        <span style="font-size: 13px; color: #6c8394">报工数据已写入中间表，MES将在5分钟内汇总回传U9</span>
      </div>
    </el-card>

    <el-card style="margin-top: 16px">
      <template #header><span>最近报工记录</span></template>
      <el-table :data="recentReports" size="small" stripe>
        <el-table-column prop="moNo" label="MO号" width="160" />
        <el-table-column prop="routingStepName" label="工序" width="100" />
        <el-table-column prop="operator" label="操作员" width="80" />
        <el-table-column prop="qty" label="完工数量" width="100" />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="statusMap[row.status]?.type" size="small">{{ statusMap[row.status]?.label }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="reportTime" label="报工时间" width="180">
          <template #default="{ row }">{{ row.reportTime ? new Date(row.reportTime).toLocaleString() : '-' }}</template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useWorkOrderStore } from '../stores/workOrder'
import { ElMessage } from 'element-plus'

const store = useWorkOrderStore()
const routingSteps = computed(() => store.routingSteps)
const statusMap = computed(() => store.statusMap)
const defectTypes = computed(() => store.defectTypes || [])
const operators = ['张伟', '李娜', '王强', '赵敏', '刘洋']

const scanForm = ref({ moNo: '', stepId: null })
const currentWO = ref(null)
const reportForm = ref({ qty: 1, operator: operators[0], defects: [] })

const recentReports = computed(() =>
  store.workOrders
    .filter(w => w.reportTime)
    .sort((a, b) => new Date(b.reportTime) - new Date(a.reportTime))
    .slice(0, 10)
)

function lookupOrder() {
  if (!scanForm.value.moNo) {
    ElMessage.warning('请输入MO号')
    return
  }
  const wo = store.workOrders.find(w => w.moNo === scanForm.value.moNo)
  if (!wo) {
    ElMessage.error('未找到该MO号')
    currentWO.value = null
    return
  }
  if (scanForm.value.stepId && wo.routingStepId !== scanForm.value.stepId) {
    ElMessage.warning('MO号与工序不匹配')
    return
  }
  currentWO.value = wo
  reportForm.value.qty = 1
  reportForm.value.defects = []
}

function handleReport() {
  const result = store.reportWork(currentWO.value.id, {
    qty: reportForm.value.qty,
    defects: reportForm.value.defects,
    operator: reportForm.value.operator,
  })
  ElMessage[result.success ? 'success' : 'error'](result.msg)
  if (result.success) {
    currentWO.value = store.workOrderById(currentWO.value.id)
  }
}

function resetForm() {
  scanForm.value = { moNo: '', stepId: null }
  currentWO.value = null
  reportForm.value = { qty: 1, operator: operators[0], defects: [] }
}

function deviceName(id) { return store.deviceData?.find(d => d.id === id)?.name }
function deviceStatus(id) { return store.deviceData?.find(d => d.id === id)?.status === 'online' ? 'success' : 'danger' }
function deviceStatusText(id) { return store.deviceData?.find(d => d.id === id)?.status === 'online' ? '在线' : '离线' }
</script>
