import axios from 'axios'
import { getToken, setToken, removeToken } from '@/utils/storage'

const client = axios.create({
  baseURL: 'http://localhost:8080',
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' },
})

// 请求拦截器：附加 Token
client.interceptors.request.use((config) => {
  const token = getToken()
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// 响应拦截器：Token 刷新 & 401 处理
client.interceptors.response.use(
  (response) => {
    // 静默刷新：后端在响应头中下发新 Token
    const refreshedToken =
      response.headers['x-refreshed-token'] || response.headers['X-Refreshed-Token']
    if (refreshedToken) {
      setToken(refreshedToken)
    }
    return response.data
  },
  (error) => {
    if (error.response?.status === 401) {
      removeToken()
      // 避免重复跳转
      if (window.location.pathname !== '/login') {
        window.location.href = `/login?redirect=${encodeURIComponent(window.location.pathname)}`
      }
    }
    return Promise.reject(error)
  },
)

export default client
