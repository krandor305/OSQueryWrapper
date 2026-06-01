<template>
  <button type="button" class="menu-item" :class="{ active }" @click="$emit('select')">
    {{ label }}
  </button>
</template>

<script>
export default {
  name: 'SidebarMenuButton',
  props: {
    label: { type: String, required: true },
    active: { type: Boolean, default: false }
  },
  emits: ['select']
};
</script>

<style scoped>
.menu-item {
  padding: 10px 12px;
  border: 1px solid transparent;
  border-radius: 8px;
  background: transparent;
  color: #cfe0ff;
  text-align: left;
  cursor: pointer;
}

.menu-item:hover {
  border-color: #3558aa;
}

.menu-item.active {
  background: #1b2a4a;
  border-color: #4e77d8;
}
</style>
