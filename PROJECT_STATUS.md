# Habit Tracker — Master Project Documentation

> **Single Source of Truth:** All project status, phase progress, implementation notes, technical decisions, testing results, known issues, and submission checklists are maintained exclusively in this file.

---

## 1. Project Overview

- **Project Name:** Habit Tracker Mobile App (`HabitTracker`)
- **Platform:** Cross-platform Mobile (Android & iOS, with Web support via Expo)
- **Technology:** React Native + Expo + TypeScript
- **Navigation:** Expo Router (`src/app/`)
- **Storage:** AsyncStorage or SQLite *(to be finalized in Phase 1 / Phase 2)*
- **Local Notifications:** Expo Notifications (`expo-notifications`) *(Phase 3)*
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
| Utilities | `expo-constants`, `expo-device`, `expo-linking`, `expo-splash-screen`, `expo-status-bar`, `expo-system-ui`, `expo-font`, `expo-image`, `expo-web-browser` | SDK 58 compatible | Bundled in template |

### Missing Dependencies (Required for Upcoming Phases)
| Dependency | Target Phase | Purpose |
| :--- | :--- | :--- |
| `@react-native-async-storage/async-storage` or `expo-sqlite` | Phase 1 / Phase 2 | Local persistence for habits, completions, and scheduled notification IDs |
| `expo-notifications` | Phase 3 | Local scheduled notifications, Android channels, permissions, and push notification handling |
| `expo-clipboard` | Phase 4 | Copy Expo Push Token to clipboard |
| `expo-dev-client` | Phase 4 | Required for EAS Development Build and real push notifications (not supported in Expo Go) |
| `@react-native-community/datetimepicker` *(optional)* | Phase 2 | Native time picker for reminder time selection |

---

## 3. Current Project Architecture

The repository is currently a fresh Expo SDK 58 template using Continuous Native Generation (CNG — no `ios/` or `android/` directories exist).

```text
HabitTracker/
├── assets/                     # App icons, splash assets, and tab icons
├── scripts/                    # Template reset-project script
├── src/
│   ├── app/                    # Expo Router screens
│   │   ├── _layout.tsx         # Root layout (ThemeProvider, AnimatedSplashOverlay, AppTabs)
│   │   ├── index.tsx           # Default Expo Home screen
│   │   └── explore.tsx         # Default Expo Explore screen
│   ├── components/             # Reusable UI components & platform-specific variants
│   │   ├── ui/collapsible.tsx
│   │   ├── animated-icon.tsx (.web.tsx, .module.css)
│   │   ├── app-tabs.tsx (.web.tsx)
│   │   ├── external-link.tsx
│   │   ├── hint-row.tsx
│   │   ├── themed-text.tsx
│   │   ├── themed-view.tsx
│   │   └── web-badge.tsx
│   ├── constants/
│   │   └── theme.ts            # Colors (light/dark), Fonts, Spacing, Insets
│   ├── hooks/
│   │   ├── use-color-scheme.ts (.web.ts)
│   │   └── use-theme.ts
│   └── global.css
├── AGENTS.md                   # Expo Agent CLI & project rules
├── app.json                    # Expo config (scheme: "habittracker", typedRoutes, reactCompiler)
├── package.json
├── tsconfig.json               # Strict TS + @/* -> ./src/* path alias
└── PROJECT_STATUS.md           # Master project documentation (this file)
```

### Target Architecture Additions (Planned)
- `src/types/` — Strict TypeScript interfaces for habits, frequencies, completions, and notification metadata.
- `src/lib/storage/` — Persistence layer (AsyncStorage or SQLite).
- `src/lib/notifications/` — All local & push notification logic (isolated from UI components).
- `src/utils/` — Pure helpers (e.g., streak calculation, date formatting).
- `src/hooks/` — Custom hooks exposing habit state and notification functionality to UI screens.
- `src/app/habit/[id].tsx` — Habit detail screen (also target for notification deep linking).

---

## 4. Phase Roadmap

- **Phase 1 — Project Setup & Architecture** *(Current Phase — Inspection Complete, Awaiting Approval)*
  - Inspect existing project structure.
  - Verify Expo SDK and dependencies.
  - Configure Expo Router.
  - Establish folder architecture.
  - Configure theme and navigation.
  - Install compatible dependencies.
  - Verify application runs successfully.

- **Phase 2 — Habit Management & Persistence** *(Not Started)*
  - Create, edit and delete habits.
  - Daily and weekly frequency.
  - Emoji/icon selection.
  - Reminder time selection.
  - Persist habits using AsyncStorage or SQLite.
  - Mark habits as completed.
  - Implement accurate streak calculations.
  - Display current streak.

- **Phase 3 — Local Notifications** *(Not Started)*
  - Notification permission handling.
  - Android high-importance notification channel.
  - Daily reminder scheduling.
  - Weekly reminder scheduling.
  - Persist scheduled notification IDs.
  - Cancel old reminders when editing.
  - Cancel only relevant reminders when deleting.
  - Foreground notification handler.
  - Handle denied permissions and system settings.

- **Phase 4 — Push Notifications & Deep Linking** *(Not Started)*
  - Configure EAS development build.
  - Register for push notifications.
  - Generate and display Expo Push Token.
  - Copy token functionality.
  - Receive real push notifications.
  - Test foreground and background behavior.
  - Handle notification tap events.
  - Deep link to correct habit detail screen.
  - Reuse the same notification response handler for local and push notifications.
  - Test invalid or missing habit IDs.

- **Phase 5 — Testing & Submission** *(Not Started)*
  - Test all habit CRUD operations.
  - Test persistence after app restart.
  - Test local daily and weekly reminders.
  - Test notification cancellation and rescheduling.
  - Test notification permissions.
  - Test foreground and background push notifications.
  - Test deep linking.
  - Prepare technical explanations.
  - Create complete README.
  - Prepare screenshots.
  - Record demo video.
  - Publish public GitHub repository.
  - Prepare final submission.

---

## 5. Completed Work

- Repository inspection completed (`package.json`, `app.json`, `tsconfig.json`, `src/` structure, and `npx @expo/agent-cli status`).
- Created `PROJECT_STATUS.md` at the project root as the single source of truth.

---

## 6. Current Phase and Progress

- **Current Phase:** Phase 1 — Project Setup & Architecture
- **Status:** Initial repository inspection complete. Awaiting user approval on the Phase 1 implementation plan and architecture decisions before modifying code or installing packages.

### Proposed Phase 1 Implementation Plan
1. Finalize storage choice (`@react-native-async-storage/async-storage` vs `expo-sqlite`) and install Phase 1/core dependencies using `npx @expo/agent-cli install`.
2. Establish clean folder structure under `src/` (`types/`, `lib/storage/`, `lib/notifications/`, `utils/`).
3. Configure Expo Router navigation structure in `src/app/_layout.tsx` (Stack + Tabs, keeping `AppTabs` or replacing template `explore` tab with Habit Tracker tabs such as Habits / Settings-Push Debug, plus a `habit/[id]` detail route placeholder).
4. Refine `src/constants/theme.ts` with semantic habit-tracker tokens (e.g., primary accent, success/streak color, danger, border, card surface) while preserving existing light/dark support.
5. Run `npx @expo/agent-cli typecheck`, `npx @expo/agent-cli lint`, and verify the app boots cleanly.

---

## 7. Implementation Details

*No application code has been modified yet. Implementation details will be recorded here starting in Phase 1.*

---

## 8. Important Technical Decisions

- **CNG (Continuous Native Generation):** `ios/` and `android/` directories do not exist and must not be created manually; all native settings will be configured in `app.json` and Expo config plugins.
- **Package Management:** All Expo/RN packages will be installed via `npx @expo/agent-cli install <package>` to ensure SDK 58 compatibility.
- **Notification Isolation:** All notification logic will live under `src/lib/notifications/` and be exposed to UI components exclusively via custom hooks in `src/hooks/`.
- **Storage Selection (Pending Decision):** Choose between `@react-native-async-storage/async-storage` (simpler JSON persistence for habit objects + completion dates + notification IDs) and `expo-sqlite` (relational queries). AsyncStorage is lightweight and sufficient for a personal habit tracker unless complex relational queries are desired.

---

## 9. Files Created or Modified

| File | Action | Purpose |
| :--- | :--- | :--- |
| `PROJECT_STATUS.md` | Created | Master project documentation and single source of truth |

---

## 10. Testing Results

- `npx @expo/agent-cli status` (Initial inspection):
  - Detected `habittracker` on **Expo SDK 58.1.5**, CNG, no dev client, Expo Go compatible.
  - Confirmed no `extra.eas.projectId` and no `android.package` configured yet in `app.json`.
  - Confirmed no dev server running and no bound emulator/device in the current worktree.
- TypeScript & Lint baseline: *Pending completion / verification.*

---

## 11. Known Issues and Solutions

### Potential Compatibility & Environment Issues Identified
1. **Expo Go vs. Push Notifications (Phase 4):** Expo Go does not support remote push notifications in modern Expo SDKs; Phase 4 will require `expo-dev-client` and an EAS Development Build (`eas build --profile development`).
2. **Missing Native Identifiers in `app.json`:** `android.package` (and `ios.bundleIdentifier`) as well as `extra.eas.projectId` are not yet set in `app.json`. These will be required before running `eas build` or generating Expo Push Tokens.
3. **No Bound Device / Emulator:** `npx @expo/agent-cli status` reported no Android emulator bound to this worktree (`No android device is bound to this worktree`). Testing on a physical device or Android emulator will be required for local and push notifications.
4. **Expo SDK 58 + React 19.3 / RN 0.88.2 / TypeScript 6.0.3:** This is a very recent stack with React Compiler enabled (`reactCompiler: true` in `app.json`). Any third-party libraries must be installed via `npx @expo/agent-cli install` to avoid peer dependency or React 19/RN 0.88 incompatibilities.

---

## 12. Pending Tasks

- [ ] **Phase 1:** Confirm storage choice (AsyncStorage vs SQLite) and approve Phase 1 plan
- [ ] **Phase 1:** Install compatible dependencies via `npx @expo/agent-cli install`
- [ ] **Phase 1:** Establish folder architecture (`src/types/`, `src/lib/storage/`, `src/lib/notifications/`, `src/utils/`)
- [ ] **Phase 1:** Configure Expo Router navigation and theme tokens
- [ ] **Phase 1:** Verify app runs, passes typecheck, and passes lint
- [ ] **Phase 2:** Habit Management & Persistence
- [ ] **Phase 3:** Local Notifications
- [ ] **Phase 4:** Push Notifications & Deep Linking
- [ ] **Phase 5:** Testing & Submission

---

## 13. Final Submission Checklist

- [ ] All habit CRUD operations tested
- [ ] Persistence across app restarts verified
- [ ] Local daily and weekly reminders tested
- [ ] Notification cancellation and rescheduling verified
- [ ] Notification permission grant/deny flows tested
- [ ] Foreground and background push notifications tested on EAS Development Build
- [ ] Deep linking (valid, invalid, and missing habit IDs) tested
- [ ] Complete `README.md` prepared
- [ ] Technical explanations prepared
- [ ] App screenshots captured
- [ ] Demo video recorded
- [ ] Public GitHub repository published
- [ ] Final submission completed
