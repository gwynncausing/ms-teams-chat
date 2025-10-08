import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import GraphService from '../services/graphService.js'

export const useMessagesStore = defineStore('messages', () => {
  // State
  const messagesByChatId = ref({}) // Object to store messages by chat ID
  const selectedChatId = ref(null)
  const isLoading = ref(false)
  const isLoadingOlder = ref(false)
  const hasOlderMessages = ref(false)
  const nextMessageLink = ref(null)
  const error = ref('')

  // Getters
  const currentMessages = computed(() => {
    if (!selectedChatId.value) return []
    return messagesByChatId.value[selectedChatId.value] || []
  })

  const visibleMessages = computed(() => {
    return currentMessages.value
      .filter(message => {
        return getMessageContent(message) !== null
      })
      .reverse() // Latest messages at bottom
  })

  // Helper function to get message content
  const getMessageContent = (message) => {
    let content = null
    
    if (message.body?.content) {
      content = message.body.content
    } else if (message.content) {
      content = message.content
    } else if (message.text) {
      content = message.text
    }
    
    // Check if content is empty, system message, or just whitespace
    if (!content || 
        content.trim() === '' || 
        content === '<p></p>' || 
        content === '<div></div>' ||
        content.includes('was added to the chat') ||
        content.includes('left the conversation') ||
        content.includes('started a chat')) {
      return null
    }
    
    return content
  }

  // Actions
  const selectChat = (chatId) => {
    selectedChatId.value = chatId
    resetPaginationState()
    
    // Initialize messages array for this chat if it doesn't exist
    if (!messagesByChatId.value[chatId]) {
      messagesByChatId.value[chatId] = []
    }
  }

  const loadMessages = async (chatId) => {
    if (!chatId) return

    isLoading.value = true
    error.value = ''

    try {
      const result = await GraphService.getChatMessages(chatId)
      console.log('Messages result:', result)
      
      if (result.messages) {
        // New pagination structure
        messagesByChatId.value[chatId] = result.messages
        nextMessageLink.value = result.nextLink
        hasOlderMessages.value = !!result.nextLink
      } else {
        // Fallback to old structure
        messagesByChatId.value[chatId] = result
        nextMessageLink.value = null
        hasOlderMessages.value = false
      }
    } catch (err) {
      console.error('Failed to load messages:', err)
      error.value = 'Failed to load messages for this chat.'
    } finally {
      isLoading.value = false
    }
  }

  const loadOlderMessages = async () => {
    console.log('Store loadOlderMessages called')
    console.log('nextMessageLink:', nextMessageLink.value)
    console.log('isLoadingOlder:', isLoadingOlder.value)
    console.log('selectedChatId:', selectedChatId.value)
    
    if (!nextMessageLink.value || isLoadingOlder.value || !selectedChatId.value) {
      console.log('Exiting early due to conditions')
      return
    }

    isLoadingOlder.value = true
    error.value = ''

    try {
      const result = await GraphService.getOlderMessages(nextMessageLink.value)
      console.log('Older messages result:', result)
      
      if (result.messages) {
        // Append older messages to the end of the array (so they appear at the bottom)
        const currentMessages = messagesByChatId.value[selectedChatId.value] || []
        messagesByChatId.value[selectedChatId.value] = [...currentMessages, ...result.messages]
        nextMessageLink.value = result.nextLink
        hasOlderMessages.value = !!result.nextLink
        console.log('Successfully loaded older messages, new count:', messagesByChatId.value[selectedChatId.value].length)
      }
    } catch (err) {
      console.error('Failed to load older messages:', err)
      error.value = 'Failed to load older messages.'
    } finally {
      isLoadingOlder.value = false
    }
  }

  const resetPaginationState = () => {
    nextMessageLink.value = null
    hasOlderMessages.value = false
    isLoadingOlder.value = false
  }

  const clearError = () => {
    error.value = ''
  }

  const resetMessages = () => {
    messagesByChatId.value = {}
    selectedChatId.value = null
    resetPaginationState()
    error.value = ''
  }

  return {
    // State
    selectedChatId,
    isLoading,
    isLoadingOlder,
    hasOlderMessages,
    nextMessageLink,
    error,
    // Getters
    currentMessages,
    visibleMessages,
    // Actions
    selectChat,
    loadMessages,
    loadOlderMessages,
    clearError,
    resetMessages,
    resetPaginationState
  }
})
