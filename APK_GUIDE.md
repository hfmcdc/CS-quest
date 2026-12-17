# Turning Quest MC into an Android APK (Trusted Web Activity)

The APK is a thin shell that opens your live website in Chrome. Google sign-in, Supabase and everything else keep working
exactly as on the website. **Website changes (layouts, UI, animation, questions) appear in the app automatically the next time
it opens. Students never reinstall for those.** A new APK is only needed to change the app name, icon, package name or domain.

## Before you start
1. Use your FINAL domain. The domain is built into the APK, so changing it later means a new APK.
2. Deploy this project to that domain (HTTPS) and open `https://YOUR-DOMAIN/manifest.webmanifest`. It must load without logging in.
3. In Supabase -> Authentication -> URL Configuration, the Site URL and Redirect URLs must be that same domain.

## Build
1. Go to https://www.pwabuilder.com, enter `https://YOUR-DOMAIN`, press Start, then **Package for stores -> Android**.
2. Choose "Trusted Web Activity". Set a package name such as `com.questmc.app` (it can never change later), app name "Quest MC".
3. Let PWABuilder generate a new signing key. Download the zip and KEEP the key file and its password safe forever.
   Without them you cannot publish updates to the same app.
4. The zip contains the APK (and an .aab for Google Play) plus a file with the **SHA-256 fingerprint**.

## Verify ownership (this removes the Chrome address bar)
1. Open `public/.well-known/assetlinks.json` in this project.
2. Replace `REPLACE_WITH_YOUR_PACKAGE_NAME` with your package name and `REPLACE_WITH_YOUR_SHA256_FINGERPRINT` with the fingerprint.
3. Deploy. Check `https://YOUR-DOMAIN/.well-known/assetlinks.json` opens in a browser without logging in.
4. Install the APK on a phone. If a URL bar still shows at the top, the file or fingerprint is wrong. If you publish on Google Play,
   Play re-signs the app, so also add the "App signing key" SHA-256 from the Play Console as a second entry in the same list.

## Test checklist on a real phone
Sign up and sign in with Google, a full practice session, a chapter test, flashcards, the Android Back button on every screen,
rotating the screen, offline (should show the "You are offline" page), and the first-visit splash.
