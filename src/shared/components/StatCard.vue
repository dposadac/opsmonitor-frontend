<script setup lang="ts">
/** Tarjeta de métrica reutilizable (título + valor). */
defineProps<{
  title: string
  value: number | string
  icon?: string
}>()
</script>

<template>
  <div class="stat-card">
    <span class="stat-card__title">{{ title }}</span>
    <div class="stat-card__row">
      <i v-if="icon" :class="icon" class="stat-card__icon" />
      <span class="stat-card__value">{{ value }}</span>
    </div>
  </div>
</template>

<style scoped>
.stat-card {
  border: 1px solid var(--p-content-border-color, #dfe1e6);
  border-radius: 8px;
  padding: 1.1rem 1.25rem;
  background: var(--p-content-background, #fff);
}
.stat-card__title {
  font-size: 0.8rem;
  font-weight: 600;
  letter-spacing: 0.03em;
  color: var(--p-text-muted-color, #6b7280);
  text-transform: uppercase;
}
.stat-card__row {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  margin-top: 0.5rem;
}
.stat-card__icon {
  font-size: 1.4rem;
  color: var(--p-primary-color, #3b82f6);
}
.stat-card__value {
  font-size: 1.9rem;
  font-weight: 700;
}
</style>
