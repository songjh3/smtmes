<template>
  <div class="page">

    <el-row :gutter="16">
      <el-col :span="8" v-for="d in deviceData" :key="d.id">
        <el-card style="margin-bottom: 16px">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px">
            <span style="font-size: 14px; font-weight: 500">{{ d.name }}</span>
            <el-tag :type="d.status === 'online' ? 'success' : 'danger'" size="small">
              {{ d.status === 'online' ? '在线' : '离线' }}
            </el-tag>
          </div>
          <el-descriptions :column="1" size="small" border>
            <el-descriptions-item label="设备编号">{{ d.id }}</el-descriptions-item>
            <el-descriptions-item label="设备类型">{{ d.type }}</el-descriptions-item>
            <el-descriptions-item label="今日产量">{{ d.todayOutput }}</el-descriptions-item>
            <el-descriptions-item label="OEE">{{ d.oee }}%</el-descriptions-item>
            <el-descriptions-item label="采集频率">{{ d.collectRate }}</el-descriptions-item>
            <el-descriptions-item label="最后心跳">{{ d.lastHeartbeat }}</el-descriptions-item>
            <el-descriptions-item label="告警次数">
              <el-tag :type="d.alarmCount > 0 ? 'danger' : 'info'" size="small">{{ d.alarmCount }}</el-tag>
            </el-descriptions-item>
          </el-descriptions>
          <div v-if="d.status === 'offline'" style="margin-top: 12px">
            <el-alert type="warning" :closable="false" show-icon>
              设备离线，已降级为人工报工模式
            </el-alert>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-card>
      <template #header><span>设备采集状态总览</span></template>
      <el-table :data="deviceData" stripe size="small">
        <el-table-column prop="id" label="设备编号" width="100" />
        <el-table-column prop="name" label="设备名称" width="200" />
        <el-table-column prop="type" label="类型" width="100" />
        <el-table-column prop="status" label="状态" width="80">
          <template #default="{ row }">
            <el-tag :type="row.status === 'online' ? 'success' : 'danger'" size="small">
              {{ row.status === 'online' ? '在线' : '离线' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="todayOutput" label="今日产量" width="100" />
        <el-table-column prop="oee" label="OEE" width="80">
          <template #default="{ row }">{{ row.oee }}%</template>
        </el-table-column>
        <el-table-column prop="collectRate" label="采集频率" width="100" />
        <el-table-column prop="lastHeartbeat" label="最后心跳" />
        <el-table-column prop="alarmCount" label="告警" width="60" />
      </el-table>
    </el-card>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useWorkOrderStore } from '../stores/workOrder'

const store = useWorkOrderStore()
const deviceData = computed(() => store.deviceData || [])
</script>
