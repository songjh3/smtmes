import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useAppStore = defineStore('app', () => {
  const sidebarCollapsed = ref(false)
  const tabs = ref([{ path: '/solution-map', title: '功能总览' }])
  const activeTab = ref('/solution-map')

  function addTab(path, title) {
    if (!tabs.value.find(t => t.path === path)) {
      tabs.value.push({ path, title })
    }
    activeTab.value = path
  }

  function closeTab(path) {
    const idx = tabs.value.findIndex(t => t.path === path)
    if (idx === -1) return
    tabs.value.splice(idx, 1)
    if (activeTab.value === path && tabs.value.length > 0) {
      activeTab.value = tabs.value[Math.max(0, idx - 1)].path
    }
  }

  function closeOthers(path) {
    tabs.value = tabs.value.filter(t => t.path === path)
    activeTab.value = path
  }

  function closeAll() {
    tabs.value = [{ path: '/solution-map', title: '功能总览' }]
    activeTab.value = '/solution-map'
  }

  return { sidebarCollapsed, tabs, activeTab, addTab, closeTab, closeOthers, closeAll }
})
