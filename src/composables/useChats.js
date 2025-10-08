import { ref } from 'vue'
import GraphService from '../services/graphService.js'
import { getSenderName } from '../utils/chatUtils.js'

export function useChats(userProfile) {
  const chats = ref([])
  const isLoadingChats = ref(false)
  const error = ref('')

  const loadChats = async () => {
    isLoadingChats.value = true
    error.value = ''
    
    try {
      const chatsData = await GraphService.getChats()
      console.log('Chats data with members:', chatsData) // Debug log
      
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
            const recentMessages = await GraphService.getChatMessages(chat.id)
            if (recentMessages && recentMessages.length > 0) {
              const currentUserName = userProfile.value?.displayName
              const participants = new Set()
              
              // Extract sender names from recent messages (limit to first 10 for performance)
              recentMessages.slice(0, 10).forEach(message => {
                const senderName = getSenderName(message)
                if (senderName && senderName !== 'Unknown User' && senderName !== currentUserName) {
                  participants.add(senderName)
                }
              })
              
              // Cache the other participant name
              if (participants.size > 0) {
                chat.cachedOtherParticipant = Array.from(participants)[0]
              }
            }
          } catch (messageError) {
            console.warn(`Could not analyze messages for chat ${chat.id}:`, messageError)
          }
        }
      }
      
      chats.value = chatsData
    } catch (err) {
      console.error('Failed to load chats:', err)
      error.value = 'Failed to load chats. Please check your permissions.'
    } finally {
      isLoadingChats.value = false
    }
  }

  return {
    chats,
    isLoadingChats,
    error,
    loadChats
  }
}

export function useMessages() {
  const messages = ref([])
  const selectedChat = ref(null)
  const isLoadingMessages = ref(false)
  const error = ref('')

  const selectChat = (chat) => {
    selectedChat.value = chat
    messages.value = []
    loadMessages()
  }

  const loadMessages = async () => {
    if (!selectedChat.value) return

    isLoadingMessages.value = true
    error.value = ''

    try {
      const messagesData = await GraphService.getChatMessages(selectedChat.value.id)
      console.log('Messages data:', messagesData) // Debug log
      messages.value = messagesData
    } catch (err) {
      console.error('Failed to load messages:', err)
      error.value = 'Failed to load messages for this chat.'
    } finally {
      isLoadingMessages.value = false
    }
  }

  return {
    messages,
    selectedChat,
    isLoadingMessages,
    error,
    selectChat,
    loadMessages
  }
}
