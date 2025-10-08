import { Client } from '@microsoft/microsoft-graph-client'
import { msalInstance, loginRequest } from '../auth/authConfig.js'

class GraphService {
  constructor() {
    this.graphClient = null
  }

  // Initialize Graph client with access token
  initializeGraphClient(accessToken) {
    this.graphClient = Client.init({
      authProvider: (done) => {
        done(null, accessToken)
      }
    })
  }

  // Get access token
  async getAccessToken() {
    try {
      const accounts = msalInstance.getAllAccounts()
      if (accounts.length === 0) {
        throw new Error('No accounts found')
      }

      const silentRequest = {
        ...loginRequest,
        account: accounts[0]
      }

      const response = await msalInstance.acquireTokenSilent(silentRequest)
      return response.accessToken
    } catch (error) {
      console.error('Silent token acquisition failed:', error)
      throw error
    }
  }

  // Get user's chats
  async getChats() {
    try {
      const accessToken = await this.getAccessToken()
      this.initializeGraphClient(accessToken)

      // Try different approaches to get member information
      const chats = await this.graphClient
        .api('/me/chats')
        .expand('members')
        .top(10)
        .get()

      return chats.value
    } catch (error) {
      console.error('Error fetching chats with expanded members:', error)
      
      // Fallback: try without member expansion
      try {
        const chats = await this.graphClient
          .api('/me/chats')
          .top(10)
          .get()
        
        console.log('Fetched chats without member expansion')
        return chats.value
      } catch (fallbackError) {
        console.error('Fallback chat fetch also failed:', fallbackError)
        throw fallbackError
      }
    }
  }

  // Get messages from a specific chat
  async getChatMessages(chatId, pageSize = 50) {
    try {
      const accessToken = await this.getAccessToken()
      this.initializeGraphClient(accessToken)

      const messages = await this.graphClient
        .api(`/me/chats/${chatId}/messages`)
        .top(pageSize)
        .orderby('createdDateTime desc')
        .get()

      return {
        messages: messages.value,
        nextLink: messages['@odata.nextLink']
      }
    } catch (error) {
      console.error('Error fetching chat messages:', error)
      throw error
    }
  }

  // Get older messages using pagination
  async getOlderMessages(nextLink) {
    try {
      console.log('Fetching older messages from nextLink:', nextLink)
      
      // Get the access token using the same approach as getAccessToken
      const accounts = msalInstance.getAllAccounts()
      if (accounts.length === 0) {
        throw new Error('No accounts found')
      }

      const silentRequest = {
        ...loginRequest,
        account: accounts[0]
      }

      const response = await msalInstance.acquireTokenSilent(silentRequest)
      
      // Make direct fetch request to the nextLink URL
      const httpResponse = await fetch(nextLink, {
        headers: {
          'Authorization': `Bearer ${response.accessToken}`,
          'Content-Type': 'application/json'
        }
      })

      if (!httpResponse.ok) {
        throw new Error(`HTTP ${httpResponse.status}: ${httpResponse.statusText}`)
      }

      const messages = await httpResponse.json()

      return {
        messages: messages.value,
        nextLink: messages['@odata.nextLink']
      }
    } catch (error) {
      console.error('Error fetching older messages:', error)
      throw error
    }
  }

  // Get chat members for a specific chat
  async getChatMembers(chatId) {
    try {
      const accessToken = await this.getAccessToken()
      this.initializeGraphClient(accessToken)

      const members = await this.graphClient
        .api(`/chats/${chatId}/members`)
        .get()

      console.log(`Members for chat ${chatId}:`, members.value)
      return members.value
    } catch (error) {
      console.error('Error fetching chat members:', error)
      return []
    }
  }

  // Get user profile
  async getUserProfile() {
    try {
      const accessToken = await this.getAccessToken()
      this.initializeGraphClient(accessToken)

      const user = await this.graphClient
        .api('/me')
        .select('displayName,mail,userPrincipalName')
        .get()

      return user
    } catch (error) {
      console.error('Error fetching user profile:', error)
      throw error
    }
  }
}

export default new GraphService()
