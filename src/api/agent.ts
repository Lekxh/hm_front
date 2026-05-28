import client from './client'
import type { ApiResponse, AgentChatResponse } from '@/types'

export function chat(message: string) {
  return client.post<any, ApiResponse<AgentChatResponse>>('/agent/chat', { message })
}
