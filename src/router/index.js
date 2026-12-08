import { createRouter, createWebHistory } from 'vue-router'
import WorkOrderList from '../views/WorkOrderList.vue'
import WorkOrderDetail from '../views/WorkOrderDetail.vue'
import StationReport from '../views/StationReport.vue'
import DeviceMonitor from '../views/DeviceMonitor.vue'
import QualityDashboard from '../views/QualityDashboard.vue'
import U9SyncStatus from '../views/U9SyncStatus.vue'
import ReportDashboard from '../views/ReportDashboard.vue'
import ProductionPlan from '../views/ProductionPlan.vue'
import SolutionMap from '../views/SolutionMap.vue'
import Traceability from '../views/Traceability.vue'
import NCRManagement from '../views/NCRManagement.vue'
import MaintenanceManagement from '../views/MaintenanceManagement.vue'

const routes = [
  { path: '/', redirect: '/solution-map' },
  { path: '/solution-map', component: SolutionMap, meta: { title: '功能总览' } },
  { path: '/production-plan', component: ProductionPlan, meta: { title: '生产计划排程' } },
  { path: '/workorders', component: WorkOrderList, meta: { title: '工单管理' } },
  { path: '/workorders/:id', component: WorkOrderDetail, meta: { title: '工单详情' } },
  { path: '/report', component: StationReport, meta: { title: '工序报工' } },
  { path: '/traceability', component: Traceability, meta: { title: '追溯和谱系' } },
  { path: '/quality', component: QualityDashboard, meta: { title: '质量看板(SPC)' } },
  { path: '/ncr', component: NCRManagement, meta: { title: 'NCR/CAPA管理' } },
  { path: '/devices', component: DeviceMonitor, meta: { title: '设备监控' } },
  { path: '/maintenance', component: MaintenanceManagement, meta: { title: '维护管理' } },
  { path: '/reports', component: ReportDashboard, meta: { title: '报表看板' } },
  { path: '/u9sync', component: U9SyncStatus, meta: { title: 'U9集成' } },
]

export default createRouter({
  history: createWebHistory(),
  routes,
})
