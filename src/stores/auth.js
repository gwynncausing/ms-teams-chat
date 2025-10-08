import { defineStore } from 'pinia'
import { ref } from 'vue'
import GraphService from '../services/graphService.js'
import { msalInstance } from '../auth/authConfig.js'

export const useAuthStore = defineStore('auth', () => {
  // State
  const userProfile = ref(null)
  const isAuthenticated = ref(false)
  const isLoading = ref(false)
  const error = ref('')

  // Actions
  const loadUserProfile = async () => {
    try {
      isLoading.value = true
      error.value = ''
      userProfile.value = await GraphService.getUserProfile()
      isAuthenticated.value = true
    } catch (err) {
      console.error('Failed to load user profile:', err)
      error.value = 'Failed to load user profile'
      isAuthenticated.value = false
      userProfile.value = null
    } finally {
      isLoading.value = false
    }
  }

  const signOut = async () => {
    try {
      await msalInstance.logoutPopup()
      userProfile.value = null
      isAuthenticated.value = false
      error.value = ''
    } catch (err) {
      console.error('Logout failed:', err)
      error.value = 'Failed to sign out'
    }
  }

  const clearError = () => {
    error.value = ''
  }

  return {
    // State
    userProfile,
    isAuthenticated,
    isLoading,
    error,
    // Actions
    loadUserProfile,
    signOut,
    clearError
  }
})
