<script setup lang="ts">
import type { Blog } from '@/types'
import { formatDate } from '@/utils/format'

defineProps<{ blog: Blog }>()

const emit = defineEmits<{ (e: 'click'): void }>()
</script>

<template>
  <div class="blog-card" @click="emit('click')">
    <div class="blog-card__header">
      <span class="blog-card__author">{{ blog.nickName || '匿名' }}</span>
      <span class="blog-card__time">{{ formatDate(blog.createTime) }}</span>
    </div>
    <h3 class="blog-card__title">{{ blog.title }}</h3>
    <p class="blog-card__content">{{ blog.content?.slice(0, 120) }}{{ blog.content?.length > 120 ? '...' : '' }}</p>
    <div v-if="blog.shopName" class="blog-card__shop">@{{ blog.shopName }}</div>
    <div class="blog-card__footer">
      <span class="blog-card__stat">👍 {{ blog.liked }}</span>
      <span class="blog-card__stat">💬 {{ blog.comments }}</span>
    </div>
  </div>
</template>

<style scoped>
.blog-card {
  padding: 14px 16px;
  background: #fff;
  border-radius: 12px;
  cursor: pointer;
  transition: transform 0.1s;
}

.blog-card:active {
  transform: scale(0.98);
}

.blog-card__header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 4px;
}

.blog-card__author {
  font-size: 13px;
  color: #409eff;
  font-weight: 500;
}

.blog-card__time {
  font-size: 12px;
  color: #ccc;
}

.blog-card__title {
  font-size: 15px;
  font-weight: 600;
  color: #333;
  margin: 4px 0;
  line-height: 1.4;
}

.blog-card__content {
  font-size: 13px;
  color: #666;
  line-height: 1.5;
  margin: 0;
}

.blog-card__shop {
  font-size: 12px;
  color: #999;
  margin-top: 6px;
}

.blog-card__footer {
  display: flex;
  gap: 16px;
  margin-top: 8px;
}

.blog-card__stat {
  font-size: 12px;
  color: #999;
}
</style>
