# MercuReal Data Saver — Android app

The Android app is a [Capacitor](https://capacitorjs.com) wrapper around the
same web app, so every feature (usage log, budget, estimator, speed test,
compressor, EN/Hausa, offline storage) works in the app. Data stays on the
device.

- App name: **MercuReal Data Saver**
- App ID: `tc.gt.mercurealdatasaver.app`
- Min Android: 8.0 (API 26) · Target/compile SDK: 37
- Permissions: Internet only (for the speed test)

## Option A — Install the PWA (no APK needed)

Open https://mercurealdatasaver.gt.tc in Chrome on Android → menu →
**Install app / Add to Home screen**. It installs with icon, splash and
offline support. This is the fastest way to get it on a phone today.

## Option B — Build the APK

Requirements: JDK 21 and the Android SDK (platform 37 + build-tools), or
just Android Studio.

```bash
npm install
npm run build
npx cap sync android
cd android
./gradlew assembleDebug
# APK: android/app/build/outputs/apk/debug/app-debug.apk
```

Install that APK on a phone (allow "install from unknown apps" for your
file manager), or share it directly — no Play Store needed for testing.

## Release build (for Play Store later)

1. Create a signing keystore (keep it safe, never commit it):

   ```bash
   keytool -genkeypair -v -keystore mercureal-release.keystore \
     -alias mercureal -keyalg RSA -keysize 2048 -validity 10000
   ```

2. Add signing config in `android/app/build.gradle` (or use Android
   Studio → Build → Generate Signed App Bundle).
3. Build the bundle:

   ```bash
   cd android && ./gradlew bundleRelease
   # AAB: android/app/build/outputs/bundle/release/app-release.aab
   ```

4. Upload the AAB to Play Console (developer account required), complete
   the data-safety form: the app collects no user data; entries stay
   on-device; the speed test contacts Cloudflare's speed endpoint.

## Updating the app after web changes

```bash
npm run build && npx cap sync android
```

Then rebuild the APK/AAB. Bump `versionCode`/`versionName` in
`android/app/build.gradle` for each release.

## TWA alternative

Because the site is already an installable PWA, a Trusted Web Activity
(Bubblewrap) is also possible, but it needs Digital Asset Links on the
domain and always loads the live site. Capacitor was chosen because it
bundles the app for full offline use and future native features (e.g.
reading real per-app usage via Android `NetworkStatsManager`, which a
website cannot access — a natural next step for automatic tracking).
