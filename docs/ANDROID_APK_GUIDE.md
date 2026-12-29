# Building the BCS Ogrojatra (বিসিএস অগ্রযাত্রা) Android APK

This guide walks step by step from the shared React + TypeScript + Capacitor codebase to a **debug APK** (for testing on your phone) and a **signed release APK / AAB** (for distribution or Google Play).

---

## 1. Prerequisites

Install these tools on your computer:
1. **Node.js 20+** (already installed here: `node -v`)
2. **JDK 17 or JDK 21** (required by Gradle for Android builds)
   - Set environment variable `JAVA_HOME` pointing to the JDK folder.
3. **Android Studio** (latest stable)
   - Open **SDK Manager** and install:
     - **Android SDK Platform 35** (or latest required by Capacitor)
     - **Android SDK Build-Tools**
     - **Android SDK Command-line Tools (latest)**
   - Set environment variable `ANDROID_HOME` (on Windows usually `C:\Users\<You>\AppData\Local\Android\Sdk`).

---

## 2. Configure Supabase (Optional for Offline Demo, Required for Live Sync)

1. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
2. Set your public Supabase values (**never** add `service_role` keys to `.env`):
   ```env
   VITE_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
   VITE_SUPABASE_PUBLISHABLE_KEY=YOUR_SUPABASE_PUBLISHABLE_KEY
   ```
3. Run both SQL migrations in your Supabase SQL Editor (in order):
   - `supabase/migrations/20261229000001_phase1_core_schema.sql`
   - `supabase/migrations/20261229000002_phases2_4_full_schema.sql`
   - `supabase/seed.sql`

---

## 3. Build Web Bundle & Create the Android Project

From the project root (`BCS Ogrojatra`):

```bash
npm install
npm run build
npx cap add android
npx cap sync android
```

- `capacitor.config.ts` already defines:
  - `appId`: `bd.ogrojatra.bcs`
  - `appName`: `বিসিএস অগ্রযাত্রা`
  - `webDir`: `dist`
  - `SplashScreen` & `StatusBar` colors (`#713B4B`)

Whenever you change web code later, run:
```bash
npm run cap:sync
```

---

## 4. Customize Android App Icon & Splash Screen (Recommended)

1. Replace the launcher icons inside `android/app/src/main/res/mipmap-*/` using **Android Studio → File → New → Image Asset**, or use `@capacitor/assets`:
   ```bash
   npx @capacitor/assets generate --android
   ```
2. Set app colors in `android/app/src/main/res/values/colors.xml` to match `#713B4B`.

---

## 5. Build a Debug APK (Fastest for Testing)

### Option A: Android Studio UI
1. Run `npm run cap:android` (opens `android/` in Android Studio).
2. Wait for Gradle Sync to finish.
3. Click **Build → Build Bundle(s) / APK(s) → Build APK(s)**.
4. Your APK will be saved at:
   `android/app/build/outputs/apk/debug/app-debug.apk`

### Option B: Command Line (Gradle)
```powershell
cd android
.\gradlew assembleDebug
```
Transfer `app-debug.apk` to your Android phone and install it (allow "Install unknown apps" for your file manager).

---

## 6. Build a Signed Release APK / Play Store AAB

1. **Generate a private keystore** (store safely; **never commit `*.jks` or `*.keystore` to git** — already gitignored):
   ```powershell
   keytool -genkey -v -keystore bcs-ogrojatra-release.jks -keyalg RSA -keysize 2048 -validity 10000 -alias ogrojatra
   ```
2. In Android Studio: **Build → Generate Signed Bundle / APK...**
   - Choose **APK** (for direct install) or **Android App Bundle (.aab)** (for Google Play Store).
   - Select your `.jks` keystore and passwords.
   - Choose **release** build variant.
3. Output locations:
   - Signed APK: `android/app/release/app-release.apk`
   - Signed AAB: `android/app/release/app-release.aab`

---

## 7. Android Performance & Offline Notes
- **SDK version note**: `android/variables.gradle` is auto-configured by Capacitor 9 (`minSdkVersion = 26`, `compileSdkVersion = 37`, `targetSdkVersion = 37`). If your local Android Studio only has API 35/36 installed, install API 37 via SDK Manager (or lower `compileSdkVersion`/`targetSdkVersion` to match your installed SDK).
- **Glassmorphism on low-end Android**: Long lists (subjects, syllabus, tasks) use `GlassCard variant="compact"` (no blur). Notes, PDF reader, MCQ and timed exam screens use `GlassCard variant="reading"` (`95%` opacity, no blur). Devices without `backdrop-filter` support automatically receive clean solid fallback colors.
- **Bundled Bangla font**: `Hind Siliguri` (`400–700`) is bundled directly inside `dist/assets/` so Bangla renders offline with zero network dependency.
- **Keep secrets out of git**: `android/local.properties`, `*.jks`, `*.keystore`, and `.env` are all listed in `.gitignore`.
