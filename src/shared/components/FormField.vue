<script setup lang="ts">
/** Campo de formulario reutilizable: etiqueta + control (slot). */
defineProps<{
  label: string
  required?: boolean
}>()
</script>

<template>
  <div class="form-field">
    <label class="form-field__label">
      {{ label }}<span v-if="required" class="form-field__required">*</span>
    </label>
    <slot />
  </div>
</template>

<style scoped>
.form-field {
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
  margin-bottom: 1.1rem;
}
.form-field__label {
  font-weight: 600;
  font-size: 0.9rem;
}
.form-field__required {
  color: var(--p-red-500, #e24c4c);
  margin-left: 0.15rem;
}
</style>
