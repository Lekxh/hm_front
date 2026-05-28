<script setup lang="ts">
import type { Shop } from '@/types'
import StarRating from '@/components/common/StarRating.vue'
import { formatDistance, getShopType } from '@/utils/format'
import { useRouter } from 'vue-router'

const props = defineProps<{ shop: Shop }>()
const router = useRouter()

function goDetail() {
  router.push(`/shops/${props.shop.id}`)
}
</script>

<template>
  <div class="shop-card" @click="goDetail">
    <div class="shop-card__img">
      <el-image
        v-if="shop.avatar"
        :src="shop.avatar"
        fit="cover"
        class="shop-card__avatar"
      >
        <template #error>
          <div class="shop-card__placeholder">{{ shop.name.charAt(0) }}</div>
        </template>
      </el-image>
      <div v-else class="shop-card__placeholder">{{ shop.name.charAt(0) }}</div>
    </div>
    <div class="shop-card__info">
      <h3 class="shop-card__name">{{ shop.name }}</h3>
      <div class="shop-card__rating">
        <StarRating :score="shop.score" />
      </div>
      <div class="shop-card__meta">
        <el-tag size="small" type="primary" effect="plain">{{ getShopType(shop.typeId) }}</el-tag>
        <span class="shop-card__price">人均 ¥{{ shop.priceAvg }}</span>
        <span v-if="shop.distance != null" class="shop-card__dist">{{ formatDistance(shop.distance) }}</span>
      </div>
      <p class="shop-card__addr">{{ shop.address }}</p>
    </div>
  </div>
</template>

<style scoped>
.shop-card {
  display: flex;
  gap: 12px;
  padding: 14px;
  background: #fff;
  border-radius: 12px;
  cursor: pointer;
  transition: transform 0.1s;
}

.shop-card:active {
  transform: scale(0.98);
}

.shop-card__img {
  flex-shrink: 0;
  width: 80px;
  height: 80px;
  border-radius: 10px;
  overflow: hidden;
}

.shop-card__avatar {
  width: 100%;
  height: 100%;
}

.shop-card__placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 28px;
  font-weight: 600;
  color: #fff;
  background: linear-gradient(135deg, #409eff, #66b1ff);
}

.shop-card__info {
  flex: 1;
  min-width: 0;
}

.shop-card__name {
  font-size: 15px;
  font-weight: 600;
  color: #333;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.shop-card__rating {
  margin: 4px 0;
}

.shop-card__meta {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 4px;
}

.shop-card__price {
  font-size: 13px;
  color: #ff6b35;
  font-weight: 500;
}

.shop-card__dist {
  font-size: 12px;
  color: #999;
}

.shop-card__addr {
  font-size: 12px;
  color: #999;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  margin-top: 4px;
}
</style>
