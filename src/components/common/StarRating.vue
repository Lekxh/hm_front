<script setup lang="ts">
defineProps<{ score: number }>()

const stars = [1, 2, 3, 4, 5] as const
</script>

<template>
  <span class="star-rating">
    <span v-for="s in stars" :key="s" class="star-rating__star" :class="{ filled: s <= Math.round(score) }">
      <span v-if="s <= score - 0.5" class="star-rating__full">&#9733;</span>
      <span v-else-if="s <= score + 0.25" class="star-rating__half">&#9733;</span>
      <span v-else class="star-rating__empty">&#9734;</span>
    </span>
    <span class="star-rating__num">{{ score?.toFixed(1) ?? '-' }}</span>
  </span>
</template>

<style scoped>
.star-rating {
  display: inline-flex;
  align-items: center;
  gap: 1px;
}

.star-rating__star {
  font-size: 14px;
  line-height: 1;
}

.star-rating__full,
.star-rating__half {
  color: #f5a623;
}

.star-rating__empty {
  color: #ddd;
}

.star-rating__num {
  margin-left: 4px;
  font-size: 13px;
  color: #f5a623;
  font-weight: 600;
}
</style>
