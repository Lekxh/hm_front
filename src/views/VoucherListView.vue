<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRoute } from 'vue-router'
import * as voucherApi from '@/api/voucher'
import type { Voucher } from '@/types'
import VoucherCard from '@/components/voucher/VoucherCard.vue'
import LoadingSkeleton from '@/components/common/LoadingSkeleton.vue'
import EmptyState from '@/components/common/EmptyState.vue'

const route = useRoute()
const shopId = Number(route.params.shopId)
const vouchers = ref<Voucher[]>([])
const loading = ref(true)

const normalVouchers = computed(() => vouchers.value.filter((v) => v.type === 1))
const seckillVouchers = computed(() => vouchers.value.filter((v) => v.type === 2))

onMounted(async () => {
  try {
    const res = await voucherApi.getVouchersByShop(shopId)
    if (res.code === 200) vouchers.value = res.data
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <div class="voucher-list-page">
    <template v-if="loading">
      <LoadingSkeleton :count="2" />
    </template>
    <template v-else-if="vouchers.length === 0">
      <EmptyState message="暂无可用优惠券" icon="🎫" />
    </template>
    <template v-else>
      <div v-if="seckillVouchers.length > 0" class="voucher-section">
        <h3 class="section-title">⚡ 限时秒杀</h3>
        <div class="voucher-grid">
          <VoucherCard v-for="v in seckillVouchers" :key="v.id" :voucher="v" />
        </div>
      </div>

      <div v-if="normalVouchers.length > 0" class="voucher-section">
        <h3 class="section-title">🎟 普通优惠券</h3>
        <div class="voucher-grid">
          <VoucherCard v-for="v in normalVouchers" :key="v.id" :voucher="v" />
        </div>
      </div>
    </template>
  </div>
</template>

<style scoped>
.voucher-list-page {
  padding: 12px;
}

.section-title {
  font-size: 17px;
  font-weight: 600;
  color: #333;
  padding: 8px 4px 12px;
}

.voucher-grid {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.voucher-section {
  margin-bottom: 16px;
}
</style>
