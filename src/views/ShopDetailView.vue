<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import * as shopApi from '@/api/shop'
import * as blogApi from '@/api/blog'
import * as voucherApi from '@/api/voucher'
import type { Shop, Blog, Voucher } from '@/types'
import StarRating from '@/components/common/StarRating.vue'
import LoadingSkeleton from '@/components/common/LoadingSkeleton.vue'
import EmptyState from '@/components/common/EmptyState.vue'
import { formatDistance, formatDate, getShopType, centsToYuan } from '@/utils/format'

const route = useRoute()
const router = useRouter()

const shopId = Number(route.params.id)
const shop = ref<Shop | null>(null)
const blogs = ref<Blog[]>([])
const vouchers = ref<Voucher[]>([])
const loading = ref(true)
const blogLoading = ref(false)

async function loadShop() {
  loading.value = true
  try {
    const res = await shopApi.getShopDetail(shopId)
    if (res.code === 200) shop.value = res.data
  } finally {
    loading.value = false
  }
}

async function loadBlogs() {
  blogLoading.value = true
  try {
    const res = await blogApi.getBlogsByShop(shopId, 1, 5)
    if (res.code === 200) blogs.value = res.data.records
  } finally {
    blogLoading.value = false
  }
}

async function loadVouchers() {
  try {
    const res = await voucherApi.getVouchersByShop(shopId)
    if (res.code === 200) vouchers.value = res.data
  } catch { /* ignore */ }
}

function goPublish() {
  router.push(`/publish/${shopId}`)
}

function goVouchers() {
  router.push(`/shops/${shopId}/vouchers`)
}

function goBlog(blogId: number) {
  router.push(`/blogs/${blogId}`)
}

onMounted(() => {
  loadShop()
  loadBlogs()
  loadVouchers()
})
</script>

<template>
  <div class="shop-detail-page">
    <template v-if="loading">
      <LoadingSkeleton :count="1" />
    </template>
    <template v-else-if="!shop">
      <EmptyState message="店铺不存在" />
    </template>
    <template v-else>
      <div class="shop-hero">
        <div class="shop-hero__bg">
          <el-image v-if="shop.avatar" :src="shop.avatar" fit="cover" class="shop-hero__img" />
          <div v-else class="shop-hero__placeholder">{{ shop.name.charAt(0) }}</div>
        </div>
        <div class="shop-hero__info">
          <h1 class="shop-hero__name">{{ shop.name }}</h1>
          <StarRating :score="shop.score" />
          <div class="shop-hero__tags">
            <el-tag size="small" type="primary" effect="plain">{{ getShopType(shop.typeId) }}</el-tag>
            <span class="shop-hero__price">人均 ¥{{ shop.priceAvg }}</span>
            <span class="shop-hero__sold">已售 {{ shop.sold }}</span>
            <span v-if="shop.distance != null" class="shop-hero__dist">{{ formatDistance(shop.distance) }}</span>
          </div>
          <p class="shop-hero__addr">📍 {{ shop.address }}</p>
        </div>
      </div>

      <div class="shop-actions">
        <el-button type="primary" size="large" @click="goPublish" round>
          写点评
        </el-button>
        <el-button size="large" @click="goVouchers" round>
          查看优惠券 ({{ vouchers.length }})
        </el-button>
      </div>

      <!-- 点评列表 -->
      <div class="shop-blogs">
        <h3 class="section-title">最新点评</h3>
        <template v-if="blogLoading">
          <LoadingSkeleton :count="2" />
        </template>
        <template v-else-if="blogs.length === 0">
          <EmptyState message="暂无点评，快来写第一条吧" icon="📝" />
        </template>
        <template v-else>
          <div v-for="b in blogs" :key="b.id" class="blog-item" @click="goBlog(b.id)">
            <div class="blog-item__header">
              <span class="blog-item__author">{{ b.nickName || '匿名' }}</span>
              <span class="blog-item__time">{{ formatDate(b.createTime) }}</span>
            </div>
            <h4 class="blog-item__title">{{ b.title }}</h4>
            <p class="blog-item__content">{{ b.content?.slice(0, 80) }}{{ b.content?.length > 80 ? '...' : '' }}</p>
            <div class="blog-item__footer">
              <span>👍 {{ b.liked }}</span>
              <span>💬 {{ b.comments }}</span>
            </div>
          </div>
        </template>
      </div>

      <!-- 优惠券快速预览 -->
      <div v-if="vouchers.length > 0" class="shop-vouchers">
        <h3 class="section-title">可用优惠券</h3>
        <div class="voucher-list">
          <div v-for="v in vouchers" :key="v.id" class="voucher-item">
            <div class="voucher-item__left">
              <span class="voucher-value">¥{{ centsToYuan(v.actualValue) }}</span>
              <span v-if="v.type === 2" class="seckill-badge">秒杀</span>
            </div>
            <div class="voucher-item__right">
              <p class="voucher-title">{{ v.title }}</p>
              <p class="voucher-sub">{{ v.rules }}</p>
              <p class="voucher-time">{{ formatDate(v.beginTime) }} - {{ formatDate(v.endTime) }}</p>
            </div>
          </div>
        </div>
      </div>
    </template>
  </div>
</template>

<style scoped>
.shop-detail-page {
  padding-bottom: 20px;
}

.shop-hero__bg {
  height: 180px;
  overflow: hidden;
}

.shop-hero__img {
  width: 100%;
  height: 100%;
}

.shop-hero__placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 48px;
  font-weight: 700;
  color: #fff;
  background: linear-gradient(135deg, #409eff, #66b1ff);
}

.shop-hero__info {
  padding: 16px;
  background: #fff;
  margin-top: -16px;
  border-radius: 16px 16px 0 0;
  position: relative;
}

.shop-hero__name {
  font-size: 22px;
  font-weight: 700;
  color: #333;
  margin-bottom: 6px;
}

.shop-hero__tags {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-top: 8px;
  flex-wrap: wrap;
}

.shop-hero__price {
  color: #ff6b35;
  font-weight: 500;
}

.shop-hero__sold,
.shop-hero__dist {
  font-size: 12px;
  color: #999;
}

.shop-hero__addr {
  font-size: 13px;
  color: #666;
  margin-top: 8px;
}

.shop-actions {
  display: flex;
  gap: 12px;
  padding: 16px;
  background: #fff;
  margin-top: 8px;
}

.shop-actions .el-button {
  flex: 1;
}

.section-title {
  font-size: 17px;
  font-weight: 600;
  padding: 16px 16px 8px;
  color: #333;
}

.shop-blogs {
  background: #fff;
  margin-top: 8px;
}

.blog-item {
  padding: 14px 16px;
  border-bottom: 1px solid #f5f5f5;
  cursor: pointer;
}

.blog-item:active {
  background: #fafafa;
}

.blog-item__header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 4px;
}

.blog-item__author {
  font-size: 13px;
  color: #409eff;
}

.blog-item__time {
  font-size: 12px;
  color: #ccc;
}

.blog-item__title {
  font-size: 15px;
  font-weight: 600;
  color: #333;
  margin: 4px 0;
}

.blog-item__content {
  font-size: 13px;
  color: #666;
  line-height: 1.5;
}

.blog-item__footer {
  display: flex;
  gap: 16px;
  margin-top: 8px;
  font-size: 12px;
  color: #999;
}

.shop-vouchers {
  background: #fff;
  margin-top: 8px;
}

.voucher-list {
  padding: 0 12px 12px;
  display: flex;
  gap: 10px;
  overflow-x: auto;
}

.voucher-item {
  flex-shrink: 0;
  display: flex;
  width: 240px;
  background: linear-gradient(135deg, #fff5f5 0%, #fff 100%);
  border: 1px solid #fde2e2;
  border-radius: 10px;
  padding: 12px;
  gap: 10px;
}

.voucher-item__left {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-width: 60px;
}

.voucher-value {
  font-size: 20px;
  font-weight: 700;
  color: #f56c6c;
}

.seckill-badge {
  font-size: 10px;
  background: #f56c6c;
  color: #fff;
  padding: 1px 6px;
  border-radius: 4px;
  margin-top: 2px;
}

.voucher-item__right {
  flex: 1;
  min-width: 0;
}

.voucher-title {
  font-size: 14px;
  font-weight: 600;
  color: #333;
}

.voucher-sub {
  font-size: 11px;
  color: #999;
  margin-top: 4px;
}

.voucher-time {
  font-size: 10px;
  color: #ccc;
  margin-top: 4px;
}
</style>
