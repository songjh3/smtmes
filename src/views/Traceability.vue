<template>
  <div class="page">

    <el-card style="margin-bottom: 16px">
      <template #header><span>追溯查询</span></template>
      <el-form inline>
        <el-form-item label="root_mo">
          <el-input v-model="query.rootMo" placeholder="输入root_mo" style="width: 200px" />
        </el-form-item>
        <el-form-item label="UID">
          <el-input v-model="query.uid" placeholder="输入UID" style="width: 180px" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="doQuery">查询</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card v-if="results.length" style="margin-bottom: 16px">
      <template #header><span>追溯结果 - 多级物料模型</span></template>
      <el-table :data="results" size="small" stripe>
        <el-table-column prop="rootMo" label="root_mo" width="140" />
        <el-table-column prop="moNo" label="MO号" width="140" />
        <el-table-column prop="routingStepName" label="工序" width="80" />
        <el-table-column prop="batchId" label="批次" width="120" />
        <el-table-column prop="panelId" label="拼板" width="100" />
        <el-table-column prop="uid" label="UID" width="120" />
        <el-table-column prop="qty" label="数量" width="70" />
        <el-table-column prop="operator" label="操作员" width="70" />
        <el-table-column prop="deviceId" label="设备" width="80" />
        <el-table-column prop="reportTime" label="报工时间" width="160">
          <template #default="{ row }">{{ row.reportTime ? new Date(row.reportTime).toLocaleString() : '-' }}</template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="80">
          <template #default="{ row }">
            <el-tag :type="statusMap[row.status]?.type" size="small">{{ statusMap[row.status]?.label }}</el-tag>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-card v-if="results.length" style="margin-bottom: 16px">
      <template #header><span>谱系树 - root_mo → MO → 批次 → UID</span></template>
      <el-tree :data="genealogyTree" :props="{ children: 'children', label: 'label' }" default-expand-all />
    </el-card>

    <el-card>
      <template #header><span>多级物料模型说明</span></template>
      <el-descriptions :column="1" border size="small">
        <el-descriptions-item label="层级1 - root_mo">U9成品订单，关联客户和产品</el-descriptions-item>
        <el-descriptions-item label="层级2 - MO">MES按工序拆分的生产订单</el-descriptions-item>
        <el-descriptions-item label="层级3 - 批次(Batch)">同工序同批次的物料组</el-descriptions-item>
        <el-descriptions-item label="层级4 - 拼板(Panel)">SMT产线的物理载体</el-descriptions-item>
        <el-descriptions-item label="层级5 - UID">单个元件的唯一标识符，支持精细化追溯</el-descriptions-item>
      </el-descriptions>
    </el-card>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useWorkOrderStore } from '../stores/workOrder'

const store = useWorkOrderStore()
const statusMap = computed(() => store.statusMap)
const query = ref({ rootMo: '', uid: '' })
const results = ref([])

function doQuery() {
  let orders = store.workOrders
  if (query.value.rootMo) {
    orders = orders.filter(w => w.rootMo === query.value.rootMo)
  }
  if (query.value.uid) {
    orders = orders.filter(w => w.uid === query.value.uid)
  }
  results.value = orders.filter(w => w.uid).slice(0, 20)
}

const genealogyTree = computed(() => {
  if (!results.value.length) return []
  const rootMap = {}
  results.value.forEach(w => {
    if (!rootMap[w.rootMo]) {
      rootMap[w.rootMo] = { label: `${w.rootMo} - ${w.product}`, children: [] }
    }
    const moKey = w.moNo
    if (!rootMap[w.rootMo].children.find(c => c.label.startsWith(moKey))) {
      rootMap[w.rootMo].children.push({ label: moKey, children: [] })
    }
    const moNode = rootMap[w.rootMo].children.find(c => c.label.startsWith(moKey))
    moNode.children.push({
      label: `${w.batchId} | ${w.uid} | ${w.routingStepName} | ${w.operator || '-'}`,
    })
  })
  return Object.values(rootMap)
})
</script>
