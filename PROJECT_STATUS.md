# Habit Tracker — Master Project Documentation

> **Single Source of Truth:** All project status, phase progress, implementation notes, technical decisions, testing results, known issues, and submission checklists are maintained exclusively in this file.

---

## 1. Project Overview

- **Project Name:** Habit Tracker Mobile App (`HabitTracker`)
- **Platform:** Cross-platform Mobile (Android & iOS, with Web support via Expo)
- **Technology:** React Native + Expo + TypeScript
- **Navigation:** Expo Router (`src/app/`)
- **Storage:** `@react-native-async-storage/async-storage` (`2.2.0`)
- **Local Notifications:** `expo-notifications` (`~58.1.12`)
- **Push Service:** Expo Push Notifications + EAS Development Build *(Phase 4)*
- **App Scheme:** `habittracker://` (configured in `app.json`)

---

## 2. Technology Stack

### Currently Installed
| Category | Package / Tool | Version | Notes |
| :--- | :--- | :--- | :--- |
| Core Framework | `expo` | `~58.1.5` | Expo SDK 58 (CNG / managed workflow) |
| React / RN | `react` / `react-native` | `19.3.0` / `0.88.2` | React Compiler enabled in `app.json` |
| Navigation | `expo-router` | `~58.1.2` | File-based routing in `src/app/`, typed routes enabled |
| Language | `typescript` | `~6.0.3` | `strict: true` in `tsconfig.json` |
| UI & Animations | `react-native-reanimated`, `react-native-gesture-handler`, `@expo/ui`, `expo-glass-effect`, `expo-symbols` | `4.7.1`, `~3.3.0`, `~58.2.1`, `~58.0.6`, `~58.0.5` | Bundled in template |
| Safe Area / Screens | `react-native-safe-area-context`, `react-native-screens` | `~5.11.1`, `~4.31.0` | Bundled in template |
| Storage | `@react-native-async-storage/async-storage` | `2.2.0` | Installed via `npx expo install` (SDK 58 compatible) |
| Notifications | `expo-notifications` | `~58.1.12` | Installed via `npx expo install` (SDK 58 compatible) |
| Clipboard | `expo-clipboard` | `~58.0.4` | Installed via `npx expo install` (SDK 58 compatible) |
| Dev Client | `expo-dev-client` | `~58.0.23` | Installed via `npx expo install` (required for EAS Dev Build) |
| Linting | `eslint`, `eslint-config-expo` | `^9.0.0`, `~58.0.4` | Configured via `npx expo lint` with TS path resolver |

### Missing Dependencies (Required for Upcoming Phases)
*None — all core Expo dependencies for Phases 1–4 are installed.*

---

## 3. Current Project Architecture

The repository uses Continuous Native Generation (CNG — no `ios/` or `android/` directories exist), Expo SDK 58.1.5, and strict TypeScript.

```text
HabitTracker/
├── assets/                     # App icons, splash assets, and tab icons
├── scripts/                    # Template reset-project script
├── src/
│   ├── app/                    # Expo Router screens
│   │   ├── (tabs)/             # Tab navigator group
│   │   │   ├── _layout.tsx     # Tabs layout wrapping AppTabs
│   │   │   ├── index.tsx       # Habits tab screen (/)
│   │   │   └── settings.tsx    # Settings tab screen (/settings)
│   │   ├── habit/              # Habit stack / modal routes
│   │   │   ├── [id].tsx        # Habit detail screen (/habit/[id])
│   │   │   └── form.tsx        # New/Edit habit modal (/habit/form)
│   │   └── _layout.tsx         # Root Stack + ThemeProvider
│   ├── components/             # Reusable UI components
│   │   ├── app-tabs.tsx (.web.tsx)
│   │   ├── habit-card.tsx      # Habit card with streak badge & Mark as Done action
│   │   ├── themed-text.tsx
│   │   └── themed-view.tsx
│   ├── constants/
│   │   └── theme.ts            # Light/dark semantic theme tokens, Fonts, Spacing, Insets
│   ├── hooks/
│   │   ├── use-color-scheme.ts (.web.ts)
│   │   ├── use-habits.ts       # Reactive habit state, CRUD/completion & reminder sync hook
│   │   ├── use-notification-deep-link.ts # Shared local + push tap deep-link hook
│   │   ├── use-notifications.ts # Permission status, settings & scheduled count hook
│   │   ├── use-push-notifications.ts # Expo Push Token registration, copy & test push hook
│   │   └── use-theme.ts
│   ├── lib/
│   │   ├── notifications/      # Local & push notification setup, scheduling, tokens & deep links
│   │   │   ├── deep-link.ts
│   │   │   ├── index.ts
│   │   │   ├── push-client.ts
│   │   │   ├── push-token.ts
│   │   │   ├── schedule.ts
│   │   │   └── setup.ts
│   │   └── storage/            # AsyncStorage persistence layer
│   │       ├── habits-storage.ts
│   │       ├── index.ts
│   │       └── keys.ts
│   ├── types/
│   │   ├── habit.ts            # Habit, HabitFrequency, DailyFrequency, WeeklyFrequency, Weekday, HabitFormInput
│   │   └── index.ts
│   ├── utils/
│   │   ├── date.ts             # Local calendar date & formatting helpers
│   │   ├── index.ts
│   │   ├── streak.ts           # Pure daily & weekly streak calculation utilities
│   │   └── validation.ts       # Habit form input validation
│   └── global.css
├── server/                     # Minimal backend for Expo Push API, tickets & receipts
│   ├── index.mjs
│   ├── package.json
│   └── push-service.mjs
├── AGENTS.md                   # Expo Agent CLI & project rules
├── app.json                    # Expo config (scheme: "habittracker", android.package: "com.mudassir762.HabitTracker")
├── eas.json                    # EAS Build profiles (development, preview, production)
├── eslint.config.js            # Expo ESLint flat config with TS path resolver
├── expo-env.d.ts               # Generated Expo TypeScript ambient declarations
├── package.json
├── tsconfig.json               # Strict TS + @/* -> ./src/* path alias
└── PROJECT_STATUS.md           # Master project documentation (this file)
```

---

## 4. Phase Roadmap

- **Phase 1 — Project Setup & Architecture** *(Completed)*
  - [x] Inspect existing project structure.
  - [x] Verify Expo SDK and dependencies.
  - [x] Configure Expo Router.
  - [x] Establish folder architecture.
  - [x] Configure theme and navigation.
  - [x] Install compatible dependencies.
  - [x] Verify application runs successfully.

- **Phase 2 — Habit Management & Persistence** *(Completed)*
  - [x] Create, edit and delete habits.
  - [x] Daily and weekly frequency.
  - [x] Emoji/icon selection.
  - [x] Reminder time selection.
  - [x] Persist habits using AsyncStorage.
  - [x] Mark habits as completed.
  - [x] Implement accurate streak calculations.
  - [x] Display current streak.

- **Phase 3 — Local Notifications** *(Implemented — Device/Emulator Verification Pending)*
  - [x] Notification permission handling (code + unit tests).
  - [x] Android high-importance notification channel (`habit-reminders`).
  - [x] Daily reminder scheduling.
  - [x] Weekly reminder scheduling.
  - [x] Persist scheduled notification IDs.
  - [x] Cancel old reminders when editing.
  - [x] Cancel only relevant reminders when deleting.
  - [x] Foreground notification handler.
  - [x] Handle denied permissions and system settings.
  - [ ] Physical device / Android emulator end-to-end notification delivery verification.

- **Phase 4 — Push Notifications & Deep Linking** *(Implemented — Physical Device & EAS Dev Build Verification Pending)*
  - [x] Configure EAS development build (`eas.json` + `expo-dev-client`).
  - [x] Register for push notifications (`registerForExpoPushToken`).
  - [x] Generate and display Expo Push Token.
  - [x] Copy token functionality (`expo-clipboard`).
  - [ ] Receive real push notifications *(pending physical device + EAS dev build)*.
  - [ ] Test foreground and background behavior *(pending physical device + EAS dev build)*.
  - [x] Handle notification tap events (code + unit tests).
  - [x] Deep link to correct habit detail screen (`src/app/habit/[id].tsx`).
  - [x] Reuse the same notification response handler for local and push notifications.
  - [x] Test invalid or missing habit IDs (code + unit tests).

- **Phase 5 — Testing & Submission** *(Automated Verification & Documentation Complete — Manual Device & Submission Steps Pending)*
  - [x] Automated tests for habit CRUD, persistence, local reminders, cancellation/rescheduling, permissions, push tickets/receipts, and deep linking.
  - [x] Prepare technical explanations.
  - [x] Create complete `README.md`.
  - [ ] Live physical-device verification (local reminders, foreground/background push, deep linking).
  - [ ] Prepare screenshots.
  - [ ] Record demo video.
  - [ ] Publish public GitHub repository.
  - [ ] Prepare final submission.

---

## 5. Completed Work

- **Phase 1 — Project Setup & Architecture:**
  - Inspected repository (`package.json`, `app.json`, `tsconfig.json`, `src/` structure, and `npx @expo/agent-cli status`).
  - Installed `@react-native-async-storage/async-storage` (`2.2.0`) via `npx expo install`.
  - Installed and configured `eslint` (`^9.0.0`) and `eslint-config-expo` (`~58.0.4`).
  - Established folder architecture: `src/types/`, `src/lib/storage/`, `src/lib/notifications/`, `src/utils/`, and `src/hooks/`.
  - Configured Expo Router navigation (`(tabs)/index` for Habits, `(tabs)/settings` for Settings, `habit/[id]` for Habit Detail, and `habit/form` modal for New/Edit Habit).
  - Refined `src/constants/theme.ts` with semantic light/dark tokens (`card`, `border`, `primary`, `primaryMuted`, `success`, `successMuted`, `warning`, `danger`, `tint`).
  - Removed unused template routes and components (`src/app/index.tsx`, `src/app/explore.tsx`, `src/components/animated-icon.*`, `src/components/external-link.tsx`, `src/components/hint-row.tsx`, `src/components/web-badge.tsx`, and `src/components/ui/`).
  - Verified TypeScript typecheck, ESLint, and Metro web bundle export all pass cleanly.

- **Phase 2 — Habit Management & Persistence:**
  - Implemented strongly typed `Habit` model (`id`, `name`, `emoji`, `frequency`, `streak`, `lastCompletedISO`, `completedDates`, `notificationIds`, `createdAt`, `updatedAt`) with `daily` and `weekly` frequencies using JS `Date.prototype.getDay()` (`0 = Sunday ... 6 = Saturday`).
  - Implemented pure local calendar date, validation, and streak calculation utilities (`src/utils/date.ts`, `src/utils/streak.ts`, `src/utils/validation.ts`).
  - Implemented AsyncStorage persistence (`src/lib/storage/habits-storage.ts`) with `getHabits`, `saveHabits`, `addHabit`, `updateHabit`, `deleteHabit`, `getHabitById`, and `completeHabitInStorage`, handling empty storage, malformed JSON, and duplicate prevention.
  - Created `src/hooks/use-habits.ts` exposing reactive state and CRUD/completion operations synchronized across all mounted screens.
  - Built Habits Home (`src/app/(tabs)/index.tsx`), New/Edit Habit (`src/app/habit/form.tsx`), Habit Detail (`src/app/habit/[id].tsx`), reusable `HabitCard` (`src/components/habit-card.tsx`), and prepared Settings (`src/app/(tabs)/settings.tsx`) for Phases 3 & 4.
  - Verified all 12 Phase 2 scenarios, `typecheck`, `lint`, and `expo export --platform web`.

- **Phase 3 — Local Notifications:**
  - Installed `expo-notifications` (`~58.1.12`) via `npx expo install`.
  - Implemented `src/lib/notifications/setup.ts`: module-scope foreground notification handler (`shouldShowBanner`, `shouldShowList`, `shouldPlaySound`, `priority: HIGH`), Android `habit-reminders` (`HIGH` importance) channel creation before permission requests, reactive permission interpretation (including iOS provisional), and `Linking.openSettings()`.
  - Implemented `src/lib/notifications/schedule.ts`: daily (`DAILY`) and weekly (`WEEKLY`, `weekday + 1`) reminder scheduling, partial failure handling, per-ID cancellation (`cancelScheduledNotificationAsync`), rescheduling, and `getAllScheduledNotificationsAsync()` count.
  - Created `src/hooks/use-notifications.ts` with `AppState` active listener to refresh permissions when returning from system settings.
  - Integrated scheduling/rescheduling/cancellation into `src/hooks/use-habits.ts` and added `setHabitNotificationIds` to `src/lib/storage/habits-storage.ts`.
  - Updated `src/app/(tabs)/settings.tsx` with permission status, Request Permission, Open System Settings, Refresh Status, Android channel details, and scheduled reminder counts.
  - Verified with unit tests (mocked `expo-notifications` + AsyncStorage), `typecheck`, `lint`, and `expo export --platform web`.

- **Phase 4 — Push Notifications & Deep Linking:**
  - Installed `expo-clipboard` (`~58.0.4`) and `expo-dev-client` (`~58.0.23`) via `npx expo install`.
  - Created `eas.json` with `development` (`developmentClient: true`, `distribution: "internal"`), `preview`, and `production` profiles while preserving `android.package: "com.mudassir762.HabitTracker"`.
  - Implemented `src/lib/notifications/push-token.ts` for Expo Push Token registration (`getExpoPushTokenAsync({ projectId })`), AsyncStorage caching (`STORAGE_KEYS.PUSH_TOKEN`), missing `projectId` handling, permission denial, and network failure resilience.
  - Implemented minimal backend `server/` (`server/index.mjs`, `server/push-service.mjs`, `server/package.json`) with `/api/push/send` and `/api/push/receipts`, ticket/receipt parsing, exponential-backoff retries, `DeviceNotRegistered` token deactivation, and zero client-side secrets.
  - Implemented `src/lib/notifications/push-client.ts` and `src/hooks/use-push-notifications.ts` for optional user-initiated test pushes (`EXPO_PUBLIC_PUSH_BACKEND_URL`) and clipboard copy.
  - Implemented shared local/remote deep-link handler (`src/lib/notifications/deep-link.ts` + `src/hooks/use-notification-deep-link.ts`) wired into `src/app/_layout.tsx` using SDK 58 `getLastNotificationResponse()`, `addNotificationResponseReceivedListener()`, and `clearLastNotificationResponse()`.
  - Extended `src/app/(tabs)/settings.tsx` with the Push Notifications section (token, Copy Token, registration status, Register/Refresh Token, conditional Send Test Push, last push result, loading/error states).
  - Verified all Phase 2, Phase 3, and Phase 4 automated tests, `typecheck`, `lint`, and `expo export --platform web`.

- **Phase 5 — Testing & Submission (Automated & Docs):**
  - Re-ran all Phase 2, Phase 3, and Phase 4 automated test suites plus a live HTTP smoke test against `server/index.mjs` (`/health`, `/api/push/send`, `/api/push/receipts`).
  - Wrote complete [`README.md`](README.md) with architecture overview, technical explanations (streaks, Android 13+ channel-before-permission, Expo vs native push tokens, tickets vs receipts, shared deep-link handler), and EAS Development Build instructions.
  - Verified `npx @expo/agent-cli typecheck` and `npx @expo/agent-cli lint` pass with 0 errors.

---

## 6. Current Phase and Progress

- **Current Phase:** Phase 5 — Testing & Submission (**Code, Automated Tests & Documentation Complete; Manual Device Testing & Submission Artifacts Pending**)

---

## 7. Implementation Details

- **Navigation Architecture:** `src/app/_layout.tsx` renders a root Expo Router `Stack` inside `ThemeProvider`, managing `(tabs)` (headerless), `habit/[id]` (Habit Details), and `habit/form` (modal presentation for New/Edit Habit). `src/app/(tabs)/_layout.tsx` delegates to `AppTabs` (`NativeTabs` on native, custom `Tabs` on web) with `Habits` (`/`) and `Settings` (`/settings`).
- **Updated Data Model (`src/types/habit.ts`):** `Habit` stores `id`, `name`, `emoji`, `frequency` (`{ kind: 'daily', hour, minute }` or `{ kind: 'weekly', weekdays, hour, minute }`), `streak`, `lastCompletedISO`, `completedDates` (`YYYY-MM-DD` local dates), `notificationIds` (`[]` in Phase 2), `createdAt`, and `updatedAt`.
- **Storage Architecture (`src/lib/storage/habits-storage.ts`):** Centralized under `STORAGE_KEYS.HABITS` (`@habittracker/habits_v1`). Handles empty/missing keys, malformed JSON, invalid records, and duplicate IDs gracefully. `updateHabit` preserves `id`, `completedDates`, `lastCompletedISO`, and `notificationIds`.
- **Streak Calculation Rules (`src/utils/streak.ts`):**
  - Uses local calendar keys (`YYYY-MM-DD`) and noon-anchored `Date` parsing to avoid UTC and DST shifts.
  - Daily habits count consecutive completed days up to today (or yesterday if today is still pending); missing a day resets the streak to `0` (and next completion starts at `1`).
  - Weekly habits count consecutive scheduled weekdays completed; unscheduled days never break a streak; duplicate completions on the same date are ignored.
- **State Synchronization (`src/hooks/use-habits.ts`):** Uses a lightweight subscriber cache so `Habits`, `Habit Detail`, and `Habit Form` update immediately after any mutation while staying backed by AsyncStorage.
- **Notification Architecture (`src/lib/notifications/` & `src/hooks/use-notifications.ts`):** All `expo-notifications` APIs are isolated in `setup.ts` and `schedule.ts`. UI screens only consume `useNotifications()` and `useHabits()`.
- **Android 13+ Channel-Before-Permission Rule:** `ensureAndroidNotificationChannel()` creates channel `habit-reminders` (`Habit Reminders`, `AndroidImportance.HIGH`) *before* `requestPermissionsAsync()` is ever called. On Android 13 (API 33+), the OS suppresses or defers the runtime notification permission prompt if no notification channel exists yet, so creating the channel first is mandatory.
- **Permission Flow:** Supports `not_requested`, `granted` (including iOS `PROVISIONAL`), `denied`, `cannot_ask_again`, and `unavailable` (web). Checks existing status first to avoid re-prompting, opens OS settings via `Linking.openSettings()` when denied, and refreshes on `AppState` `'active'`.
- **Daily & Weekly Scheduling:** Daily habits use `SchedulableTriggerInputTypes.DAILY`; weekly habits schedule one `SchedulableTriggerInputTypes.WEEKLY` trigger per selected weekday, converting JS `getDay()` (`0..6`) to Expo weekday (`1..7`) via `weekday + 1`. Payload includes `{ screen: '/habit', habitId: habit.id }`.
- **ID Persistence & Selective Cancellation:** Scheduled IDs are persisted in `habit.notificationIds` via `setHabitNotificationIds`. Edits cancel previous IDs then reschedule; deletions cancel only that habit's IDs (`cancelScheduledNotificationAsync` per ID, never `cancelAllScheduledNotificationsAsync()`).
- **Foreground Handler:** Registered once at module scope in `setup.ts` (and imported in `src/app/_layout.tsx`), presenting banner, list entry, sound, and `HIGH` priority.
- **Push Token Architecture (`src/lib/notifications/push-token.ts`):**
  - Uses SDK 58 `Notifications.getExpoPushTokenAsync({ projectId })` with `projectId` read from `Constants.expoConfig?.extra?.eas?.projectId` (or `Constants.easConfig?.projectId`).
  - **Expo Push Token vs. Native Device Push Token:** An Expo Push Token (`ExponentPushToken[...]`) is an Expo-managed identifier routed via Expo's Push Service (which forwards to FCM/APNs), whereas a native device push token (`getDevicePushTokenAsync()`) is a raw FCM/APNs token used only when communicating directly with Firebase or Apple servers.
  - Persists `{ token, projectId, updatedAt }` in AsyncStorage (`STORAGE_KEYS.PUSH_TOKEN`) to avoid unnecessary repeated registrations while detecting token rotation on `forceRefresh`.
- **Backend Architecture (`server/push-service.mjs`, `server/index.mjs`):**
  - Standalone Node HTTP service (`POST /api/push/send`, `POST /api/push/receipts`, `GET /health`) with input validation, token redaction in logs, exponential-backoff retries on 5xx/network errors, and optional `process.env.EXPO_ACCESS_TOKEN` kept strictly on the server.
  - Mobile app reads `EXPO_PUBLIC_PUSH_BACKEND_URL` (no hardcoded deployment URL or credentials).
- **Push Tickets & Receipts:**
  - **Push Ticket:** Immediate acknowledgement that Expo accepted or rejected a push request. *(A successful ticket does NOT guarantee delivery to the user's phone.)*
  - **Push Receipt:** Later confirmation of whether Expo successfully handed the notification to the underlying push service, including delivery-related errors.
  - Both `sendPushNotification` and `checkPushReceipts` detect `DeviceNotRegistered`, deactivate the token on the server, and `push-client.ts` clears the cached token on the client.
- **Deep-Link Implementation (`src/lib/notifications/deep-link.ts`, `src/hooks/use-notification-deep-link.ts`):**
  - Single shared handler `handleNotificationDeepLinkResponse` processes both local and remote push notifications with payload `{ screen: "/habit", habitId: "..." }`.
  - Handles cold starts (`Notifications.getLastNotificationResponse()`), foreground/background taps (`Notifications.addNotificationResponseReceivedListener()`), deduplication via `handledResponseKeys`, and `Notifications.clearLastNotificationResponse()`.
  - Routes to `src/app/habit/[id].tsx`, which safely renders a "Habit not found" state for deleted/nonexistent IDs.
- **EAS Configuration & Expo Go Limitation:**
  - `eas.json` defines `development` (`developmentClient: true`, `distribution: "internal"`), `preview`, and `production` profiles.
  - **Why Expo Go is insufficient:** Modern Expo SDKs do not support remote push notifications in Expo Go; real remote push testing requires a custom development build (`expo-dev-client`) built with EAS.

---

## 8. Important Technical Decisions

- **CNG (Continuous Native Generation):** `ios/` and `android/` directories do not exist and must not be created manually; all native settings will be configured in `app.json` and Expo config plugins.
- **Package Management:** All Expo/RN packages will be installed via `npx @expo/agent-cli install <package>` to ensure SDK 58 compatibility.
- **Notification Isolation:** All notification logic will live under `src/lib/notifications/` and be exposed to UI components exclusively via custom hooks in `src/hooks/`.
- **Storage Selection (Confirmed):** Selected `@react-native-async-storage/async-storage` (`2.2.0`) for lightweight JSON persistence of habits, completion dates, and scheduled notification IDs.
- **Weekday Convention:** Standardized on JavaScript `Date.prototype.getDay()` (`0 = Sunday ... 6 = Saturday`). Phase 3 will convert to Expo Notifications weekday format (`1 = Sunday ... 7 = Saturday`) via `weekday + 1`.
- **Cross-Platform Reminder Time Picker:** Built an inline hour/minute stepper in `src/app/habit/form.tsx` so reminder time selection works identically on Android, iOS, and Web without adding extra native picker dependencies.

---

## 9. Files Created or Modified

| File | Action | Purpose |
| :--- | :--- | :--- |
| `PROJECT_STATUS.md` | Created & Updated | Master project documentation and single source of truth |
| `package.json`, `package-lock.json` | Modified | Added `@react-native-async-storage/async-storage@2.2.0`, `eslint@^9.0.0`, `eslint-config-expo@~58.0.4` |
| `eslint.config.js` | Created | Expo ESLint flat config with TypeScript path resolver |
| `expo-env.d.ts` | Generated | Expo TypeScript ambient type declarations |
| `src/types/habit.ts`, `src/types/index.ts` | Updated | Added `Habit`, `DailyFrequency`, `WeeklyFrequency`, `Weekday`, `HabitFormInput` |
| `src/utils/date.ts`, `src/utils/streak.ts`, `src/utils/validation.ts`, `src/utils/index.ts` | Created / Updated | Pure local date helpers, daily/weekly streak calculations, and form validation |
| `src/lib/storage/habits-storage.ts`, `src/lib/storage/index.ts` | Created / Updated | AsyncStorage CRUD, completion persistence, and error/malformed JSON handling |
| `src/hooks/use-habits.ts` | Created | Reactive habit state and CRUD/completion hook |
| `src/components/habit-card.tsx` | Created | Reusable habit card with streak badge and Mark as Done action |
| `src/app/(tabs)/index.tsx` | Updated | Habits dashboard (today's date, progress bar, scheduled habits, empty/loading/error states) |
| `src/app/habit/form.tsx` | Updated | New/Edit habit form with emoji grid, daily/weekly selector, weekday chips, time stepper, validation |
| `src/app/habit/[id].tsx` | Updated | Habit detail view with streak, frequency, reminder time, completion history, Edit, Delete confirmation, and invalid ID handling |
| `src/app/(tabs)/settings.tsx` | Updated | Clean Settings structure prepared for Phase 3 and Phase 4 |

| `package.json`, `package-lock.json` | Modified | Added `expo-notifications@~58.1.12` |
| `src/lib/notifications/setup.ts` | Created | Foreground handler, Android `habit-reminders` channel, permission checks/requests, system settings |
| `src/lib/notifications/schedule.ts` | Created | Daily/weekly scheduling, weekday mapping, per-ID cancellation, rescheduling, scheduled count |
| `src/lib/notifications/index.ts` | Updated | Cleanly exports setup and scheduling APIs |
| `src/hooks/use-notifications.ts` | Created | Exposes permission state, request/refresh/openSettings, scheduled count, and `AppState` listener |
| `src/lib/storage/habits-storage.ts`, `src/lib/storage/index.ts` | Updated | Added `setHabitNotificationIds` to persist scheduled notification IDs |
| `src/hooks/use-habits.ts` | Updated | Integrated reminder scheduling/rescheduling/cancellation into `createHabit`, `updateHabit`, `deleteHabit` |
| `src/app/_layout.tsx` | Updated | Registers foreground notification handler at app startup |
| `src/app/(tabs)/settings.tsx` | Updated | Displays permission status, Request Permission, Open System Settings, Android channel info, and reminder counts |

| `package.json`, `package-lock.json` | Modified | Added `expo-clipboard@~58.0.4`, `expo-dev-client@~58.0.23` |
| `eas.json` | Created | EAS Build configuration (`development`, `preview`, `production`) |
| `server/package.json`, `server/push-service.mjs`, `server/index.mjs` | Created | Secure backend service for Expo Push API, tickets, receipts, and `DeviceNotRegistered` cleanup |
| `src/lib/storage/keys.ts` | Modified | Added `STORAGE_KEYS.PUSH_TOKEN` |
| `src/lib/notifications/push-token.ts` | Created | Expo Push Token registration, `projectId` lookup, caching, and error handling |
| `src/lib/notifications/push-client.ts` | Created | Client wrapper for user-initiated test push and receipt checks |
| `src/lib/notifications/deep-link.ts` | Created | Shared local + remote notification deep-link parser and deduplication |
| `src/lib/notifications/index.ts` | Updated | Exports Phase 4 push token, client, and deep-link APIs |
| `src/hooks/use-push-notifications.ts` | Created | Push token registration, clipboard copy, and test push hook |
| `src/hooks/use-notification-deep-link.ts` | Created | Cold-start + foreground/background notification response listener hook |
| `src/app/_layout.tsx` | Updated | Wired `useNotificationDeepLink()` at app root |
| `src/app/(tabs)/settings.tsx` | Updated | Added Push Notifications section (token, Copy, Register/Refresh, conditional Test Push, status/errors) |

| `app.json` | Modified | Added `android.googleServicesFile: "./google-services.json"` (preserving `com.mudassir762.HabitTracker`, plugins, and `extra.eas.projectId`) |
| `README.md` | Updated | Complete project documentation, technical explanations, and EAS/push setup guide |
| `PROJECT_STATUS.md` | Updated | Updated Phase 5 verification, README, and submission checklist status |

---

## 10. Testing Results

- **Phase 4 Automated Tests (`test-phase4.mjs` — all scenarios passed with mocks):**
  - Missing `extra.eas.projectId` -> `missing_project_id` handled gracefully.
  - Permission denied -> `permission_denied` handled gracefully.
  - Network failure during `getExpoPushTokenAsync` -> `error` state reported without crash.
  - Push token generation, AsyncStorage persistence, cache reuse (`fromCache: true`), and token rotation on `forceRefresh`.
  - Backend push ticket success (`ticket-123`) and `DeviceNotRegistered` ticket failure (deactivates token).
  - Backend push receipt success and `DeviceNotRegistered` receipt failure.
  - Shared local & remote deep-link handler: cold-start response, background response, duplicate navigation prevention, `clearLastNotificationResponse()`, invalid payload rejection, and deleted/missing habit ID safety (`getHabitById` -> `null`).
- **Phase 2 & Phase 3 Automated Regression Tests:** `test-phase2.mjs` (12/12 scenarios) and `test-phase3.mjs` both re-run and **Passed**.
- `npx @expo/agent-cli typecheck`: **Passed** (`Typecheck no type errors`, exit code `0`).
- `npx @expo/agent-cli lint`: **Passed** (0 errors, 0 warnings, exit code `0`).
- `npx expo export --platform web`: **Passed** (exit code `0`; bundled 968 server modules and 914 web modules). Temporary `dist/` output was removed after verification.
- **Phase 5 Full Verification Run:**
  - `test-phase2.mjs`: **Passed** (`ALL_12_PHASE2_SCENARIOS_PASSED`).
  - `test-phase3.mjs`: **Passed** (`ALL_PHASE3_NOTIFICATION_TESTS_PASSED`).
  - `test-phase4.mjs`: **Passed** (`ALL_PHASE4_TESTS_PASSED`).
  - `test-server-smoke.mjs`: **Passed** (`SERVER_HTTP_SMOKE_PASSED` — verified live `server/index.mjs` `/health` 200 and input validation 400 responses on `/api/push/send` and `/api/push/receipts`).
  - `npx @expo/agent-cli typecheck`: **Passed** (`TYPECHECK_EXIT=0`).
  - `npx @expo/agent-cli lint`: **Passed** (`LINT_EXIT=0`).
  - `npx expo config --type public`: **Passed** (`CONFIG_EXIT=0`; confirmed `android.package: com.mudassir762.HabitTracker` and `android.googleServicesFile: ./google-services.json`).
- **Pending Manual Verification (Requires Physical Device & EAS Account):**
  - Linking EAS project (`eas init`) to populate `extra.eas.projectId` in `app.json`.
  - Building & installing the EAS Development Build on a physical Android device.
  - Generating a real `ExponentPushToken[...]` on device and testing foreground/background/cold-start remote push delivery and deep linking.

---

## 11. Known Issues and Solutions

### Resolved Issues (Phase 1)
- **Missing `expo-env.d.ts` causing CSS import TS errors:** Running the Expo dev server once generated `expo-env.d.ts`, resolving `TS2307`/`TS2882` errors.
- **ESLint `import/no-unresolved` on `@/*` aliases:** Configured `import/resolver.typescript` in `eslint.config.js` pointing to `./tsconfig.json`, resolving all 27 alias resolution errors.

### Resolved Issues (Phase 2)
- **React Compiler `react-hooks/set-state-in-effect` lint errors:** Refactored `src/app/habit/form.tsx` to initialize state via an inner keyed `HabitFormContent` component and updated `src/hooks/use-habits.ts` to avoid synchronous `setState` inside `useEffect`.
- **Stray `.js` files in `src/`:** Removed accidental `tsc` output files inside `src/` so only `.ts`/`.tsx` sources remain.

### Resolved Issues (Phase 3)
- **`eslint` `import/namespace` errors on `expo-notifications`:** Switched `AndroidImportance` and `IosAuthorizationStatus` in `src/lib/notifications/setup.ts` to named imports.
- **`expo-notifications: Custom sound 'default' not found in native app`:** In SDK 58 `setNotificationChannelAsync`, passing `sound: 'default'` triggers a custom raw sound lookup. Removed `sound` from `setNotificationChannelAsync` in `src/lib/notifications/setup.ts` (uses the Android system default sound) and updated `src/lib/notifications/schedule.ts` to use `sound: true`.

### Known Limitations (Phase 3)
- **Web Platform:** `expo-notifications` local scheduling and Android channels are not supported on web; `setup.ts` and `schedule.ts` return safe no-op/unavailable states so web runs without crashing.
- **Device/Emulator Testing:** No Android emulator or physical device is currently bound to this worktree, so live OS notification delivery must be verified on a real device or emulator.

### Known Limitations (Phase 4)
- **EAS Project ID Not Yet Linked:** `app.json` does not yet contain `extra.eas.projectId` (requires running `npx eas-cli@latest init` while logged into your Expo account).
- **Physical Device Required for Real Push:** Emulators/web cannot reliably test end-to-end FCM/APNs remote push delivery; a physical Android/iOS device running the EAS Development Build is required.
- **Backend Hosting:** `server/index.mjs` runs locally on port `4000` by default; to trigger Test Push from a physical device, expose it (or deploy it) and set `EXPO_PUBLIC_PUSH_BACKEND_URL`.

### Commands Required From User (Phase 4 Manual Steps)
1. **EAS Login:** `npx eas-cli@latest login`
2. **Link EAS Project (`extra.eas.projectId`):** `npx eas-cli@latest init`
3. **Create Development Build (Android):** `npx eas-cli@latest build --profile development --platform android`
4. **Install Development Build:** Download/install the APK from the EAS build link onto your physical Android device.
5. **Run Dev Server:** `npx expo start --dev-client`
6. **Run Push Backend (Optional for Test Push button):** `cd server && node index.mjs` (and set `EXPO_PUBLIC_PUSH_BACKEND_URL=http://<your-lan-ip>:4000` in `.env`).

### Resolved Issues (UI & Habit Creation Polish)
- **Non-blocking notification scheduling in `src/hooks/use-habits.ts`:** `createHabit` and `updateHabit` now broadcast persisted habit state immediately after AsyncStorage write, then schedule/reschedule reminders inside a guarded `try/catch` so notification timing or permission issues never block creating or updating habits.
- **Form keyboard, safe-area, and navigation polish (`src/app/habit/form.tsx`):** Wrapped in `KeyboardAvoidingView` + `SafeAreaView` (`edges={['bottom']}`), added loading spinner on submit, inline error clearing, invalid input border highlighting, and `navigateBackSafely()` fallback.
- **Tab screen safe-area & refresh (`src/app/(tabs)/index.tsx`, `src/app/(tabs)/settings.tsx`):** Set `SafeAreaView` `edges={['top']}` to avoid bottom-bar double-padding and added pull-to-refresh on Habits.
- **Typography, Card UI & Navigation Reliability (`themed-text.tsx`, `habit-card.tsx`, `index.tsx`, `[id].tsx`, `form.tsx`):** Scaled `title` (`30px`) and `subtitle` (`20px`) for mobile proportions, refined `HabitCard` layout/emoji `lineHeight`, replaced `<Link asChild>` with `router.push(...)` on `Pressable`s, and removed `behavior="height"` on Android `KeyboardAvoidingView`.
- **Android FCM Token Error Handling (`src/lib/notifications/push-token.ts`):** Added a clear error message when `FirebaseApp` / `googleServicesFile` is not yet configured in the Android development build.
1. **Expo Go vs. Push Notifications (Phase 4):** Expo Go does not support remote push notifications in modern Expo SDKs; Phase 4 will require `expo-dev-client` and an EAS Development Build (`eas build --profile development`).
2. **Missing Native Identifiers in `app.json`:** `android.package` (and `ios.bundleIdentifier`) as well as `extra.eas.projectId` are not yet set in `app.json`. These will be required before running `eas build` or generating Expo Push Tokens.
3. **No Bound Device / Emulator:** `npx @expo/agent-cli status` reported no Android emulator bound to this worktree (`No android device is bound to this worktree`). Testing on a physical device or Android emulator will be required for local and push notifications.
4. **Expo SDK 58 + React 19.3 / RN 0.88.2 / TypeScript 6.0.3:** This is a very recent stack with React Compiler enabled (`reactCompiler: true` in `app.json`). Any third-party libraries must be installed via `npx @expo/agent-cli install` to avoid peer dependency or React 19/RN 0.88 incompatibilities.

---

## 12. Pending Tasks

- [x] **Phase 1:** Confirm storage choice (AsyncStorage) and approve Phase 1 plan
- [x] **Phase 1:** Install compatible dependencies via `npx expo install`
- [x] **Phase 1:** Establish folder architecture (`src/types/`, `src/lib/storage/`, `src/lib/notifications/`, `src/utils/`, `src/hooks/`)
- [x] **Phase 1:** Configure Expo Router navigation and theme tokens
- [x] **Phase 1:** Remove unnecessary template files/folders and verify typecheck, lint, and bundle startup
- [x] **Phase 2:** Habit Management & Persistence
- [x] **Phase 3:** Local Notifications (implementation & unit tests complete; live device/emulator test pending)
- [x] **Phase 4:** Push Notifications & Deep Linking (implementation & automated tests complete; EAS build & physical device test pending)
- [x] **Phase 5:** Automated regression suite, backend HTTP smoke test, technical explanations, and complete `README.md`
- [ ] **Phase 5 (Manual):** Physical-device E2E verification, screenshots, demo video, public GitHub repository, and final submission

---

## 13. Final Submission Checklist

- [x] Automated habit CRUD, persistence, streak, local notification, push ticket/receipt, and deep-link tests passed
- [x] Complete `README.md` prepared
- [x] Technical explanations prepared
- [ ] Live physical-device verification (CRUD, persistence, local reminders, foreground/background push, deep linking)
- [ ] App screenshots captured
- [ ] Demo video recorded
- [ ] Public GitHub repository published
- [ ] Final submission completed
