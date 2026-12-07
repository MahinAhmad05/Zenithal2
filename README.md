# Zenithal

A self-improvement app that brings tasks, learning, notes and training into one
place. Built with React Native, Expo and TypeScript.

> **Status:** work in progress, built in my spare time. The onboarding and the
> to-do module are done. Learn, Notes, Profile, Activity, Settings and the store
> are planned and show a "Coming soon" screen for now.

## Features

- **Onboarding** with an animated logo and a step indicator, shown once on the
  first start.
- **To-do**
  - Tasks organized in folders, with a default folder that cannot be deleted
  - Add, edit and complete tasks, and swipe to delete
  - Search within the current folder
  - Clear all finished tasks, with a confirmation dialog
  - Animated lists, menus and modals
- **Custom animated tab bar** at the bottom of the screen.
- **Local storage:** tasks and folders are saved on the device between sessions.

## Tech stack

- React Native 0.81 and Expo SDK 54
- Expo Router (file-based routing)
- TypeScript
- React Native Reanimated and Gesture Handler
- AsyncStorage

## Project structure

```
app/              Screens and routes (Expo Router)
  (tabs)/         Bottom tabs: Learn, Notes, Profile, To-do, Activity
  onboarding.tsx  First-start onboarding
components/       Reusable UI: tab bar, task item, modals, ComingSoon
hooks/            usePersistedState: React state that is saved to AsyncStorage
constants/        Colors, storage keys and default data
assets/           Icons and images
```

## Getting started

You need Node.js (LTS) and the Expo Go app on your phone, or an Android
emulator.

```
npm install
npx expo start
```

Scan the QR code with Expo Go (Android) or the Camera app (iOS).

In development builds, the Activity tab has a small tool that restarts the
onboarding, so the app can be tested as a new user. It is only shown when
`__DEV__` is true.

## Privacy and security notes

- The app has no account, no backend and makes no network calls of its own.
  All data stays on the device.
- Tasks are stored in AsyncStorage, which is not encrypted. That is fine for
  to-do items, but sensitive data such as tokens, passwords or personal data
  would be stored with `expo-secure-store` (iOS Keychain and Android Keystore).
- If stored data cannot be read, the app falls back to default values instead
  of crashing.

## Roadmap

- Learn: short lessons and learning goals
- Notes: notes in folders (storage keys are already reserved)
- Activity: training and activity tracking
- Profile and settings
- Tests for the to-do logic

## Author

Mahin Ahmad - [LinkedIn](https://www.linkedin.com/in/mahin-ahmad-ba5840352/)
