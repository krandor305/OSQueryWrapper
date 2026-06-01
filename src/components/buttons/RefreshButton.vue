<template>
  <button type="button" class="refresh-btn" :disabled="disabled" @click="$emit('trigger')">
    {{ label }}
  </button>
</template>

<script>
export default {
  name: 'RefreshButton',
  props: {
    label: { type: String, default: 'Refresh' },
    disabled: { type: Boolean, default: false }
  },
  emits: ['trigger']
};
</script>

<style scoped>
.refresh-btn {
  border: 1px solid #3558aa;
  background: transparent;
  color: #cfe0ff;
  border-radius: 8px;
  padding: 6px 10px;
  cursor: pointer;
}

.refresh-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}
</style>
