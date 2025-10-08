<template>
  <div class="sidebar">
    <div class="chats-header">
      <h2>Chats</h2>
      <button @click="$emit('refresh-chats')" :disabled="isLoading" class="refresh-btn">
        {{ isLoading ? 'Loading...' : 'Refresh' }}
      </button>
    </div>
    
    <!-- Debug info -->
    <div style="padding: 10px; background: #f0f0f0; font-size: 12px;">
      Chats count: {{ chats.length }}<br>
      Loading: {{ isLoading }}<br>
      UserProfile: {{ userProfile?.displayName || 'None' }}
    </div>
    
    <div class="chats-list">
      <div 
        v-for="chat in chats" 
        :key="chat.id" 
        @click="$emit('select-chat', chat)"
        :class="[
          'chat-item', 
          { active: selectedChatId === chat.id }
        ]"
      >
        <div class="chat-info">
          <div class="chat-title">
            {{ getChatTitle(chat) }}
          </div>
          <div v-if="chat.chatType !== 'oneOnOne'" class="chat-type">{{ chat.chatType }}</div>
          <div class="chat-date">
            {{ formatDate(chat.lastUpdatedDateTime) }}
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'ChatSidebar',
  props: {
    chats: {
      type: Array,
      default: () => []
    },
    selectedChatId: {
      type: String,
      default: null
    },
    isLoading: {
      type: Boolean,
      default: false
    },
    userProfile: {
      type: Object,
      default: null
    }
  },
  emits: ['refresh-chats', 'select-chat'],
  methods: {
    formatDate(dateString) {
      const date = new Date(dateString)
      return date.toLocaleDateString()
    },
    getChatTitle(chat) {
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
    }
  }
}
</script>

<style scoped>
.sidebar {
  width: 300px;
  background: white;
  border-right: 1px solid #e1dfdd;
  display: flex;
  flex-direction: column;
}

.chats-header {
  padding: 1rem;
  border-bottom: 1px solid #e1dfdd;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.chats-header h2 {
  margin: 0;
  font-size: 1.2rem;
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

.chats-list {
  flex: 1;
  overflow-y: auto;
}

.chat-item {
  padding: 1rem;
  border-bottom: 1px solid #f3f2f1;
  cursor: pointer;
  transition: background-color 0.2s;
}

.chat-item:hover {
  background-color: #f8f7f6;
}

.chat-item.active {
  background-color: #e3f2fd;
  border-left: 3px solid #5059c9;
}

.chat-title {
  font-weight: 600;
  color: #323130;
  margin-bottom: 0.25rem;
}

.chat-type {
  font-size: 0.8rem;
  color: #605e5c;
  text-transform: capitalize;
  margin-bottom: 0.25rem;
}

.chat-date {
  font-size: 0.7rem;
  color: #a19f9d;
}

@media (max-width: 768px) {
  .sidebar {
    width: 100%;
    height: 300px;
  }
}
</style>
