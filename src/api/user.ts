import client from './client'
import type { ApiResponse } from '@/types'

export function sendCode(phone: string) {
  return client.post<any, ApiResponse<string>>('/user/code', null, { params: { phone } })
}

export function login(body: { phone: string; code?: string; password?: string }) {
  return client.post<any, ApiResponse<string>>('/user/login', body)
}

export function getMe() {
  return client.get<any, ApiResponse<{ id: number; phone: string; nickName: string; avatar?: string }>>('/user/me')
}

export function refreshToken() {
  return client.post<any, ApiResponse<string>>('/user/refresh')
}

export function logout() {
  return client.post<any, ApiResponse<null>>('/user/logout')
}

export function kickout(userId: number) {
  return client.delete<any, ApiResponse<null>>(`/user/kickout/${userId}`)
}
