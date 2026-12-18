# Memory Match Madness

Mobile memory-card game: 4x4 and 6x6 boards, play against Easy / Medium / Hard bots, or pass and play.
Everything is in `www/` (plain HTML, CSS, JS, no build step). Bot logic is in `www/logic.js`.
Run `node test.js` to simulate the bots.

## Option A: install as an app in 2 minutes (no coding tools)
1. Upload the `www` folder to any free static host (Netlify Drop, GitHub Pages, Cloudflare Pages).
2. Open the link on your phone.
   - Android Chrome: menu > Install app.
   - iPhone Safari: Share > Add to Home Screen.
It then opens full screen and works offline.

## Option B: real Android app (APK)
Needs Node.js and Android Studio.
    npm install
    npx cap add android
    npx cap sync
    npx cap open android
Then in Android Studio: Build > Build APK(s). The `appId` in `capacitor.config.json` must be unique to your app
Play Store needs a signed bundle and a developer account.
iOS: `npm i @capacitor/ios`, `npx cap add ios`, then build in Xcode on a Mac.

## Next: online mode
Not included yet. Turn-based play fits Firebase (Firestore stores the deck, scores and whose turn it is).
The bot code stays as the offline mode.

## Automatic APK build (GitHub)
Every push to `main` runs `.github/workflows/build-apk.yml`, which builds a debug APK and attaches it to a
new release. On a phone: open the repository, tap Releases, open the newest one, download `MemoryMatchMadness.apk`, tap it to install.
