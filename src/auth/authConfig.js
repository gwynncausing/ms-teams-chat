import { PublicClientApplication } from '@azure/msal-browser'

// MSAL configuration
const msalConfig = {
  auth: {
    clientId: import.meta.env.VITE_AZURE_CLIENT_ID,
    authority: import.meta.env.VITE_AZURE_TENANT_ID 
      ? `https://login.microsoftonline.com/${import.meta.env.VITE_AZURE_TENANT_ID}`
      : 'https://login.microsoftonline.com/organizations',
    redirectUri: import.meta.env.VITE_REDIRECT_URI || 'http://localhost:3000'
  },
  cache: {
    cacheLocation: 'sessionStorage',
    storeAuthStateInCookie: false
  }
}

// Login request configuration
export const loginRequest = {
  scopes: [
    'https://graph.microsoft.com/Chat.Read',
    'https://graph.microsoft.com/Chat.ReadWrite',
    'https://graph.microsoft.com/User.Read',
    'https://graph.microsoft.com/ChatMessage.Read'
  ]
}

// Create MSAL instance
export const msalInstance = new PublicClientApplication(msalConfig)

// Initialize MSAL
export const initializeMsal = async () => {
  await msalInstance.initialize()
}
