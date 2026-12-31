# Habit Tracker

A modern Android habit-tracking application built with React Native and Expo. It helps users create daily and weekly habits, track their progress, maintain streaks, and receive reminders through local and push notifications.

## Features

- Create, edit, and delete habits.
- Add custom habit names and emojis.
- Set daily or weekly habit schedules.
- Track completed habits.
- Calculate daily and weekly streaks.
- Schedule local notifications and reminders.
- Manage notification permissions.
- Receive push notifications through Expo Push Service.
- Open the relevant habit from a notification.
- Persist habit data locally using AsyncStorage.
- Light and dark theme support.

## Tech Stack

- React Native
- Expo SDK 58
- Expo Router
- TypeScript
- AsyncStorage
- Expo Notifications
- Expo Clipboard
- Expo Development Client
- Node.js backend for push notifications

## Project Structure

```text
HabitTracker/
├── src/
│   ├── app/
│   │   ├── (tabs)/
│   │   │   ├── index.tsx
│   │   │   └── settings.tsx
│   │   ├── habit/
│   │   │   ├── [id].tsx
│   │   │   └── form.tsx
│   │   └── _layout.tsx
│   ├── components/
│   ├── hooks/
│   ├── lib/
│   │   ├── storage/
│   │   └── notifications/
│   ├── types/
│   └── utils/
├── server/
│   ├── index.mjs
│   └── push-service.mjs
├── PROJECT_STATUS.md
├── app.json
├── eas.json
└── package.json
```

## Installation

### 1. Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd HabitTracker
```

### 2. Install dependencies

```bash
npm install
```

### 3. Start Expo development server

```bash
npx expo start
```

For native notification and push-notification testing, use an Android development build rather than Expo Go.

### 4. Build Android development app

```bash
npx eas-cli@latest login
npx eas-cli@latest init
npx eas-cli@latest build --profile development --platform android
```

## Notifications

### Local Notifications

Local notifications are scheduled on the device according to each habit's frequency and reminder time.

- Daily reminders.
- Weekly reminders on selected weekdays.
- Editing a habit updates its scheduled reminders.
- Deleting a habit cancels only its associated notifications.
- Notification permission status is available in Settings.

### Push Notifications

The application uses Expo Push Service for remote notifications.

The backend provides:

- `POST /api/push/send`
- `POST /api/push/receipts`
- `GET /health`

The Expo Push Token is obtained from the device and used by the backend to send notifications.

### Deep Linking

Notification payloads use:

```json
{
  "screen": "/habit",
  "habitId": "habit-id"
}
```

Opening a notification navigates to the relevant habit screen.

## Data Persistence

Habit information is stored locally using AsyncStorage.

Stored information includes:

- Habit ID and name.
- Emoji.
- Daily or weekly frequency.
- Completion dates.
- Current streak.
- Last completion date.
- Scheduled notification IDs.

## Testing

Automated tests cover habit creation, editing, deletion, completion, streak calculations, persistence, and notification scheduling.

TypeScript type checking, linting, and web export checks are also performed.

Physical Android testing is required for final notification and push-delivery verification.

## Environment Configuration

Configure the push backend URL using an environment variable:

```env
EXPO_PUBLIC_PUSH_BACKEND_URL=http://YOUR_LAN_IP:4000
```

Do not place private Expo access tokens or other server secrets in the mobile application.

## Project Phases

1. Project Setup & Architecture
2. Habit Management & Persistence
3. Local Notifications
4. Push Notifications & Deep Linking
5. Testing & Submission

## Author

**Mudassir Burki**

React Native / Mobile Application Developer

## License

This project was developed as a mobile application assignment.