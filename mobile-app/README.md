# Quiree app (Android and iPhone)

The Quiree website as a real phone app, written in **React Native** with **Expo**. It is a separate project:
nothing in `frontend/` is needed to run it, and the website keeps working exactly as before. Both talk to the same
server, so an account, a profile or a shop made in one shows up in the other.

`../mobile/` is something else: the older Android shell that opens the website and adds the home-screen QR widget.

## What the app does better than the website

- **Card maker.** Type your details and watch the finished card change on a phone picture above the form. Swipe through the
  designs, tap "Create my card" and the QR code is there. Editing a card or a shop works the same way.
- **Your code is always one touch away.** Hold down the round button on any page and the code fills the screen, at full
  brightness. On Android it can also sit on the phone's home screen, and holding down the app's icon offers "My QR code"
  and "Scan a code".
- **It tells you what comes next.** New accounts see a short list of steps with a progress bar, and "Put online" leads
  to the fields that are still missing.
- **Nothing gets lost.** What you type is kept as a draft, and leaving with unsaved changes asks first.
- **It works without internet.** Cards, shop figures and QR codes you have opened before stay visible.
- **Recently opened.** People and shops you scanned or opened are listed, so you find them again.
- **Plain words.** The app says *card*, *design* and *page*. The website, the server and the code call them *profile mode*,
  *template* and *business profile* (`src/lib/words.ts` translates messages from the server).

## Install it on your phone

`builds/quiree-1.1.0.apk` is the finished Android app, connected to the live site. Send it to your phone, open it there
and allow the installation when Android asks. It runs on Android 7 and newer, on 64-bit phones (nearly all of the last
years). It is signed with a test key: fine for trying it out, not for the Play Store. The folder stays out of git.

An older version on the phone is updated and people stay signed in.

To make a new one, set up your PC as described below and raise `version` and `android.versionCode` in `app.json` (a phone
only updates to a higher `versionCode`). Then connect the phone by USB and run this. It installs the app and leaves the
file in `android/app/build/outputs/apk/release/`.

```powershell
$env:ORG_GRADLE_PROJECT_reactNativeArchitectures = 'arm64-v8a'
npx expo run:android --variant release
```

The first line limits the build to 64-bit phones. Without it, the build also covers old phones and emulators and takes
several times as long. Your file will be bigger than the one in `builds/` (about 44 MB), because that one is compressed
more: `expo.useLegacyPackaging=true` in `android/gradle.properties`.

## Work on it

You need Node 24 (or 22.13 and up), Android Studio (Android SDK, NDK 27.1 and a JDK 17 or 21) and a phone with USB debugging on.

```powershell
$env:GRADLE_USER_HOME = 'E:\gradle'   # only if drive C: has less than 10 GB free
cd mobile-app
npm install
npm run android
```

The first run builds the app and can take half an hour. After that, `npm start` is enough: the installed app loads your
changes straight away.

- **Expo Go does not work** for this project, because the Razorpay payment sheet is native code. Use the build above.
- **iPhone** needs a Mac: `npm run ios`. Without a Mac, Expo's paid/free cloud builds (`npx eas-cli build -p ios`) do it.
- `npm run web` opens the app in a browser for a quick look at screens. Camera, payments and saving to photos only work
  on a phone. The live server refuses calls from a browser on your PC, so use an API on your PC for this and let it accept
  the address: `$env:Cors__AllowedOrigins__1 = 'http://localhost:8081'` before you start it.
- **Space and memory.** The build needs about 10 GB. About 4 GB of that is Gradle's cache, which ends up on drive C: unless
  you set the first line above. With 16 GB of memory, close other programs while it builds.

## Settings

Copy `.env.example` to `.env`.

| Name | What it does | When empty |
|---|---|---|
| `EXPO_PUBLIC_API_ORIGIN` | Address of the Quiree server | the live site, `https://quiree.runasp.net` |
| `EXPO_PUBLIC_PAYMENTS` | `off` hides buying and renewing plans | on |

These values end up inside the app, so never put a secret in them. Android only allows a plain `http://` address in
development builds (`npm run android`); a release build needs `https://`.

**To use the API on your PC** with a phone on the USB cable, set `EXPO_PUBLIC_API_ORIGIN=http://localhost:5080` and pass
that port on to the phone with `adb reverse tcp:5080 tcp:5080` (again each time you plug it in). Over Wi-Fi, start the API
with `--urls http://0.0.0.0:5080` and use the PC's own address, e.g. `http://192.168.1.20:5080`.

## Where things are

```
src/app/          one file per screen address (Expo Router)
  index, login, register, pricing, …     before signing in
  personal/                              personal account: home, modes, QR, templates, …
  manage/                                business account: shops, catalogue, QR, enquiries, reviews, …
  admin/                                 admin account
  p/[slug]  q/[slug]                     public profile and QR card
  business/[slug]  bq/[code]             public shop and shop QR codes
src/features/     what those screens show, grouped by topic
src/profile/      the 20 profile designs and the résumé view
src/storefront/   the shop designs
src/qr/           drawing QR codes and QR cards
src/components/   buttons, fields, sheets, cards, charts
src/api/          every call to the server
src/lib/          small helpers without any screen code
src/content/      texts shared by several screens (company details, FAQ, legal pages)
src/theme/        colours, fonts, spacing
modules/          our own bits of Android code: saving files to the Downloads folder; the QR widget on the home screen
plugins/          small changes to the generated Android project
tests/            unit tests
```

`android/` and `ios/` are generated from `app.json`. Don't edit or commit them; delete them whenever you like and the
next build makes them again.

## Checks

```powershell
npm run check
```

runs the type check, the linter and the unit tests.

## Before publishing to the stores

1. **App id.** It is `com.quiree.mobile` in `app.json`. It can't be changed after the first upload.
2. **Real texts.** Company name, address and the people on the About page are placeholders in
   `src/content/siteContent.ts` and stay hidden until filled in. The privacy policy and terms are drafts; both stores
   ask for real ones.
3. **Plans bought inside the app.** Apple and Google have their own rules for selling digital subscriptions, and usually
   require their own payment system. `EXPO_PUBLIC_PAYMENTS=off` makes a build without buying.
4. **Google sign-in** is not in the app. On the website it is switched off as well, because `VITE_GOOGLE_CLIENT_ID` is
   empty. Once Google client ids exist, add `@react-native-google-signin/google-signin` and hand its id token to
   `authApi.google` in `src/api/endpoints.ts`, which is ready for it.
5. **Opening quiree.runasp.net links in the app.** The app is ready for it, but Android only trusts it once the website
   serves `/.well-known/assetlinks.json` with the app's signing fingerprint (iPhone: `apple-app-site-association`, plus
   `associatedDomains` in `app.json`). Until then links open in the browser. The scanner in the app works either way.
6. **Signing.** A local release build is signed with a test key. Use your own upload key, or let `npx eas-cli build -p
   android` create and keep one.
