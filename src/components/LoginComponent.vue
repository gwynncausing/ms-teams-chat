<template>
  <div class="login-container">
    <div class="login-card">
      <div class="teams-logo">
        <svg width="48" height="48" viewBox="0 0 48 48" fill="none">
          <path d="M44 24C44 35.05 35.05 44 24 44S4 35.05 4 24 12.95 4 24 4s20 8.95 20 20z" fill="#5059C9"/>
          <path d="M24 8C15.16 8 8 15.16 8 24s7.16 16 16 16 16-7.16 16-16S32.84 8 24 8z" fill="#7B83EB"/>
          <path d="M24 12c-6.63 0-12 5.37-12 12s5.37 12 12 12 12-5.37 12-12-5.37-12-12-12z" fill="#A6B6FC"/>
        </svg>
      </div>
      <h1>MS Teams Chat</h1>
      <p>Sign in to view your Teams messages</p>
      <button 
        @click="signIn" 
        :disabled="isLoading"
        class="sign-in-btn"
      >
        <span v-if="isLoading">Signing in...</span>
        <span v-else>Sign in with Microsoft</span>
      </button>
      <div v-if="error" class="error-message">
        {{ error }}
      </div>
    </div>
  </div>
</template>

<script>
import { ref } from 'vue'
import { msalInstance, loginRequest } from '../auth/authConfig.js'

export default {
  name: 'LoginComponent',
  emits: ['login-success'],
  setup(props, { emit }) {
    const isLoading = ref(false)
    const error = ref('')

    const signIn = async () => {
      isLoading.value = true
      error.value = ''

      try {
        const loginResponse = await msalInstance.loginPopup(loginRequest)
        console.log('Login successful:', loginResponse)
        emit('login-success', loginResponse.account)
      } catch (err) {
        console.error('Login failed:', err)
        error.value = 'Login failed. Please try again.'
      } finally {
        isLoading.value = false
      }
    }

    return {
      isLoading,
      error,
      signIn
    }
  }
}
</script>

<style scoped>
.login-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.login-card {
  background: white;
  padding: 2rem;
  border-radius: 12px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
  text-align: center;
  max-width: 400px;
  width: 90%;
}

.teams-logo {
  margin-bottom: 1rem;
  display: flex;
  justify-content: center;
}

h1 {
  color: #323130;
  margin-bottom: 0.5rem;
  font-size: 1.8rem;
  font-weight: 600;
}

p {
  color: #605e5c;
  margin-bottom: 2rem;
  font-size: 1rem;
}

.sign-in-btn {
  background: #5059c9;
  color: white;
  border: none;
  padding: 12px 24px;
  border-radius: 6px;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.2s;
  width: 100%;
}

.sign-in-btn:hover:not(:disabled) {
  background: #464fbc;
}

.sign-in-btn:disabled {
  background: #a19f9d;
  cursor: not-allowed;
}

.error-message {
  color: #d83b01;
  margin-top: 1rem;
  font-size: 0.9rem;
}
</style>
