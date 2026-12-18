# MercuReal Data Saver — native Android wrapper

Lightweight framework-only WebView shell (no AndroidX, no Capacitor, no
native code) so the APK installs on as many Android phones as possible:

- **minSdk 21 (Android 5.0+)**, target/compile SDK 36
- One universal APK (no ABI/density splits)
- App ID `tc.gt.mercurealdatasaver.app`, name "MercuReal Data Saver"
- Internet permission only (HTTPS speed test); cleartext disabled
- Web bundle (`dist/`) is copied into `app/src/main/assets/www` by CI and
  served from `https://appassets.androidplatform.net/` inside the WebView,
  so localStorage, absolute asset paths and the speed test work as on the
  website
- File chooser for image/JSON-import inputs (single + multiple)
- Blob downloads (CSV export, JSON backup, compressed images) saved via
  MediaStore to Downloads on Android 10+, or the system document picker on
  Android 5–9 (no storage permission needed either way)
- Back button follows WebView history; dark status/navigation bars

The Capacitor project in `../android/` (minSdk 26, Android 8+) is kept for
reference only; CI (`.github/workflows/build-apk.yml`) builds this wrapper.

## Build

CI does everything: generate icons → `npm ci && npm run build` → copy
`dist/` + generated icon/splash PNGs in → `gradle assembleDebug`.

Locally (JDK 21 + Android SDK 36):

```bash
npm ci && npm run build
python3 scripts/generate-icons.py
rm -rf native-android/app/src/main/assets/www
cp -r dist native-android/app/src/main/assets/www
cd native-android && gradle assembleDebug
# APK: app/build/outputs/apk/debug/app-debug.apk
```

Note: installability is Android 5.0+, but how well the web app renders on
very old phones also depends on the device's WebView version (updated via
Google Play on most Android 5+ devices).
