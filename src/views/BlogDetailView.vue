<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import * as blogApi from '@/api/blog'
import { useAuthStore } from '@/stores/auth'
import type { Blog } from '@/types'
import { formatDateTime } from '@/utils/format'
import EmptyState from '@/components/common/EmptyState.vue'
import LoadingSkeleton from '@/components/common/LoadingSkeleton.vue'

const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()

const blogId = Number(route.params.id)
const blog = ref<Blog | null>(null)
const loading = ref(true)
const likeLoading = ref(false)
const favLoading = ref(false)

async function loadBlog() {
  loading.value = true
  try {
    const res = await blogApi.getBlogDetail(blogId)
    if (res.code === 200) blog.value = res.data
  } finally {
    loading.value = false
  }
}

async function toggleLike() {
  if (!blog.value || likeLoading.value) return
  likeLoading.value = true
  const wasLiked = blog.value.isLiked
  // 乐观更新
  blog.value.isLiked = !wasLiked
  blog.value.liked += wasLiked ? -1 : 1
  try {
    const res = wasLiked ? await blogApi.unlikeBlog(blogId) : await blogApi.likeBlog(blogId)
    if (res.code !== 200) throw new Error()
  } catch {
    // 回滚
    blog.value.isLiked = wasLiked
    blog.value.liked += wasLiked ? 1 : -1
    ElMessage.error('操作失败')
  } finally {
    likeLoading.value = false
  }
}

async function toggleFav() {
  if (!blog.value || favLoading.value) return
  favLoading.value = true
  const wasFav = blog.value.isFav
  blog.value.isFav = !wasFav
  try {
    const res = wasFav ? await blogApi.unfavBlog(blogId) : await blogApi.favBlog(blogId)
    if (res.code !== 200) throw new Error()
  } catch {
    blog.value.isFav = wasFav
    ElMessage.error('操作失败')
  } finally {
    favLoading.value = false
  }
}

function goShop() {
  if (blog.value) router.push(`/shops/${blog.value.shopId}`)
}

onMounted(() => loadBlog())
</script>

<template>
  <div class="blog-detail-page">
    <template v-if="loading">
      <LoadingSkeleton :count="1" />
    </template>
    <template v-else-if="!blog">
      <EmptyState message="点评不存在" />
    </template>
    <template v-else>
      <article class="blog-article">
        <h1 class="blog-article__title">{{ blog.title }}</h1>
        <div class="blog-article__meta">
          <span class="blog-article__author">{{ blog.nickName || '匿名' }}</span>
          <span class="blog-article__time">{{ formatDateTime(blog.createTime) }}</span>
          <span v-if="blog.shopName" class="blog-article__shop" @click="goShop">
            @{{ blog.shopName }}
          </span>
        </div>
        <div v-if="blog.images" class="blog-article__images">
          <el-image
            v-for="(img, idx) in blog.images.split(',').filter(Boolean)"
            :key="idx"
            :src="img"
            fit="cover"
            class="blog-article__img"
            :preview-src-list="blog.images.split(',').filter(Boolean)"
          />
        </div>
        <p class="blog-article__content">{{ blog.content }}</p>
      </article>

      <div class="blog-actions">
        <button
          class="action-btn"
          :class="{ 'is-active': blog.isLiked }"
          :disabled="likeLoading"
          @click="toggleLike"
        >
          {{ blog.isLiked ? '❤️' : '🤍' }} {{ blog.liked }}
        </button>
        <button
          class="action-btn"
          :class="{ 'is-active': blog.isFav }"
          :disabled="favLoading"
          @click="toggleFav"
        >
          {{ blog.isFav ? '⭐' : '☆' }} 收藏
        </button>
      </div>
    </template>
  </div>
</template>

<style scoped>
.blog-detail-page {
  padding-bottom: 20px;
}

.blog-article {
  background: #fff;
  padding: 20px 16px;
}

.blog-article__title {
  font-size: 21px;
  font-weight: 700;
  color: #333;
  line-height: 1.4;
}

.blog-article__meta {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-top: 12px;
  font-size: 13px;
}

.blog-article__author {
  color: #409eff;
  font-weight: 500;
}

.blog-article__time {
  color: #ccc;
}

.blog-article__shop {
  color: #67c23a;
  cursor: pointer;
}

.blog-article__images {
  display: flex;
  gap: 6px;
  overflow-x: auto;
  margin-top: 16px;
}

.blog-article__img {
  width: 120px;
  height: 120px;
  border-radius: 8px;
  flex-shrink: 0;
}

.blog-article__content {
  font-size: 15px;
  color: #333;
  line-height: 1.8;
  margin-top: 16px;
  white-space: pre-wrap;
  word-break: break-word;
}

.blog-actions {
  display: flex;
  justify-content: center;
  gap: 32px;
  padding: 20px 16px;
  background: #fff;
  margin-top: 8px;
}

.action-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 10px 24px;
  border: 1px solid #e0e0e0;
  border-radius: 24px;
  background: #fff;
  font-size: 15px;
  cursor: pointer;
  transition: all 0.2s;
  color: #666;
}

.action-btn.is-active {
  border-color: #f56c6c;
  color: #f56c6c;
}

.action-btn:active {
  transform: scale(0.95);
}

.action-btn:disabled {
  opacity: 0.6;
}
</style>
