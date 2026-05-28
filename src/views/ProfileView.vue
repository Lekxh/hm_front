<script setup lang="ts">
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { ElMessageBox } from 'element-plus'

const router = useRouter()
const authStore = useAuthStore()

function goTo(path: string) {
  router.push(path)
}

async function handleLogout() {
  try {
    await ElMessageBox.confirm('确定要退出登录吗？', '提示', { type: 'warning' })
    await authStore.logoutUser()
    router.replace('/login')
  } catch {
    // 取消
  }
}
</script>

<template>
  <div class="profile-page">
    <div class="profile-header">
      <div class="profile-header__avatar">
        {{ authStore.userInfo?.nickName?.charAt(0) || 'U' }}
      </div>
      <p class="profile-header__name">{{ authStore.userInfo?.nickName || '未登录' }}</p>
      <p class="profile-header__phone">{{ authStore.userInfo?.phone || '' }}</p>
    </div>

    <div class="profile-menu">
      <div class="profile-menu__item" @click="goTo('/admin')">
        <span class="item-label">店铺管理</span>
        <el-icon><ArrowRight /></el-icon>
      </div>
      <div class="profile-menu__item" @click="goTo('/likes')">
        <span class="item-label">我的点赞</span>
        <el-icon><ArrowRight /></el-icon>
      </div>
      <div class="profile-menu__item" @click="goTo('/favorites')">
        <span class="item-label">我的收藏</span>
        <el-icon><ArrowRight /></el-icon>
      </div>
    </div>

    <div class="profile-actions">
      <el-button type="danger" size="large" class="logout-btn" @click="handleLogout" round>
        退出登录
      </el-button>
    </div>
  </div>
</template>

<style scoped>
.profile-page {
  min-height: 100vh;
  background: #fff;
}

.profile-header {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 40px 20px 24px;
  background: linear-gradient(135deg, #409eff 0%, #66b1ff 100%);
  color: #fff;
}

.profile-header__avatar {
  width: 64px;
  height: 64px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.3);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
  font-weight: 600;
  margin-bottom: 12px;
  border: 2px solid rgba(255, 255, 255, 0.5);
}

.profile-header__name {
  font-size: 18px;
  font-weight: 600;
}

.profile-header__phone {
  font-size: 13px;
  opacity: 0.8;
  margin-top: 4px;
}

.profile-menu {
  margin-top: 12px;
  background: #fff;
}

.profile-menu__item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px;
  border-bottom: 1px solid #f0f0f0;
  cursor: pointer;
  font-size: 15px;
  color: #333;
}

.profile-menu__item:active {
  background: #f5f5f5;
}

.profile-actions {
  padding: 24px 20px;
}

.logout-btn {
  width: 100%;
}
</style>
