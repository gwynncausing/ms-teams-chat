<template>
  <div class="message-item">
    <div class="message-header">
      <span class="sender">
        {{ getSenderName() }}
      </span>
      <span class="timestamp">
        {{ formatDateTime(message.createdDateTime) }}
      </span>
    </div>
    <div class="message-content" v-html="getMessageContent()"></div>
  </div>
</template>

<script>
export default {
  name: 'MessageItem',
  props: {
    message: {
      type: Object,
      required: true
    }
  },
  methods: {
    formatDateTime(dateString) {
      const date = new Date(dateString)
      return date.toLocaleString()
    },
    getSenderName() {
      // Try different possible structures for sender name
      if (this.message.from?.user?.displayName) {
        return this.message.from.user.displayName
      }
      if (this.message.from?.application?.displayName) {
        return this.message.from.application.displayName
      }
      if (this.message.from?.device?.displayName) {
        return this.message.from.device.displayName
      }
      if (this.message.sender?.displayName) {
        return this.message.sender.displayName
      }
      if (this.message.createdBy?.user?.displayName) {
        return this.message.createdBy.user.displayName
      }
      return 'Unknown User'
    },
    getMessageContent() {
      let content = null
      
      if (this.message.body?.content) {
        content = this.message.body.content
      } else if (this.message.content) {
        content = this.message.content
      } else if (this.message.text) {
        content = this.message.text
      }
      
      // Check if content is empty, system message, or just whitespace
      if (!content || 
          content.trim() === '' || 
          content === '<p></p>' || 
          content === '<div></div>' ||
          content === '<systemEventMessage/>' ||
          this.message.messageType === 'unknownFutureValue' ||
          this.message.eventDetail) {
        return null
      }
      
      return content
    }
  }
}
</script>

<style scoped>
.message-item {
  margin-bottom: 1rem;
  padding: 1rem;
  background: #f8f7f6;
  border-radius: 8px;
  border-left: 3px solid #5059c9;
}

.message-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.5rem;
}

.sender {
  font-weight: 600;
  color: #323130;
}

.timestamp {
  font-size: 0.8rem;
  color: #605e5c;
}

.message-content {
  color: #323130;
  line-height: 1.4;
}
</style>
