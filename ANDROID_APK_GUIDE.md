# BCS Ogrojatra — Android APK Build Guide (Capacitor)

এই প্রজেক্টে Capacitor 9 (`android/`) আগে থেকেই কনফিগার করা আছে। একটি কোডবেস থেকেই ওয়েব অ্যাপ ও Android APK বিল্ড করা যায়।

## ১. প্রয়োজনীয় টুলস (Windows / macOS / Linux)
- **Node.js** 20+ এবং **npm**
- **JDK 21** (Android Studio-এর ভেতরে যুক্ত থাকে)
- **Android Studio** (Android SDK Platform 35+ ও Command-line Tools সহ)

## ২. ওয়েব বিল্ড ও Capacitor সিঙ্ক
```bash
npm install
npm run build
npx cap sync android
```
> প্রতিটি ওয়েব কোড, নোট বা PDF আপডেটের পর `npm run build` এবং `npx cap sync android` চালালেই নতুন কনটেন্ট `android/app/src/main/assets/public`-এ চলে যাবে।

## ৩. Debug APK তৈরি (দ্রুত টেস্টের জন্য)
Android Studio-তে প্রজেক্ট খুলুন:
```bash
npx cap open android
```
তারপর মেনু থেকে:
**Build → Build Bundle(s) / APK(s) → Build APK(s)**

অথবা টার্মিনালে (`android/` ফোল্ডারে):
```powershell
cd android
.\gradlew.bat assembleDebug
```
আউটপুট APK পাওয়া যাবে:
`android/app/build/outputs/apk/debug/app-debug.apk`

## ৪. Signed Release APK / Play Store AAB
1. Android Studio → **Build → Generate Signed App Bundle or APK…**
2. একটি নতুন **Keystore (`.jks`)** তৈরি করুন এবং পাসওয়ার্ড/ফাইল নিরাপদ ব্যাকআপে রাখুন (**কখনো Git-এ কমিট করবেন না!**)।
3. **release** ভ্যারিয়েন্ট নির্বাচন করুন।
4. Play Store-এ আপলোডের জন্য **AAB** (`app-release.aab`), আর সরাসরি ফোনে ইনস্টলের জন্য **APK** (`app-release.apk`) বেছে নিন।

## ৫. পরিবেশ ও নিরাপত্তা চেক
- ক্লায়েন্ট `.env`-এ কেবল `VITE_SUPABASE_URL` ও `VITE_SUPABASE_PUBLISHABLE_KEY` রাখুন (কখনো `service_role` কী নয়)।
- অ্যাপটি প্রথমবার ইন্টারনেটসহ খুলে **Profile → Offline Pack Download** চাপলে নোট, প্রশ্ন ও সিলেবাস অফলাইনে ক্যাশ হয়ে যাবে।
- বিল্ট-ইন ২৫টি PDF সরাসরি `public/pdfs/` থেকে অফলাইন APK অ্যাসেটের ভেতরেই যুক্ত থাকে।
