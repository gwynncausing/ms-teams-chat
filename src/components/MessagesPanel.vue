<template>
  <div class="messages-panel">
    <div v-if="!selectedChat" class="no-chat-selected">
      <p>Select a chat to view messages</p>
    </div>
    
    <div v-else class="messages-container">
      <div class="messages-header">
        <h3>{{ getChatTitle(selectedChat) }}</h3>
        <button @click="$emit('refresh-messages')" :disabled="isLoading" class="refresh-btn">
          {{ isLoading ? 'Loading...' : 'Refresh Messages' }}
        </button>
      </div>
      
      <div class="messages-list" ref="messagesContainer">
        <button 
          v-if="hasOlderMessages && !isLoadingOlder" 
          @click="$emit('load-older')" 
          class="load-older-btn"
        >
          Load Older Messages
        </button>
        <div v-if="isLoadingOlder" class="loading-older">
          Loading older messages...
        </div>
        
        <MessageItem 
          v-for="message in messages" 
          :key="message.id"
          :message="message"
          @reply="$emit('reply', $event)"
        />
      </div>
    </div>
  </div>
</template>

<script>
import MessageItem from './MessageItem.vue'

export default {
  name: 'MessagesPanel',
  components: {
    MessageItem
  },
  props: {
    selectedChat: {
      type: Object,
      default: null
    },
    messages: {
      type: Array,
      default: () => []
    },
    isLoading: {
      type: Boolean,
      default: false
    },
    userProfile: {
      type: Object,
      default: null
    },
    hasOlderMessages: {
      type: Boolean,
      default: false
    },
    isLoadingOlder: {
      type: Boolean,
      default: false
    }
  },
  emits: ['refresh-messages', 'reply', 'load-older'],
  watch: {
    isLoadingOlder(newValue, oldValue) {
      // When loading finishes (goes from true to false), scroll to show new content
      if (oldValue === true && newValue === false) {
        this.$nextTick(() => {
          this.scrollToNewContent()
        })
      }
    }
  },
  mounted() {
    this.scrollToBottom()
  },
  updated() {
    // Auto-scroll to bottom when new messages are added (but not when loading older messages)
    if (!this.isLoadingOlder) {
      this.$nextTick(() => {
        this.scrollToBottom()
      })
    }
  },
  methods: {
    scrollToBottom() {
      if (this.$refs.messagesContainer) {
        this.$refs.messagesContainer.scrollTop = this.$refs.messagesContainer.scrollHeight
      }
    },
    scrollToNewContent() {
      if (this.$refs.messagesContainer) {
        const container = this.$refs.messagesContainer
        const containerHeight = container.clientHeight
        
        // Scroll down by about 1/3 of the container height to show some new content
        // but not scroll all the way to the bottom
        const scrollAmount = Math.min(containerHeight / 3, 300)
        container.scrollTop += scrollAmount
      }
    },
    getChatTitle(chat) {
      if (!chat) return ''
      
      // If chat has a topic, use it
      if (chat.topic) {
        return chat.topic
      }
      
      // Get current user identifiers for filtering
      const currentUserName = this.userProfile?.displayName
      const currentUserId = this.userProfile?.id
      const currentUserEmail = this.userProfile?.mail
      
      // For one-on-one chats, prioritize member information
      if (chat.chatType === 'oneOnOne') {
        // First try member data
        if (chat.members && chat.members.length > 0) {
          const otherMember = chat.members.find(member => 
            member.userId !== currentUserId && 
            member.email !== currentUserEmail &&
            member.displayName !== currentUserName &&
            member.displayName
          )
          
          if (otherMember) {
            return otherMember.displayName
          }
        }
        
        // Fallback to participant names from messages
        if (chat.participantNames && chat.participantNames.length > 0) {
          const otherParticipant = chat.participantNames.find(name => 
            name !== currentUserName
          )
          
          if (otherParticipant) {
            return otherParticipant
          }
        }
        
        // Final fallback for one-on-one - check if we have cached participant names
        if (chat.cachedOtherParticipant) {
          return chat.cachedOtherParticipant
        }
        
        return 'Direct Chat'
      }
      
      // For group chats, use participant names extracted from messages
      if (chat.participantNames && chat.participantNames.length > 0) {
        // Filter out current user's name
        const otherParticipants = chat.participantNames.filter(name => 
          name !== currentUserName
        )
        
        if (otherParticipants.length > 0) {
          // For group chats, show up to 3 names
          return otherParticipants.slice(0, 3).join(', ') + 
                 (otherParticipants.length > 3 ? '...' : '')
        }
      }
      
      // Fallback to member information for group chats
      if (chat.members && chat.members.length > 1) {
        const otherMembers = chat.members.filter(member => 
          member.userId !== currentUserId && 
          member.email !== currentUserEmail &&
          member.displayName !== currentUserName &&
          member.displayName
        )
        
        if (otherMembers.length > 0) {
          const memberNames = otherMembers
            .map(member => member.displayName)
            .slice(0, 3)
          
          return memberNames.join(', ') + (otherMembers.length > 3 ? '...' : '')
        }
      }
      
      // Final fallback based on chat type
      return chat.chatType === 'oneOnOne' ? 'Direct Chat' : 'Group Chat'
    },
    getMessageContent(message) {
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
          content === '<systemEventMessage/>' ||
          message.messageType === 'unknownFutureValue' ||
          message.eventDetail) {
        return null
      }
      
      return content
    }
  }
}
</script>

<style scoped>
.messages-panel {
  flex: 1;
  display: flex;
  flex-direction: column;
  background: white;
  height: 100%;
  min-height: 0; /* Ensures proper flex behavior */
  overflow: hidden; /* Prevents content from spilling out */
}

.no-chat-selected {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #605e5c;
}

.messages-container {
  flex: 1;
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 0; /* Ensures proper flex shrinking */
}

.messages-header {
  padding: 1rem;
  border-bottom: 1px solid #e1dfdd;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.messages-header h3 {
  margin: 0;
  color: #323130;
}

.refresh-btn {
  background: #5059c9;
  color: white;
  border: none;
  padding: 0.5rem 1rem;
  border-radius: 4px;
  cursor: pointer;
  font-size: 0.8rem;
}

.refresh-btn:hover:not(:disabled) {
  background: #464fbc;
}

.refresh-btn:disabled {
  background: #a19f9d;
  cursor: not-allowed;
}

.load-older-btn {
  width: 100%;
  background: #5b6ec2;
  color: white;
  border: none;
  padding: 0.75rem;
  border-radius: 4px;
  cursor: pointer;
  font-size: 0.9rem;
  margin-bottom: 1rem;
  transition: background-color 0.2s;
}

.load-older-btn:hover {
  background: #464fbc;
}

.loading-older {
  text-align: center;
  padding: 1rem;
  color: #605e5c;
  font-style: italic;
  margin-bottom: 1rem;
}

.messages-list {
  flex: 1;
  overflow-y: auto;
  padding: 1rem;
  height: 0; /* This forces the flex item to respect flex constraints */
  min-height: 0; /* Ensures flex item can shrink below content size */
}
</style>
