<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()

const activeTab = ref<'code' | 'password'>('code')
const phone = ref('')
const code = ref('')
const password = ref('')
const codeSending = ref(false)
const countdown = ref(0)
const loading = ref(false)
const errorMsg = ref('')

const redirect = computed(() => (route.query.redirect as string) || '/')

function validatePhone(): boolean {
  if (!/^1\d{10}$/.test(phone.value)) {
    errorMsg.value = '请输入正确的手机号'
    return false
  }
  return true
}

async function sendCode() {
  if (!validatePhone()) return
  codeSending.value = true
  errorMsg.value = ''
  try {
    await authStore.sendCode(phone.value)
    countdown.value = 60
    const timer = setInterval(() => {
      countdown.value--
      if (countdown.value <= 0) {
        clearInterval(timer)
        codeSending.value = false
      }
    }, 1000)
  } catch (e: any) {
    errorMsg.value = e.message || '发送验证码失败'
    codeSending.value = false
  }
}

async function handleLogin() {
  if (!validatePhone()) return
  errorMsg.value = ''
  loading.value = true
  try {
    if (activeTab.value === 'code') {
      if (!code.value) { errorMsg.value = '请输入验证码'; loading.value = false; return }
      await authStore.login({ phone: phone.value, code: code.value })
    } else {
      if (!password.value) { errorMsg.value = '请输入密码'; loading.value = false; return }
      await authStore.login({ phone: phone.value, password: password.value })
    }
    router.replace(redirect.value)
  } catch (e: any) {
    errorMsg.value = e.message || '登录失败'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="login-page">
    <div class="login-card">
      <h1 class="login-card__title">本地生活点评</h1>
      <p class="login-card__sub">登录后享受更多服务</p>

      <el-tabs v-model="activeTab" class="login-tabs">
        <el-tab-pane label="验证码登录" name="code" />
        <el-tab-pane label="密码登录" name="password" />
      </el-tabs>

      <el-form @submit.prevent="handleLogin" label-position="top">
        <el-form-item label="手机号">
          <el-input
            v-model="phone"
            placeholder="请输入手机号"
            size="large"
            maxlength="11"
          />
        </el-form-item>

        <template v-if="activeTab === 'code'">
          <el-form-item label="验证码">
            <div class="code-row">
              <el-input
                v-model="code"
                placeholder="请输入验证码"
                size="large"
                maxlength="6"
                class="code-input"
              />
              <el-button
                size="large"
                :disabled="countdown > 0 || !phone"
                :loading="codeSending"
                @click="sendCode"
                class="code-btn"
              >
                {{ countdown > 0 ? `${countdown}s` : '获取验证码' }}
              </el-button>
            </div>
          </el-form-item>
        </template>

        <template v-else>
          <el-form-item label="密码">
            <el-input
              v-model="password"
              type="password"
              placeholder="请输入密码（默认123456）"
              size="large"
              show-password
            />
          </el-form-item>
        </template>

        <p v-if="errorMsg" class="login-error">{{ errorMsg }}</p>

        <el-button
          type="primary"
          size="large"
          class="login-btn"
          :loading="loading"
          native-type="submit"
          round
        >
          登录
        </el-button>
      </el-form>
    </div>
  </div>
</template>

<style scoped>
.login-page {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
  padding: 24px;
  background: linear-gradient(135deg, #409eff 0%, #66b1ff 100%);
}

.login-card {
  width: 100%;
  max-width: 380px;
  background: #fff;
  border-radius: 16px;
  padding: 32px 24px 24px;
}

.login-card__title {
  font-size: 24px;
  font-weight: 700;
  text-align: center;
  color: #333;
}

.login-card__sub {
  text-align: center;
  color: #999;
  font-size: 14px;
  margin-top: 8px;
  margin-bottom: 8px;
}

.login-tabs {
  margin-bottom: 8px;
}

.login-tabs :deep(.el-tabs__header) {
  margin-bottom: 4px;
}

.code-row {
  display: flex;
  gap: 12px;
}

.code-input {
  flex: 1;
}

.code-btn {
  min-width: 110px;
}

.login-error {
  color: #f56c6c;
  font-size: 13px;
  text-align: center;
  margin-bottom: 8px;
}

.login-btn {
  width: 100%;
  margin-top: 16px;
}
</style>
