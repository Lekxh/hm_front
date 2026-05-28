<script setup lang="ts">
import { ref, computed, onUnmounted } from 'vue'
import { ElMessage } from 'element-plus'
import * as voucherApi from '@/api/voucher'
import { useAuthStore } from '@/stores/auth'
import type { Voucher } from '@/types'
import { centsToYuan, formatDate, formatCountdown } from '@/utils/format'

const props = defineProps<{ voucher: Voucher }>()

const authStore = useAuthStore()
const seckillLoading = ref(false)
const timeLeft = ref(0)

const endTime = computed(() => {
  if (!props.voucher.endTime) return 0
  return new Date(props.voucher.endTime).getTime()
})

const countdownText = computed(() => formatCountdown(timeLeft.value))

let timer: ReturnType<typeof setInterval> | null = null

if (props.voucher.type === 2 && endTime.value > Date.now()) {
  timeLeft.value = Math.floor((endTime.value - Date.now()) / 1000)
  timer = setInterval(() => {
    timeLeft.value = Math.floor((endTime.value - Date.now()) / 1000)
    if (timeLeft.value <= 0) clearInterval(timer!)
  }, 1000)
}

onUnmounted(() => {
  if (timer) clearInterval(timer)
})

async function doSeckill() {
  if (!authStore.isLoggedIn) {
    ElMessage.warning('请先登录')
    return
  }
  seckillLoading.value = true
  try {
    const res = await voucherApi.seckillOrder(props.voucher.id)
    if (res.code === 200) {
      ElMessage.success('秒杀成功！')
    } else {
      ElMessage.error(res.msg || '秒杀失败')
    }
  } catch (e: any) {
    ElMessage.error(e.message || '秒杀失败')
  } finally {
    seckillLoading.value = false
  }
}
</script>

<template>
  <div class="voucher-card" :class="{ 'is-seckill': voucher.type === 2 }">
    <div class="voucher-card__left">
      <div class="voucher-card__value">
        <span class="voucher-symbol">¥</span>
        <span class="voucher-amount">{{ centsToYuan(voucher.actualValue) }}</span>
      </div>
      <p class="voucher-card__pay">满 {{ centsToYuan(voucher.payValue) }} 可用</p>
      <el-tag v-if="voucher.type === 2" size="small" type="danger" effect="dark">秒杀</el-tag>
    </div>
    <div class="voucher-card__right">
      <h4 class="voucher-card__title">{{ voucher.title }}</h4>
      <p class="voucher-card__sub">{{ voucher.subTitle }}</p>
      <p class="voucher-card__rule">{{ voucher.rules }}</p>
      <div class="voucher-card__meta">
        <span>库存 {{ voucher.stock }}</span>
        <span>{{ formatDate(voucher.beginTime) }} ~ {{ formatDate(voucher.endTime) }}</span>
      </div>
      <div v-if="voucher.type === 2" class="voucher-card__seckill">
        <span v-if="timeLeft > 0" class="countdown">⏱ {{ countdownText }}</span>
        <span v-else class="countdown expired">已结束</span>
        <el-button
          size="small"
          type="danger"
          :loading="seckillLoading"
          :disabled="timeLeft <= 0 || voucher.stock <= 0"
          @click.stop="doSeckill"
        >
          {{ voucher.stock <= 0 ? '已抢光' : '立即秒杀' }}
        </el-button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.voucher-card {
  display: flex;
  background: linear-gradient(135deg, #fff9f0 0%, #fff 100%);
  border: 1px solid #fde2c8;
  border-radius: 12px;
  overflow: hidden;
  padding: 14px;
  gap: 14px;
}

.voucher-card.is-seckill {
  background: linear-gradient(135deg, #fff0f0 0%, #fff 100%);
  border-color: #fdd;
}

.voucher-card__left {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-width: 80px;
  border-right: 1px dashed #eee;
  padding-right: 14px;
}

.voucher-card__value {
  display: flex;
  align-items: baseline;
}

.voucher-symbol {
  font-size: 16px;
  color: #f56c6c;
  font-weight: 500;
}

.voucher-amount {
  font-size: 28px;
  font-weight: 700;
  color: #f56c6c;
  line-height: 1;
}

.voucher-card__pay {
  font-size: 11px;
  color: #999;
  margin-top: 4px;
}

.voucher-card__right {
  flex: 1;
  min-width: 0;
}

.voucher-card__title {
  font-size: 15px;
  font-weight: 600;
  color: #333;
  margin: 0;
}

.voucher-card__sub {
  font-size: 12px;
  color: #999;
  margin: 2px 0 4px;
}

.voucher-card__rule {
  font-size: 11px;
  color: #bbb;
  margin: 0 0 8px;
}

.voucher-card__meta {
  font-size: 11px;
  color: #ccc;
  display: flex;
  gap: 12px;
}

.voucher-card__seckill {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 8px;
}

.countdown {
  font-size: 13px;
  color: #f56c6c;
  font-weight: 500;
}

.countdown.expired {
  color: #999;
}
</style>
