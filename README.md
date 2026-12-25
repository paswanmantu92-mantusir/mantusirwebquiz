# BPSC Teacher Practice — web prototype

Derived from the uploaded Android project's assets. The original ZIP and APK are not modified.

## Run locally
From this folder, run `python -m http.server 8080` and open http://localhost:8080/.
For access from another device, use the host's LAN IP and port 8080. Service workers require HTTPS or localhost.

## Deploy
Upload the contents of this folder to a static HTTPS host. Firebase Hosting is one option. Do not upload the original Android ZIP or signing keystore.

## Scope and limitations
This prototype reuses the HTML interface and local question bank. It opens as a guest without Android authentication. Native Android Firebase authentication, Google sign-in, profile editing, push notifications and the native translation bridge are not implemented in the browser. The supplied translation map is empty; Hindi mode can display existing Hindi text but cannot translate new English text. Original text is the fallback. Offline caching requires a successful first visit and service worker installation. Browser local storage is device/browser specific. The web app has not been end-to-end browser tested; test quizzes, mock tests, history, and offline behavior before publishing. The source JavaScript passed Node syntax checks.

## Full-screen quiz update
- Fixed the Home subject-question loader: it now parses `quiz/questions.json` once instead of calling `.json()` on an already-parsed object.
- The full 199-subject question bank (11,990 question records) is loaded for the Home quiz.
- Home Quiz and Mock Test exam screens hide the site header and bottom navigation while active and use the full viewport.
- Added the compact Hindi question toolbar: `प्रश्न X / N`, `जमा करें`, and `इस प्रश्न को नोट करें`.
- Home Quiz bookmarks are saved locally in the browser.
- Bumped the service-worker cache version so the browser fetches the updated files.

Run from this folder with `python -m http.server 8080`, then open `http://localhost:8080/`.

## Android ads and release
- Manifest: `<meta-data android:name="com.google.android.gms.ads.APPLICATION_ID" android:value="ca-app-pub-5927800302920093~9200660563"/>`
- Gradle: `com.google.android.gms:play-services-ads` and `com.google.android.ump:user-messaging-platform`
- Add `android/AdsBridge.java`, a FrameLayout under the WebView, the bridge line, and `showAppOpen()` in `onStart()`.
- Keep `TEST = true` until release. Banner unit is intentionally unused.
