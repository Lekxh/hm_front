<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ChatLineSquare, Search, MagicStick, User } from '@element-plus/icons-vue'

const route = useRoute()
const router = useRouter()

const tabs = [
  { key: 'feed', icon: ChatLineSquare, label: 'Feed', path: '/' },
  { key: 'explore', icon: Search, label: '发现', path: '/shops' },
  { key: 'ai', icon: MagicStick, label: 'AI', path: '/agent' },
  { key: 'me', icon: User, label: '我的', path: '/profile' },
]

const activeTab = computed(() => {
  const metaTab = route.meta.tab
  if (metaTab) return metaTab as string
  if (route.path.startsWith('/shops')) return 'explore'
  if (route.path === '/' || route.path.startsWith('/blogs')) return 'feed'
  return ''
})

function navigate(tab: (typeof tabs)[0]) {
  router.push(tab.path)
}
</script>

<template>
  <nav class="tabbar">
    <button
      v-for="tab in tabs"
      :key="tab.key"
      class="tabbar__item"
      :class="{ 'is-active': activeTab === tab.key }"
      @click="navigate(tab)"
    >
      <el-icon size="22"><component :is="tab.icon" /></el-icon>
      <span class="tabbar__label">{{ tab.label }}</span>
    </button>
  </nav>
</template>

<style scoped>
.tabbar {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  z-index: 100;
  display: flex;
  justify-content: space-around;
  align-items: center;
  height: 56px;
  background: #fff;
  border-top: 1px solid #eee;
  padding-bottom: env(safe-area-inset-bottom);
}

.tabbar__item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  padding: 4px 16px;
  border: none;
  background: none;
  cursor: pointer;
  color: #999;
  transition: color 0.2s;
}

.tabbar__item.is-active {
  color: #409eff;
}

.tabbar__label {
  font-size: 11px;
  line-height: 1;
}
</style>
