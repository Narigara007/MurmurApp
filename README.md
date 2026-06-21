# Murmur — Voice to Tasks

A React Native CLI app that turns rambling voice notes into structured todos, calendar events, and reminders using on-device speech recognition + Claude AI parsing.

## Features
- 🎙️ Real-time speech-to-text (native iOS/Android speech recognition)
- 🧠 AI parsing via Anthropic Claude API — extracts todos, events, and reminders
- 📅 Native calendar integration (iOS Calendar / Google Calendar)
- 🔔 Native reminders/notifications
- 💾 Local persistence with AsyncStorage
- 🎨 Editorial design system (cream / ink / vermilion)

## Tech Stack
- **React Native CLI** 0.74+ (not Expo)
- **@react-native-voice/voice** — speech-to-text
- **@react-navigation/native** + native-stack + bottom-tabs
- **react-native-calendar-events** — calendar writes
- **@notifee/react-native** — local notifications/reminders
- **@react-native-async-storage/async-storage** — local persistence
- **react-native-vector-icons** — icons
- **Anthropic Claude API** — voice → structured tasks

## Setup

### 1. Create the project
```bash
npx @react-native-community/cli@latest init MurmurApp
cd MurmurApp
```

### 2. Copy the `src/` folder and replace `App.tsx`

### 3. Install dependencies
```bash
npm install @react-navigation/native @react-navigation/native-stack @react-navigation/bottom-tabs
npm install react-native-screens react-native-safe-area-context
npm install @react-native-voice/voice
npm install @react-native-async-storage/async-storage
npm install react-native-calendar-events
npm install @notifee/react-native
npm install react-native-vector-icons
npm install react-native-permissions
npm install date-fns
```

### 4. iOS setup
```bash
cd ios && pod install && cd ..
```

Add to `ios/MurmurApp/Info.plist`:
```xml
<key>NSMicrophoneUsageDescription</key>
<string>Murmur needs microphone access to capture your voice notes.</string>
<key>NSSpeechRecognitionUsageDescription</key>
<string>Murmur uses speech recognition to transcribe your voice into tasks.</string>
<key>NSCalendarsUsageDescription</key>
<string>Murmur adds events to your calendar from voice notes.</string>
<key>NSRemindersUsageDescription</key>
<string>Murmur creates reminders from your voice notes.</string>
```

### 5. Android setup
Add to `android/app/src/main/AndroidManifest.xml`:
```xml
<uses-permission android:name="android.permission.RECORD_AUDIO" />
<uses-permission android:name="android.permission.INTERNET" />
<uses-permission android:name="android.permission.READ_CALENDAR" />
<uses-permission android:name="android.permission.WRITE_CALENDAR" />
<uses-permission android:name="android.permission.POST_NOTIFICATIONS" />
```

### 6. Set your Anthropic API key
Create `.env` in project root:
```
ANTHROPIC_API_KEY=sk-ant-...
```
For production, do NOT ship the key in the app. Proxy through your backend.

### 7. Run
```bash
npm run ios
# or
npm run android
```

## Project Structure
```
src/
├── theme/           # Design tokens (colors, typography, spacing)
├── navigation/      # Tab + stack navigators
├── screens/         # All 7 screens
├── components/      # Reusable UI (Pill, TaskItem, etc.)
├── services/        # Voice, AI parsing, storage, calendar
├── hooks/           # useVoiceRecording, useTasks
└── utils/           # Helpers
```
