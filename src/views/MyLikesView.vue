<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import * as blogApi from '@/api/blog'
import type { Blog } from '@/types'
import BlogCard from '@/components/blog/BlogCard.vue'
import LoadingSkeleton from '@/components/common/LoadingSkeleton.vue'
import EmptyState from '@/components/common/EmptyState.vue'

const router = useRouter()
const blogs = ref<Blog[]>([])
const loading = ref(false)
const page = ref(1)
const total = ref(0)

async function load() {
  loading.value = true
  try {
    const res = await blogApi.getMyLiked(page.value, 10)
    if (res.code === 200) {
      const list = Array.isArray(res.data) ? res.data : (res.data?.records ?? [])
      blogs.value.push(...list)
      total.value = res.data?.total ?? (Array.isArray(res.data) ? res.data.length : 0)
    }
  } finally {
    loading.value = false
  }
}

function loadMore() {
  if (blogs.value.length >= total.value) return
  page.value++
  load()
}

onMounted(() => load())
</script>

<template>
  <div class="my-list-page">
    <template v-if="loading && blogs.length === 0">
      <LoadingSkeleton :count="3" />
    </template>
    <template v-else-if="!loading && blogs.length === 0">
      <EmptyState message="还没有点赞过" icon="💔" />
    </template>
    <template v-else>
      <BlogCard v-for="b in blogs" :key="b.id" :blog="b" @click="router.push(`/blogs/${b.id}`)" />
      <div v-if="blogs.length < total" class="load-more">
        <el-button :loading="loading" @click="loadMore" round>加载更多</el-button>
      </div>
    </template>
  </div>
</template>

<style scoped>
.my-list-page {
  padding: 12px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.load-more {
  display: flex;
  justify-content: center;
  padding: 16px;
}
</style>
