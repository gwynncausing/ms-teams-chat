<template>
  <header class="app-header">
    <div class="header-content">
      <h1>MS Teams Messages</h1>
      <div class="user-info">
        <span v-if="userProfile">{{ userProfile.displayName }}</span>
        <button @click="$emit('sign-out')" class="sign-out-btn">Sign Out</button>
      </div>
    </div>
  </header>
</template>

<script>
export default {
  name: 'AppHeader',
  props: {
    userProfile: {
      type: Object,
      default: null
    }
  },
  emits: ['sign-out']
}
</script>

<style scoped>
.app-header {
  background-color: #5059c9;
  color: white;
  padding: 1rem 0;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.header-content {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 1rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.header-content h1 {
  margin: 0;
  font-size: 1.5rem;
  font-weight: 600;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.sign-out-btn {
  background: rgba(255, 255, 255, 0.2);
  color: white;
  border: 1px solid rgba(255, 255, 255, 0.3);
  padding: 0.5rem 1rem;
  border-radius: 4px;
  cursor: pointer;
  transition: background-color 0.2s;
}

.sign-out-btn:hover {
  background: rgba(255, 255, 255, 0.3);
}

@media (max-width: 768px) {
  .header-content {
    flex-direction: column;
    gap: 0.5rem;
    text-align: center;
  }
}
</style>
