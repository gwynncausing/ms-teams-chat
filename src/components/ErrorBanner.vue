<template>
  <div v-if="error" class="error-banner">
    {{ error }}
    <button @click="$emit('close-error')" class="close-error">×</button>
  </div>
</template>

<script>
export default {
  name: 'ErrorBanner',
  props: {
    error: {
      type: String,
      default: ''
    }
  },
  emits: ['close-error']
}
</script>

<style scoped>
.error-banner {
  background: #fed9cc;
  color: #d83b01;
  padding: 1rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-left: 4px solid #d83b01;
}

.close-error {
  background: none;
  border: none;
  color: #d83b01;
  font-size: 1.2rem;
  cursor: pointer;
  padding: 0;
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
}
</style>
