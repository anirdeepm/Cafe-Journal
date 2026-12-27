# Cafe Time for iPhone and Android

Expo SDK 58, TypeScript, Expo Router. The web app in the parent folder stays separate and still works.

## Run it on your phone

1. Install Expo Go from the App Store or Play Store.
2. Here, run `npm install`, then `npx expo start`.
3. With the phone on the same Wi-Fi, scan the QR code: iPhone with Camera, Android inside Expo Go.

`npx expo start --web` opens a browser preview, meant for development only.

## Where things are

- `src/core` rules for visits, storage, links and café search. No screens or phone features, so `npm test` can run it.
- `src/lib` phone features: location, photos, sound, sharing, and `journal.ts`, which screens use to read and change visits.
- `src/components`, `src/app` pictures, card and screens. Colours and type live in `src/theme.ts`.
- `scripts/build-cafes.py` rebuilds the café list. Overture publishes updates about monthly. After a rebuild, change `CAFE_DB` in `src/lib/cafes.ts` and the date and count in `src/app/about.tsx`, or phones keep the old list.

## Checks

`npm test`, `npx @expo/agent-cli typecheck`, `npx @expo/agent-cli lint`, `npx expo-doctor`, `npx expo export --platform all --output-dir /tmp/cafe-time`.
