<template>
  <div id="app">
    <div v-if="isLoading" class="loading-screen">
      <div class="loading-spinner"></div>
      <p>Loading...</p>
    </div>
    
    <LoginComponent 
      v-else-if="!isAuthenticated" 
      @login-success="handleLoginSuccess"
    />
    
    <ChatComponentWithPinia 
      v-else 
      @logout="handleLogout"
    />
  </div>
</template>

<script>
import { ref, onMounted } from 'vue'
import LoginComponent from './components/LoginComponent.vue'
import ChatComponentWithPinia from './components/ChatComponentWithPinia.vue'
import { msalInstance, initializeMsal } from './auth/authConfig.js'

export default {
  name: 'App',
  components: {
    LoginComponent,
    ChatComponentWithPinia
  },
  setup() {
    const isAuthenticated = ref(false)
    const isLoading = ref(true)

    const checkAuthStatus = () => {
      const accounts = msalInstance.getAllAccounts()
      isAuthenticated.value = accounts.length > 0
    }

    const handleLoginSuccess = (account) => {
      console.log('Login successful:', account)
      isAuthenticated.value = true
    }

    const handleLogout = () => {
      isAuthenticated.value = false
    }

    onMounted(async () => {
      try {
        await initializeMsal()
        checkAuthStatus()
      } catch (error) {
        console.error('Failed to initialize MSAL:', error)
      } finally {
        isLoading.value = false
      }
    })

    return {
      isAuthenticated,
      isLoading,
      handleLoginSuccess,
      handleLogout
    }
  }
}
</script>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', sans-serif;
  background-color: #f3f2f1;
}

#app {
  height: 100vh;
}

.loading-screen {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  height: 100vh;
  background-color: #f3f2f1;
}

.loading-spinner {
  width: 40px;
  height: 40px;
  border: 4px solid #e1dfdd;
  border-top: 4px solid #5059c9;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin-bottom: 1rem;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.loading-screen p {
  color: #605e5c;
  font-size: 1rem;
}
</style>
