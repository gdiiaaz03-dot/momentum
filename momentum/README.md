# Momentum

A morning app that gets you out of bed and into your workout.

**The flow:** gentle alarm → strict mode keeps ringing until you scan your wake code → playlist starts → water → daily health fact (sourced) → weather, first event, last night's sleep → today's gym plan → log sets → check-in.

## Requirements

- iPhone on iOS 26 or later (AlarmKit)
- One of these to build:
  - **Mac with Xcode 26+** (macOS Sequoia 15.6 or later). A free Apple ID works; the app expires after 7 days and you rebuild to refresh.
  - **EAS cloud build** (no Mac). Needs a paid Apple Developer account.
- Node.js 20+ on the computer you build from

## Option A: build on your Mac (free Apple ID)

1. Install Xcode from the App Store, open it once, and sign in under **Xcode > Settings > Accounts** with your Apple ID.
2. Install Node.js from nodejs.org, then CocoaPods: `sudo gem install cocoapods` (or `brew install cocoapods`).
3. Unzip this folder, open Terminal in it, and run:
   ```
   npm install
   npx expo prebuild --platform ios
   ```
   If signing fails on HealthKit with a free account, rerun with `MOMENTUM_NO_HEALTHKIT=1 npx expo prebuild --platform ios --clean`.
4. Plug in your iPhone, turn on **Developer Mode** (Settings > Privacy & Security), and run:
   ```
   npx expo run:ios --device
   ```
   If Xcode asks for a team, open `ios/Momentum.xcworkspace`, select the Momentum target > Signing & Capabilities, pick your Personal Team, and change the bundle ID if it's taken (for example `com.yourname.momentum`).
5. On the iPhone: Settings > General > VPN & Device Management > trust your developer certificate.

## Option B: build in the cloud (EAS, paid account)

```
npm install
npx eas-cli login
npx eas-cli build:configure
npx eas-cli build --platform ios --profile development
```
Follow the prompts to register your iPhone, then install from the link EAS gives you.

## Option C: free, from Windows (GitHub Actions + Sideloadly)

No Mac and no paid account. GitHub's Mac runners build the app, and Sideloadly installs it with your regular Apple ID.

**One-time setup**

1. Make a free account at github.com and create a new **public** repository named `momentum` (Mac build minutes are fully free on public repos).
2. Upload this folder's contents to it. Easiest: on the repo page, click **Add file > Upload files** and drag in everything inside the `momentum` folder, including the `.github` folder. (If hidden folders don't drag over, install GitHub Desktop and publish the folder from there.)
3. Install **Sideloadly** (sideloadly.io) and **iTunes** from apple.com (not the Microsoft Store version) on your PC.
4. On your iPhone, turn on **Developer Mode** (Settings > Privacy & Security).

**Build and install**

1. On GitHub, open **Actions > Build iOS app > Run workflow**. It takes about 15 to 25 minutes.
2. When it finishes, open the run and download **Momentum-ipa** under Artifacts. Unzip it to get `Momentum.ipa`.
3. Plug your iPhone into the PC, open Sideloadly, drag in `Momentum.ipa`, enter your Apple ID, and click **Start**.
4. On the iPhone: Settings > General > VPN & Device Management > trust your Apple ID.

**Every 7 days**

Free signing expires after 7 days. Plug in, open Sideloadly, and run step 3 again with the same `.ipa` (no rebuild needed). Set a weekly reminder. Rebuild only when the code changes.

Apple Health is turned off in this build because free Apple IDs can't sign it.

## First run

1. **Settings:** set alarm time, wake days, gym days, sleep goal, playlist link. Tap **Save**. Allow alarms and notifications.
2. **Pair wake code:** print `assets/wake-code-qr.png` (or use any QR code or barcode, like one on a shampoo bottle) and keep it in the bathroom or kitchen. Scan it from Settings.
3. Optional: turn on Apple Health to save workouts and see last night's sleep.

## How strict mode works

iOS always lets you silence an alarm with its Stop button or a side button. Momentum works around this by scheduling backup alarms every few minutes (default 4 min, 8 times). They only stop once the wake code is scanned. Opening the app during that window goes straight to the scanner.

## Where things live

| What | File |
| --- | --- |
| Health facts and sources | `src/data/facts.ts` |
| Workout plan | `src/data/workouts.ts` |
| Missed day recovery, streak, progression, recap | `src/plan.ts` |
| Alarm chain and strict mode | `src/alarm.ts` |
| AlarmKit native module (Swift) | `modules/momentum-alarm/ios/` |
| Bedtime and gym bag reminders | `src/notifications.ts` |
| Weather (Open-Meteo) and calendar | `src/glance.ts` |
| Apple Health | `src/health.ts` |
| Screens | `app/` |

## Not in v1

- **Lock screen widget:** needs a WidgetKit extension target; planned for v2.
- **NFC wake tag:** QR works with a free account. NFC tag reading needs the paid account.
