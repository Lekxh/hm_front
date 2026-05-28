import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { getToken, setToken, removeToken } from '@/utils/storage'
import * as userApi from '@/api/user'
import type { User } from '@/types'

export const useAuthStore = defineStore('auth', () => {
  const token = ref<string | null>(getToken())
  const userInfo = ref<User | null>(null)
  const loading = ref(false)

  const isLoggedIn = computed(() => !!token.value)

  async function sendCode(phone: string) {
    const res = await userApi.sendCode(phone)
    if (res.code !== 200) throw new Error(res.msg || '发送验证码失败')
    return res.data
  }

  async function login(params: { phone: string; code?: string; password?: string }) {
    loading.value = true
    try {
      const res = await userApi.login(params)
      if (res.code !== 200) throw new Error(res.msg || '登录失败')
      token.value = res.data
      setToken(res.data)
      await fetchUserInfo()
      return res.data
    } finally {
      loading.value = false
    }
  }

  async function fetchUserInfo() {
    if (!token.value) return
    try {
      const res = await userApi.getMe()
      if (res.code === 200) {
        userInfo.value = res.data
      }
    } catch {
      // token 失效
      clearAuth()
    }
  }

  async function refreshUserToken() {
    try {
      const res = await userApi.refreshToken()
      if (res.code === 200 && res.data) {
        token.value = res.data
        setToken(res.data)
      }
    } catch {
      clearAuth()
    }
  }

  async function logoutUser() {
    try {
      await userApi.logout()
    } finally {
      clearAuth()
    }
  }

  function clearAuth() {
    token.value = null
    userInfo.value = null
    removeToken()
  }

  // 初始化时验证 token 有效性
  if (token.value) {
    fetchUserInfo()
  }

  return {
    token,
    userInfo,
    loading,
    isLoggedIn,
    sendCode,
    login,
    fetchUserInfo,
    refreshUserToken,
    logoutUser,
    clearAuth,
    setToken(newToken: string) {
      token.value = newToken
      setToken(newToken)
    },
  }
})
