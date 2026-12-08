import { defineStore } from 'pinia'
import { initMockData, STATUS_MAP, ROUTING_STEPS, DEFECT_TYPES, SOLUTION_MAP } from '../mock/data'

const STORAGE_KEY = 'smt_mes_data_v3'

function loadState() {
  return initMockData()
}

export const useWorkOrderStore = defineStore('workOrder', {
  state: () => loadState(),
  getters: {
    // Derived getters only - state properties are accessed directly
    rootMOs: (state) => {
      const map = {}
      ;(state.workOrders || []).forEach(wo => {
        if (!map[wo.rootMo]) {
          map[wo.rootMo] = { rootMo: wo.rootMo, product: wo.product, customer: wo.customer, workOrders: [] }
        }
        map[wo.rootMo].workOrders.push(wo)
      })
      return Object.values(map)
    },
    workOrdersByRootMo: (state) => (rootMo) => {
      return (state.workOrders || []).filter(wo => wo.rootMo === rootMo)
    },
    workOrderById: (state) => (id) => {
      return (state.workOrders || []).find(wo => wo.id === parseInt(id))
    },
    routingSteps: () => ROUTING_STEPS,
    statusMap: () => STATUS_MAP,
    defectTypes: () => DEFECT_TYPES,
  },
  actions: {
    reportWork(workOrderId, { qty, defects, operator }) {
      const wo = this.workOrders.find(w => w.id === workOrderId)
      if (!wo) return { success: false, msg: '工单不存在' }
      if (wo.status === 'DONE') return { success: false, msg: '工单已完工' }

      wo.completedQty += qty
      wo.operator = operator
      wo.reportTime = new Date().toISOString()

      if (defects && defects.length > 0) {
        wo.status = 'REWORK'
        wo.defectCount = defects.length
      } else if (wo.completedQty >= wo.qty) {
        wo.status = 'DONE'
      } else {
        wo.status = 'WORKING'
      }

      this.persist()
      return { success: true, msg: '报工成功' }
    },
    resetData() {
      const data = initMockData()
      this.$patch(data)
      this.persist()
    },
    persist() {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        workOrders: this.workOrders,
        qualityData: this.qualityData,
        spcData: this.spcData,
        deviceData: this.deviceData,
        u9SyncLog: this.u9SyncLog,
        ncrs: this.ncrs,
        maintenance: this.maintenance,
        solutionMap: this.solutionMap,
      }))
    },
  },
})
