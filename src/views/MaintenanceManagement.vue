<template>
  <div class="page">

    <div class="metric-strip" style="margin-bottom: 16px">
      <div class="metric metric--accent">
        <div class="metric-label">总维护任务</div>
        <div class="metric-value">{{ totalCount }}</div>
      </div>
      <div class="metric">
        <div class="metric-label">待执行</div>
        <div class="metric-value">{{ pendingCount }}</div>
      </div>
      <div class="metric metric--warning">
        <div class="metric-label">执行中</div>
        <div class="metric-value">{{ inProgressCount }}</div>
      </div>
      <div class="metric">
        <div class="metric-label">预防性维护</div>
        <div class="metric-value">{{ preventiveCount }}</div>
      </div>
    </div>

    <el-card>
      <template #header><span>维护计划</span></template>
      <el-table :data="maintenance" size="small" stripe>
        <el-table-column prop="deviceId" label="设备编号" width="90" />
        <el-table-column prop="deviceName" label="设备名称" width="160" />
        <el-table-column prop="type" label="维护类型" width="110">
          <template #default="{ row }">
            <el-tag :type="row.type === '纠正性维护' ? 'danger' : 'warning'" size="small">{{ row.type }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="80">
          <template #default="{ row }">
            <el-tag :type="row.status === '执行中' ? 'primary' : 'info'" size="small">{{ row.status }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="scheduledDate" label="计划日期" width="110" />
        <el-table-column prop="technician" label="维护技师" width="80" />
        <el-table-column prop="description" label="描述" />
      </el-table>
    </el-card>

    <el-card style="margin-top: 16px">
      <template #header><span>维护管理特点</span></template>
      <el-descriptions :column="2" border size="small">
        <el-descriptions-item label="预防性维护">定期保养校准，自动提醒</el-descriptions-item>
        <el-descriptions-item label="纠正性维护">设备故障后触发，离线设备自动标记</el-descriptions-item>
        <el-descriptions-item label="排程联动">维护计划同步到APS排产，避免设备冲突使用</el-descriptions-item>
        <el-descriptions-item label="技师认证">检查维护技师资质认证</el-descriptions-item>
        <el-descriptions-item label="备件管理">消耗备件自动更新库存</el-descriptions-item>
        <el-descriptions-item label="使用计数">物料处理时自动增加使用计数器，达到阈值自动禁止使用</el-descriptions-item>
      </el-descriptions>
    </el-card>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useWorkOrderStore } from '../stores/workOrder'

const store = useWorkOrderStore()
const maintenance = computed(() => store.maintenance || [])

const totalCount = computed(() => maintenance.value.length)
const pendingCount = computed(() => maintenance.value.filter(m => m.status === '待执行').length)
const inProgressCount = computed(() => maintenance.value.filter(m => m.status === '执行中').length)
const preventiveCount = computed(() => maintenance.value.filter(m => m.type === '预防性维护').length)
</script>
