<script setup lang="ts">
defineProps<{ count?: number }>()
</script>

<template>
  <div class="skeleton-list">
    <div v-for="i in (count || 3)" :key="i" class="skeleton-card">
      <div class="skeleton-card__header">
        <div class="skeleton-card__avatar skeleton--pulse" />
        <div class="skeleton-card__info">
          <div class="skeleton-card__title skeleton--pulse" />
          <div class="skeleton-card__sub skeleton--pulse" />
        </div>
      </div>
      <div class="skeleton-card__body skeleton--pulse" />
      <div class="skeleton-card__footer">
        <div class="skeleton-card__tag skeleton--pulse" />
        <div class="skeleton-card__tag skeleton--pulse" />
        <div class="skeleton-card__tag skeleton--pulse" />
      </div>
    </div>
  </div>
</template>

<style scoped>
.skeleton-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 12px;
}

.skeleton-card {
  background: #fff;
  border-radius: 12px;
  padding: 16px;
}

.skeleton-card__header {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 12px;
}

.skeleton-card__avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: #e8e8e8;
}

.skeleton-card__info {
  flex: 1;
}

.skeleton-card__title {
  width: 120px;
  height: 14px;
  background: #e8e8e8;
  border-radius: 4px;
  margin-bottom: 8px;
}

.skeleton-card__sub {
  width: 80px;
  height: 12px;
  background: #e8e8e8;
  border-radius: 4px;
}

.skeleton-card__body {
  height: 16px;
  background: #e8e8e8;
  border-radius: 4px;
  margin-bottom: 12px;
}

.skeleton-card__footer {
  display: flex;
  gap: 8px;
}

.skeleton-card__tag {
  width: 60px;
  height: 12px;
  background: #e8e8e8;
  border-radius: 4px;
}

.skeleton--pulse {
  animation: pulse 1.5s infinite;
}

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.4; }
}
</style>
