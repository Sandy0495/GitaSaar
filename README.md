# Gita Saar (गीता का सार)

A React Native (Expo) mobile app for daily Bhagavad Gita reading with Hindi text-to-speech, reading progress, and daily reminders.

## Features

- **Login & Sign Up** — Local account storage on device
- **701 Shloks** — All 18 chapters in Sanskrit + Hindi
- **Hindi Audio** — Text-to-speech for each shlok; Auto-play mode
- **Reading Progress** — Track shloks read, day streak, continue reading
- **Daily Reminder** — Notification to read daily (Settings)
- **Today's Chapter** — Suggested chapter rotates by date

---

## Software You Need to Download

### Required (all platforms)

| Software | Version | Download |
|----------|---------|----------|
| **Node.js** | 18+ (LTS recommended) | https://nodejs.org |
| **Git** | Latest | https://git-scm.com/downloads |

After installing Node.js, `npm` is included automatically.

### Required for Android APK build (Windows / Mac / Linux)

| Software | Purpose | Download |
|----------|---------|----------|
| **Java JDK** | Android build | https://adoptium.net (JDK 17 recommended) |
| **Android Studio** | Android SDK, emulator, build tools | https://developer.android.com/studio |

During Android Studio setup, install:

- Android SDK Platform (API 34 or 36)
- Android SDK Build-Tools
- Android NDK (if prompted by Expo)

Set environment variable (Windows example):

```
ANDROID_HOME = C:\Users\<YourName>\AppData\Local\Android\Sdk
```

Add to PATH:

```
%ANDROID_HOME%\platform-tools
```

Create `android/local.properties` after prebuild (if missing):

```properties
sdk.dir=C\:\\Users\\<YourName>\\AppData\\Local\\Android\\Sdk
```

> **Windows tip:** Build from a **short path** (e.g. `D:\GitaApp`) to avoid "filename longer than 260 characters" errors.

### Required for iOS build (Mac only)

| Software | Purpose | Download |
|----------|---------|----------|
| **Xcode** | iOS build & simulator | Mac App Store |
| **Xcode Command Line Tools** | Build tools | `xcode-select --install` |
| **CocoaPods** | iOS dependencies | `sudo gem install cocoapods` |

iOS builds **cannot** be done on Windows. You need a Mac with Xcode.

### Optional

| Software | Purpose |
|----------|---------|
| **Expo Go** app (phone) | Test app quickly without building APK |
| **Google Text-to-Speech** (Android) | Better Hindi voice on device |
| **GitHub CLI (`gh`)** | Create/push GitHub repo |

---

## Get the Project

```bash
git clone <your-repo-url>
cd BhagavadGitaApp
```

Or open the folder if you already have the code:

```bash
cd "d:\Mobile Application\BhagavadGitaApp"
```

---

## Install Dependencies

```bash
npm install --legacy-peer-deps
```

---

## Run the Project (Development)

### 1. Start Metro (Expo dev server)

```bash
npm start
```

This opens the Expo dev tools in the terminal/browser.

### 2. Run on your phone (easiest — no APK build)

1. Install **Expo Go** from Play Store / App Store
2. Connect phone and PC to the **same Wi-Fi**
3. Scan the QR code shown in the terminal

### 3. Run on Android emulator

```bash
npm run android
```

Requires Android Studio emulator running, or a connected USB device with USB debugging on.

### 4. Run on iOS simulator (Mac only)

```bash
npm run ios
```

### 5. Run in web browser (limited — no native TTS/notifications)

```bash
npm run web
```

---

## Build Android APK (Install on Phone)

Use a **release** build so the app works **without** a PC or Metro server.

### Step 1 — Generate native Android project

```bash
npx expo prebuild --platform android --clean
```

### Step 2 — Set Android SDK path

Create or edit `android/local.properties`:

```properties
sdk.dir=C\:\\Users\\<YourName>\\AppData\\Local\\Android\\Sdk
```

### Step 3 — Build release APK

**Windows (PowerShell):**

```powershell
cd android
.\gradlew.bat assembleRelease -PreactNativeArchitectures=arm64-v8a
```

**Mac / Linux:**

```bash
cd android
./gradlew assembleRelease -PreactNativeArchitectures=arm64-v8a
```

### Step 4 — Find the APK

```
android/app/build/outputs/apk/release/app-release.apk
```

Copy this file to your Android phone and install it.

> **Important:** Do **not** use `assembleDebug` for sharing with users. Debug APKs need Metro running and show "Unable to load script" on phones.

### Install APK on phone

1. Copy `app-release.apk` to your phone
2. **Settings → Security → Install unknown apps** — allow your file manager
3. Open the APK and tap **Install**

---

## Build iOS App (Mac only)

### Step 1 — Generate native iOS project

```bash
npx expo prebuild --platform ios --clean
cd ios && pod install && cd ..
```

### Step 2 — Build with Xcode

```bash
npx expo run:ios --configuration Release
```

Or open `ios/BhagavadGitaApp.xcworkspace` in Xcode:

1. Select your team / signing certificate
2. **Product → Archive**
3. Export as `.ipa` for TestFlight or App Store

> iOS builds require an **Apple Developer account** for installing on real devices outside the simulator.

---

## Regenerate Gita Chapter Data

If you update the data script:

```bash
npm run generate-gita
```

This downloads all 701 shloks into `data/chapters/`.

---

## How to Use the App

1. **Sign Up** with name, email, and password  
   - Password must have: 8+ characters, letters, numbers, and special characters (e.g. `Gita@123`)
2. **Login** with the same email and password
3. On the **Dashboard**, tap a chapter or **Today's Chapter**
4. Tap **Play** to hear Hindi audio
5. Use **Previous / Next** or dots to move between shloks
6. Enable **Auto-play** for continuous listening
7. Open **Settings** (gear icon) to set daily reminders

---

## Project Structure

```
BhagavadGitaApp/
├── app/                    # Screens (Expo Router)
│   ├── login.tsx
│   ├── signup.tsx
│   ├── dashboard.tsx
│   ├── settings.tsx
│   └── chapter/[id].tsx
├── components/             # UI components
├── context/                # Auth & reading progress
├── data/chapters/          # 701 shloks JSON (18 files)
├── services/               # TTS & notifications
├── scripts/                # Data generation script
├── assets/                 # App icon & images
└── android/                # Generated after prebuild (not in git)
```

---

## Troubleshooting

| Problem | Solution |
|---------|----------|
| "Unable to load script" on phone | Install **release** APK, not debug |
| Build fails — path too long (Windows) | Copy project to `D:\GitaApp` and build there |
| SDK location not found | Add `android/local.properties` with `sdk.dir` |
| Hindi voice sounds robotic | Install Google Text-to-Speech; download Hindi voice in phone settings |
| `npm install` errors | Run `npm install --legacy-peer-deps` |
| iOS build on Windows | Not supported — use a Mac with Xcode |

---

## Tech Stack

- **React Native** + **Expo SDK 56**
- **Expo Router** — navigation
- **AsyncStorage** — local auth & progress
- **expo-speech** — Hindi text-to-speech
- **expo-notifications** — daily reminders

---

## License

This project is for personal and educational use. Bhagavad Gita text is sourced from public datasets (DharmicData / IIT Kanpur Gita Supersite).
