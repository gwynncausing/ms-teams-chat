<template>
  <div class="chat-container">
    <AppHeader 
      :user-profile="authStore.userProfile" 
      @sign-out="signOut" 
    />

    <div class="main-content">
      <ChatSidebar
        :chats="chatsStore.chats"
        :selected-chat-id="selectedChat?.id"
        :is-loading="chatsStore.isLoading"
        :user-profile="authStore.userProfile"
        @refresh-chats="loadChats"
        @select-chat="selectChat"
      />

      <MessagesPanel
        :selected-chat="selectedChat"
        :messages="messagesStore.visibleMessages"
        :is-loading="messagesStore.isLoading"
        :is-loading-older="messagesStore.isLoadingOlder"
        :has-older-messages="messagesStore.hasOlderMessages"
        :user-profile="authStore.userProfile"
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

<script setup>
import { onMounted, computed, watch } from 'vue'
import AppHeader from './AppHeader.vue'
import ChatSidebar from './ChatSidebar.vue'
import MessagesPanel from './MessagesPanel.vue'
import ErrorBanner from './ErrorBanner.vue'
import { useAuthStore, useChatsStore, useMessagesStore } from '../stores'

// Define emits
const emit = defineEmits(['logout'])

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

const loadOlderMessages = async () => {
  console.log('loadOlderMessages called from component')
  console.log('hasOlderMessages:', messagesStore.hasOlderMessages)
  console.log('nextMessageLink:', messagesStore.nextMessageLink)
  console.log('selectedChatId:', messagesStore.selectedChatId)
  await messagesStore.loadOlderMessages()
}

const clearError = () => {
  authStore.clearError()
  chatsStore.clearError()
  messagesStore.clearError()
}

// Lifecycle hooks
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
