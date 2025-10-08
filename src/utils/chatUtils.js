// Chat utility functions
export const formatDate = (dateString) => {
  const date = new Date(dateString)
  return date.toLocaleDateString()
}

export const formatDateTime = (dateString) => {
  const date = new Date(dateString)
  return date.toLocaleString()
}

export const getSenderName = (message) => {
  // Try different possible structures for sender name
  if (message.from?.user?.displayName) {
    return message.from.user.displayName
  }
  if (message.from?.application?.displayName) {
    return message.from.application.displayName
  }
  if (message.from?.device?.displayName) {
    return message.from.device.displayName
  }
  if (message.sender?.displayName) {
    return message.sender.displayName
  }
  if (message.createdBy?.user?.displayName) {
    return message.createdBy.user.displayName
  }
  return 'Unknown User'
}

export const getMessageContent = (message) => {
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

export const getChatTitle = (chat, userProfile) => {
  if (!chat) return ''
  
  // If chat has a topic, use it
  if (chat.topic) {
    return chat.topic
  }
  
  // Get current user identifiers for filtering
  const currentUserName = userProfile?.displayName
  const currentUserId = userProfile?.id
  const currentUserEmail = userProfile?.mail
  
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
