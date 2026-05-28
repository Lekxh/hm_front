<script setup lang="ts">
import { useRouter } from 'vue-router'

defineProps<{ title: string }>()

const router = useRouter()

function goBack() {
  if (window.history.length > 1) {
    router.back()
  } else {
    router.replace('/')
  }
}
</script>

<template>
  <header class="navbar">
    <button class="navbar__back" @click="goBack">
      <el-icon size="20"><ArrowLeft /></el-icon>
    </button>
    <h1 class="navbar__title">{{ title }}</h1>
    <div class="navbar__spacer" />
  </header>
</template>

<style scoped>
.navbar {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 100;
  display: flex;
  align-items: center;
  height: 48px;
  padding: 0 4px;
  background: #fff;
  border-bottom: 1px solid #eee;
}

.navbar__back {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  border: none;
  background: none;
  cursor: pointer;
  color: #333;
}

.navbar__title {
  flex: 1;
  font-size: 17px;
  font-weight: 600;
  text-align: center;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: #333;
}

.navbar__spacer {
  width: 40px;
}
</style>
