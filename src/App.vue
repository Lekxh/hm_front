<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import AppNavBar from '@/components/layout/AppNavBar.vue'
import AppTabBar from '@/components/layout/AppTabBar.vue'

const route = useRoute()

const showTabBar = computed(() => !!route.meta.tab)
const showNavBar = computed(() => !showTabBar.value && route.name !== 'login')
const navTitle = computed(() => (route.meta.title as string) || '')
</script>

<template>
  <el-config-provider>
    <div class="app-shell">
      <AppNavBar v-if="showNavBar" :title="navTitle" />
      <main class="app-main" :class="{ 'has-tabbar': showTabBar, 'has-navbar': showNavBar }">
        <router-view />
      </main>
      <AppTabBar v-if="showTabBar" />
    </div>
  </el-config-provider>
</template>

<style scoped>
.app-shell {
  min-height: 100vh;
  background-color: #f5f5f5;
}

.app-main {
  padding-bottom: 16px;
}

.app-main.has-navbar {
  padding-top: 56px;
}

.app-main.has-tabbar {
  padding-bottom: 64px;
}
</style>
