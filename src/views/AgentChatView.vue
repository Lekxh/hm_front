<script setup lang="ts">
import { ref, nextTick, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import * as agentApi from '@/api/agent'
import type { ChatMessage } from '@/types'

const messages = ref<ChatMessage[]>([])
const input = ref('')
const sending = ref(false)
const chatBody = ref<HTMLElement | null>(null)

const quickPrompts = [
  '推荐附近的好咖啡店',
  '有什么好吃的火锅店推荐？',
  '帮我看看1号店怎么样',
  '最近有什么新鲜事？',
]

function scrollToBottom() {
  nextTick(() => {
    if (chatBody.value) {
      chatBody.value.scrollTop = chatBody.value.scrollHeight
    }
  })
}

async function send() {
  const text = input.value.trim()
  if (!text || sending.value) return
  sending.value = true
  messages.value.push({ role: 'user', content: text, timestamp: Date.now() })
  input.value = ''
  scrollToBottom()

  try {
    const res = await agentApi.chat(text)
    if (res.code === 200) {
      messages.value.push({
        role: 'assistant',
        content: res.data.reply,
        toolsCalled: res.data.toolsCalled,
        timestamp: Date.now(),
      })
    } else {
      messages.value.push({
        role: 'assistant',
        content: res.msg || '抱歉，处理你的请求时出现了问题。',
        timestamp: Date.now(),
      })
    }
  } catch (e: any) {
    messages.value.push({
      role: 'assistant',
      content: '网络连接失败，请稍后再试。',
      timestamp: Date.now(),
    })
  } finally {
    sending.value = false
    scrollToBottom()
  }
}

function useQuick(prompt: string) {
  input.value = prompt
  send()
}

onMounted(() => {
  messages.value.push({
    role: 'assistant',
    content: '你好！我是本地生活助手。你可以问我：附近有什么好店？哪家咖啡最好喝？最近有什么新鲜评价？等等~',
    timestamp: Date.now(),
  })
})
</script>

<template>
  <div class="chat-page">
    <div ref="chatBody" class="chat-body">
      <div
        v-for="(msg, idx) in messages"
        :key="idx"
        class="chat-message"
        :class="msg.role === 'user' ? 'chat-message--user' : 'chat-message--ai'"
      >
        <div class="chat-message__bubble">
          <p class="chat-message__text">{{ msg.content }}</p>
          <span v-if="msg.toolsCalled?.length" class="chat-message__tools">
            调用了: {{ msg.toolsCalled.join(', ') }}
          </span>
        </div>
      </div>
      <div v-if="sending" class="chat-message chat-message--ai">
        <div class="chat-message__bubble typing">
          <span class="typing-dot" />
          <span class="typing-dot" />
          <span class="typing-dot" />
        </div>
      </div>
    </div>

    <div v-if="messages.length === 1" class="chat-quick">
      <p class="chat-quick__hint">快速提问：</p>
      <div class="chat-quick__grid">
        <el-button v-for="p in quickPrompts" :key="p" size="small" round @click="useQuick(p)">
          {{ p }}
        </el-button>
      </div>
    </div>

    <div class="chat-input-bar">
      <el-input
        v-model="input"
        placeholder="输入你的问题..."
        size="large"
        :disabled="sending"
        @keyup.enter="send"
      />
      <el-button
        type="primary"
        size="large"
        :disabled="!input.trim() || sending"
        :loading="sending"
        @click="send"
        circle
        class="send-btn"
      >
        <el-icon size="18"><Position /></el-icon>
      </el-button>
    </div>
  </div>
</template>

<style scoped>
.chat-page {
  display: flex;
  flex-direction: column;
  height: calc(100vh - 56px);
}

.chat-body {
  flex: 1;
  overflow-y: auto;
  padding: 12px;
  -webkit-overflow-scrolling: touch;
}

.chat-message {
  margin-bottom: 16px;
  display: flex;
}

.chat-message--user {
  justify-content: flex-end;
}

.chat-message__bubble {
  max-width: 80%;
  padding: 10px 14px;
  border-radius: 16px;
  font-size: 14px;
  line-height: 1.6;
}

.chat-message--user .chat-message__bubble {
  background: #409eff;
  color: #fff;
  border-bottom-right-radius: 4px;
}

.chat-message--ai .chat-message__bubble {
  background: #fff;
  color: #333;
  border-bottom-left-radius: 4px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
}

.chat-message__text {
  white-space: pre-wrap;
  word-break: break-word;
  margin: 0;
}

.chat-message__tools {
  display: block;
  font-size: 11px;
  color: #999;
  margin-top: 6px;
  padding-top: 6px;
  border-top: 1px solid #f0f0f0;
}

.typing {
  display: flex;
  gap: 4px;
  padding: 16px 20px;
}

.typing-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #ccc;
  animation: typingBounce 1.4s infinite;
}

.typing-dot:nth-child(2) {
  animation-delay: 0.2s;
}

.typing-dot:nth-child(3) {
  animation-delay: 0.4s;
}

@keyframes typingBounce {
  0%, 60%, 100% { transform: translateY(0); }
  30% { transform: translateY(-8px); }
}

.chat-quick {
  padding: 8px 16px 12px;
}

.chat-quick__hint {
  font-size: 12px;
  color: #999;
  margin-bottom: 8px;
}

.chat-quick__grid {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.chat-input-bar {
  display: flex;
  gap: 8px;
  align-items: center;
  padding: 8px 12px;
  background: #fff;
  border-top: 1px solid #eee;
}

.chat-input-bar :deep(.el-input__wrapper) {
  border-radius: 24px;
}

.send-btn {
  flex-shrink: 0;
}
</style>
