<template>
  <div class="page">

    <div class="metric-strip" style="margin-bottom: 16px">
      <div class="metric metric--accent">
        <div class="metric-label">今日拉取MO</div>
        <div class="metric-value">{{ pullCount }}</div>
      </div>
      <div class="metric">
        <div class="metric-label">今日回传</div>
        <div class="metric-value">{{ pushCount }}</div>
      </div>
      <div class="metric">
        <div class="metric-label">成功率</div>
        <div class="metric-value">{{ successRate }}<span class="metric-unit">%</span></div>
      </div>
      <div class="metric metric--warning">
        <div class="metric-label">回传间隔</div>
        <div class="metric-value">5<span class="metric-unit">分钟</span></div>
      </div>
    </div>

    <el-card style="margin-bottom: 16px">
      <template #header>
        <div style="display: flex; justify-content: space-between; align-items: center">
          <span>同步日志</span>
          <el-tag type="success" size="small">中间表模式</el-tag>
        </div>
      </template>
      <el-table :data="syncLog" size="small" stripe>
        <el-table-column prop="time" label="时间" width="180">
          <template #default="{ row }">{{ formatTime(row.time) }}</template>
        </el-table-column>
        <el-table-column prop="action" label="操作" width="120">
          <template #default="{ row }">
            <el-tag :type="actionTag(row.action)" size="small">{{ row.action }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="moNo" label="MO号" width="180" />
        <el-table-column prop="status" label="状态" width="80">
          <template #default="{ row }">
            <el-tag :type="row.status === 'success' ? 'success' : 'danger'" size="small">
              {{ row.status === 'success' ? '成功' : '失败' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="detail" label="详情" />
      </el-table>
    </el-card>

    <el-card>
      <template #header><span>集成架构说明</span></template>
      <el-descriptions :column="1" border size="small">
        <el-descriptions-item label="接口方式">数据库中间表（U9 ↔ MES）</el-descriptions-item>
        <el-descriptions-item label="拉取方式">MES定时轮询U9中间表，读取新下发的MO</el-descriptions-item>
        <el-descriptions-item label="拆分逻辑">MES按工艺路线将MO拆分为工序级工单</el-descriptions-item>
        <el-descriptions-item label="回传策略">报工时写中间表，每5分钟汇总一批回传U9</el-descriptions-item>
        <el-descriptions-item label="幂等保障">MO号唯一约束，重复拉取不产生重复工单</el-descriptions-item>
        <el-descriptions-item label="异常处理">中间表读写失败自动重试，失败告警</el-descriptions-item>
      </el-descriptions>
    </el-card>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useWorkOrderStore } from '../stores/workOrder'

const store = useWorkOrderStore()
const syncLog = computed(() => store.u9SyncLog || [])

const pullCount = computed(() => syncLog.value.filter(l => l.action === '拉取MO').length)
const pushCount = computed(() => syncLog.value.filter(l => l.action.startsWith('回传')).length)
const successRate = computed(() => {
  if (!syncLog.value.length) return 0
  return (syncLog.value.filter(l => l.status === 'success').length / syncLog.value.length * 100).toFixed(1)
})

function formatTime(t) {
  return new Date(t).toLocaleString()
}

function actionTag(action) {
  if (action === '拉取MO') return 'primary'
  if (action === '拆分工单') return 'warning'
  if (action.startsWith('回传')) return 'success'
  return 'info'
}
</script>
