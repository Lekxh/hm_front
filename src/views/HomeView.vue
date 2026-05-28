<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import * as blogApi from '@/api/blog'
import type { Blog } from '@/types'
import BlogCard from '@/components/blog/BlogCard.vue'
import LoadingSkeleton from '@/components/common/LoadingSkeleton.vue'
import EmptyState from '@/components/common/EmptyState.vue'

const router = useRouter()
const blogs = ref<Blog[]>([])
const loading = ref(false)
const finished = ref(false)
const lastId = ref(0)
const limit = 10

let sentinel: HTMLDivElement | null = null
let observer: IntersectionObserver | null = null

async function loadFeed() {
  if (loading.value || finished.value) return
  loading.value = true
  try {
    const res = await blogApi.getFeed(lastId.value, limit)
    if (res.code === 200) {
      const list = res.data
      if (list.length < limit) finished.value = true
      blogs.value.push(...list)
      if (list.length > 0) lastId.value = list[list.length - 1]!.id
    } else {
      finished.value = true
    }
  } catch {
    finished.value = true
  } finally {
    loading.value = false
  }
}

function goBlog(id: number) {
  router.push(`/blogs/${id}`)
}

onMounted(() => {
  loadFeed()
  sentinel = document.querySelector('.feed-sentinel')
  if (sentinel) {
    observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && !loading.value && !finished.value) {
          loadFeed()
        }
      },
      { rootMargin: '100px' },
    )
    observer.observe(sentinel)
  }
})

onUnmounted(() => {
  observer?.disconnect()
})
</script>

<template>
  <div class="home-page">
    <h2 class="home-title">热门动态</h2>
    <div class="feed-list">
      <BlogCard v-for="blog in blogs" :key="blog.id" :blog="blog" @click="goBlog(blog.id)" />
      <LoadingSkeleton v-if="loading" :count="2" />
      <EmptyState v-if="!loading && blogs.length === 0" message="还没有动态，快去写第一条吧" icon="📝" />
    </div>
    <div v-if="!finished && blogs.length > 0" class="feed-sentinel" />
    <p v-if="finished && blogs.length > 0" class="feed-end">— 已经到底了 —</p>
  </div>
</template>

<style scoped>
.home-page {
  padding: 12px;
}

.home-title {
  font-size: 20px;
  font-weight: 700;
  color: #333;
  padding: 8px 4px 12px;
}

.feed-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.feed-sentinel {
  height: 1px;
}

.feed-end {
  text-align: center;
  color: #ccc;
  font-size: 13px;
  padding: 20px;
}
</style>
