<template>
  <div class="app-shell" :class="{ 'is-collapsed': app.sidebarCollapsed }">
    <aside class="sidebar">
      <div class="brand">
        <div class="brand-mark">
          <span class="brand-mark-line"></span>
          <span class="brand-mark-line"></span>
          <span class="brand-mark-line"></span>
        </div>
        <div class="brand-text" v-show="!app.sidebarCollapsed">
          <strong>MES</strong>
          <small>SMT制造执行</small>
        </div>
        <el-icon class="collapse-btn" @click="app.sidebarCollapsed = !app.sidebarCollapsed">
          <Fold v-if="!app.sidebarCollapsed" />
          <Expand v-else />
        </el-icon>
      </div>

      <nav class="menu-scroll">
        <el-menu
          :default-active="route.path"
          :collapse="app.sidebarCollapsed"
          :collapse-transition="false"
          :default-openeds="openMenus"
          router
          unique-opened
          background-color="transparent"
          text-color="#a9bfca"
          active-text-color="#ffffff"
        >
          <el-sub-menu index="solution-map">
            <template #title><el-icon><Grid /></el-icon><span>功能总览</span></template>
            <el-menu-item index="/solution-map">功能总览</el-menu-item>
          </el-sub-menu>

          <el-sub-menu index="operations">
            <template #title><el-icon><Calendar /></el-icon><span>制造运营</span></template>
            <el-menu-item index="/production-plan">生产计划排程</el-menu-item>
            <el-menu-item index="/workorders">工单管理</el-menu-item>
            <el-menu-item index="/report">工序报工</el-menu-item>
            <el-menu-item index="/traceability">追溯和谱系</el-menu-item>
          </el-sub-menu>

          <el-sub-menu index="quality">
            <template #title><el-icon><DataAnalysis /></el-icon><span>质量管理</span></template>
            <el-menu-item index="/quality">质量看板(SPC)</el-menu-item>
            <el-menu-item index="/ncr">NCR/CAPA管理</el-menu-item>
          </el-sub-menu>

          <el-sub-menu index="engineering">
            <template #title><el-icon><Monitor /></el-icon><span>工艺和设备工程</span></template>
            <el-menu-item index="/devices">设备监控</el-menu-item>
            <el-menu-item index="/maintenance">维护管理</el-menu-item>
          </el-sub-menu>

          <el-sub-menu index="visualization">
            <template #title><el-icon><PieChart /></el-icon><span>可视化和智能</span></template>
            <el-menu-item index="/reports">报表看板</el-menu-item>
          </el-sub-menu>

          <el-sub-menu index="integration">
            <template #title><el-icon><Connection /></el-icon><span>集成和自动化</span></template>
            <el-menu-item index="/u9sync">U9集成</el-menu-item>
          </el-sub-menu>
        </el-menu>
      </nav>

      <div class="sidebar-foot" v-show="!app.sidebarCollapsed">
        <div class="foot-line"><span>ENV</span><strong>DEMO / MOCK</strong></div>
        <div class="foot-line"><span>DATA</span><strong>LOCAL STORAGE</strong></div>
      </div>
    </aside>

    <div class="app-main-wrap">
      <header class="header">
        <div class="crumb">
          <span class="crumb-brand">SMT MES</span>
          <span class="crumb-sep">/</span>
          <span class="crumb-current">{{ route.meta.title || '功能总览' }}</span>
        </div>
        <div class="header-right">
          <div class="clock">
            <span class="clock-date">{{ today }}</span>
            <span class="clock-time mono">{{ time }}</span>
          </div>
          <el-tooltip content="重置演示数据" placement="bottom">
            <el-button link class="icon-btn" @click="resetData">
              <el-icon :size="17"><RefreshRight /></el-icon>
            </el-button>
          </el-tooltip>
        </div>
      </header>

      <TagsView />

      <main class="app-content">
        <router-view v-slot="{ Component, route: r }">
          <transition name="page-fade" mode="out-in">
            <component :is="Component" :key="r.path" />
          </transition>
        </router-view>
      </main>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useAppStore } from './stores/app'
import { useWorkOrderStore } from './stores/workOrder'
import TagsView from './layout/TagsView.vue'

const route = useRoute()
const router = useRouter()
const app = useAppStore()
const store = useWorkOrderStore()

// Auto-open the sub-menu containing the current route
const menuMap = {
  '/solution-map': 'solution-map',
  '/production-plan': 'operations', '/workorders': 'operations',
  '/report': 'operations', '/traceability': 'operations',
  '/quality': 'quality', '/ncr': 'quality',
  '/devices': 'engineering', '/maintenance': 'engineering',
  '/reports': 'visualization',
  '/u9sync': 'integration',
}
const openMenus = computed(() => {
  const group = menuMap[route.path] || 'solution-map'
  return [group]
})

const now = ref(new Date())
const timer = setInterval(() => { now.value = new Date() }, 1000)
const today = computed(() => now.value.toLocaleDateString('zh-CN', { year: 'numeric', month: '2-digit', day: '2-digit', weekday: 'short' }))
const time = computed(() => now.value.toLocaleTimeString('zh-CN', { hour12: false }))

// Track tabs
watch(() => route.path, (path) => {
  const title = route.meta.title || '功能总览'
  app.addTab(path, title)
}, { immediate: true })

async function resetData() {
  try {
    await ElMessageBox.confirm('将恢复所有演示数据到初始状态，继续吗？', '重置演示数据', {
      type: 'warning', confirmButtonText: '确认重置', cancelButtonText: '取消',
    })
    store.resetData()
    ElMessage.success('演示数据已重置')
    router.go(0)
  } catch { /* cancelled */ }
}
</script>

<style scoped>
.app-shell { display: flex; height: 100vh; overflow: hidden; background: var(--steel-50); }
.app-main-wrap { flex: 1; min-width: 0; display: flex; flex-direction: column; }
.app-content { flex: 1; overflow: auto; position: relative; }

.page-fade-enter-active, .page-fade-leave-active { transition: opacity 180ms var(--ease-out), transform 180ms var(--ease-out); }
.page-fade-enter-from { opacity: 0; transform: translateY(6px); }
.page-fade-leave-to { opacity: 0; transform: translateY(-4px); }

/* === Sidebar === */
.sidebar {
  width: var(--sidebar-w); flex: none; height: 100vh; display: flex; flex-direction: column;
  background: var(--steel-900); border-right: 1px solid #0d1822;
  transition: width var(--t-normal) var(--ease-out); position: relative; z-index: 20;
}
.is-collapsed .sidebar { width: var(--sidebar-w-collapsed); }
.brand {
  height: var(--header-h); flex: none; display: flex; align-items: center; gap: 11px;
  padding: 0 16px; border-bottom: 1px solid rgba(255,255,255,0.07);
}
.brand-mark { width: 26px; height: 26px; flex: none; display: flex; gap: 3px; align-items: flex-end; padding-bottom: 3px; }
.brand-mark-line { display: block; width: 5px; background: var(--accent-500); border-radius: 1px; }
.brand-mark-line:nth-child(1) { height: 11px; background: #f0a072; }
.brand-mark-line:nth-child(2) { height: 21px; }
.brand-mark-line:nth-child(3) { height: 15px; background: var(--brand-400); }
.brand-text { min-width: 0; line-height: 1.15; }
.brand-text strong { display: block; color: #fff; font-family: var(--font-display); font-size: 17px; letter-spacing: 0.06em; }
.brand-text small { display: block; color: #7d97a7; font-size: 10px; letter-spacing: 0.04em; margin-top: 2px; }
.collapse-btn { margin-left: auto; color: #829ba9; font-size: 15px; cursor: pointer; transition: color var(--t-fast); }
.collapse-btn:hover { color: #fff; }
.is-collapsed .brand { padding: 0; gap: 3px; justify-content: center; }
.is-collapsed .collapse-btn { margin-left: 0; padding: 5px; border-radius: var(--r-sm); }
.is-collapsed .collapse-btn:hover { background: rgba(255,255,255,0.08); }

.menu-scroll { flex: 1; overflow-y: auto; overflow-x: hidden; padding: 12px 0 16px; }
.menu-scroll::-webkit-scrollbar { width: 0; }
.sidebar :deep(.el-menu) { border-right: none; }
/* Sub-menu title (一级) */
.sidebar :deep(.el-sub-menu__title) { height: 40px; line-height: 40px; font-size: 12.5px; margin: 2px 8px; border-radius: var(--r-sm); font-weight: 500; }
.sidebar :deep(.el-sub-menu__title:hover) { background: rgba(255,255,255,0.06) !important; }
.sidebar :deep(.el-sub-menu.is-active > .el-sub-menu__title) { color: #fff !important; }
/* Sub-menu items (二级) */
.sidebar :deep(.el-menu-item) { height: 36px; line-height: 36px; font-size: 12.5px; margin: 1px 8px 1px 16px; border-radius: var(--r-sm); }
.sidebar :deep(.el-menu-item:hover) { background: rgba(255,255,255,0.06) !important; }
.sidebar :deep(.el-menu-item.is-active) { background: var(--brand-700) !important; box-shadow: inset 2px 0 0 var(--accent-500); color: #fff !important; }
/* Inline sub-menu container */
.sidebar :deep(.el-menu--inline) { background: rgba(0,0,0,0.16); margin: 2px 8px; border-radius: var(--r-sm); padding: 2px 0; }
.sidebar :deep(.el-menu--collapse .el-menu-item) { margin: 2px 4px; }
.sidebar :deep(.el-menu--collapse .el-sub-menu__title) { margin: 2px 4px; padding: 0 !important; justify-content: center; }

.sidebar-foot { flex: none; padding: 12px 16px; border-top: 1px solid rgba(255,255,255,0.07); font-family: var(--font-mono); font-size: 10px; }
.foot-line { display: flex; justify-content: space-between; color: #6d8798; line-height: 1.9; }
.foot-line strong { color: #9db3bf; font-weight: 500; }

/* === Header === */
.header {
  height: var(--header-h); flex: none; display: flex; align-items: center; justify-content: space-between;
  padding: 0 18px; background: #fff; border-bottom: 1px solid var(--steel-200); gap: 16px;
}
.crumb { display: flex; align-items: center; gap: 7px; min-width: 0; font-size: 12px; color: var(--steel-500); white-space: nowrap; overflow: hidden; }
.crumb-brand { font-family: var(--font-display); font-weight: 650; color: var(--steel-800); font-size: 13px; }
.crumb-sep { color: var(--steel-300); }
.crumb-current { color: var(--steel-800); font-weight: 600; }
.header-right { display: flex; align-items: center; gap: 16px; flex: none; }
.clock { display: flex; flex-direction: column; align-items: flex-end; line-height: 1.25; }
.clock-date { font-size: 10px; color: var(--steel-500); }
.clock-time { font-size: 13px; font-weight: 600; color: var(--steel-800); }
.icon-btn { color: var(--steel-500); padding: 6px; }
.icon-btn:hover { color: var(--brand-600); }
</style>
