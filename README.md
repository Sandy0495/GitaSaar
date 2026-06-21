# Bhagavad Gita App (श्रीमद् भगवद् गीता)

A mobile app for daily Bhagavad Gita reading with Hindi text-to-speech.

## Features

- **Login & Sign Up** — Create an account and sign in (stored locally on device)
- **Dashboard** — All 18 chapters with interactive gradient cards
- **Chapter Reader** — Read shlokas one by one in Hindi
- **Hindi Audio** — Tap play to hear each verse; enable Auto-play for continuous listening
- **Daily Reading** — Pick one chapter each day and listen verse by verse

## Install APK on Android Phone

1. Copy `BhagavadGitaApp-release.apk` to your phone (USB, email, or cloud)
2. On your phone: **Settings → Security → Install unknown apps** (allow your file manager)
3. Open the APK file and tap **Install**
4. Open **Bhagavad Gita** from your app drawer

## How to Use

1. **Sign Up** with name, email, and password (min 6 characters)
2. On the **Dashboard**, tap any chapter (अध्याय 1–18)
3. Use **Play** to hear the current shlok in Hindi
4. Use **Previous / Next** to move between shloks
5. Turn **Auto-play ON** to listen to all shloks in sequence

## Development

```bash
cd BhagavadGitaApp
npm install
npm start
```

For Android APK build (use a short path on Windows to avoid path-length errors):

```bash
npx expo prebuild --platform android
cd android
.\gradlew.bat assembleDebug -PreactNativeArchitectures=arm64-v8a
```

APK output: `android/app/build/outputs/apk/debug/app-debug.apk`

## Project Structure

- `app/` — Screens (login, signup, dashboard, chapter reader)
- `data/gitaChapters.ts` — Chapter and verse content in Hindi
- `context/AuthContext.tsx` — Local authentication
- `components/` — Reusable UI components
