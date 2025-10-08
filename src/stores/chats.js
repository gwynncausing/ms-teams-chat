import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import GraphService from '../services/graphService.js'
import { getSenderName } from '../utils/chatUtils.js'

export const useChatsStore = defineStore('chats', () => {
  // State
  const chats = ref([])
  const isLoading = ref(false)
  const error = ref('')

  // Getters
  const getChatById = computed(() => {
    return (chatId) => chats.value.find(chat => chat.id === chatId)
  })

  // Actions
  const loadChats = async (userProfile) => {
    console.log('Loading chats with userProfile:', userProfile)
    isLoading.value = true
    error.value = ''
    
    try {
      const chatsData = await GraphService.getChats()
      console.log('Chats data received:', chatsData?.length, 'chats')
      
      if (!chatsData || chatsData.length === 0) {
        console.warn('No chats received from API')
        chats.value = []
        return
      }
      
      // For chats without proper member data, try to fetch members separately
      for (const chat of chatsData) {
        if (!chat.members || chat.members.length <= 1) {
          try {
            const members = await GraphService.getChatMembers(chat.id)
            chat.members = members
          } catch (memberError) {
            console.warn(`Could not fetch members for chat ${chat.id}:`, memberError)
          }
        }
        
        // For one-on-one chats without clear member info, try to get participant from recent messages
        if (chat.chatType === 'oneOnOne' && (!chat.members || chat.members.length <= 1)) {
          try {
            const recentMessagesResult = await GraphService.getChatMessages(chat.id)
            const recentMessages = recentMessagesResult.messages || recentMessagesResult
            
            if (recentMessages && recentMessages.length > 0) {
              const currentUserName = userProfile?.displayName
              const participants = new Set()
              
              // Extract sender names from recent messages (limit to first 10 for performance)
              recentMessages.slice(0, 10).forEach(message => {
                const senderName = getSenderName(message)
                if (senderName && senderName !== currentUserName) {
                  participants.add(senderName)
                }
              })
              
              // Store participant info in a custom property
              chat.participantNames = Array.from(participants)
            }
          } catch (messageError) {
            console.warn(`Could not analyze messages for chat ${chat.id}:`, messageError)
          }
        }
      }
      
      chats.value = chatsData
      console.log('Chats stored in state:', chats.value.length, 'chats')
    } catch (err) {
      console.error('Failed to load chats:', err)
      error.value = 'Failed to load chats. Please try again.'
      chats.value = []
    } finally {
      isLoading.value = false
    }
  }

  const clearError = () => {
    error.value = ''
  }

  const resetChats = () => {
    chats.value = []
    error.value = ''
  }

  return {
    // State
    chats,
    isLoading,
    error,
    // Getters
    getChatById,
    // Actions
    loadChats,
    clearError,
    resetChats
  }
})
