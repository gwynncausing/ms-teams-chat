# MS Teams Chat App

A Vue 3 application that integrates with Microsoft Teams messaging API to display chats and messages.

## Features

- Microsoft Azure AD authentication
- List Teams chats
- View chat messages
- Responsive design
- Modern UI with Teams-like styling

## Prerequisites

Before running this application, you need to:

1. **Register an Azure AD Application**:
   - Go to [Azure Portal](https://portal.azure.com)
   - Navigate to "Azure Active Directory" > "App registrations"
   - Click "New registration"
   - Fill in the application details:
     - Name: "MS Teams Chat App"
     - Supported account types: "Accounts in any organizational directory and personal Microsoft accounts"
     - Redirect URI: `http://localhost:3000` (for development)
   - After registration, note down the **Application (client) ID**

2. **Configure API Permissions**:
   - In your app registration, go to "API permissions"
   - Click "Add a permission" > "Microsoft Graph" > "Delegated permissions"
   - Add the following permissions:
     - `Chat.Read`
     - `Chat.ReadWrite`
     - `ChatMessage.Read`
     - `User.Read`
   - Click "Grant admin consent" (if you have admin privileges)

3. **Update Configuration**:
   - The client ID is already configured in the `.env` file
   - If you need to change it, update the `VITE_AZURE_CLIENT_ID` value in `.env`

## Installation

1. Install dependencies:
   ```bash
   npm install
   ```

2. Start the development server:
   ```bash
   npm run dev
   ```

3. Open your browser and navigate to `http://localhost:3000`

## Usage

1. Click "Sign in with Microsoft" to authenticate
2. Grant the required permissions when prompted
3. View your Teams chats in the sidebar
4. Click on any chat to view its messages
5. Use the refresh buttons to update chats and messages

## Project Structure

```
src/
├── auth/
│   └── authConfig.js          # MSAL authentication configuration
├── components/
│   ├── LoginComponent.vue     # Login interface
│   └── ChatComponent.vue      # Main chat interface
├── services/
│   └── graphService.js        # Microsoft Graph API service
├── App.vue                    # Main application component
└── main.js                    # Application entry point
```

## API Permissions Required

- **Chat.Read**: Read user's chat messages
- **Chat.ReadWrite**: Read and write user's chat messages
- **ChatMessage.Read**: Read chat messages
- **User.Read**: Read user profile information

## Troubleshooting

### Common Issues

1. **Authentication fails**: Ensure your Azure AD app registration is configured correctly with the right redirect URI.

2. **No chats visible**: Check that your account has Teams chats and the required permissions are granted.

3. **API errors**: Verify that the Microsoft Graph API permissions are properly configured and consented to.

### Error Messages

- **"No accounts found"**: User needs to sign in first
- **"Failed to load chats"**: Check API permissions and network connectivity
- **"Failed to load messages"**: Verify chat access permissions

## Development

To build for production:
```bash
npm run build
```

To preview the production build:
```bash
npm run preview
```

## Technologies Used

- Vue 3 with Composition API
- Microsoft Authentication Library (MSAL)
- Microsoft Graph SDK
- Vite for development and building
- Modern CSS with flexbox and grid

## Security Notes

- Never commit your client ID or any secrets to version control
- Use environment variables for sensitive configuration in production
- Ensure proper HTTPS configuration for production deployments
- Follow Microsoft's security best practices for Azure AD applications

## License

MIT License
