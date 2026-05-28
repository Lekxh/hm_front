<script setup lang="ts">
import { ref, onMounted } from 'vue'
import * as shopApi from '@/api/shop'
import type { Shop } from '@/types'
import ShopCard from '@/components/shop/ShopCard.vue'
import LoadingSkeleton from '@/components/common/LoadingSkeleton.vue'
import EmptyState from '@/components/common/EmptyState.vue'

const activeTab = ref<'nearby' | 'hot' | 'all'>('all')
const shops = ref<Shop[]>([])
const loading = ref(false)
const page = ref(1)
const total = ref(0)
const typeId = ref<number | undefined>(undefined)

// 附近
const lng = ref(121.47)
const lat = ref(31.23)

const shopTypes = [
  { id: undefined, name: '全部' },
  { id: 1, name: '美食' },
  { id: 2, name: '咖啡' },
  { id: 3, name: '娱乐' },
  { id: 4, name: '购物' },
  { id: 5, name: '生活服务' },
  { id: 6, name: '运动健身' },
  { id: 7, name: '酒店' },
]

async function loadAll() {
  loading.value = true
  try {
    const res = await shopApi.getShopList({ typeId: typeId.value, page: page.value, size: 10 })
    if (res.code === 200) {
      const list = Array.isArray(res.data) ? res.data : (res.data?.records ?? [])
      if (page.value === 1) {
        shops.value = list
      } else {
        shops.value.push(...list)
      }
      total.value = res.data?.total ?? (Array.isArray(res.data) ? res.data.length : 0)
    }
  } finally {
    loading.value = false
  }
}

async function loadNearby() {
  loading.value = true
  try {
    const res = await shopApi.getNearbyShops({ longitude: lng.value, latitude: lat.value, typeId: typeId.value, limit: 20 })
    if (res.code === 200) {
      shops.value = res.data ?? []
    }
  } finally {
    loading.value = false
  }
}

async function loadHot() {
  loading.value = true
  try {
    const res = await shopApi.getHotShops({ typeId: typeId.value, limit: 20 })
    if (res.code === 200) {
      shops.value = res.data ?? []
    }
  } finally {
    loading.value = false
  }
}

function onTabChange(tab: string | number) {
  activeTab.value = tab as typeof activeTab.value
  page.value = 1
  tab === 'nearby' ? loadNearby() : tab === 'hot' ? loadHot() : loadAll()
}

function onTypeChange(id: number | undefined) {
  typeId.value = id
  page.value = 1
  onTabChange(activeTab.value)
}

function loadMore() {
  if (activeTab.value !== 'all') return
  if (shops.value.length >= total.value) return
  page.value++
  loadAll()
}

function tryGeo() {
  if (!navigator.geolocation) return
  navigator.geolocation.getCurrentPosition(
    (pos) => {
      lng.value = pos.coords.longitude
      lat.value = pos.coords.latitude
      loadNearby()
    },
    () => { /* fallback to default */ },
  )
}

onMounted(() => {
  loadAll()
})
</script>

<template>
  <div class="shop-list-page">
    <el-tabs v-model="activeTab" @tab-change="onTabChange" class="shop-tabs">
      <el-tab-pane label="附近" name="nearby" />
      <el-tab-pane label="热门" name="hot" />
      <el-tab-pane label="全部" name="all" />
    </el-tabs>

    <div class="type-filter">
      <el-button
        v-for="t in shopTypes"
        :key="t.id ?? 'all'"
        :type="typeId === t.id ? 'primary' : 'default'"
        size="small"
        round
        @click="onTypeChange(t.id)"
      >
        {{ t.name }}
      </el-button>
    </div>

    <div v-if="activeTab === 'nearby'" class="geo-tip">
      <el-button size="small" text @click="tryGeo">📍 点击获取当前位置</el-button>
    </div>

    <div class="shop-list">
      <template v-if="loading && !shops?.length">
        <LoadingSkeleton :count="4" />
      </template>
      <template v-else-if="!loading && !shops?.length">
        <EmptyState message="暂无店铺" />
      </template>
      <template v-else>
        <ShopCard v-for="shop in shops" :key="shop.id" :shop="shop" />
      </template>
    </div>

    <div v-if="activeTab === 'all' && (shops?.length ?? 0) < total" class="load-more">
      <el-button :loading="loading" @click="loadMore" round>加载更多</el-button>
    </div>
  </div>
</template>

<style scoped>
.shop-list-page {
  padding: 8px 12px;
}

.shop-tabs :deep(.el-tabs__header) {
  background: #fff;
  border-radius: 12px;
  padding: 0 12px;
  margin-bottom: 8px;
}

.type-filter {
  display: flex;
  gap: 8px;
  overflow-x: auto;
  padding: 8px 0;
  -webkit-overflow-scrolling: touch;
}

.type-filter::-webkit-scrollbar {
  display: none;
}

.type-filter .el-button {
  flex-shrink: 0;
}

.geo-tip {
  padding: 4px 0 8px;
}

.shop-list {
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
