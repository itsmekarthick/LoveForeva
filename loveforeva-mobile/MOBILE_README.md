# LoveForeva Mobile App

React Native (Expo) mobile app for iOS and Android

**Framework**: React Native + Expo  
**Language**: TypeScript  
**State Management**: Redux Toolkit  
**Navigation**: React Navigation  
**API Client**: Axios with automatic token refresh  

## 📋 Overview

Mobile-first application for the LoveForeva relationship management platform. The app is optimized for personal use on smartphones with four main features:

1. **Memory Timeline** - View relationship milestones and memories
2. **Date Genius** - Get AI-powered personalized date ideas
3. **Gift Lab** - Receive AI gift recommendations
4. **Proposal Planner** - Plan the perfect proposal

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ and npm/yarn
- Expo CLI: `npm install -g expo-cli`
- For iOS: macOS with Xcode (or use Expo Go)
- For Android: Android Studio or Expo Go

### Installation & Running

```bash
# Install dependencies
npm install

# Copy environment file
cp .env.example .env

# Start development server
npm start

# Options:
# - Press 'i' for iOS
# - Press 'a' for Android  
# - Press 'w' for Web
# - Or scan QR code with Expo Go app
```

## 📁 Project Structure

```
loveforeva-mobile/
├── src/
│   ├── redux/              # Redux state management
│   │   ├── store.ts        # Redux store configuration
│   │   └── slices/         # Redux slices (auth, user, couple)
│   ├── services/
│   │   └── api.ts          # Axios API client with auth
│   ├── screens/            # Screen components (TODO)
│   │   ├── auth/           # Authentication screens
│   │   ├── home/           # Home/Dashboard
│   │   ├── timeline/       # Milestones
│   │   ├── dates/          # Date ideas
│   │   ├── gifts/          # Gift recommendations
│   │   └── profile/        # User profile
│   ├── components/         # Reusable UI components (TODO)
│   ├── navigation/         # Navigation setup (TODO)
│   ├── hooks/              # Custom React hooks (TODO)
│   ├── utils/              # Utility functions (TODO)
│   └── types/              # TypeScript type definitions (TODO)
├── assets/                 # Images, fonts
├── app.json                # Expo configuration
├── package.json
├── tsconfig.json
├── .env.example
└── README.md
```

## 🔐 Authentication

The app uses JWT tokens for authentication:

1. **Sign Up**: Create account with email/password
2. **Sign In**: Login with credentials
3. **Token Storage**: Tokens stored in AsyncStorage
4. **Token Refresh**: Automatic token refresh on 401 response
5. **Logout**: Clear tokens from device

API client automatically:
- Injects access token in Authorization header
- Refreshes expired tokens
- Retries failed requests
- Handles 401 responses

## 📱 State Management (Redux)

Redux store contains three main slices:

### Auth Slice
```typescript
auth: {
  accessToken: string | null,
  refreshToken: string | null,
  isAuthenticated: boolean,
  isLoading: boolean,
  error: string | null
}
```

### User Slice
```typescript
user: {
  current: User | null,
  isLoading: boolean,
  error: string | null
}
```

### Couple Slice
```typescript
couple: {
  current: Couple | null,
  isLoading: boolean,
  error: string | null
}
```

## 🎨 API Configuration

The app connects to LoveForeva backend API. Update `.env` file:

```env
EXPO_PUBLIC_API_URL=http://localhost:8000/api/v1
```

For different environments:
- **Local Development**: `http://localhost:8000/api/v1`
- **Local Machine (Android Emulator)**: `http://10.0.2.2:8000/api/v1`
- **Local Machine (Physical Device)**: `http://192.168.1.X:8000/api/v1`
- **Production**: `https://api.loveforeva.app/api/v1`

## 🛠️ Development

### Code Style

Using TypeScript + ESLint + Prettier:

```bash
# Format code
npx prettier --write src/

# Lint code
npm run lint

# Lint and fix
npm run lint -- --fix
```

### Running Tests

```bash
npm test
npm test -- --coverage
```

### Debugging

Use Expo DevTools:
1. Start app with `npm start`
2. Press `j` to open debugger
3. Use React Native Debugger for better experience

## 📦 Building APK/IPA

### Using EAS Build (Recommended)

```bash
# Install EAS CLI
npm install -g eas-cli

# Login to Expo
eas login

# Build for both platforms
eas build --platform all

# Build for specific platform
eas build --platform android
eas build --platform ios
```

### Local Build

```bash
# Android (requires Android Studio)
npm run android:build

# iOS (requires Xcode, macOS only)
npm run ios:build
```

## 🚀 Deployment

### App Store (iOS)

1. Build with EAS: `eas build --platform ios`
2. Submit via Xcode or Transporter
3. Wait for Apple review

### Google Play (Android)

1. Build with EAS: `eas build --platform android`
2. Upload APK/AAB to Play Console
3. Configure store listing
4. Submit for review

## 🔔 Push Notifications

Setup Firebase Cloud Messaging:

1. Create Firebase project
2. Download google-services.json and GoogleService-Info.plist
3. Configure in app.json
4. Request notification permissions from user
5. Backend sends notifications via FCM

## 📚 Resources

- [Expo Documentation](https://docs.expo.dev)
- [React Native Guide](https://reactnative.dev/docs/getting-started)
- [Redux Toolkit](https://redux-toolkit.js.org)
- [React Navigation](https://reactnavigation.org/docs/getting-started/)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)

## 🤖 AI Integration Tips

The app integrates with backend services that use Claude AI for:
- Date idea generation
- Gift recommendations
- Reminder suggestions

The mobile app displays these AI-generated suggestions in the relevant screens.

## ✅ Development Checklist

- [x] Redux setup with slices
- [x] API client with auth
- [ ] Auth screens (login, signup, welcome)
- [ ] Navigation structure
- [ ] Home/Dashboard screen
- [ ] Timeline screen
- [ ] Date ideas screen
- [ ] Gift recommendations screen
- [ ] Profile & settings
- [ ] Push notifications
- [ ] Offline support
- [ ] Error handling
- [ ] Testing
- [ ] Performance optimization
- [ ] Release build

## 🐛 Troubleshooting

### Connection Issues

**Error**: `Network Error: Cannot reach localhost`

**Solution**: Update API_URL in .env to your machine IP
```env
EXPO_PUBLIC_API_URL=http://192.168.1.X:8000/api/v1
```

### Token Expiration

**Error**: `401 Unauthorized after 15 minutes`

**Solution**: Token refresh is automatic. If still failing:
1. Clear app data/cache
2. Re-login
3. Check backend is running

### Android Emulator Connection

**Issue**: Can't connect to localhost from Android emulator

**Solution**: Use `http://10.0.2.2:8000` instead of `http://localhost:8000`

## 📊 Performance Tips

1. Use `React.memo()` for expensive components
2. Implement FlatList for long lists
3. Optimize images before adding
4. Use lazy loading for heavy screens
5. Monitor bundle size

## 🔐 Security Best Practices

1. Never commit `.env` files
2. Don't store sensitive data in Redux
3. Use HTTPS in production
4. Validate all user input
5. Keep dependencies updated
6. Use secure storage for tokens (SecureStore)

## 🤝 Contributing

1. Create feature branch: `git checkout -b feature/my-feature`
2. Make changes and test
3. Commit: `git commit -m "feat: add my feature"`
4. Push and create PR

## 📄 License

Private project - All rights reserved
