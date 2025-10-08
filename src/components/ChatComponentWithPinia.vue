<template>
  <div class="chat-container">
    <AppHeader 
      :user-profile="userProfile" 
      @sign-out="signOut" 
    />

    <div class="main-content">
      <ChatSidebar
        :chats="chats"
        :selected-chat-id="selectedChat?.id"
        :is-loading="isLoadingChats"
        :user-profile="userProfile"
        @refresh-chats="loadChats"
        @select-chat="selectChat"
      />

      <MessagesPanel
        :selected-chat="selectedChat"
        :messages="visibleMessages"
        :is-loading="isLoadingMessages"
        :is-loading-older="isLoadingOlder"
        :has-older-messages="hasOlderMessages"
        :user-profile="userProfile"
        @refresh-messages="loadMessages"
        @load-older="loadOlderMessages"
        @reply="handleReply"
      />
    </div>

    <ErrorBanner 
      :error="error" 
      @close-error="clearError" 
    />
  </div>
</template>

<script>
import { onMounted, computed, watch } from 'vue'
import AppHeader from './AppHeader.vue'
import ChatSidebar from './ChatSidebar.vue'
import MessagesPanel from './MessagesPanel.vue'
import ErrorBanner from './ErrorBanner.vue'
import { useAuthStore, useChatsStore, useMessagesStore } from '../stores'

export default {
  name: 'ChatComponent',
  components: {
    AppHeader,
    ChatSidebar,
    MessagesPanel,
    ErrorBanner
  },
  emits: ['logout'],
  setup(props, { emit }) {
    // Use Pinia stores
    const authStore = useAuthStore()
    const chatsStore = useChatsStore()
    const messagesStore = useMessagesStore()

    // Computed properties
    const selectedChat = computed(() => {
      return chatsStore.getChatById(messagesStore.selectedChatId)
    })

    const error = computed(() => {
      return authStore.error || chatsStore.error || messagesStore.error
    })

    // Actions
    const selectChat = (chat) => {
      messagesStore.selectChat(chat.id)
      messagesStore.loadMessages(chat.id)
    }

    const handleReply = (message) => {
      console.log('Reply to message:', message)
      // TODO: Implement reply functionality
    }

    const signOut = async () => {
      try {
        await authStore.signOut()
        emit('logout')
      } catch (err) {
        console.error('Logout failed:', err)
      }
    }

    const loadChats = async () => {
      if (!authStore.userProfile) {
        await authStore.loadUserProfile()
      }
      await chatsStore.loadChats(authStore.userProfile)
    }

    const loadMessages = () => {
      if (messagesStore.selectedChatId) {
        messagesStore.loadMessages(messagesStore.selectedChatId)
      }
    }

    const clearError = () => {
      authStore.clearError()
      chatsStore.clearError()
      messagesStore.clearError()
    }

    onMounted(async () => {
      try {
        console.log('ChatComponentWithPinia mounted, loading data...')
        await authStore.loadUserProfile()
        console.log('User profile loaded:', authStore.userProfile)
        await chatsStore.loadChats(authStore.userProfile)
        console.log('Chats loaded, count:', chatsStore.chats.length)
      } catch (error) {
        console.error('Failed to initialize app:', error)
      }
    })

    // Watch for chats changes
    watch(() => chatsStore.chats, (newChats) => {
      console.log('Chats changed in component:', newChats.length)
    }, { immediate: true, deep: true })

    return {
      // Store state
      userProfile: authStore.userProfile,
      chats: chatsStore.chats,
      isLoadingChats: chatsStore.isLoading,
      visibleMessages: messagesStore.visibleMessages,
      isLoadingMessages: messagesStore.isLoading,
      isLoadingOlder: messagesStore.isLoadingOlder,
      hasOlderMessages: messagesStore.hasOlderMessages,
      
      // Computed
      selectedChat,
      error,
      
      // Actions
      selectChat,
      loadChats,
      loadMessages,
      loadOlderMessages: messagesStore.loadOlderMessages,
      handleReply,
      signOut,
      clearError
    }
  }
}
</script>

<style scoped>
.chat-container {
  height: 100vh;
  display: flex;
  flex-direction: column;
  background: #f3f2f1;
}

.main-content {
  flex: 1;
  display: flex;
  overflow: hidden;
}

@media (max-width: 768px) {
  .main-content {
    flex-direction: column;
  }
}
</style>
