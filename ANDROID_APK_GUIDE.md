# BCS Ogrojatra — Android APK Build Guide (Capacitor 9)

একটি কোডবেস থেকেই ওয়েব অ্যাপ এবং Android APK বিল্ড করার সম্পূর্ণ নির্দেশিকা।

## ১. স্বয়ংক্রিয় পদ্ধতি (GitHub Actions — Android Studio ছাড়াই)
1. GitHub রিপোজিটরি → **Settings → Secrets and variables → Actions**-এ যুক্ত করুন:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_PUBLISHABLE_KEY`
2. **Actions → Build Android APK → Run workflow** ক্লিক করুন (অথবা `v1.0.0` ট্যাগ পুশ করুন)।
3. বিল্ড শেষে **`bcs-ogrojatra-android-apk`** Artifact ডাউনলোড করে `.apk` ফোনে ইনস্টল করুন।

## ২. লোকাল বিল্ডের প্রয়োজনীয় টুলস (Windows / macOS / Linux)
- **Node.js** 20+ ও **npm**
- **JDK 21** (Temurin বা Android Studio-র bundled JDK)
- **Android Studio** (Android SDK Platform 35+ ও Command-line Tools)

## ৩. ওয়েব বিল্ড ও Capacitor সিঙ্ক
```bash
npm install
npm run build
npx cap sync android
```
> প্রতিটি ওয়েব কোড, নোট বা PDF আপডেটের পর `npm run build` এবং `npx cap sync android` চালালেই নতুন কনটেন্ট `android/app/src/main/assets/public`-এ চলে যাবে।

## ৪. Debug APK তৈরি (লোকাল)
Android Studio-তে প্রজেক্ট খুলুন:
```bash
npx cap open android
```
মেনু থেকে: **Build → Build Bundle(s) / APK(s) → Build APK(s)**

অথবা টার্মিনালে (`android/` ফোল্ডারে):
```powershell
cd android
.\gradlew.bat assembleDebug
```
আউটপুট APK: `android/app/build/outputs/apk/debug/app-debug.apk`

## ৫. Signed Release APK / Play Store AAB
1. Android Studio → **Build → Generate Signed App Bundle or APK…**
2. একটি নতুন `.jks` keystore তৈরি করুন (কখনো Git-এ কমিট করবেন না — `.gitignore`-এ ব্লক করা আছে)।
3. `release` ভ্যারিয়েন্ট সিলেক্ট করুন (`minifyEnabled true` আগেই সেট করা আছে)।

## ৬. Supabase ও সিকিউরিটি চেকলিস্ট
- সব ৪টি SQL মাইগ্রেশন (`000001`–`000004`) Supabase SQL Editor-এ ক্রমানুসারে রান করুন।
- কখনো `.env` বা `service_role` কী অ্যাপ বা Git-এ রাখবেন না।
- `AndroidManifest.xml`-এ `allowBackup="false"` এবং `usesCleartextTraffic="false"` আগেই সক্রিয় আছে।
