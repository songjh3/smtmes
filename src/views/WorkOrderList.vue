<template>
  <div class="page">
    <div class="page-actions" style="margin-bottom: 16px">
        <el-input v-model="search" placeholder="搜索工单号/产品" style="width: 200px" size="small" />
        <el-button type="primary" size="small" @click="resetData">重置演示数据</el-button>
      </div>

    <el-collapse v-model="activeRoots">
      <el-collapse-item v-for="rm in filteredRootMOs" :key="rm.rootMo" :name="rm.rootMo">
        <template #title>
          <div style="display: flex; align-items: center; gap: 16px">
            <el-tag type="primary" size="large">{{ rm.rootMo }}</el-tag>
            <span style="font-size: 16px; font-weight: 500">{{ rm.product }}</span>
            <span style="color: #6c8394">{{ rm.customer }}</span>
            <el-tag type="info" size="small">共 {{ rm.workOrders.length }} 道工序工单</el-tag>
          </div>
        </template>

        <el-table :data="rm.workOrders" stripe size="small" style="margin-top: 8px">
          <el-table-column prop="moNo" label="MO号" width="160" />
          <el-table-column prop="routingStepName" label="工序" width="100">
            <template #default="{ row }">
              <el-tag size="small" :type="stepTagType(row.routingStepId)">{{ row.routingStepName }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="qty" label="计划数量" width="100" />
          <el-table-column prop="completedQty" label="完工数量" width="100" />
          <el-table-column prop="status" label="状态" width="100">
            <template #default="{ row }">
              <el-tag :type="statusMap[row.status]?.type" size="small">{{ statusMap[row.status]?.label }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="operator" label="操作员" width="80" />
          <el-table-column prop="dueDate" label="交期" width="110" />
          <el-table-column label="操作" width="100" fixed="right">
            <template #default="{ row }">
              <el-button type="primary" link size="small" @click="$router.push(`/workorders/${row.id}`)">详情</el-button>
            </template>
          </el-table-column>
        </el-table>
      </el-collapse-item>
    </el-collapse>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useWorkOrderStore } from '../stores/workOrder'

const store = useWorkOrderStore()
const search = ref('')
const activeRoots = ref([store.rootMOs[0]?.rootMo])

const statusMap = computed(() => store.statusMap)

const filteredRootMOs = computed(() => {
  if (!search.value) return store.rootMOs
  const s = search.value.toLowerCase()
  return store.rootMOs.filter(rm =>
    rm.rootMo.toLowerCase().includes(s) ||
    rm.product.toLowerCase().includes(s) ||
    rm.workOrders.some(wo => wo.moNo.toLowerCase().includes(s))
  )
})

function stepTagType(stepId) {
  const types = ['primary', 'success', 'success', 'warning', 'info', 'info']
  return types[stepId - 1] || 'info'
}

function resetData() {
  store.resetData()
}
</script>
