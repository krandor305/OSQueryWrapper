<template>
  <button type="button" class="action-btn" :disabled="disabled" @click="$emit('trigger')">
    {{ label }}
  </button>
</template>

<script>
export default {
  name: 'ActionButton',
  props: {
    label: { type: String, required: true },
    disabled: { type: Boolean, default: false }
  },
  emits: ['trigger']
};
</script>

<style scoped>
.action-btn {
  padding: 10px 14px;
  border: none;
  border-radius: 8px;
  background: #3964ca;
  color: #fff;
  font-weight: 600;
  cursor: pointer;
}

.action-btn:hover {
  background: #4c78e0;
}

.action-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}
</style>
